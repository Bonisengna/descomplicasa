"use client";

import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { summarizeByYear } from "@/lib/finance/amortization";
import type { FinancingResult, SystemType } from "@/lib/finance/amortization";
import { Axis, LineCompare, useSeen, YearScale, yearFromPointer } from "./ChartParts";
import { niceTicks, reais } from "./ChartsMath";
import styles from "./FinancingCharts.module.css";

type Measure = "payment" | "balance";
type Props = { sac: FinancingResult; price: FinancingResult; system: SystemType };

const systemName = { sac: "SAC", price: "Price" } as const;

export function FinancingCharts({ sac, price, system }: Props) {
  const [chosenYear, setChosenYear] = useState(5);
  const [measure, setMeasure] = useState<Measure>("payment");
  const barsRef = useSeen();
  const sacYears = useMemo(() => summarizeByYear(sac.schedule), [sac]);
  const priceYears = useMemo(() => summarizeByYear(price.schedule), [price]);

  if (sacYears.length === 0) return null;

  const result = system === "sac" ? sac : price;
  const rows = system === "sac" ? sacYears : priceYears;
  const count = rows.length;
  const index = Math.min(chosenYear, count) - 1;
  const selected = rows[index];
  const select = (position: number) => setChosenYear(position + 1);
  const ticks = niceTicks(Math.max(...rows.map((row) => row.payment)));
  const max = ticks[ticks.length - 1];
  const interestShare = Math.round((selected.interest / selected.payment) * 100);
  const grandTotal = result.entry + result.totalPaid;
  const parts = [
    { name: "Entrada", amount: result.entry, color: "var(--chart-price)" },
    { name: "Valor financiado", amount: result.principal, color: "var(--chart-amortizacao)" },
    { name: "Juros", amount: result.totalInterest, color: "var(--chart-juros)" },
  ].filter((part) => part.amount > 0);

  return (
    <div className={`container ${styles.section}`}>
      <div className={styles.heading}>
        <h2 data-cota><span data-tinta>Para onde vai o seu dinheiro</span></h2>
        <p>Os gráficos usam os valores que você preencheu acima. São estimativas: não incluem TR, seguros, tarifas nem o CET do contrato.</p>
      </div>

      <div className={styles.controls}>
        <label className={styles.slider}>
          <span>Escolha o ano <strong>{index + 1} de {count}</strong></span>
          <input
            type="range"
            min={1}
            max={count}
            value={index + 1}
            onChange={(event) => setChosenYear(Number(event.target.value))}
            aria-valuetext={`Ano ${index + 1}: juros de ${reais(selected.interest)} e amortização de ${reais(selected.amortization)} por mês, em média`}
          />
        </label>
      </div>

      <div className={styles.panels}>
        <figure className={styles.panel}>
          <figcaption>
            <h3>Quanto da parcela é juros</h3>
            <p>No ano {index + 1}, {interestShare}% da parcela {systemName[system]} paga juros. O resto reduz a dívida.</p>
          </figcaption>
          <dl className={styles.readout}>
            <div><dt><i style={{ background: "var(--chart-juros)" }} />Juros</dt><dd>{reais(selected.interest)}</dd></div>
            <div><dt><i style={{ background: "var(--chart-amortizacao)" }} />Amortização</dt><dd>{reais(selected.amortization)}</dd></div>
            <div><dt>Saldo no fim do ano</dt><dd>{reais(selected.balance)}</dd></div>
          </dl>
          <div className={styles.frame} ref={barsRef} aria-hidden="true">
            <Axis ticks={ticks} />
            <div
              className={styles.plot}
              onPointerMove={(event) => select(yearFromPointer(event, count))}
              onPointerDown={(event) => select(yearFromPointer(event, count))}
            >
              <div className={styles.bars}>
                {rows.map((row, position) => (
                  <span key={row.year} data-active={position === index} style={{ "--order": position / count } as CSSProperties}>
                    <i style={{ height: `${(row.interest / max) * 100}%`, background: "var(--chart-juros)" }} />
                    <i style={{ height: `${(row.amortization / max) * 100}%`, background: "var(--chart-amortizacao)" }} />
                  </span>
                ))}
              </div>
            </div>
            <YearScale count={count} />
          </div>
          <p className={styles.unit}>Valor mensal, na média de cada ano</p>
        </figure>

        <figure className={styles.panel}>
          <figcaption>
            <h3>SAC ou Price com os seus números</h3>
            <p>{sac.totalInterest > 0
              ? "A SAC começa mais cara e cai. A Price fica igual, mas a dívida diminui mais devagar."
              : "Sem juros, a parcela e a dívida são iguais nos dois sistemas."}</p>
          </figcaption>
          <fieldset className={styles.toggle}>
            <legend>Comparar SAC e Price por</legend>
            {([["payment", "Parcela"], ["balance", "Saldo devedor"]] as const).map(([value, name]) => (
              <label key={value}>
                <input type="radio" name="medida" checked={measure === value} onChange={() => setMeasure(value)} />
                <span>{name}</span>
              </label>
            ))}
          </fieldset>
          <dl className={styles.readout}>
            <div><dt><i data-line style={{ color: "var(--chart-amortizacao)" }} />SAC, ano {index + 1}</dt><dd>{reais(sacYears[index][measure])}</dd></div>
            <div><dt><i data-line="dashed" style={{ color: "var(--chart-price)" }} />Price, ano {index + 1}</dt><dd>{reais(priceYears[index][measure])}</dd></div>
          </dl>
          <LineCompare
            series={[
              { name: "SAC", color: "var(--chart-amortizacao)", values: sacYears.map((row) => row[measure]) },
              { name: "Price", color: "var(--chart-price)", dashed: true, values: priceYears.map((row) => row[measure]) },
            ]}
            index={index}
            onSelect={select}
            labelAt={measure === "balance" ? Math.floor((count - 1) * 0.5) : undefined}
          />
          <p className={styles.unit}>{measure === "payment" ? "Valor mensal, na média de cada ano" : "Dívida que resta no fim de cada ano"}</p>
        </figure>
      </div>

      <div className={styles.totals}>
        <figure className={styles.panel}>
          <figcaption>
            <h3>Quanto o imóvel custa no fim</h3>
            <p>Somando entrada e parcelas {systemName[system]}, você paga {reais(grandTotal)} por um imóvel de {reais(result.value)}.</p>
          </figcaption>
          <div className={styles.whole} aria-hidden="true">
            {parts.map((part) => {
              const share = (part.amount / grandTotal) * 100;
              return <span key={part.name} style={{ flexGrow: part.amount, background: part.color }} data-dark={part.name === "Juros"}>{share >= 12 ? `${Math.round(share)}%` : ""}</span>;
            })}
          </div>
          <dl className={styles.legend}>
            {parts.map((part) => (
              <div key={part.name}><dt><i style={{ background: part.color }} />{part.name}</dt><dd>{reais(part.amount)}</dd></div>
            ))}
          </dl>
        </figure>

        <div className={styles.panel}>
          <table className={styles.compare}>
            <caption>O que comparar antes de escolher</caption>
            <thead><tr><td /><th scope="col">SAC</th><th scope="col">Price</th></tr></thead>
            <tbody>
              <tr><th scope="row">Primeira parcela</th><td>{reais(sac.firstPayment)}</td><td>{reais(price.firstPayment)}</td></tr>
              <tr><th scope="row">Última parcela</th><td>{reais(sac.lastPayment)}</td><td>{reais(price.lastPayment)}</td></tr>
              <tr><th scope="row">Juros no total</th><td>{reais(sac.totalInterest)}</td><td>{reais(price.totalInterest)}</td></tr>
              {count > 5 && <tr><th scope="row">Dívida após 5 anos</th><td>{reais(sacYears[4].balance)}</td><td>{reais(priceYears[4].balance)}</td></tr>}
            </tbody>
          </table>
          <p className={styles.unit}>Pagar menos juros só ajuda se a primeira parcela couber no seu orçamento. Peça ao banco o CET das duas opções.</p>
        </div>
      </div>

      <details className={styles.data}>
        <summary>Ver os dados dos gráficos em tabela</summary>
        <div role="region" aria-label="Dados dos gráficos" tabIndex={0}>
          <table>
            <caption>Valores mensais na média do ano e dívida no fim do ano</caption>
            <thead>
              <tr><th scope="col">Ano</th><th scope="col">Juros SAC</th><th scope="col">Parcela SAC</th><th scope="col">Dívida SAC</th><th scope="col">Juros Price</th><th scope="col">Parcela Price</th><th scope="col">Dívida Price</th></tr>
            </thead>
            <tbody>
              {sacYears.map((row, position) => (
                <tr key={row.year}>
                  <th scope="row">{row.year}</th>
                  <td>{reais(row.interest)}</td><td>{reais(row.payment)}</td><td>{reais(row.balance)}</td>
                  <td>{reais(priceYears[position].interest)}</td><td>{reais(priceYears[position].payment)}</td><td>{reais(priceYears[position].balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
