"use client";

import { useState } from "react";
import { LineCompare } from "./ChartParts";
import { reais } from "./ChartsMath";
import styles from "./FinancingCharts.module.css";

type Row = { closingBalance: number };
type Props = { baseline: Row[]; after: Row[]; savedInterest: number };

/** Dívida no fim de cada ano; zero depois da quitação. */
function yearEnds(schedule: Row[], years: number) {
  return Array.from({ length: years }, (_, index) => schedule[Math.min((index + 1) * 12, schedule.length) - 1]?.closingBalance ?? 0);
}

export function BalanceChart({ baseline, after, savedInterest }: Props) {
  const [chosenYear, setChosenYear] = useState(5);
  const years = Math.ceil(baseline.length / 12);
  if (years === 0) return null;

  const before = yearEnds(baseline, years);
  const withExtra = yearEnds(after, years);
  const index = Math.min(chosenYear, years) - 1;
  const difference = Math.max(before[index] - withExtra[index], 0);

  return (
    <figure className={styles.panel}>
      <figcaption>
        <h2 className={styles.panelTitle} data-cota><span data-tinta>Sua dívida, ano a ano</span></h2>
        <p>No fim do ano {index + 1}, você deve {reais(difference)} a menos com os aportes. Até o fim do contrato, a economia estimada em juros é de {reais(savedInterest)}.</p>
      </figcaption>
      <label className={styles.slider}>
        <span>Escolha o ano <strong>{index + 1} de {years}</strong></span>
        <input
          type="range"
          min={1}
          max={years}
          value={index + 1}
          onChange={(event) => setChosenYear(Number(event.target.value))}
          aria-valuetext={`Ano ${index + 1}: dívida de ${reais(before[index])} sem aportes e de ${reais(withExtra[index])} com aportes`}
        />
      </label>
      <dl className={styles.readout}>
        <div><dt><i data-line="dashed" style={{ color: "var(--chart-price)" }} />Sem aportes</dt><dd>{reais(before[index])}</dd></div>
        <div><dt><i data-line style={{ color: "var(--chart-amortizacao)" }} />Com aportes</dt><dd>{reais(withExtra[index])}</dd></div>
      </dl>
      <LineCompare
        series={[
          { name: "Sem aportes", color: "var(--chart-price)", dashed: true, values: before },
          { name: "Com aportes", color: "var(--chart-amortizacao)", values: withExtra },
        ]}
        index={index}
        onSelect={(position) => setChosenYear(position + 1)}
        labelAt={Math.floor((years - 1) * 0.4)}
      />
      <p className={styles.unit}>Dívida que resta no fim de cada ano. Não inclui TR, seguros nem tarifas.</p>
    </figure>
  );
}
