import assert from "node:assert/strict";
import test from "node:test";
import { simulateFinancing, summarizeByYear } from "../lib/finance/amortization.ts";
import { parseNumber } from "../lib/finance/number.ts";

const example = { propertyValue: 300000, downPayment: 60000, years: 30, annualRate: 10, rateType: "efetiva", system: "sac" };
const near = (actual, expected, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

test("SAC confere com a fórmula fechada", () => {
  const rate = 1.1 ** (1 / 12) - 1;
  const result = simulateFinancing(example);
  near(result.firstPayment, 240000 / 360 + 240000 * rate);
  near(result.lastPayment, (240000 / 360) * (1 + rate));
  near(result.totalInterest, 240000 * rate * 361 / 2);
  near(result.firstPayment, 2580.46);
});

test("Price confere com a fórmula fechada", () => {
  const rate = 1.1 ** (1 / 12) - 1;
  const payment = 240000 * rate / (1 - (1 + rate) ** -360);
  const result = simulateFinancing({ ...example, system: "price" });
  near(result.firstPayment, payment);
  near(result.lastPayment, payment);
  near(result.totalPaid, payment * 360, 0.1);
});

test("taxa nominal divide a taxa anual por 12", () => {
  const result = simulateFinancing({ ...example, rateType: "nominal" });
  near(result.monthlyRate, 0.1 / 12, 1e-12);
  near(result.firstPayment, 2666.67);
});

test("amortizações somam o principal e o saldo termina em zero", () => {
  for (const system of ["sac", "price"]) for (const annualRate of [0, 10, 30]) {
    const { schedule, principal } = simulateFinancing({ ...example, system, annualRate });
    near(sum(schedule, "amortization"), principal);
    near(schedule.at(-1).closingBalance, 0);
  }
});

test("sem valor financiado não há parcelas", () => {
  const result = simulateFinancing({ ...example, downPayment: 400000 });
  assert.equal(result.schedule.length, 0);
  assert.equal(result.totalPaid, 0);
});

test("resumo anual preserva juros, amortização e saldo", () => {
  const { schedule, totalInterest } = simulateFinancing(example);
  const years = summarizeByYear(schedule);
  assert.equal(years.length, 30);
  near(sum(years, "interest") * 12, totalInterest);
  near(years[4].balance, 200000);
});

test("campo numérico aceita ponto, vírgula e milhar", () => {
  assert.equal(parseNumber("11.5"), 11.5);
  assert.equal(parseNumber("11,5"), 11.5);
  assert.equal(parseNumber("11,"), 11);
  assert.equal(parseNumber("450.000", true), 450000);
  assert.equal(parseNumber("1.450.000,50", true), 1450000.5);
  assert.equal(parseNumber("1500.50", true), 1500.5);
  for (const empty of ["", ",", ".", "1,2,3"]) assert.equal(parseNumber(empty), null);
});
