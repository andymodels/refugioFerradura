import { aplicarMarca, marcarEConvidar, type FormatoMarca } from "./instagram-marca";
import { getInstagramToken } from "./instagram-token";

// Cria o container (que expira sozinho) e NUNCA chama media_publish.
export async function ensaiarPost(url: string, formato: FormatoMarca, parceiro: string | null) {
  const arte = await aplicarMarca(url, formato, parceiro);
  const token = (await getInstagramToken()).token;
  const ehVideo = /\.mp4(\?|$)/i.test(arte);
  const c = new URL(`https://graph.instagram.com/v21.0/${process.env.INSTAGRAM_BUSINESS_ID}/media`);
  if (ehVideo) {
    c.searchParams.set("media_type", "REELS");
    c.searchParams.set("video_url", arte);
  } else {
    c.searchParams.set("image_url", arte);
  }
  c.searchParams.set("caption", "ensaio");
  marcarEConvidar(c, parceiro, { marcar: true, convidar: true, posicao: !ehVideo });
  c.searchParams.set("access_token", token ?? "");
  const r = await fetch(c, { method: "POST" });
  const d: any = await r.json();
  return { arte, aceito: r.ok && !!d?.id, erro: d?.error?.error_user_msg || d?.error?.message || null };
}
