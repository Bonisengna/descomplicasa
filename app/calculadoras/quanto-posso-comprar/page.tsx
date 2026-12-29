import type { Metadata } from "next";
import { Header } from "@/components/Header";
import page from "../entrada/entrada.module.css";
import { AffordabilityCalculator } from "./AffordabilityCalculator";

export const metadata: Metadata = {
  alternates: { canonical: "/calculadoras/quanto-posso-comprar" },
  title: "Quanto posso comprar? Calculadora pela renda",
  description: "Descubra até que preço de imóvel procurar a partir da sua renda, da entrada e de outras parcelas, e veja se o que limita a compra é a renda ou a entrada.",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Quanto posso comprar?",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
  description: "Ferramenta gratuita que estima o preço de imóvel possível a partir da renda e da entrada.",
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
              <h1 data-titulo data-cota><span data-tinta>Até que preço você pode procurar?</span></h1>
              <p>Informe sua renda e a entrada. A conta mostra o preço de imóvel possível e o que está limitando a compra.</p>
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
            <h2 data-cota><span data-tinta>Vale o menor de dois limites.</span></h2>
          </div>
          <div className={page.explainerCards}>
            <article>
              <h3>Limite da renda</h3>
              <p>O Banco Central informa que o comprometimento, em geral, não passa de 30% da renda. Aqui, outras parcelas ocupam parte desse limite. Cada banco faz a própria análise.</p>
            </article>
            <article>
              <h3>Limite da entrada</h3>
              <p>O banco financia só uma parte do preço ou da avaliação do imóvel. A conta começa em 80%, um valor de partida que você deve trocar pelo da sua proposta.</p>
            </article>
            <article>
              <h3>SAC ou Price</h3>
              <p>A primeira parcela da SAC é maior para a mesma dívida, por isso a renda comporta um financiamento menor. Na Price o limite sobe, mas o total de juros também.</p>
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
