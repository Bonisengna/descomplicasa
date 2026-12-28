import assert from "node:assert/strict";
import test from "node:test";
import { simulateExtraPayments } from "../lib/finance/extra-payments.ts";

const example = { balance: 250000, months: 240, annualRate: 11.5, system: "sac", strategy: "term", extra: 30000 };
const near = (actual, expected, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
const combinations = ["sac", "price"].flatMap((system) => ["term", "payment"].map((strategy) => ({ ...example, system, strategy })));

test("aporte recorrente de R$ 0 não muda o resultado", () => {
  for (const input of combinations) {
    const expected = simulateExtraPayments(input);
    for (const key of ["annual", "fgts"]) {
      assert.deepEqual(simulateExtraPayments({ ...input, [key]: { amount: 0, firstMonth: 12 } }), expected);
    }
  }
});

test("prazo após aporte único confere com a fórmula fechada", () => {
  const rate = 1.115 ** (1 / 12) - 1;
  const payment = 250000 * rate / (1 - (1 + rate) ** -240);
  assert.equal(simulateExtraPayments(example).after.length, Math.ceil(220000 / (250000 / 240)));
  assert.equal(
    simulateExtraPayments({ ...example, system: "price" }).after.length,
    Math.ceil(-Math.log(1 - 220000 * rate / payment) / Math.log(1 + rate)),
  );
});

test("aportes anuais e FGTS no SAC conferem com a conta à mão", () => {
  // Sem juros: 120 mil em 120 meses amortizam mil por mês; o aporte inicial deixa 100 mil.
  const input = { ...example, balance: 120000, months: 120, annualRate: 0, extra: 20000 };
  // A cada 12 meses saem 12 mil + 8 mil: cinco ciclos.
  const annual = simulateExtraPayments({ ...input, annual: { amount: 8000, firstMonth: 12 } });
  assert.equal(annual.after.length, 60);
  assert.equal(annual.annualTotal, 40000);
  // A cada 24 meses saem 24 mil + 6 mil: três ciclos e mais 10 meses.
  const fgts = simulateExtraPayments({ ...input, fgts: { amount: 6000, firstMonth: 24 } });
  assert.equal(fgts.after.length, 82);
  assert.equal(fgts.fgtsTotal, 18000);
});

test("mais aportes nunca aumentam o prazo nem os juros", () => {
  for (const input of combinations.filter(({ strategy }) => strategy === "term")) {
    const single = simulateExtraPayments(input);
    for (const amount of [1, 1000, 10000]) for (const key of ["annual", "fgts"]) {
      const more = simulateExtraPayments({ ...input, [key]: { amount, firstMonth: 12 } });
      assert.ok(more.after.length <= single.after.length);
      assert.ok(more.afterInterest < single.afterInterest);
    }
  }
});

test("amortizações e aportes somam a dívida, com ou sem juros", () => {
  for (const input of combinations) for (const annualRate of [0, 11.5, 30]) {
    const result = simulateExtraPayments({ ...input, annualRate, annual: { amount: 5000, firstMonth: 6 }, fgts: { amount: 9000, firstMonth: 24 } });
    const paid = result.after.reduce((sum, row) => sum + row.amortization, 0);
    near(paid + result.extra + result.annualTotal + result.fgtsTotal, 250000);
    near(result.after.at(-1).closingBalance, 0);
  }
});

test("sem aportes, a estratégia repete o contrato; quitar tudo zera as parcelas", () => {
  for (const input of combinations) {
    const same = simulateExtraPayments({ ...input, extra: 0 });
    assert.equal(same.after.length, 240);
    near(same.savedInterest, 0);
    assert.equal(simulateExtraPayments({ ...input, extra: 999999 }).after.length, 0);
  }
});
