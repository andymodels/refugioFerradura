import Anthropic from "@anthropic-ai/sdk";
import { parseHTML } from "linkedom";
import type { Post } from "@workspace/db";
import { logger } from "./logger";
import { extractInstagramHandle } from "./partner-extraction";
import { makeInstagramSafeImage } from "./media-library";
import { getInstagramToken } from "./instagram-token";
import { comFecho } from "./instagram-fecho";
import { aplicarMarca, marcarEConvidar, parceiroDoConteudo } from "./instagram-marca";

const GRAPH_API_VERSION = "v21.0";

const CAPTION_SYSTEM_PROMPT = `Você escreve legendas para o feed do Instagram oficial @refugioferradura, guia de turismo da Rota da Ferradura em Guarapari-ES.

Regras:
- Baseie-se apenas no texto do post fornecido, nunca invente detalhes (endereço, preço, contato) que não estejam nele.
- Tom convidativo, direto, sem exagero publicitário.
- Se for informado o Instagram do local/negócio do post, marque esse perfil (@handle) em algum ponto natural do texto — é obrigatório, nunca esqueça.
- Máximo 5 linhas de texto antes das hashtags.
- Termine com 5 a 8 hashtags relevantes (região, tipo de negócio, turismo capixaba).
- Não use markdown, apenas texto simples com quebras de linha.
- Responda só com a legenda final, sem comentários extras.`;

