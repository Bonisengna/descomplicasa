/** Lê um número digitado em português ou com ponto decimal. Devolve null se não houver número. */
export function parseNumber(text: string, thousands = false) {
  let clean = text.trim();
  if (!/\d/.test(clean)) return null;
  if (clean.includes(",")) clean = clean.replace(/\./g, "").replace(",", ".");
  else if (thousands && /^\d{1,3}(\.\d{3})+$/.test(clean)) clean = clean.replace(/\./g, "");
  const value = Number(clean);
  return Number.isFinite(value) ? value : null;
}
