import type { SystemType } from "./amortization.ts";

export type Purchase = { propertyValue: number; downPayment: number; years: number; annualRate: number; system: SystemType };

/** Leva os valores para outra calculadora no fragmento da URL, que o navegador não envia ao servidor. */
export function purchaseHash({ propertyValue, downPayment, years, annualRate, system }: Purchase) {
  return `#${new URLSearchParams({ valor: String(Math.round(propertyValue)), entrada: String(Math.round(downPayment)), prazo: String(years), taxa: String(annualRate), sistema: system })}`;
}

export function readPurchaseHash(hash: string): Purchase | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const read = (name: string, min: number, max: number) => {
    const value = Number(params.get(name) || NaN);
    return value >= min && value <= max ? value : null;
  };
  const propertyValue = read("valor", 1, 100_000_000);
  const downPayment = read("entrada", 0, 100_000_000);
  const years = read("prazo", 1, 35);
  const annualRate = read("taxa", 0, 30);
  const system = params.get("sistema");
  if (propertyValue === null || downPayment === null || years === null || annualRate === null) return null;
  if (downPayment > propertyValue || (system !== "sac" && system !== "price")) return null;
  return { propertyValue, downPayment, years: Math.round(years), annualRate, system };
}
