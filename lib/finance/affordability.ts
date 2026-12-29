import { monthlyRateFromAnnual, type SystemType } from "./amortization.ts";

/** Parte da renda que a primeira parcela pode ocupar, em %. */
export const INCOME_SHARE = 30;

export type PurchaseTerms = {
  /** Entrada, em % do valor do imóvel. */
  downShare: number;
  years: number;
  annualRate: number;
  system: SystemType;
};

/** Primeira parcela de cada real financiado. */
function paymentFactor({ years, annualRate, system }: PurchaseTerms) {
  const months = Math.max(Math.round(years * 12), 1);
  const rate = monthlyRateFromAnnual(annualRate, "efetiva");
  if (system === "sac" || rate === 0) return 1 / months + rate;
  return rate / (1 - Math.pow(1 + rate, -months));
}

/** Do imóvel para a renda: o que é preciso ter para comprar por este valor. */
export function purchaseNeeds(propertyValue: number, terms: PurchaseTerms) {
  const downPayment = Math.round((propertyValue * terms.downShare) / 100);
  const financed = propertyValue - downPayment;
  const firstPayment = financed * paymentFactor(terms);
  // Para cima, com folga para o erro de ponto flutuante: a renda mostrada precisa bastar.
  const incomeNeeded = Math.max(Math.ceil((firstPayment * 100) / INCOME_SHARE - 1e-6), 0);
  return { downPayment, financed, firstPayment, incomeNeeded };
}

/** Da renda para o imóvel: o maior valor que cabe, em milhares e arredondado para baixo. */
export function affordableValue(income: number, terms: PurchaseTerms) {
  const financed = (income * INCOME_SHARE) / 100 / paymentFactor(terms);
  const value = financed / (1 - terms.downShare / 100);
  return Math.max(Math.floor(value / 1000 + 1e-9) * 1000, 0);
}
