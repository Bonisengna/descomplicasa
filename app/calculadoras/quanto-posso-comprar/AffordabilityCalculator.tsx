"use client";

import { useEffect, useState } from "react";
import { reais } from "@/components/charts/ChartsMath";
import { NumberField } from "@/components/NumberField";
import { affordableValue, INCOME_SHARE, purchaseNeeds, type PurchaseTerms } from "@/lib/finance/affordability";
import { purchaseHash } from "@/lib/finance/handoff";
import page from "../entrada/entrada.module.css";
import styles from "./quanto.module.css";

const conditions = {
  novo: { name: "Novo", downShare: 20 },
  usado: { name: "Usado", downShare: 30 },
};
const systems = {
  sac: { name: "SAC", text: "A parcela começa maior e diminui" },
  price: { name: "Price", text: "A parcela calculada é constante" },
};

type State = PurchaseTerms & {
  /** Imóvel que a pessoa quer; continua guardado quando a renda ajusta o valor. */
  target: number;
  /** Zero enquanto a renda não é informada. */
  income: number;
  followsIncome: boolean;
  condition: keyof typeof conditions;
};

const initial: State = {
  target: 300000, income: 0, followsIncome: false, condition: "novo",
  downShare: conditions.novo.downShare, years: 35, annualRate: 12, system: "sac",
};
const amount = { min: 0, max: 100_000_000, rangeMessage: "Use um valor de até R$ 100 milhões.", prefix: "R$", money: true };
const storageKey = "quanto-posso-comprar";

/** Recupera o que foi digitado nesta aba, para quem volta de outra calculadora. */
function readSaved(): State | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
    const valid = saved && Object.entries(initial).every(([key, value]) => typeof saved[key] === typeof value)
      && saved.system in systems && saved.condition in conditions;
    return valid ? saved : null;
  } catch {
    return null;
  }
}

