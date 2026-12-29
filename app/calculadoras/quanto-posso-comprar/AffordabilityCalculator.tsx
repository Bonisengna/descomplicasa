"use client";

import { useEffect, useState } from "react";
import { LeverBars } from "@/components/charts/LeverBars";
import { reais } from "@/components/charts/ChartsMath";
import { NumberField } from "@/components/NumberField";
import { affordabilityLevers, simulateAffordability, type AffordabilityInput } from "@/lib/finance/affordability";
import { simulateFinancing } from "@/lib/finance/amortization";
import { purchaseHash } from "@/lib/finance/handoff";
import page from "../entrada/entrada.module.css";
import styles from "./quanto.module.css";

const initial: AffordabilityInput = {
  income: 8000, debts: 0, fees: 0, downPayment: 60000,
  commitment: 30, maxFinanced: 80, years: 30, annualRate: 10, system: "sac",
};
const systemName = { sac: "SAC", price: "Price" };
const amount = { min: 0, max: 100_000_000, rangeMessage: "Use um valor de até R$ 100 milhões.", prefix: "R$", money: true };

const storageKey = "quanto-posso-comprar";

/** Recupera o que foi digitado nesta aba, para quem volta de outra calculadora. */
function readSaved(): AffordabilityInput | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
    const valid = saved && Object.entries(initial).every(([key, value]) => typeof saved[key] === typeof value) && saved.system in systemName;
    return valid ? saved : null;
  } catch {
    return null;
  }
}

/** Arredonda para baixo, em milhares: é uma estimativa, e o limite não pode ser ultrapassado. */
function searchLimit(propertyValue: number, downPayment: number) {
  return Math.max(Math.floor(propertyValue / 1000 + 1e-6) * 1000, downPayment);
}

