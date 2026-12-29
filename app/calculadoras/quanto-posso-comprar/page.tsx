import type { Metadata } from "next";
import { Header } from "@/components/Header";
import page from "../entrada/entrada.module.css";
import { AffordabilityCalculator } from "./AffordabilityCalculator";

export const metadata: Metadata = {
  alternates: { canonical: "/calculadoras/quanto-posso-comprar" },
  title: "Quanto posso comprar? Calculadora pela renda",
  description: "Escolha o valor do imóvel e veja a renda e a entrada necessárias, ou informe sua renda e descubra até que preço procurar, em SAC ou Price.",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Quanto posso comprar?",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
  description: "Ferramenta gratuita que calcula a renda necessária para um imóvel e o preço possível para uma renda.",
};

export default function AffordabilityPage() {
  return (
    <main id="top">
      <Header />
      <section className={page.hero}>
        <div className="container">
          <nav className={page.breadcrumb} aria-label="Navegação estrutural">
            <a href="/">Início</a><span aria-hidden="true">/</span><a href="/#calculadoras">Calculadoras</a><span aria-hidden="true">/</span><strong>Quanto posso comprar</strong>
          </nav>
          <div className={page.heroGrid}>
            <div className={page.heroCopy}>
              <span className={page.kicker}>Calculadora gratuita</span>
              <h1 data-titulo data-cota><span data-tinta>Que imóvel cabe na sua renda?</span></h1>
              <p>Comece pelo valor do imóvel que você quer e veja a renda e a entrada necessárias. Depois digite sua renda, e o valor se ajusta ao que você consegue comprar.</p>
            </div>
            <aside className={page.heroNote}>
              <span>Antes de visitar</span>
              <strong>O limite do banco não é o seu orçamento.</strong>
              <p>Use o resultado como teto de busca. Condomínio, IPTU, ITBI, registro e mudança ficam fora desta conta.</p>
            </aside>
          </div>
        </div>
      </section>

      <AffordabilityCalculator />

      <section className={page.explainer}>
        <div className={`container ${page.explainerGrid}`}>
          <div>
            <span className={page.kicker}>Como a conta funciona</span>
            <h2 data-cota><span data-tinta>Do imóvel para a renda, e de volta.</span></h2>
          </div>
          <div className={page.explainerCards}>
            <article>
              <h3>Parcela de até 30% da renda</h3>
              <p>O Banco Central informa que o comprometimento, em geral, não passa de 30% da renda. A conta aplica esse limite à primeira parcela. Cada banco faz a própria análise.</p>
            </article>
            <article>
              <h3>Entrada de 20% ou 30%</h3>
              <p>São referências para começar: 20% no imóvel novo e 30% no usado. O percentual muda com o banco, a linha de crédito e o sistema. Com uma entrada maior, a mesma renda alcança um imóvel mais caro.</p>
            </article>
            <article>
              <h3>SAC ou Price</h3>
              <p>A primeira parcela da SAC é maior para a mesma dívida, por isso exige mais renda. Na Price a renda alcança um valor maior, mas o total de juros também é maior.</p>
            </article>
          </div>
        </div>
      </section>

      <section className={page.disclaimerSection}>
        <div className="container">
          <p>Estimativa para planejamento. Não representa aprovação de crédito nem inclui TR ou outros índices de correção. Confirme renda aceita, taxa, seguros e parte financiada com a instituição financeira.</p>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </main>
  );
}
