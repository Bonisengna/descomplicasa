"use client";

import { useMemo, useState } from "react";
import { BalanceChart } from "@/components/charts/BalanceChart";
import { NumberField } from "@/components/NumberField";
import type { SystemType } from "@/lib/finance/amortization";
import { simulateExtraPayments, type Strategy } from "@/lib/finance/extra-payments";
import styles from "./amortizacao.module.css";

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

const rowsPerPage = 12;

function formatDuration(months: number) {
  if (months <= 0) return "Sem redução de prazo";
  const years = Math.floor(months / 12);
  const remaining = months % 12;
  if (years === 0) return `${remaining} ${remaining === 1 ? "mês" : "meses"}`;
  if (remaining === 0) return `${years} ${years === 1 ? "ano" : "anos"}`;
  return `${years} ${years === 1 ? "ano" : "anos"} e ${remaining} ${remaining === 1 ? "mês" : "meses"}`;
}

export function AmortizationSimulator() {
  const [balance, setBalance] = useState(250000);
  const [remainingMonths, setRemainingMonths] = useState(300);
  const [annualRate, setAnnualRate] = useState(10);
  const [system, setSystem] = useState<SystemType>("sac");
  const [strategy, setStrategy] = useState<Strategy>("term");
  const [extraPayment, setExtraPayment] = useState(30000);
  const [annualEnabled, setAnnualEnabled] = useState(false);
  const [annualExtra, setAnnualExtra] = useState(10000);
  const [firstAnnualMonth, setFirstAnnualMonth] = useState(12);
  const [fgtsEnabled, setFgtsEnabled] = useState(false);
  const [fgtsExtra, setFgtsExtra] = useState(15000);
  const [firstFgtsMonth, setFirstFgtsMonth] = useState(24);
  const [tablePage, setTablePage] = useState(0);

  const result = useMemo(() => simulateExtraPayments({
    balance,
    months: remainingMonths,
    annualRate,
    system,
    strategy,
    extra: extraPayment,
    annual: annualEnabled ? { amount: annualExtra, firstMonth: firstAnnualMonth } : undefined,
    fgts: fgtsEnabled ? { amount: fgtsExtra, firstMonth: firstFgtsMonth } : undefined,
  }), [balance, remainingMonths, annualRate, system, strategy, extraPayment, annualEnabled, annualExtra, firstAnnualMonth, fgtsEnabled, fgtsExtra, firstFgtsMonth]);

  const sliderMax = Math.max(Math.round(result.safeBalance / 1000) * 1000, 1000);
  const pageCount = Math.max(Math.ceil(result.baseline.length / rowsPerPage), 1);
  const safePage = Math.min(tablePage, pageCount - 1);
  const start = safePage * rowsPerPage;
  const baselineRows = result.baseline.slice(start, start + rowsPerPage);

  return (
    <section className={styles.simulatorSection}>
      <div className={`container ${styles.simulatorGrid}`}>
        <div className={styles.controlsCard}>
          <div className={styles.cardHeading}><span>Seu financiamento hoje</span><h2>Monte o cenário atual.</h2></div>

          <div className={styles.fieldGrid}>
            <div className={styles.wide}><NumberField label="Saldo devedor atual" value={balance} onChange={setBalance} min={1000} max={100000000} rangeMessage="Use um valor de R$ 1.000 a R$ 100 milhões." prefix="R$" money /></div>
            <NumberField label="Prazo restante" value={remainingMonths} onChange={setRemainingMonths} min={1} max={420} rangeMessage="Use um prazo de 1 a 420 meses." suffix="meses" integer hint={formatDuration(remainingMonths)} />
            <NumberField label="Taxa anual" value={annualRate} onChange={setAnnualRate} min={0} max={30} rangeMessage="Use uma taxa de 0% a 30% ao ano." suffix="% a.a." hint="Use a taxa efetiva do contrato." />
          </div>

          <fieldset className={styles.optionFieldset}>
            <legend>Sistema de amortização</legend>
            <div className={styles.optionGrid}>
              <label className={system === "sac" ? styles.activeOption : ""}><input type="radio" name="system" checked={system === "sac"} onChange={() => setSystem("sac")} /><span><strong>SAC</strong><small>Parcelas decrescentes</small></span></label>
              <label className={system === "price" ? styles.activeOption : ""}><input type="radio" name="system" checked={system === "price"} onChange={() => setSystem("price")} /><span><strong>Price</strong><small>Parcela calculada constante</small></span></label>
            </div>
          </fieldset>

          <div className={styles.aportBlock}>
            <div className={styles.aportHeading}><div><span>Aporte extraordinário hoje</span><strong>{money.format(result.extra)}</strong></div><div className={styles.aportField}><NumberField label="Digitar valor" value={result.extra} onChange={setExtraPayment} min={0} max={result.safeBalance} rangeMessage="O aporte não pode ser maior que o saldo devedor." prefix="R$" money /></div></div>
            <input className={styles.range} type="range" min="0" max={sliderMax} step="1000" value={Math.min(result.extra, sliderMax)} onChange={(e) => setExtraPayment(Number(e.target.value))} aria-label="Aporte extraordinário hoje" />
            <div className={styles.rangeLabels}><span>R$ 0</span><span>{money.format(sliderMax)}</span></div>
          </div>

          <div className={styles.annualBlock}>
            <div className={styles.annualTitle}>
              <div><span>Aporte anual</span><strong>Use para 13º, bônus, PLR ou uma reserva que pretende aplicar uma vez por ano.</strong></div>
              <label className={styles.switchLabel}><input type="checkbox" checked={annualEnabled} onChange={(e) => { setAnnualEnabled(e.target.checked); setTablePage(0); }} /><span>{annualEnabled ? "Ativado" : "Ativar"}</span></label>
            </div>
            {annualEnabled && <><div className={styles.annualFields}><NumberField label="Valor por ano" value={annualExtra} onChange={setAnnualExtra} min={0} max={100000000} rangeMessage="Use um valor de até R$ 100 milhões." prefix="R$" money /><NumberField label="Primeiro aporte" value={Math.min(firstAnnualMonth, result.safeMonths)} onChange={setFirstAnnualMonth} min={1} max={result.safeMonths} rangeMessage={`Use um mês de 1 a ${result.safeMonths}.`} suffix="º mês" integer /></div><p>O simulador reaplica esse valor a cada 12 meses a partir do mês escolhido.</p></>}
          </div>

          <div className={styles.annualBlock}>
            <div className={styles.annualTitle}>
              <div><span>FGTS periódico</span><strong>Inclua o saldo que pretende usar para amortizar quando estiver elegível.</strong></div>
              <label className={styles.switchLabel}><input type="checkbox" checked={fgtsEnabled} onChange={(e) => { setFgtsEnabled(e.target.checked); setTablePage(0); }} /><span>{fgtsEnabled ? "Ativado" : "Ativar"}</span></label>
            </div>
            {fgtsEnabled && <><div className={styles.annualFields}><NumberField label="FGTS por utilização" value={fgtsExtra} onChange={setFgtsExtra} min={0} max={100000000} rangeMessage="Use um valor de até R$ 100 milhões." prefix="R$" money /><NumberField label="Primeira utilização" value={Math.min(firstFgtsMonth, result.safeMonths)} onChange={setFirstFgtsMonth} min={1} max={result.safeMonths} rangeMessage={`Use um mês de 1 a ${result.safeMonths}.`} suffix="º mês" integer /></div><p>Para amortização ou liquidação, o modelo reaplica o FGTS a cada 24 meses. Elegibilidade, saldo disponível e regras do contrato precisam ser confirmados antes de cada uso.</p><a href="/guias/fgts">Consultar o guia de FGTS</a></>}
          </div>

          <fieldset className={styles.optionFieldset}>
            <legend>O que você quer reduzir?</legend>
            <div className={styles.optionGrid}>
              <label className={strategy === "term" ? styles.activeOption : ""}><input type="radio" name="strategy" checked={strategy === "term"} onChange={() => { setStrategy("term"); setTablePage(0); }} /><span><strong>Reduzir prazo</strong><small>Terminar antes</small></span></label>
              <label className={strategy === "payment" ? styles.activeOption : ""}><input type="radio" name="strategy" checked={strategy === "payment"} onChange={() => { setStrategy("payment"); setTablePage(0); }} /><span><strong>Reduzir parcela</strong><small>Manter o prazo de referência</small></span></label>
            </div>
          </fieldset>
        </div>

        <aside className={styles.resultsCard} aria-live="polite">
          <div className={styles.resultHeadline}><span>Impacto estimado da estratégia</span><strong>{strategy === "term" ? formatDuration(result.monthsSaved) : money.format(result.paymentReduction)}</strong><p>{strategy === "term" ? "de financiamento a menos" : "de redução estimada na primeira parcela"}</p></div>
          <div className={styles.metricsGrid}>
            <div><span>Saldo após aporte inicial</span><strong>{money.format(result.newBalance)}</strong></div>
            <div><span>Juros economizados</span><strong>{money.format(result.savedInterest)}</strong></div>
            <div><span>Novo prazo</span><strong>{result.after.length} meses</strong></div>
            <div><span>Aportes anuais aplicados</span><strong>{money.format(result.annualTotal)}</strong></div>
            <div><span>FGTS aplicado no período</span><strong>{money.format(result.fgtsTotal)}</strong></div>
            <div><span>Nova 1ª parcela</span><strong>{money.format(result.afterFirstPayment)}</strong></div>
          </div>
          <div className={styles.timelineCompare}><div><div><span>Sem aportes</span><strong>{result.baseline.length} meses</strong></div><div className={styles.timelineTrack}><span style={{ width: "100%" }} /></div></div><div><div><span>Com estratégia</span><strong>{result.after.length} meses</strong></div><div className={styles.timelineTrack}><span className={styles.afterBar} style={{ width: `${result.baseline.length ? Math.max((result.after.length / result.baseline.length) * 100, 2) : 0}%` }} /></div></div></div>
          <dl className={styles.resultList}><div><dt>Juros futuros sem aportes</dt><dd>{money.format(result.baselineInterest)}</dd></div><div><dt>Juros futuros com estratégia</dt><dd>{money.format(result.afterInterest)}</dd></div><div><dt>Primeira parcela sem aportes</dt><dd>{money.format(result.baselineFirstPayment)}</dd></div><div><dt>Aporte aplicado hoje</dt><dd>{money.format(result.extra)}</dd></div></dl>
        </aside>
      </div>

      <div className={`container ${styles.chartSection}`}>
        <BalanceChart baseline={result.baseline} after={result.after} savedInterest={result.savedInterest} />
      </div>

      <div className={`container ${styles.tableSection}`}>
        <div className={styles.tableHeading}><div><span>Comparação mês a mês</span><h2 data-cota><span data-tinta>Veja o saldo antes e depois dos aportes.</span></h2></div><strong>{system.toUpperCase()} · {strategy === "term" ? "redução de prazo" : "redução de parcela"}</strong></div>
        <div className={styles.tableCard}>
          <div className={styles.tableScroll} role="region" aria-label="Comparação mês a mês" tabIndex={0}><table><thead><tr><th>Mês</th><th>Saldo sem aportes</th><th>Saldo com estratégia</th><th>Parcela base</th><th>Parcela simulada</th><th>Aporte anual</th><th>FGTS</th></tr></thead><tbody>{baselineRows.map((row, index) => { const afterRow = result.after[start + index]; return <tr key={row.month}><td><strong>{row.month}</strong></td><td>{money.format(row.closingBalance)}</td><td>{money.format(afterRow?.closingBalance ?? 0)}</td><td>{money.format(row.payment)}</td><td>{money.format(afterRow?.payment ?? 0)}</td><td>{money.format(afterRow?.annualApplied ?? 0)}</td><td>{money.format(afterRow?.fgtsApplied ?? 0)}</td></tr>; })}</tbody></table></div>
          <div className={styles.pagination}><button type="button" disabled={safePage === 0} onClick={() => setTablePage((page) => Math.max(page - 1, 0))}>12 meses anteriores</button><span>Página {safePage + 1} de {pageCount}</span><button type="button" disabled={safePage >= pageCount - 1} onClick={() => setTablePage((page) => Math.min(page + 1, pageCount - 1))}>Próximos 12 meses</button></div>
        </div>
      </div>
    </section>
  );
}
