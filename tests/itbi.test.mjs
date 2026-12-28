import assert from "node:assert/strict";
import test from "node:test";
import { portoAlegreItbi, yearInBrazil } from "../lib/finance/itbi.ts";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} != ${expected}`);

test("o ano vira à meia-noite de Brasília", () => {
  assert.equal(yearInBrazil(new Date("2027-01-01T02:59:59Z")), 2026);
  assert.equal(yearInBrazil(new Date("2027-01-01T03:00:00Z")), 2027);
});

test("limite da alíquota reduzida segue a UFM de cada ano", () => {
  near(portoAlegreItbi(500000, 450000, 0, 2026).reducedCap, 410794.8);
  near(portoAlegreItbi(500000, 450000, 0, 2027).reducedCap, 429814.4);
  near(portoAlegreItbi(500000, 450000, 0, 2026).tax, 4730.13);
  near(portoAlegreItbi(500000, 450000, 0, 2027).tax, 4254.64);
});

test("abaixo do limite, a troca de ano não muda o imposto", () => {
  for (const year of [2026, 2027]) near(portoAlegreItbi(300000, 240000, 0, year).tax, 3000);
});

test("ano fora da tabela usa a UFM mais próxima e informa qual foi", () => {
  assert.equal(portoAlegreItbi(500000, 450000, 0, 2028).ufmYear, 2027);
  assert.equal(portoAlegreItbi(500000, 450000, 0, 2025).ufmYear, 2026);
});

test("financiamento e FGTS somados não passam do valor do imóvel", () => {
  const result = portoAlegreItbi(300000, 280000, 90000, 2027);
  assert.equal(result.reducedBase, 300000);
  assert.equal(result.regularBase, 0);
});