function getTextBlock(message: Anthropic.Message): string {
  const textBlock = message.content.find(
    (block): block is Anthropic.TextBlock => block.type === "text",
  );
  if (!textBlock) throw new Error("A IA não retornou texto.");
  return textBlock.text;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const FALLBACK_HASHTAGS = "#RotaDaFerradura #Guarapari #TurismoCapixaba #EspiritoSanto #VisiteGuarapari";

// Legenda simples sem IA — usada quando a API da Anthropic está indisponível
// (rate limit, erro, etc), pra nunca bloquear a publicação no Instagram.
function buildFallbackCaption(post: Post, featuredHandle: string | null): string {
  const lines = [post.title.trim()];
  // Subtítulo tem prioridade; sem ele, cai pro resumo (excerpt) do post.
  const secondLine = post.subtitle?.trim() || post.excerpt?.trim() || "";
  if (secondLine && secondLine !== post.title.trim()) {
    lines.push(secondLine);
  }
  if (featuredHandle) {
    lines.push(`📍 @${featuredHandle}`);
  }
  lines.push("", FALLBACK_HASHTAGS);
  return lines.join("\n").slice(0, 2200);
}

export async function generateInstagramCaption(post: Post): Promise<string> {
  const featuredHandle = parceiroDoConteudo(post.content) ?? extractInstagramHandle(post.content);

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const plainText = stripHtml(post.content).slice(0, 4000);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 1024,
      system: CAPTION_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Título: ${post.title}\n${post.subtitle ? `Subtítulo: ${post.subtitle}\n` : ""}${featuredHandle ? `Instagram do local/negócio: @${featuredHandle} (marque esse perfil na legenda, é obrigatório)\n` : ""}Texto do post:\n${plainText}`,
        },
      ],
    });

    let caption = getTextBlock(message).trim();

    // Rede de segurança: se a IA esquecer de marcar, garante que o @ do local
    // sempre apareça na legenda — isso é regra, não opcional.
    if (featuredHandle && !caption.toLowerCase().includes(`@${featuredHandle.toLowerCase()}`)) {
      caption = `${caption}\n\n📍 @${featuredHandle}`;
    }

    // O Instagram rejeita legendas acima de 2200 caracteres.
    return caption.slice(0, 2200);
  } catch (error) {
    logger.error(
      { err: error, postId: post.id },
      "Falha ao gerar legenda via IA, usando legenda simples de fallback",
    );
    return buildFallbackCaption(post, featuredHandle);
  }
}

export interface InstagramPublishResult {
  mediaId: string;
  caption: string;
  permalink: string | null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface MediaSource {
  kind: "foto" | "video";
  url: string;
}

// Prioriza a primeira foto/vídeo editorial aprovado no corpo do post
// (mediaItems, preenchido pelo pipeline de mídia com a mídia de verdade do
// artigo) — a imagem de capa é um campo opcional e às vezes é só um
// enfeite genérico, não a melhor foto do post. Só cai pra capa se não
// houver nenhuma mídia aprovada no corpo.
// Posts colados/criados direto no editor (sem passar pelo pipeline
// automático) nunca têm mediaItems preenchido, mas têm fotos/vídeos reais
// dentro do próprio HTML do corpo (figuras, imagens soltas, carrossel,
// vídeo editorial) — acha a primeira mídia de verdade aí.
function extractFirstMediaFromContent(content: string): MediaSource | null {
  if (!content) return null;
  const { document } = parseHTML(`<div>${content}</div>`);

  // querySelectorAll com seletor combinado devolve os elementos na ORDEM real
  // do documento — essencial aqui, porque a primeira mídia pode ser uma foto
  // solta, um vídeo ou um carrossel, em qualquer ordem entre os blocos de
  // texto.
  const candidates = document.querySelectorAll("video[src], [data-carousel], img[src]");

  const found: MediaSource[] = [];
  for (const el of candidates) {
    if (el.hasAttribute("data-carousel")) {
      try {
        const urls: unknown = JSON.parse(el.getAttribute("data-carousel") || "[]");
        if (Array.isArray(urls) && typeof urls[0] === "string" && urls[0]) {
          found.push({ kind: "foto", url: urls[0] });
        }
      } catch {
        // carrossel malformado — segue pro próximo candidato na ordem
      }
      continue;
    }

    const src = el.getAttribute("src");
    if (!src) continue;
    found.push({ kind: el.tagName.toLowerCase() === "video" ? "video" : "foto", url: src });
  }

  if (found.length === 0) return null;

  // Posts que agregam conteúdo de fontes externas (TripAdvisor, resultados de
  // busca etc.) têm fotos "emprestadas" de outros sites logo no início do
  // texto — a Graph API do Instagram rejeita essas URLs com "media could not
  // be fetched" porque muitos desses hosts bloqueiam esse tipo de acesso.
  // Só a mídia arquivada no próprio Cloudinary tem garantia de ser
  // baixável, então ela tem prioridade sobre a ordem do documento; usa uma
  // fonte externa só se não houver nenhuma do Cloudinary no post.
  return found.find((m) => /res\.cloudinary\.com/.test(m.url)) || found[0];
}

function resolveMediaSource(post: Post): MediaSource | null {
  if (post.mediaItems) {
    try {
      const items: Array<{ kind?: string; urlArquivo?: string }> = JSON.parse(post.mediaItems);
      const first = items.find((item) => typeof item.urlArquivo === "string" && item.urlArquivo);
      if (first?.urlArquivo) {
        return { kind: first.kind === "video" ? "video" : "foto", url: first.urlArquivo };
      }
    } catch {
      // mediaItems malformado — segue pro próximo fallback
    }
  }

  const fromContent = extractFirstMediaFromContent(post.content);
  if (fromContent) return fromContent;

  if (post.coverImage) {
    // "Capa" é um campo genérico que às vezes guarda um vídeo do Cloudinary
    // (URL com /video/upload/ ou extensão de vídeo), não só foto.
    const isVideo = /\/video\/upload\//.test(post.coverImage) || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(post.coverImage);
    return { kind: isVideo ? "video" : "foto", url: post.coverImage };
  }

  return null;
}

// O Instagram processa o container de mídia de forma assíncrona (baixa e
// transcodifica o arquivo antes de deixar publicar — vídeo demora bem mais
// que foto). Publicar assim que o container é criado falha com "media is
// not ready for publishing" — é preciso esperar o status_code virar
// FINISHED antes de chamar media_publish.
async function waitForContainerReady(containerId: string, accessToken: string, kind: "foto" | "video"): Promise<void> {
  const statusUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${containerId}`);
  statusUrl.searchParams.set("fields", "status_code");
  statusUrl.searchParams.set("access_token", accessToken);

  const maxAttempts = kind === "video" ? 60 : 10;
  const intervalMs = kind === "video" ? 3000 : 2000;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const statusRes = await fetch(statusUrl);
    const statusData: any = await statusRes.json();

    if (statusData?.status_code === "FINISHED") return;
    if (statusData?.status_code === "ERROR") {
      throw new Error(`O Instagram falhou ao processar ${kind === "video" ? "o vídeo" : "a imagem"} para publicação.`);
    }

    await sleep(intervalMs);
  }

  throw new Error(`O Instagram demorou demais pra processar ${kind === "video" ? "o vídeo" : "a imagem"}. Tente novamente em alguns instantes.`);
}