export function AffordabilityCalculator() {
  const [input, setInput] = useState(initial);
  const set = <K extends keyof AffordabilityInput>(key: K) => (value: AffordabilityInput[K]) => setInput((current) => ({ ...current, [key]: value }));

  // Só depois da montagem, porque a página pronta no servidor não conhece os valores da aba.
  useEffect(() => {
    const saved = readSaved();
    if (saved) setInput(saved);
  }, []);
  useEffect(() => {
    if (input === initial) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(input));
    } catch {
      // Sem armazenamento, a calculadora continua funcionando.
    }
  }, [input]);

  const { income, debts, fees, downPayment, years, annualRate, system } = input;
  const result = simulateAffordability(input);
  const propertyValue = searchLimit(result.propertyValue, downPayment);
  const financed = propertyValue - downPayment;
  const firstPayment = financed > 0
    ? simulateFinancing({ propertyValue, downPayment, years, annualRate, rateType: "efetiva", system }).firstPayment + fees
    : 0;
  const other = system === "sac" ? "price" : "sac";
  const otherValue = searchLimit(simulateAffordability({ ...input, system: other }).propertyValue, downPayment);
  const hash = purchaseHash({ propertyValue, downPayment, years, annualRate, system });

  const parts = [
    { name: "Parcela do imóvel", value: firstPayment, color: "var(--chart-amortizacao)" },
    { name: "Outras parcelas", value: Math.min(debts, income), color: "var(--chart-juros)" },
    { name: "Livre no mês", value: Math.max(income - firstPayment - debts, 0), color: "" },
  ].filter((part) => part.value > 0);

  const explanation = result.byIncome <= 0
    ? { title: "Não sobra espaço para a parcela.", text: "As outras parcelas e os seguros já ocupam todo o limite da renda. Hoje, o preço possível é só o valor da entrada." }
    : downPayment <= 0 && financed <= 0
      ? { title: "Falta a entrada.", text: `O banco financia só uma parte do preço. Para usar todo o financiamento que sua renda comporta, seriam ${reais(result.missingDownPayment)} de entrada.` }
      : result.limitedBy === "entrada"
        ? { title: "O que limita agora é a entrada.", text: `Sua renda comporta um financiamento maior. Com mais ${reais(result.missingDownPayment)} de entrada, você usaria todo esse limite.` }
        : { title: "O que limita agora é a renda.", text: `A parcela já chega a ${reais(result.paymentLimit)}, o máximo para a renda informada. Cada real a mais de entrada aumenta o preço em um real.` };

  return (
    <section className={page.calculatorSection} aria-labelledby="quanto-titulo">
      <div className="container">
        <div className={page.calculatorGrid}>
          <div className={page.formCard}>
            <div className={page.cardHeading}>
              <span>Seus números</span>
              <h2 id="quanto-titulo">Comece pela sua renda.</h2>
              <p>Os valores ficam no seu navegador. O cálculo não consulta crédito nem pede cadastro.</p>
            </div>

            <div className={page.fields}>
              <NumberField {...amount} label="Renda familiar bruta" value={income} onChange={set("income")} hint="Some a renda de quem vai assinar o financiamento." />
              <NumberField {...amount} label="Entrada disponível" value={downPayment} onChange={set("downPayment")} hint="Dinheiro e FGTS que podem ser usados na compra." />
              <NumberField {...amount} label="Outras parcelas por mês" value={debts} onChange={set("debts")} placeholder="Ex.: 600" hint="Carro, empréstimos e outros financiamentos." />
              <NumberField {...amount} label="Seguros e tarifas por mês" value={fees} onChange={set("fees")} placeholder="Ex.: 90" hint="Se já tiver uma simulação do banco, copie de lá." />
              <NumberField label="Limite da renda para parcelas" value={input.commitment} onChange={set("commitment")} min={1} max={50} rangeMessage="Use um limite de 1% a 50%." suffix="%" hint="Em geral, os bancos não passam de 30%." />
              <NumberField label="Parte que o banco financia" value={input.maxFinanced} onChange={set("maxFinanced")} min={1} max={100} rangeMessage="Use um valor de 1% a 100%." suffix="%" hint="Varia com o banco, a linha e o sistema. Confirme a sua." />
              <NumberField label="Prazo" value={years} onChange={set("years")} min={1} max={35} rangeMessage="Use um prazo de 1 a 35 anos." suffix="anos" integer />
              <NumberField label="Taxa anual efetiva" value={annualRate} onChange={set("annualRate")} min={0} max={30} rangeMessage="Use uma taxa de 0% a 30% ao ano." suffix="% a.a." />
            </div>

            <fieldset className={styles.systems}>
              <legend>Sistema de amortização</legend>
              <div>
                <label><input type="radio" name="system" checked={system === "sac"} onChange={() => set("system")("sac")} /><span><strong>SAC</strong><small>A parcela começa maior e diminui</small></span></label>
                <label><input type="radio" name="system" checked={system === "price"} onChange={() => set("system")("price")} /><span><strong>Price</strong><small>A parcela calculada é constante</small></span></label>
              </div>
            </fieldset>

            <div className={page.helperLinks}>
              <a href="/guias/renda-bruta-financiamento-imobiliario">Entender a renda bruta</a>
              <a href="/guias/sac-ou-price-qual-melhor">Escolher entre SAC e Price</a>
            </div>
          </div>

          <aside className={page.resultCard} aria-live="polite">
            <div className={page.resultTop}>
              <span className={page.resultLabel}>Procure imóveis de até</span>
              <strong className={page.statusPositive}>{reais(propertyValue)}</strong>
              <p>{reais(downPayment)} de entrada e {reais(financed)} de financiamento.</p>
            </div>

            <div className={page.coverageBlock}>
              <div className={page.coverageHeader}><span>Sua renda no primeiro mês</span><strong>{reais(income)}</strong></div>
              <div className={page.progressTrack} aria-hidden="true">
                {parts.map((part) => <span key={part.name} className={part.color ? undefined : page.missing} style={{ flexGrow: part.value, background: part.color || undefined }} />)}
              </div>
              <dl className={styles.legend}>
                {parts.map((part) => <div key={part.name}><i className={part.color ? undefined : page.missing} style={{ background: part.color || undefined }} /><dt>{part.name}</dt><dd>{reais(part.value)}</dd></div>)}
              </dl>
            </div>

            <div className={styles.limit}><strong>{explanation.title}</strong><p>{explanation.text}</p></div>

            <dl className={page.resultList}>
              <div><dt>Máximo da renda para esta parcela</dt><dd>{reais(result.paymentLimit)}</dd></div>
              <div><dt>Financiamento que a renda comporta</dt><dd>{reais(result.byIncome)}</dd></div>
              <div><dt>Preço possível na {systemName[other]}</dt><dd>{reais(otherValue)}</dd></div>
            </dl>

            <div className={styles.actions}>
              {financed > 0 && <a className="button" href={`/calculadoras/financiamento${hash}`}>Simular este financiamento</a>}
              {financed > 0 && <a href={`/calculadoras/itbi${hash}`}>Estimar o ITBI desta compra</a>}
            </div>
          </aside>
        </div>

        <div className={styles.levers}>
          <LeverBars
            title="O que mais aumenta seu limite"
            description="Quanto o preço possível sobe com cada mudança, uma de cada vez, mantendo o resto como está."
            note="“Não muda agora” indica que outro fator já limita a compra. Ganhos iguais indicam que, a partir dali, outro fator passa a limitar. Um prazo maior também aumenta o total de juros."
            items={affordabilityLevers(input)}
          />
        </div>
      </div>
    </section>
  );
}
