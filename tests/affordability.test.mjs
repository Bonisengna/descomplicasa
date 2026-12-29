import assert from "node:assert/strict";
import test from "node:test";
import { affordableValue, purchaseNeeds } from "../lib/finance/affordability.ts";
import { simulateFinancing } from "../lib/finance/amortization.ts";
import { purchaseHash, readPurchaseHash } from "../lib/finance/handoff.ts";

const novo = { downShare: 20, years: 35, annualRate: 12, system: "sac" };
const usado = { ...novo, downShare: 30 };
const near = (actual, expected, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);

test("a primeira parcela é a mesma da calculadora de financiamento", () => {
  for (const system of ["sac", "price"]) for (const annualRate of [0, 12, 30]) {
    const { downPayment, firstPayment } = purchaseNeeds(300000, { ...novo, system, annualRate });
    near(simulateFinancing({ propertyValue: 300000, downPayment, years: 35, annualRate, rateType: "efetiva", system }).firstPayment, firstPayment);
  }
});

test("a entrada muda entre imóvel novo e usado", () => {
  assert.equal(purchaseNeeds(300000, novo).downPayment, 60000);
  assert.equal(purchaseNeeds(300000, usado).downPayment, 90000);
  assert.equal(purchaseNeeds(300000, novo).incomeNeeded, 9496);
  assert.equal(purchaseNeeds(300000, usado).incomeNeeded, 8309);
});

test("a renda define o maior imóvel, em milhares", () => {
  assert.equal(affordableValue(5000, novo), 157000);
  assert.equal(affordableValue(5000, { ...novo, system: "price" }), 193000);
  assert.equal(affordableValue(5000, usado), 180000);
  assert.equal(affordableValue(0, novo), 0);
  assert.equal(purchaseNeeds(0, novo).incomeNeeded, 0);
});

test("o valor sugerido cabe na renda e mais mil reais já não cabem", () => {
  for (const system of ["sac", "price"]) for (const downShare of [0, 20, 30, 90]) for (const annualRate of [0, 8, 12]) for (const income of [1518, 5000, 9496, 40000]) {
    const terms = { ...novo, system, downShare, annualRate };
    const value = affordableValue(income, terms);
    assert.ok(purchaseNeeds(value, terms).incomeNeeded <= income);
    assert.ok(purchaseNeeds(value + 1000, terms).incomeNeeded >= income);
  }
});

test("os valores chegam iguais à outra calculadora e links inválidos são ignorados", () => {
  const purchase = { propertyValue: 283000, downPayment: 60000, years: 30, annualRate: 10.5, system: "price" };
  assert.deepEqual(readPurchaseHash(purchaseHash(purchase)), purchase);
  for (const bad of ["", "#resultado", "#valor=abc&entrada=0&prazo=30&taxa=10&sistema=sac", "#valor=100&entrada=200&prazo=30&taxa=10&sistema=sac", "#valor=100000&entrada=0&prazo=99&taxa=10&sistema=sac", "#valor=100000&entrada=0&prazo=30&taxa=10&sistema=x"]) {
    assert.equal(readPurchaseHash(bad), null);
  }
});
