import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import ffmpegPath from "ffmpeg-static";
import satori from "satori";
import sharp from "sharp";
import { Resvg } from "@resvg/resvg-js";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { b2PublicUrl, bucket, getB2Client } from "./b2-storage";
import { INTER_800_BASE64 } from "./fonte-marca";
import { LOGO_BRANCA_BASE64 } from "./logo-refugio-branco";

// Marca de TODOS os posts da Rota: logo do Refúgio no topo à esquerda, @refugioferradura no topo à
// direita e o @ do parceiro em destaque no centro do rodapé. Também define a marcação e o convite
// de colaborador enviados ao Instagram.
const execFileAsync = promisify(execFile);
const PROPRIO = "refugioferradura";
const RESERVADOS = new Set(["p", "reel", "reels", "stories", "explore", "tv", PROPRIO]);

export type FormatoMarca = "feed" | "vertical";

function unico(nomes: string[]): string | null {
  const set = new Set(nomes.map((n) => n.replace(/\.+$/, "").toLowerCase()).filter((n) => n && !RESERVADOS.has(n)));
  return set.size === 1 ? [...set][0] : null;
}

// Só há "parceiro do post" quando o texto cita um único perfil (matéria-guia com vários fica sem).
export const parceiroDaLegenda = (legenda: string) => unico([...legenda.matchAll(/(?<![\w.])@([A-Za-z0-9_.]{1,30})/g)].map((m) => m[1]));
export const parceiroDoConteudo = (html: string) => unico([...html.matchAll(/instagram\.com\/([A-Za-z0-9_.]{1,30})/g)].map((m) => m[1]));

export function marcarEConvidar(url: URL, parceiro: string | null | undefined, opcoes: { posicao?: boolean; marcar?: boolean; convidar?: boolean }) {
  if (!parceiro) return;
  if (opcoes.marcar) url.searchParams.set("user_tags", JSON.stringify([opcoes.posicao ? { username: parceiro, x: 0.5, y: 0.8 } : { username: parceiro }]));
  if (opcoes.convidar) url.searchParams.set("collaborators", JSON.stringify([parceiro]));
}

