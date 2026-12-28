import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Header } from "@/components/Header";
import { simulateFinancing, summarizeByYear } from "@/lib/finance/amortization";
import { socialImage } from "@/lib/site";
import { FinancingCalculator } from "./FinancingCalculator";
import { BankSimulators } from "./BankSimulators";
import styles from "./financiamento.module.css";

// Miniatura do exemplo padrão: juros e amortização da parcela SAC, a cada dois anos.
const exampleYears = summarizeByYear(simulateFinancing({
  propertyValue: 300000, downPayment: 60000, years: 30, annualRate: 10, rateType: "efetiva", system: "sac",
}).schedule).filter((_, index) => index % 2 === 0);
const examplePeak = exampleYears[0].payment;

export const metadata: Metadata = {
  alternates: { canonical: "/calculadoras/financiamento" },
  title: "Calculadora de Financiamento Imobiliário",
  description:
    "Simule um financiamento imobiliário com entrada, prazo, taxa de juros e sistemas SAC ou Price. Veja parcelas, saldo devedor mês a mês e custo total estimados.",
  openGraph: {
    title: "Calculadora de Financiamento Imobiliário",
    description: "Compare SAC e Price e veja quanto da parcela é juros, ano a ano.",
    type: "website",
    locale: "pt_BR",
    siteName: "DescompliCAZA",
    url: "/calculadoras/financiamento",
    images: [socialImage],
  },
};

export default function FinancingPage() {
  return (
    <main>
      <Header />

      <section className={styles.hero}>
        <div className="container">
          <nav className={styles.breadcrumb} aria-label="Navegação estrutural">
            <a href="/">Início</a>
            <span aria-hidden="true">/</span>
            <a href="/#calculadoras">Calculadoras</a>
            <span aria-hidden="true">/</span>
            <strong>Financiamento</strong>
          </nav>

          <div className={styles.heroGrid}>
            <div className={styles.heroChart} aria-hidden="true">
              {exampleYears.map((row, index) => (
                <span
                  key={row.year}
                  style={{
                    height: `${(row.payment / examplePeak) * 100}%`,
                    "--juros": `${(row.interest / row.payment) * 100}%`,
                    "--bar-delay": `${300 + index * 70}ms`,
                  } as CSSProperties}
                />
              ))}
            </div>

            <div>
              <span className={styles.kicker}>Calculadora gratuita</span>
              <h1 data-titulo data-cota><span data-tinta>Simule seu financiamento imobiliário.</span></h1>
              <p>
                Informe o valor do imóvel, a entrada, o prazo e a taxa de juros para ter uma estimativa das parcelas, dos juros e da evolução do saldo devedor.
              </p>
            </div>

            <aside className={styles.heroNote}>
              <strong>Estimativa, não proposta bancária.</strong>
              <p>
                O resultado não inclui seguros, tarifas, TR, CET, avaliação do imóvel ou outras cobranças que podem existir no contrato real.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <FinancingCalculator />

      <BankSimulators />

      <section className={styles.explainer}>
        <div className="container">
          <div className={styles.explainerGrid}>
            <div>
              <span className={styles.kicker}>Entenda a simulação</span>
              <h2 data-cota><span data-tinta>SAC ou Price: qual a diferença?</span></h2>
            </div>
            <div className={styles.explainerCards}>
              <article>
                <h3>SAC</h3>
                <p>
                  A amortização do saldo devedor é constante. As parcelas começam maiores e diminuem ao longo do tempo.
                </p>
              </article>
              <article>
                <h3>Price</h3>
                <p>
                  A prestação calculada permanece constante nesta simulação, enquanto a proporção entre juros e amortização muda ao longo do prazo.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.disclaimerSection}>
        <div className="container">
          <p>
            Esta calculadora tem finalidade exclusivamente informativa. Instituições financeiras podem utilizar critérios, taxas, seguros, indexadores, sistemas de amortização e custos adicionais diferentes. Antes de contratar, confira a proposta e o CET informado pela instituição financeira.
          </p>
        </div>
      </section>
    </main>
  );
}
