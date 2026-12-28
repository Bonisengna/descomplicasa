/**
 * Unidade Financeira Municipal de Porto Alegre, em reais.
 * Todo dezembro, incluir o valor do ano seguinte: https://prefeitura.poa.br/smf/unidade-financeira-municipal-ufm
 * 2027: Decreto 24.086/2026, art. 13.
 */
const portoAlegreUfm = [
  { year: 2026, value: 6.0411 },
  { year: 2027, value: 6.3208 },
];

export const firstUfmYear = portoAlegreUfm[0].year;

const yearFormat = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", year: "numeric" });

export function yearInBrazil(date = new Date()) {
  return Number(yearFormat.format(date));
}

/** Usa a UFM do ano pedido ou, se ainda não estiver na tabela, a mais recente. */
export function portoAlegreItbi(baseValue: number, financed: number, fgts: number, year: number) {
  const ufm = portoAlegreUfm.findLast((entry) => entry.year <= year) ?? portoAlegreUfm[0];
  const reducedCap = 68000 * ufm.value;
  const base = Math.max(baseValue, 0);
  const reducedBase = Math.min(Math.max(financed, 0) + Math.max(fgts, 0), reducedCap, base);
  const regularBase = base - reducedBase;
  return { tax: reducedBase * 0.005 + regularBase * 0.03, reducedBase, regularBase, reducedCap, ufmYear: ufm.year };
}