// Publica no feed do Instagram oficial (@refugioferradura). Sempre disparado
// manualmente pelo painel admin — nunca por cron/agendamento.
export async function publishPostToInstagram(post: Post): Promise<InstagramPublishResult> {
  const accessToken = (await getInstagramToken()).token;
  const igUserId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!accessToken || !igUserId) {
    throw new Error("Instagram não está configurado neste ambiente (faltam INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ID).");
  }
  const source = resolveMediaSource(post);
  if (!source) {
    throw new Error("Este post não tem nenhuma foto ou vídeo aprovado pra publicar no Instagram.");
  }

  const caption = await generateInstagramCaption(post);

  const parceiro = parceiroDoConteudo(post.content);
  const containerUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media`);
  marcarEConvidar(containerUrl, parceiro, { marcar: true, convidar: true, posicao: source.kind !== "video" });
  if (source.kind === "video") {
    // media_type=REELS é obrigatório pro Instagram aceitar video_url neste
    // endpoint — vídeo publicado sem isso é rejeitado.
    containerUrl.searchParams.set("media_type", "REELS");
    containerUrl.searchParams.set("video_url", await aplicarMarca(source.url, "vertical", parceiro));
  } else {
    // A Meta pode aceitar HEIC e ainda publicar um quadro preto. A conversão
    // acontece antes do envio, inclusive para posts antigos criados no editor.
    const safeImageUrl = await makeInstagramSafeImage(source.url, post.id);
    containerUrl.searchParams.set("image_url", await aplicarMarca(safeImageUrl, "feed", parceiro));
  }
  containerUrl.searchParams.set("caption", comFecho(caption));
  containerUrl.searchParams.set("access_token", accessToken);

  const containerRes = await fetch(containerUrl, { method: "POST" });
  const containerData: any = await containerRes.json();
  if (!containerRes.ok || !containerData?.id) {
    logger.error(
      { status: containerRes.status, data: containerData, postId: post.id, mediaKind: source.kind },
      "Falha ao criar container de mídia no Instagram",
    );
    throw new Error(
      containerData?.error?.error_user_msg || containerData?.error?.message || "Falha ao preparar a publicação no Instagram.",
    );
  }

  await waitForContainerReady(containerData.id, accessToken, source.kind);

  const publishUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media_publish`);
  publishUrl.searchParams.set("creation_id", containerData.id);
  publishUrl.searchParams.set("access_token", accessToken);

  const publishRes = await fetch(publishUrl, { method: "POST" });
  const publishData: any = await publishRes.json();
  if (!publishRes.ok || !publishData?.id) {
    logger.error(
      { status: publishRes.status, data: publishData, postId: post.id },
      "Falha ao publicar mídia no Instagram",
    );
    throw new Error(
      publishData?.error?.error_user_msg || publishData?.error?.message || "Falha ao publicar no Instagram.",
    );
  }

  const permalink = await fetchPermalink(publishData.id, accessToken);
  logger.info({ postId: post.id, mediaId: publishData.id, permalink }, "Post publicado no Instagram");

  return { mediaId: publishData.id, caption, permalink };
}