async function camada(largura: number, altura: number, formato: FormatoMarca, parceiro: string | null): Promise<Buffer> {
  const fonts = [{ name: "Inter", data: Buffer.from(INTER_800_BASE64, "base64"), weight: 800 as const, style: "normal" as const }];
  const topo = formato === "vertical" ? 150 : 40;
  const base = formato === "vertical" ? 340 : 40;
  const texto = (t: string, style: Record<string, unknown>) => ({ type: "div", props: { style: { display: "flex", color: "#fff", fontFamily: "Inter", ...style }, children: t } });
  const svg = await satori(
    {
      type: "div",
      props: {
        style: { display: "flex", width: "100%", height: "100%", position: "relative" },
        children: [
          texto("@" + PROPRIO, { position: "absolute", top: topo + 14, right: 40, fontSize: 28, fontWeight: 800, textShadow: "0 1px 10px rgba(0,0,0,0.85)" }),
          ...(parceiro
            ? [{
                type: "div",
                props: {
                  style: { display: "flex", position: "absolute", bottom: base, left: 0, width: largura, justifyContent: "center" },
                  children: texto("@" + parceiro, { fontSize: parceiro.length > 22 ? 36 : 46, fontWeight: 800, padding: "16px 34px", borderRadius: 50, backgroundColor: "rgba(20,40,20,0.82)" }),
                },
              }]
            : []),
        ],
      },
    } as any,
    { width: largura, height: altura, fonts },
  );
  const textos = new Resvg(svg).render().asPng();
  // Sombra suave no topo para a logo branca aparecer em foto clara.
  const sombra = Buffer.from(`<svg width="${largura}" height="${topo + 180}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const logo = await sharp(Buffer.from(LOGO_BRANCA_BASE64, "base64")).resize({ width: 320 }).png().toBuffer();
  return sharp({ create: { width: largura, height: altura, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: sombra, top: 0, left: 0 }, { input: logo, top: topo, left: 36 }, { input: textos, top: 0, left: 0 }])
    .png()
    .toBuffer();
}

async function baixar(url: string): Promise<Buffer> {
  const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`Mídia indisponível para a arte (${r.status}).`);
  return Buffer.from(await r.arrayBuffer());
}

async function marcarFoto(entrada: Buffer, formato: FormatoMarca, parceiro: string | null): Promise<Buffer> {
  const reta = await sharp(entrada).rotate().toBuffer();
  const meta = await sharp(reta).metadata();
  const largura = 1080;
  const altura = formato === "vertical" ? 1920 : Math.min(1350, Math.max(566, Math.round((1080 * (meta.height || 1080)) / (meta.width || 1080))));
  let fundo: Buffer;
  if (formato === "vertical") {
    // Story: foto inteira sobre ela mesma desfocada, sem cortar.
    const desfocada = await sharp(reta).resize(largura, altura, { fit: "cover" }).blur(30).modulate({ brightness: 0.6 }).toBuffer();
    const inteira = await sharp(reta).resize(largura, altura, { fit: "inside" }).toBuffer();
    fundo = await sharp(desfocada).composite([{ input: inteira, gravity: "centre" }]).toBuffer();
  } else {
    fundo = await sharp(reta).resize(largura, altura, { fit: "cover" }).toBuffer();
  }
  return sharp(fundo)
    .composite([{ input: await camada(largura, altura, formato, parceiro) }])
    .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
    .toBuffer();
}

async function marcarVideo(entrada: Buffer, formato: FormatoMarca, parceiro: string | null): Promise<Buffer> {
  if (!ffmpegPath) throw new Error("ffmpeg indisponível para a arte do vídeo.");
  const largura = 1080;
  const altura = formato === "vertical" ? 1920 : 1350;
  const pasta = await mkdtemp(join(tmpdir(), "marca-"));
  try {
    const [video, png, saida] = ["in.mp4", "marca.png", "out.mp4"].map((n) => join(pasta, n));
    await writeFile(video, entrada);
    await writeFile(png, await camada(largura, altura, formato, parceiro));
    await execFileAsync(
      ffmpegPath,
      ["-y", "-i", video, "-i", png, "-filter_complex",
        `[0:v]scale=${largura}:${altura}:force_original_aspect_ratio=decrease,pad=${largura}:${altura}:(ow-iw)/2:(oh-ih)/2,setsar=1[v];[v][1:v]overlay=0:0[o]`,
        "-map", "[o]", "-map", "0:a?", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-movflags", "+faststart", saida],
      { timeout: 240000, maxBuffer: 20 * 1024 * 1024 },
    );
    return await readFile(saida);
  } finally {
    await rm(pasta, { recursive: true, force: true });
  }
}

// Gera a versão com marca no B2 e devolve a URL. Falha alto: sem marca, o post não sai.
export async function aplicarMarca(url: string, formato: FormatoMarca, parceiro: string | null): Promise<string> {
  const ehVideo = /\.(mp4|mov|m4v)(\?|$)/i.test(url);
  const entrada = await baixar(url);
  const body = ehVideo ? await marcarVideo(entrada, formato, parceiro) : await marcarFoto(entrada, formato, parceiro);
  const ext = ehVideo ? "mp4" : "jpg";
  // Envio direto: uploadMediaBuffer reduziria a imagem para WebP 740px, que o Instagram recusa.
  const key = `refugio-da-ferradura/post-marca/${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`;
  await getB2Client().send(new PutObjectCommand({
    Bucket: bucket(), Key: key, Body: body, ContentType: ehVideo ? "video/mp4" : "image/jpeg",
    CacheControl: "public, max-age=31536000, immutable",
  }));
  return b2PublicUrl(key);
}
