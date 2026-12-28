export type SystemType = "sac" | "price";
export type RateType = "efetiva" | "nominal";

export type ScheduleRow = {
  month: number;
  openingBalance: number;
  interest: number;
  amortization: number;
  payment: number;
  closingBalance: number;
};

export type YearRow = {
  year: number;
  /** Médias mensais do ano. */
  interest: number;
  amortization: number;
  payment: number;
  /** Saldo devedor no fim do ano. */
  balance: number;
};

export type FinancingInput = {
  propertyValue: number;
  downPayment: number;
  years: number;
  annualRate: number;
  rateType: RateType;
  system: SystemType;
};

export function monthlyRateFromAnnual(annualRate: number, rateType: RateType) {
  const annual = Math.max(annualRate, 0) / 100;
  if (annual === 0) return 0;
  return rateType === "nominal" ? annual / 12 : Math.pow(1 + annual, 1 / 12) - 1;
}

export function buildSchedule(principal: number, months: number, monthlyRate: number, system: SystemType) {
  const schedule: ScheduleRow[] = [];
  if (principal <= 0) return schedule;

  const constantAmortization = principal / months;
  const pricePayment = monthlyRate === 0
    ? constantAmortization
    : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
  let balance = principal;

  for (let month = 1; month <= months; month += 1) {
    const openingBalance = balance;
    const interest = openingBalance * monthlyRate;
    const planned = system === "price" ? pricePayment - interest : constantAmortization;
    const amortization = month === months ? openingBalance : Math.min(planned, openingBalance);
    balance = Math.max(openingBalance - amortization, 0);
    schedule.push({
      month,
      openingBalance,
      interest,
      amortization,
      payment: interest + amortization,
      closingBalance: balance,
    });
  }

  return schedule;
}

export function simulateFinancing({ propertyValue, downPayment, years, annualRate, rateType, system }: FinancingInput) {
  const value = Math.max(propertyValue || 0, 0);
  const entry = Math.min(Math.max(downPayment || 0, 0), value);
  const principal = Math.max(value - entry, 0);
  const months = Math.max(Math.round(years * 12), 1);
  const monthlyRate = monthlyRateFromAnnual(annualRate, rateType);
  const schedule = buildSchedule(principal, months, monthlyRate, system);
  const totalInterest = schedule.reduce((sum, row) => sum + row.interest, 0);

  return {
    value,
    entry,
    principal,
    months,
    monthlyRate,
    firstPayment: schedule[0]?.payment ?? 0,
    lastPayment: schedule.at(-1)?.payment ?? 0,
    totalInterest,
    totalPaid: principal + totalInterest,
    entryPercent: value > 0 ? (entry / value) * 100 : 0,
    financedPercent: value > 0 ? (principal / value) * 100 : 0,
    schedule,
  };
}

export type FinancingResult = ReturnType<typeof simulateFinancing>;

export function summarizeByYear(schedule: ScheduleRow[]): YearRow[] {
  const years: YearRow[] = [];
  for (let start = 0; start < schedule.length; start += 12) {
    const rows = schedule.slice(start, start + 12);
    const average = (key: "interest" | "amortization" | "payment") =>
      rows.reduce((sum, row) => sum + row[key], 0) / rows.length;
    years.push({
      year: start / 12 + 1,
      interest: average("interest"),
      amortization: average("amortization"),
      payment: average("payment"),
      balance: rows[rows.length - 1].closingBalance,
    });
  }
  return years;
}
