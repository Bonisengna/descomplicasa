import { buildSchedule, monthlyRateFromAnnual, type ScheduleRow, type SystemType } from "./amortization.ts";

export type Strategy = "term" | "payment";
export type ExtraRow = ScheduleRow & { annualApplied: number; fgtsApplied: number };
/** Valor repetido a cada intervalo, a partir do mês escolhido. */
export type Recurring = { amount: number; firstMonth: number };

export type ExtraPaymentsInput = {
  balance: number;
  months: number;
  annualRate: number;
  system: SystemType;
  strategy: Strategy;
  extra: number;
  annual?: Recurring;
  fgts?: Recurring;
};

function pricePayment(balance: number, months: number, rate: number) {
  return rate === 0 ? balance / months : (balance * rate) / (1 - Math.pow(1 + rate, -months));
}

function dueAmount(recurring: Recurring | undefined, month: number, months: number, interval: number) {
  if (!recurring) return 0;
  const first = Math.max(Math.min(Math.round(recurring.firstMonth), months), 1);
  return month >= first && (month - first) % interval === 0 ? Math.max(recurring.amount, 0) : 0;
}

export function simulateExtraPayments(input: ExtraPaymentsInput) {
  const { system, strategy, annual, fgts } = input;
  const balance = Math.max(input.balance, 0);
  const months = Math.max(Math.round(input.months), 1);
  const rate = monthlyRateFromAnnual(input.annualRate, "efetiva");
  const extra = Math.min(Math.max(input.extra, 0), balance);
  const newBalance = balance - extra;
  const baseline = buildSchedule(balance, months, rate, system);

  // Para reduzir o prazo, a referência é a dívida antes do aporte: é ela que mantém a parcela do contrato.
  const contractPayment = pricePayment(balance, months, rate);
  const contractAmortization = balance / months;
  const after: ExtraRow[] = [];
  let current = newBalance;

  for (let month = 1; month <= months && current > 0.005; month += 1) {
    const openingBalance = current;
    const interest = openingBalance * rate;
    const remaining = months - month + 1;
    const planned = system === "price"
      ? (strategy === "term" ? contractPayment : pricePayment(openingBalance, remaining, rate)) - interest
      : strategy === "term" ? contractAmortization : openingBalance / remaining;
    const amortization = Math.min(Math.max(planned, 0), openingBalance);
    let closingBalance = openingBalance - amortization;
    const annualApplied = Math.min(dueAmount(annual, month, months, 12), closingBalance);
    closingBalance -= annualApplied;
    const fgtsApplied = Math.min(dueAmount(fgts, month, months, 24), closingBalance);
    closingBalance -= fgtsApplied;
    after.push({ month, openingBalance, interest, amortization, payment: interest + amortization, closingBalance, annualApplied, fgtsApplied });
    current = closingBalance;
  }

  const total = (rows: ScheduleRow[]) => rows.reduce((sum, row) => sum + row.interest, 0);
  const baselineInterest = total(baseline);
  const afterInterest = total(after);
  const baselineFirstPayment = baseline[0]?.payment ?? 0;
  const afterFirstPayment = after[0]?.payment ?? 0;

  return {
    safeBalance: balance,
    safeMonths: months,
    extra,
    newBalance,
    baseline,
    after,
    baselineInterest,
    afterInterest,
    savedInterest: Math.max(baselineInterest - afterInterest, 0),
    monthsSaved: Math.max(baseline.length - after.length, 0),
    baselineFirstPayment,
    afterFirstPayment,
    paymentReduction: Math.max(baselineFirstPayment - afterFirstPayment, 0),
    annualTotal: after.reduce((sum, row) => sum + row.annualApplied, 0),
    fgtsTotal: after.reduce((sum, row) => sum + row.fgtsApplied, 0),
  };
}