// Publica um CARROSSEL de fotos (2 a 10) no feed do Instagram oficial. Cada
// imagem vira um container "item de carrossel"; depois cria-se o container do
// carrossel com a legenda e publica. As imagens devem ser JPEG públicas; o
// Instagram recorta todas para a proporção da 1ª. Não altera o fluxo de
// publicação de uma mídia só (publishPostToInstagram).
export async function publishCarouselToInstagram(imageUrls: string[], caption: string, parceiro: string | null = null): Promise<InstagramPublishResult> {
  const accessToken = (await getInstagramToken()).token;
  const igUserId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!accessToken || !igUserId) {
    throw new Error("Instagram não está configurado neste ambiente (faltam INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ID).");
  }
  if (imageUrls.length < 2 || imageUrls.length > 10) {
    throw new Error("Um carrossel precisa de 2 a 10 imagens.");
  }

  // Cada item pode ser foto (JPEG) ou vídeo (MP4); o Instagram aceita os dois misturados no carrossel.
  // Todos os itens são criados de uma vez e processados em paralelo (vídeos demoram; em fila o
  // total estourava o tempo). Depois espera cada um ficar pronto, na ordem dos slides.
  const criar = async (imageUrl: string): Promise<{ id: string; ehVideo: boolean }> => {
    const ehVideo = /\.mp4(\?|$)/i.test(imageUrl);
    const itemUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media`);
    if (ehVideo) {
      itemUrl.searchParams.set("media_type", "VIDEO");
      itemUrl.searchParams.set("video_url", imageUrl);
    } else {
      itemUrl.searchParams.set("image_url", imageUrl);
    }
    if (!ehVideo) marcarEConvidar(itemUrl, parceiro, { marcar: true, posicao: true });
    itemUrl.searchParams.set("is_carousel_item", "true");
    itemUrl.searchParams.set("access_token", accessToken);
    const itemRes = await fetch(itemUrl, { method: "POST" });
    const itemData: any = await itemRes.json();
    if (!itemRes.ok || !itemData?.id) {
      logger.error({ status: itemRes.status, data: itemData, imageUrl }, "Falha ao criar item do carrossel no Instagram");
      throw new Error(itemData?.error?.error_user_msg || itemData?.error?.message || "Falha ao preparar uma mídia do carrossel.");
    }
    return { id: itemData.id, ehVideo };
  };
  const itens = await Promise.all(imageUrls.map(criar));
  const children: string[] = [];
  for (const it of itens) {
    await waitForContainerReady(it.id, accessToken, it.ehVideo ? "video" : "foto");
    children.push(it.id);
  }

  const containerUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media`);
  containerUrl.searchParams.set("media_type", "CAROUSEL");
  marcarEConvidar(containerUrl, parceiro, { convidar: true });
  containerUrl.searchParams.set("children", children.join(","));
  containerUrl.searchParams.set("caption", comFecho(caption));
  containerUrl.searchParams.set("access_token", accessToken);
  const containerRes = await fetch(containerUrl, { method: "POST" });
  const containerData: any = await containerRes.json();
  if (!containerRes.ok || !containerData?.id) {
    logger.error({ status: containerRes.status, data: containerData }, "Falha ao criar container do carrossel no Instagram");
    throw new Error(containerData?.error?.error_user_msg || containerData?.error?.message || "Falha ao preparar o carrossel.");
  }
  await waitForContainerReady(containerData.id, accessToken, "foto");

  const publishUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media_publish`);
  publishUrl.searchParams.set("creation_id", containerData.id);
  publishUrl.searchParams.set("access_token", accessToken);
  const publishRes = await fetch(publishUrl, { method: "POST" });
  const publishData: any = await publishRes.json();
  if (!publishRes.ok || !publishData?.id) {
    logger.error({ status: publishRes.status, data: publishData }, "Falha ao publicar carrossel no Instagram");
    throw new Error(publishData?.error?.error_user_msg || publishData?.error?.message || "Falha ao publicar o carrossel.");
  }

  const permalink = await fetchPermalink(publishData.id, accessToken);
  logger.info({ mediaId: publishData.id, permalink, slides: imageUrls.length }, "Carrossel publicado no Instagram");
  return { mediaId: publishData.id, caption, permalink };
}

// Publica UMA foto (JPEG pública) no feed do Instagram oficial, com legenda. É o formato do post
// diário: uma foto boa, sem texto sobre a imagem, e o texto todo na legenda.
export async function publishSinglePhotoToInstagram(imageUrl: string, caption: string, parceiro: string | null = null): Promise<InstagramPublishResult> {
  const accessToken = (await getInstagramToken()).token;
  const igUserId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!accessToken || !igUserId) {
    throw new Error("Instagram não está configurado neste ambiente (faltam INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ID).");
  }
  const containerUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media`);
  containerUrl.searchParams.set("image_url", imageUrl);
  marcarEConvidar(containerUrl, parceiro, { marcar: true, convidar: true, posicao: true });
  containerUrl.searchParams.set("caption", comFecho(caption));
  containerUrl.searchParams.set("access_token", accessToken);
  const containerRes = await fetch(containerUrl, { method: "POST" });
  const containerData: any = await containerRes.json();
  if (!containerRes.ok || !containerData?.id) {
    logger.error({ status: containerRes.status, data: containerData, imageUrl }, "Falha ao criar container de foto única no Instagram");
    throw new Error(containerData?.error?.error_user_msg || containerData?.error?.message || "Falha ao preparar a foto.");
  }
  await waitForContainerReady(containerData.id, accessToken, "foto");

  const publishUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media_publish`);
  publishUrl.searchParams.set("creation_id", containerData.id);
  publishUrl.searchParams.set("access_token", accessToken);
  const publishRes = await fetch(publishUrl, { method: "POST" });
  const publishData: any = await publishRes.json();
  if (!publishRes.ok || !publishData?.id) {
    logger.error({ status: publishRes.status, data: publishData }, "Falha ao publicar foto única no Instagram");
    throw new Error(publishData?.error?.error_user_msg || publishData?.error?.message || "Falha ao publicar a foto.");
  }
  const permalink = await fetchPermalink(publishData.id, accessToken);
  logger.info({ mediaId: publishData.id, permalink }, "Foto única publicada no Instagram");
  return { mediaId: publishData.id, caption, permalink };
}

// Publica UM vídeo (MP4 público) como Reel no feed do Instagram oficial (também aparece no feed da grade).
// Vídeo demora para processar: espera o container ficar FINISHED (até ~90 s) antes de publicar. Se a
// chamada estourar o tempo, a fila reconcilia com o Instagram (recuperarPresos) antes de tentar de novo.
export async function publishReelToInstagram(videoUrl: string, caption: string, parceiro: string | null = null): Promise<InstagramPublishResult> {
  const accessToken = (await getInstagramToken()).token;
  const igUserId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!accessToken || !igUserId) {
    throw new Error("Instagram não está configurado neste ambiente (faltam INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ID).");
  }
  const containerUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media`);
  containerUrl.searchParams.set("media_type", "REELS");
  containerUrl.searchParams.set("video_url", videoUrl);
  containerUrl.searchParams.set("share_to_feed", "true");
  marcarEConvidar(containerUrl, parceiro, { marcar: true, convidar: true });
  containerUrl.searchParams.set("caption", comFecho(caption));
  containerUrl.searchParams.set("access_token", accessToken);
  const containerRes = await fetch(containerUrl, { method: "POST" });
  const containerData: any = await containerRes.json();
  if (!containerRes.ok || !containerData?.id) {
    logger.error({ status: containerRes.status, data: containerData, videoUrl }, "Falha ao criar container de Reel no Instagram");
    throw new Error(containerData?.error?.error_user_msg || containerData?.error?.message || "Falha ao preparar o Reel.");
  }
  await waitForContainerReady(containerData.id, accessToken, "video");

  const publishUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media_publish`);
  publishUrl.searchParams.set("creation_id", containerData.id);
  publishUrl.searchParams.set("access_token", accessToken);
  const publishRes = await fetch(publishUrl, { method: "POST" });
  const publishData: any = await publishRes.json();
  if (!publishRes.ok || !publishData?.id) {
    logger.error({ status: publishRes.status, data: publishData }, "Falha ao publicar Reel no Instagram");
    throw new Error(publishData?.error?.error_user_msg || publishData?.error?.message || "Falha ao publicar o Reel.");
  }
  const permalink = await fetchPermalink(publishData.id, accessToken);
  logger.info({ mediaId: publishData.id, permalink }, "Reel publicado no Instagram");
  return { mediaId: publishData.id, caption, permalink };
}

// Publica UM Story (foto JPEG ou vídeo MP4 públicos, de preferência 1080x1920) no perfil oficial.
// Story não tem legenda pela API; texto e @ já vão desenhados na própria arte.
export async function publishStoryToInstagram(mediaUrl: string, parceiro: string | null = null): Promise<InstagramPublishResult> {
  const accessToken = (await getInstagramToken()).token;
  const igUserId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!accessToken || !igUserId) {
    throw new Error("Instagram não está configurado neste ambiente (faltam INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ID).");
  }
  const ehVideo = /\.mp4(\?|$)/i.test(mediaUrl);
  const containerUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media`);
  containerUrl.searchParams.set("media_type", "STORIES");
  marcarEConvidar(containerUrl, parceiro, { marcar: true });
  containerUrl.searchParams.set(ehVideo ? "video_url" : "image_url", mediaUrl);
  containerUrl.searchParams.set("access_token", accessToken);
  const containerRes = await fetch(containerUrl, { method: "POST" });
  const containerData: any = await containerRes.json();
  if (!containerRes.ok || !containerData?.id) {
    logger.error({ status: containerRes.status, data: containerData, mediaUrl }, "Falha ao criar container de Story no Instagram");
    throw new Error(containerData?.error?.error_user_msg || containerData?.error?.message || "Falha ao preparar o Story.");
  }
  await waitForContainerReady(containerData.id, accessToken, ehVideo ? "video" : "foto");

  const publishUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media_publish`);
  publishUrl.searchParams.set("creation_id", containerData.id);
  publishUrl.searchParams.set("access_token", accessToken);
  const publishRes = await fetch(publishUrl, { method: "POST" });
  const publishData: any = await publishRes.json();
  if (!publishRes.ok || !publishData?.id) {
    logger.error({ status: publishRes.status, data: publishData }, "Falha ao publicar Story no Instagram");
    throw new Error(publishData?.error?.error_user_msg || publishData?.error?.message || "Falha ao publicar o Story.");
  }
  const permalink = await fetchPermalink(publishData.id, accessToken);
  logger.info({ mediaId: publishData.id, permalink }, "Story publicado no Instagram");
  return { mediaId: publishData.id, caption: "", permalink };
}


export interface PartnerContentToPublish {
  id: number;
  mediaUrl: string;
  mediaType: string; // "foto" | "video"
  tipoConteudo: string; // "story" | "feed" | "reel"
}

export interface PartnerForPublish {
  nomeEstabelecimento: string;
  instagramHandle: string | null;
}

// Publica um item da fila de parceiro no Instagram oficial. Sempre marca o
// parceiro (legenda pra feed/Reel, overlay visual pra Story em foto — a API
// não permite sticker de menção em Story). Disparado só pelo gatilho manual
// de teste ou, futuramente, pelo agendamento real — nunca sem o interruptor
// de automação ligado.
export async function publishPartnerContentToInstagram(
  item: PartnerContentToPublish,
  partner: PartnerForPublish,
): Promise<InstagramPublishResult> {
  const accessToken = (await getInstagramToken()).token;
  const igUserId = process.env.INSTAGRAM_BUSINESS_ID;
  if (!accessToken || !igUserId) {
    throw new Error("Instagram não está configurado neste ambiente (faltam INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_BUSINESS_ID).");
  }

  const isVideo = item.mediaType === "video";
  const handle = partner.instagramHandle;
  let mediaUrlToUse = isVideo ? item.mediaUrl : await makeInstagramSafeImage(item.mediaUrl, item.id);
  let caption: string | undefined;

  if (item.tipoConteudo !== "story") {
    caption = handle
      ? `Conteúdo de @${handle} — ${partner.nomeEstabelecimento}.\n\n📍 @${handle}`
      : partner.nomeEstabelecimento;
  }

  const containerUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media`);
  if (item.tipoConteudo === "story") {
    containerUrl.searchParams.set("media_type", "STORIES");
    containerUrl.searchParams.set(isVideo ? "video_url" : "image_url", mediaUrlToUse);
  } else if (isVideo) {
    containerUrl.searchParams.set("media_type", "REELS");
    containerUrl.searchParams.set("video_url", mediaUrlToUse);
    if (caption) containerUrl.searchParams.set("caption", comFecho(caption));
  } else {
    containerUrl.searchParams.set("image_url", mediaUrlToUse);
    if (caption) containerUrl.searchParams.set("caption", comFecho(caption));
  }
  const story = item.tipoConteudo === "story";
  const arte = await aplicarMarca(mediaUrlToUse, story || isVideo ? "vertical" : "feed", handle ?? null);
  containerUrl.searchParams.set(isVideo ? "video_url" : "image_url", arte);
  marcarEConvidar(containerUrl, handle, { marcar: true, convidar: !story, posicao: !isVideo });
  containerUrl.searchParams.set("access_token", accessToken);

  const containerRes = await fetch(containerUrl, { method: "POST" });
  const containerData: any = await containerRes.json();
  if (!containerRes.ok || !containerData?.id) {
    logger.error(
      { status: containerRes.status, data: containerData, itemId: item.id },
      "Falha ao criar container de mídia de parceiro no Instagram",
    );
    throw new Error(
      containerData?.error?.error_user_msg || containerData?.error?.message || "Falha ao preparar a publicação no Instagram.",
    );
  }

  await waitForContainerReady(containerData.id, accessToken, isVideo ? "video" : "foto");

  const publishUrl = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${igUserId}/media_publish`);
  publishUrl.searchParams.set("creation_id", containerData.id);
  publishUrl.searchParams.set("access_token", accessToken);

  const publishRes = await fetch(publishUrl, { method: "POST" });
  const publishData: any = await publishRes.json();
  if (!publishRes.ok || !publishData?.id) {
    logger.error(
      { status: publishRes.status, data: publishData, itemId: item.id },
      "Falha ao publicar mídia de parceiro no Instagram",
    );
    throw new Error(
      publishData?.error?.error_user_msg || publishData?.error?.message || "Falha ao publicar no Instagram.",
    );
  }

  const permalink = await fetchPermalink(publishData.id, accessToken);
  logger.info({ itemId: item.id, mediaId: publishData.id, permalink }, "Conteúdo de parceiro publicado no Instagram");

  return { mediaId: publishData.id, caption: caption || "", permalink };
}

async function fetchPermalink(mediaId: string, accessToken: string): Promise<string | null> {
  try {
    const url = new URL(`https://graph.instagram.com/${GRAPH_API_VERSION}/${mediaId}`);
    url.searchParams.set("fields", "permalink");
    url.searchParams.set("access_token", accessToken);
    const res = await fetch(url);
    const data: any = await res.json();
    return typeof data?.permalink === "string" ? data.permalink : null;
  } catch {
    return null;
  }
}