export function AffordabilityCalculator() {
  const [state, setState] = useState(initial);
  const change = (next: Partial<State>) => setState((current) => ({ ...current, ...next }));

  // Só depois da montagem, porque a página pronta no servidor não conhece os valores da aba.
  useEffect(() => {
    const saved = readSaved();
    if (saved) setState(saved);
  }, []);
  useEffect(() => {
    if (state === initial) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Sem armazenamento, a calculadora continua funcionando.
    }
  }, [state]);

  const { target, income, followsIncome, condition, downShare, years, annualRate, system } = state;
  const maxValue = affordableValue(income, state);
  const propertyValue = followsIncome ? maxValue : target;
  const { downPayment, financed, firstPayment, incomeNeeded } = purchaseNeeds(propertyValue, state);
  const other = system === "sac" ? "price" : "sac";
  const otherTerms = { ...state, system: other } as const;
  const hash = purchaseHash({ propertyValue, downPayment, years, annualRate, system });

  // O campo avisa também ao perder o foco; só uma mudança de verdade troca quem comanda o valor.
  const setTarget = (value: number) => { if (value !== propertyValue) change({ target: value, followsIncome: false }); };
  const setIncome = (value: number) => { if (value !== income) change({ income: value, followsIncome: value > 0 }); };
  const switchValue = () => {
    // No iPhone, tocar no botão não tira o foco do campo, que continuaria mostrando o texto digitado.
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
    change({ followsIncome: !followsIncome });
  };

  const parts = [
    { name: "Entrada", value: downPayment, color: "var(--chart-amortizacao)" },
    { name: "Financiamento", value: financed, color: "var(--chart-outros)" },
  ].filter((part) => part.value > 0);

  const missing = incomeNeeded - income;
  const status = income <= 0
    ? { title: "Sua renda alcança este imóvel?", text: "Digite a renda da família. O valor do imóvel se ajusta ao que cabe nela." }
    : followsIncome
      ? maxValue === target
        ? { title: "O imóvel que você escolheu é o seu limite.", text: `A primeira parcela já chega perto de ${INCOME_SHARE}% da renda.` }
        : { title: maxValue < target ? "O valor foi reduzido para caber na renda." : "Sua renda comporta um valor maior.", text: `Com ${reais(income)} de renda, o imóvel passou de ${reais(target)} para ${reais(maxValue)}.` }
      : missing > 0
        ? { title: `Faltam ${reais(missing)} de renda para este imóvel.`, text: "Você pode somar a renda de outra pessoa, dar uma entrada maior ou procurar um valor menor." }
        : { title: "Este imóvel cabe na sua renda.", text: `A primeira parcela ocupa ${Math.round((firstPayment / income) * 100)}% da renda informada.` };
  const switchLabel = income <= 0 || maxValue === target ? null
    : followsIncome ? `Voltar para ${reais(target)}` : missing > 0 ? `Ajustar para ${reais(maxValue)}` : `Ver meu limite: ${reais(maxValue)}`;

  return (
    <section className={page.calculatorSection} aria-labelledby="quanto-titulo">
      <div className="container">
        <div className={page.calculatorGrid}>
          <div className={page.formCard}>
            <div className={page.cardHeading}>
              <span>Sua compra</span>
              <h2 id="quanto-titulo">Quanto custa o imóvel que você quer?</h2>
              <p>Os valores ficam no seu navegador. O cálculo não consulta crédito nem pede cadastro.</p>
            </div>

            <div className={styles.main}>
              <NumberField {...amount} large label="Valor do imóvel" value={propertyValue} onChange={setTarget} hint={followsIncome ? "Ajustado à sua renda. Digite outro valor para comparar." : "O preço anunciado ou o valor que você imagina."} />

              <fieldset className={styles.choices}>
                <legend>O imóvel é novo ou usado?</legend>
                <div>
                  {(Object.keys(conditions) as (keyof typeof conditions)[]).map((key) => (
                    <label key={key}><input type="radio" name="condition" checked={condition === key} onChange={() => change({ condition: key, downShare: conditions[key].downShare })} /><span><strong>{conditions[key].name}</strong><small>Entrada de referência: {conditions[key].downShare}%</small></span></label>
                  ))}
                </div>
                <p>É uma referência de mercado. Confirme a entrada com o banco em que você quer financiar.</p>
              </fieldset>

              <NumberField {...amount} large label="Renda familiar bruta" value={income} onChange={setIncome} placeholder="Digite sua renda" hint={`O valor do imóvel se ajusta para a primeira parcela caber em ${INCOME_SHARE}% da renda.`} />
            </div>

            <div className={styles.terms}>
              <NumberField label="Prazo" value={years} onChange={(value) => change({ years: value })} min={1} max={35} rangeMessage="Use de 1 a 35 anos." suffix="anos" integer />
              <NumberField label="Taxa efetiva" value={annualRate} onChange={(value) => change({ annualRate: value })} min={0} max={30} rangeMessage="Use de 0% a 30%." suffix="% a.a." />
              <NumberField label="Entrada" value={downShare} onChange={(value) => change({ downShare: value })} min={0} max={90} rangeMessage="Use de 0% a 90%." suffix="%" />
            </div>
            <p className={styles.source}>Em novembro de 2026, as linhas de mercado com TR da Caixa, do Itaú e do Bradesco tinham média de 11,97% a 12,65% ao ano, segundo o <a href="https://www.bcb.gov.br/estatisticas/txjuros">Banco Central</a>. Linhas habitacionais reguladas podem custar menos. Use a taxa da sua proposta.</p>

            <fieldset className={styles.choices}>
              <legend>Sistema de amortização</legend>
              <div>
                {(Object.keys(systems) as (keyof typeof systems)[]).map((key) => (
                  <label key={key}><input type="radio" name="system" checked={system === key} onChange={() => change({ system: key })} /><span><strong>{systems[key].name}</strong><small>{systems[key].text}</small></span></label>
                ))}
              </div>
            </fieldset>

            <div className={page.helperLinks}>
              <a href="/guias/renda-bruta-financiamento-imobiliario">Entender a renda bruta</a>
              <a href="/guias/sac-ou-price-qual-melhor">Escolher entre SAC e Price</a>
            </div>
          </div>

          <aside className={page.resultCard}>
            <div aria-live="polite">
              <div className={page.resultTop}>
                <span className={page.resultLabel}>{followsIncome ? "Procure imóveis de até" : "Renda necessária"}</span>
                <strong className={page.statusPositive}>{reais(followsIncome ? propertyValue : incomeNeeded)}</strong>
                <p>{followsIncome ? `Com ${reais(income)} de renda e ${reais(downPayment)} de entrada.` : `Para comprar um imóvel de ${reais(propertyValue)} com ${reais(downPayment)} de entrada.`}</p>
              </div>

              <div className={styles.status}><strong>{status.title}</strong><p>{status.text}</p></div>
            </div>
            {switchLabel && <button type="button" className={styles.switch} onClick={switchValue}>{switchLabel}</button>}

            {propertyValue > 0 && (
              <div className={page.coverageBlock}>
                <div className={page.coverageHeader}><span>Valor do imóvel</span><strong>{reais(propertyValue)}</strong></div>
                <div className={page.progressTrack} aria-hidden="true">
                  {parts.map((part) => <span key={part.name} style={{ flexGrow: part.value, background: part.color }} />)}
                </div>
                <dl className={styles.legend}>
                  {parts.map((part) => <div key={part.name}><i style={{ background: part.color }} /><dt>{part.name}</dt><dd>{reais(part.value)}</dd></div>)}
                </dl>
              </div>
            )}

            <dl className={page.resultList}>
              <div><dt>Primeira parcela</dt><dd>{reais(firstPayment)}</dd></div>
              {followsIncome
                ? <div><dt>Limite na {systems[other].name}</dt><dd>{reais(affordableValue(income, otherTerms))}</dd></div>
                : <div><dt>Renda necessária na {systems[other].name}</dt><dd>{reais(purchaseNeeds(propertyValue, otherTerms).incomeNeeded)}</dd></div>}
            </dl>
            <p className={styles.note}>Seguros, tarifas e outras dívidas não entram nesta conta e podem reduzir o valor aprovado.</p>

            {propertyValue > 0 && (
              <div className={styles.actions}>
                <a className="button" href={`/calculadoras/financiamento${hash}`}>Simular este financiamento</a>
                <a href={`/calculadoras/itbi${hash}`}>Estimar o ITBI desta compra</a>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
