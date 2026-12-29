import { monthlyRateFromAnnual, type SystemType } from "./amortization.ts";

export type AffordabilityInput = {
  income: number;
  /** Outras parcelas mensais: ocupam parte do limite de comprometimento da renda. */
  debts: number;
  /** Seguros e tarifas cobrados junto com a parcela. */
  fees: number;
  downPayment: number;
  /** Parte da renda que pode ir para parcelas, em %. */
  commitment: number;
  /** Parte do preço que o banco financia, em %. */
  maxFinanced: number;
  years: number;
  annualRate: number;
  system: SystemType;
};

/** Valor financiado cuja primeira parcela é igual a `payment`. */
export function principalForPayment(payment: number, months: number, rate: number, system: SystemType) {
  if (payment <= 0) return 0;
  if (system === "sac" || rate === 0) return payment / (1 / months + rate);
  return (payment * (1 - Math.pow(1 + rate, -months))) / rate;
}

export function simulateAffordability(input: AffordabilityInput) {
  const months = Math.max(Math.round(input.years * 12), 1);
  const rate = monthlyRateFromAnnual(input.annualRate, "efetiva");
  const paymentLimit = Math.max((input.income * input.commitment) / 100 - input.debts, 0);
  const byIncome = principalForPayment(paymentLimit - input.fees, months, rate, input.system);
  const share = Math.min(input.maxFinanced, 100) / 100;
  const byDownPayment = share >= 1 ? Infinity : (input.downPayment * share) / (1 - share);
  const principal = Math.min(byIncome, byDownPayment);

  return {
    paymentLimit,
    byIncome,
    principal,
    propertyValue: principal + input.downPayment,
    limitedBy: byDownPayment < byIncome ? ("entrada" as const) : ("renda" as const),
    /** Entrada que falta para usar todo o financiamento que a renda comporta. */
    missingDownPayment: share > 0 && share < 1 ? Math.max((byIncome * (1 - share)) / share - input.downPayment, 0) : 0,
  };
}

/** Quanto cada mudança, sozinha, aumenta o preço possível. */
export function affordabilityLevers(input: AffordabilityInput) {
  const base = simulateAffordability(input).propertyValue;
  const changes: [string, Partial<AffordabilityInput>, boolean][] = [
    ["Mais R$ 10 mil de entrada", { downPayment: input.downPayment + 10000 }, true],
    ["Mais R$ 500 de renda", { income: input.income + 500 }, true],
    ["Quitar as outras parcelas", { debts: 0 }, input.debts > 0],
    ["Juros 1 ponto menores", { annualRate: input.annualRate - 1 }, input.annualRate >= 1],
    ["Mais 5 anos de prazo", { years: input.years + 5 }, input.years + 5 <= 35],
  ];
  return changes
    .filter(([, , applies]) => applies)
    .map(([label, change]) => ({ label, gain: Math.max(simulateAffordability({ ...input, ...change }).propertyValue - base, 0) }))
    .sort((a, b) => b.gain - a.gain);
}
