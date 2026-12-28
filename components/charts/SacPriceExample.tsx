"use client";

import { useState } from "react";
import { simulateFinancing, summarizeByYear } from "@/lib/finance/amortization";
import { LineCompare } from "./ChartParts";
import { reais } from "./ChartsMath";
import styles from "./FinancingCharts.module.css";

const example = { propertyValue: 300000, downPayment: 60000, years: 30, annualRate: 10, rateType: "efetiva" } as const;
const sac = simulateFinancing({ ...example, system: "sac" });
const price = simulateFinancing({ ...example, system: "price" });
const sacYears = summarizeByYear(sac.schedule);
const priceYears = summarizeByYear(price.schedule);

/** Exemplo fixo para os guias: a mesma conta da calculadora de financiamento. */
export function SacPriceExample() {
  const [index, setIndex] = useState(4);

  return (
    <figure className={`${styles.panel} ${styles.inArticle}`}>
      <figcaption>
        <h3>A mesma dívida nos dois sistemas</h3>
        <p>Exemplo: {reais(sac.principal)} financiados em {example.years} anos, com juros efetivos de {example.annualRate}% ao ano. No total, a SAC paga {reais(sac.totalInterest)} de juros e a Price, {reais(price.totalInterest)}.</p>
      </figcaption>
      <label className={styles.slider}>
        <span>Escolha o ano <strong>{index + 1} de {example.years}</strong></span>
        <input
          type="range"
          min={1}
          max={example.years}
          value={index + 1}
          onChange={(event) => setIndex(Number(event.target.value) - 1)}
          aria-valuetext={`Ano ${index + 1}: parcela de ${reais(sacYears[index].payment)} na SAC e de ${reais(priceYears[index].payment)} na Price`}
        />
      </label>
      <dl className={styles.readout}>
        <div><dt><i data-line style={{ color: "var(--chart-amortizacao)" }} />Parcela SAC</dt><dd>{reais(sacYears[index].payment)}</dd></div>
        <div><dt><i data-line="dashed" style={{ color: "var(--chart-price)" }} />Parcela Price</dt><dd>{reais(priceYears[index].payment)}</dd></div>
      </dl>
      <LineCompare
        series={[
          { name: "SAC", color: "var(--chart-amortizacao)", values: sacYears.map((row) => row.payment) },
          { name: "Price", color: "var(--chart-price)", dashed: true, values: priceYears.map((row) => row.payment) },
        ]}
        index={index}
        onSelect={setIndex}
      />
      <p className={styles.unit}>Parcela mensal, na média de cada ano. Não inclui TR, seguros nem tarifas.</p>
    </figure>
  );
}
