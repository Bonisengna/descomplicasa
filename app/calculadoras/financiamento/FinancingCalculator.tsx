"use client";

import { useEffect, useMemo, useState } from "react";
import { FinancingCharts } from "@/components/charts/FinancingCharts";
import { simulateFinancing } from "@/lib/finance/amortization";
import type { RateType, SystemType } from "@/lib/finance/amortization";
import { readPurchaseHash } from "@/lib/finance/handoff";
import { NumberField } from "@/components/NumberField";
import styles from "./financiamento.module.css";
import tableStyles from "./amortization-table.module.css";

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 2,
});

const rowsPerPage = 12;

export function FinancingCalculator() {
  const [propertyValue, setPropertyValue] = useState(300000);
  const [downPayment, setDownPayment] = useState(60000);
  const [years, setYears] = useState(30);
  const [annualRate, setAnnualRate] = useState(10);
  const [rateType, setRateType] = useState<RateType>("efetiva");
  const [system, setSystem] = useState<SystemType>("sac");
  const [schedulePage, setSchedulePage] = useState(0);
  const [allColumns, setAllColumns] = useState(false);

  // Valores trazidos da calculadora "Quanto posso comprar".
  useEffect(() => {
    const purchase = readPurchaseHash(window.location.hash);
    if (!purchase) return;
    setPropertyValue(purchase.propertyValue);
    setDownPayment(purchase.downPayment);
    setYears(purchase.years);
    setAnnualRate(purchase.annualRate);
    setSystem(purchase.system);
  }, []);

  const { sac, price } = useMemo(() => {
    const input = { propertyValue, downPayment, years, annualRate, rateType };
    return {
      sac: simulateFinancing({ ...input, system: "sac" }),
      price: simulateFinancing({ ...input, system: "price" }),
    };
  }, [propertyValue, downPayment, years, annualRate, rateType]);
  const result = system === "sac" ? sac : price;

  useEffect(() => {
    setSchedulePage(0);
  }, [propertyValue, downPayment, years, annualRate, rateType, system]);

  const invalidEntry = downPayment > propertyValue;
  const paymentLabel = system === "sac" ? "Primeira parcela estimada" : "Parcela estimada";
  const pageCount = Math.max(Math.ceil(result.schedule.length / rowsPerPage), 1);
  const safePage = Math.min(schedulePage, pageCount - 1);
  const firstVisibleMonth = safePage * rowsPerPage + 1;
  const lastVisibleMonth = Math.min((safePage + 1) * rowsPerPage, result.schedule.length);
  const visibleRows = result.schedule.slice(safePage * rowsPerPage, (safePage + 1) * rowsPerPage);

  return (
    <section className={styles.calculatorSection}>
      <div className={`container ${styles.calculatorGrid}`}>
        <div className={styles.formCard}>
          <div className={styles.cardHeading}>
            <span>Dados da simulação</span>
            <strong>Preencha os valores</strong>
          </div>

          <a className={styles.quickResult} href="#resultado">
            <span>{invalidEntry ? "Resultado" : paymentLabel}</span>
            <strong>{invalidEntry ? "Revise a entrada" : money.format(result.firstPayment)}</strong>
          </a>

          <div className={styles.fieldGrid}>
            <NumberField
              label="Valor do imóvel" prefix="R$" money
              value={propertyValue} onChange={setPropertyValue}
              min={1} max={100_000_000} rangeMessage="Use um valor entre R$ 1 e R$ 100 milhões."
            />
            <NumberField
              label="Entrada" prefix="R$" money
              value={downPayment} onChange={setDownPayment}
              min={0} max={100_000_000} rangeMessage="Use um valor de até R$ 100 milhões."
              error={invalidEntry ? "A entrada não pode ser maior que o valor do imóvel." : undefined}
            />
            <NumberField
              label="Prazo" suffix="anos" integer
              value={years} onChange={setYears}
              min={1} max={35} rangeMessage="Use um prazo de 1 a 35 anos."
              hint={`${result.months} meses`}
            />
            <NumberField
              label="Taxa de juros anual" suffix="% a.a."
              value={annualRate} onChange={setAnnualRate}
              min={0} max={30} rangeMessage="Use uma taxa de 0% a 30% ao ano."
              hint="Veja na simulação do banco se a taxa é efetiva ou nominal. A parcela muda."
            >
              <fieldset className={styles.rateType} aria-label="Tipo de taxa">
                {([["efetiva", "Efetiva"], ["nominal", "Nominal"]] as const).map(([value, name]) => (
                  <label key={value}>
                    <input type="radio" name="rateType" checked={rateType === value} onChange={() => setRateType(value)} />
                    {name}
                  </label>
                ))}
              </fieldset>
            </NumberField>
          </div>

          <fieldset className={styles.systemFieldset}>
            <legend>Sistema de amortização</legend>
            <div className={styles.systemOptions}>
              <label className={system === "sac" ? styles.activeSystem : ""}>
                <input
                  type="radio"
                  name="system"
                  value="sac"
                  checked={system === "sac"}
                  onChange={() => setSystem("sac")}
                />
                <span><strong>SAC</strong><small>Parcelas decrescentes</small></span>
              </label>
              <label className={system === "price" ? styles.activeSystem : ""}>
                <input
                  type="radio"
                  name="system"
                  value="price"
                  checked={system === "price"}
                  onChange={() => setSystem("price")}
                />
                <span><strong>Price</strong><small>Parcela calculada constante</small></span>
              </label>
            </div>
          </fieldset>

          <button
            className={styles.resetButton}
            type="button"
            onClick={() => {
              setPropertyValue(300000);
              setDownPayment(60000);
              setYears(30);
              setAnnualRate(10);
              setRateType("efetiva");
              setSystem("sac");
            }}
          >
            Restaurar exemplo
          </button>
        </div>

        <aside id="resultado" className={styles.resultCard} aria-live="polite">
          <div className={styles.resultTopline}>
            <span>Resultado estimado</span>
            <strong>{system.toUpperCase()}</strong>
          </div>

          <div className={styles.primaryResult}>
            <span>{paymentLabel}</span>
            <strong key={invalidEntry ? "revisar" : result.firstPayment} data-pending={invalidEntry}>
              {invalidEntry ? "Revise a entrada" : money.format(result.firstPayment)}
            </strong>
            {invalidEntry && <small>Ela está maior que o valor do imóvel, então não há como simular.</small>}
            {!invalidEntry && system === "sac" && <small>Última parcela estimada: {money.format(result.lastPayment)}</small>}
          </div>

          {!invalidEntry && (<>
          <dl className={styles.resultList}>
            <div><dt>Valor financiado</dt><dd>{money.format(result.principal)}</dd></div>
            <div><dt>Prazo</dt><dd>{result.months} meses</dd></div>
            <div><dt>Taxa mensal usada</dt><dd>{(result.monthlyRate * 100).toFixed(3).replace(".", ",")}%</dd></div>
            <div><dt>Juros estimados no período</dt><dd>{money.format(result.totalInterest)}</dd></div>
            <div><dt>Total pago ao financiamento</dt><dd>{money.format(result.totalPaid)}</dd></div>
          </dl>

          <div className={styles.composition}>
            <div className={styles.compositionHeading}>
              <span>Composição do imóvel</span>
              <strong>{result.entryPercent.toFixed(0)}% entrada</strong>
            </div>
            <div className={styles.progress} aria-hidden="true">
              <span style={{ width: `${Math.min(result.entryPercent, 100)}%` }} />
            </div>
            <div className={styles.compositionLegend}>
              <span>Entrada: {money.format(result.entry)}</span>
              <span>Financiado: {result.financedPercent.toFixed(0)}%</span>
            </div>
          </div>

          </>)}

          <p className={styles.resultNote}>
            {rateType === "efetiva" ? "A taxa efetiva anual é convertida para a taxa mensal equivalente." : "A taxa nominal anual é dividida por 12."}{" "} O resultado não considera CET, seguros, TR, tarifas e outros custos do contrato.
          </p>
        </aside>
      </div>

      <FinancingCharts sac={sac} price={price} system={system} />

      <div className={`container ${tableStyles.scheduleSection}`}>
        <div className={tableStyles.heading}>
          <div>
            <span className={tableStyles.kicker}>Evolução do financiamento</span>
            <h2 data-cota><span data-tinta>Tabela mês a mês</span></h2>
            <p>
              Veja quanto de cada prestação corresponde a juros e amortização, e como o saldo devedor diminui ao longo do contrato.
            </p>
          </div>
          <div className={tableStyles.systemBadge}>{system.toUpperCase()}</div>
        </div>

        {result.schedule.length > 0 ? (
          <div className={tableStyles.tableCard}>
            <div className={tableStyles.tableMeta}>
              <div>
                <strong>Meses {firstVisibleMonth}–{lastVisibleMonth}</strong>
                <span>de {result.months} meses</span>
              </div>
              <span>Página {safePage + 1} de {pageCount}</span>
            </div>

            <button
              className={tableStyles.columnsButton}
              type="button"
              aria-pressed={allColumns}
              onClick={() => setAllColumns((value) => !value)}
            >
              {allColumns ? "Mostrar menos colunas" : "Ver juros e amortização"}
            </button>

            <div className={tableStyles.tableScroll} role="region" aria-label="Tabela mês a mês" tabIndex={0}>
              <table className={tableStyles.table} data-compact={!allColumns}>
                <caption className={tableStyles.srOnly}>
                  Evolução mensal do saldo devedor no sistema {system.toUpperCase()}
                </caption>
                <thead>
                  <tr>
                    <th>Mês</th>
                    <th>Saldo inicial</th>
                    <th>Juros</th>
                    <th>Amortização</th>
                    <th>Prestação</th>
                    <th>Saldo final</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => (
                    <tr key={row.month}>
                      <td><strong>{row.month}</strong></td>
                      <td>{money.format(row.openingBalance)}</td>
                      <td>{money.format(row.interest)}</td>
                      <td>{money.format(row.amortization)}</td>
                      <td>{money.format(row.payment)}</td>
                      <td>{money.format(row.closingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={tableStyles.pagination}>
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setSchedulePage((page) => Math.max(page - 1, 0))}
              >
                ← 12 meses anteriores
              </button>
              <button
                type="button"
                disabled={safePage >= pageCount - 1}
                onClick={() => setSchedulePage((page) => Math.min(page + 1, pageCount - 1))}
              >
                Próximos 12 meses →
              </button>
            </div>
          </div>
        ) : (
          <div className={tableStyles.emptyState}>
            Informe uma entrada menor que o valor do imóvel para ver os gráficos e a evolução mensal.
          </div>
        )}

        <p className={tableStyles.note}>
          A tabela usa somente o principal e a taxa informada. Em um contrato real, TR, seguros, tarifas, CET e outros encargos podem alterar parcelas e saldo devedor.
        </p>
      </div>
    </section>
  );
}
