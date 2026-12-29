import assert from "node:assert/strict";
import test from "node:test";
import { affordabilityLevers, simulateAffordability } from "../lib/finance/affordability.ts";
import { simulateFinancing } from "../lib/finance/amortization.ts";
import { purchaseHash, readPurchaseHash } from "../lib/finance/handoff.ts";

const example = { income: 8000, debts: 0, fees: 0, downPayment: 60000, commitment: 30, maxFinanced: 80, years: 30, annualRate: 10, system: "sac" };
const near = (actual, expected, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);

test("a calculadora de financiamento devolve a parcela que originou o limite", () => {
  for (const system of ["sac", "price"]) for (const annualRate of [0, 10, 30]) {
    const { byIncome } = simulateAffordability({ ...example, system, annualRate });
    near(simulateFinancing({ propertyValue: byIncome, downPayment: 0, years: 30, annualRate, rateType: "efetiva", system }).firstPayment, 2400);
  }
});

test("o preço é limitado pela renda ou pela entrada, o que for menor", () => {
  const sac = simulateAffordability(example);
  assert.equal(sac.limitedBy, "renda");
  near(sac.propertyValue, 283216, 1);
  const price = simulateAffordability({ ...example, system: "price" });
  assert.equal(price.limitedBy, "entrada");
  near(price.propertyValue, 300000);
  near(simulateAffordability({ ...example, system: "price", downPayment: 60000 + price.missingDownPayment }).principal, price.byIncome);
});

test("dívidas e seguros reduzem o limite da parcela", () => {
  assert.equal(simulateAffordability({ ...example, debts: 400 }).paymentLimit, 2000);
  near(simulateAffordability({ ...example, debts: 400 }).principal, simulateAffordability({ ...example, fees: 400 }).principal);
  assert.equal(simulateAffordability({ ...example, debts: 9000 }).propertyValue, 60000);
});

test("sem entrada só há compra se o banco financiar 100%", () => {
  assert.equal(simulateAffordability({ ...example, downPayment: 0 }).propertyValue, 0);
  near(simulateAffordability({ ...example, downPayment: 0, maxFinanced: 100 }).propertyValue, 223216, 1);
});

test("o ganho de cada mudança respeita o que está limitando a compra", () => {
  const gain = (input, label) => affordabilityLevers(input).find((lever) => lever.label.includes(label))?.gain;
  near(gain(example, "entrada"), 10000);
  assert.ok(gain(example, "renda") > 0);
  const price = { ...example, system: "price" };
  near(gain(price, "entrada"), 50000);
  near(gain(price, "renda"), 0);
  assert.equal(gain(example, "Quitar"), undefined);
  assert.equal(gain({ ...example, years: 35 }, "prazo"), undefined);
});

test("os valores chegam iguais à outra calculadora e links inválidos são ignorados", () => {
  const purchase = { propertyValue: 283000, downPayment: 60000, years: 30, annualRate: 10.5, system: "price" };
  assert.deepEqual(readPurchaseHash(purchaseHash(purchase)), purchase);
  for (const bad of ["", "#resultado", "#valor=abc&entrada=0&prazo=30&taxa=10&sistema=sac", "#valor=100&entrada=200&prazo=30&taxa=10&sistema=sac", "#valor=100000&entrada=0&prazo=99&taxa=10&sistema=sac", "#valor=100000&entrada=0&prazo=30&taxa=10&sistema=x"]) {
    assert.equal(readPurchaseHash(bad), null);
  }
});
