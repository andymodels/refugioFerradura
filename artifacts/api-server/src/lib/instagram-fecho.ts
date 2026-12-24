// Fecho obrigatório de TODAS as legendas: levar a pessoa para o site.
const MARCA = "no site tem o guia completo da Rota";
export const FECHO =
  "🌿 No site tem o guia completo da Rota: busque por restaurante, café, passeio ou hospedagem.\n" +
  "👉 Acesse refugioferradura.com.br\n" +
  "📌 Salve este post e compartilhe com quem vai com você.";

export function comFecho(legenda: string): string {
  const texto = (legenda || "").trim();
  if (texto.toLowerCase().includes(MARCA.toLowerCase())) return texto.slice(0, 2200);
  return `${texto.slice(0, 2200 - FECHO.length - 2).trim()}\n\n${FECHO}`.trim();
}
