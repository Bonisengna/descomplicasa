import type { Metadata } from "next";
import { EditorialFeed } from "@/components/EditorialFeed";
export const dynamic = "force-dynamic";
import { Header } from "@/components/Header";
import styles from "./blog.module.css";
import { mcmvArticles } from "@/lib/mcmv-articles";

export const metadata: Metadata = {
  title: "Blog",
  description: "Conteúdo prático sobre financiamento, compra de imóveis, Minha Casa Minha Vida, documentos e planejamento financeiro.",
  alternates: { canonical: "/blog" },
};

const articles = [
  ...mcmvArticles.map((article, index) => ({ category: "Minha Casa Minha Vida", date: "13 de novembro de 2026", dateTime: "2026-11-13", title: article.title, description: article.description, href: `/guias/${article.slug}`, featured: index === 0 })),
  { category:"Financiamento", date:"11 de agosto de 2026", dateTime:"2026-08-11", title:"SAC ou Price: qual é melhor no financiamento imobiliário?", description:"Veja como entrada, renda, prazo e estratégia de amortização mudam a escolha entre SAC e Price — e por que a menor parcela inicial nem sempre significa o melhor financiamento.", href:"/guias/sac-ou-price-qual-melhor", featured:true },
  { category:"Planejamento", date:"10 de agosto de 2026", dateTime:"2026-08-10", title:"Como juntar dinheiro para a entrada de um imóvel: um plano prático", description:"Descubra quanto falta, transforme a diferença em uma meta mensal e organize recursos próprios, FGTS e custos da compra sem perder o controle do orçamento.", href:"/guias/como-juntar-entrada-imovel", featured:false },
  { category:"Financiamento", date:"10 de agosto de 2026", dateTime:"2026-08-10", title:"Por que é considerada a renda bruta no financiamento imobiliário? Isso é correto?", description:"Entenda por que bancos usam a renda bruta, onde esse critério faz sentido e por que ele não basta para saber se a prestação realmente cabe no orçamento.", href:"/guias/renda-bruta-financiamento-imobiliario", featured:false },
  { category:"Financiamento", date:"10 de agosto de 2026", dateTime:"2026-08-10", title:"A inadimplência nos financiamentos imobiliários está crescendo. O que isso muda para quem vai comprar um imóvel?", description:"Os atrasos acima de 90 dias voltaram a subir nas linhas imobiliárias reguladas em 2026. Entenda os números e como financiar com mais margem de segurança.", href:"/guias/inadimplencia-financiamento-imobiliario", featured:false },
];

export default function BlogPage() {
  return (
    <main id="top">
      <Header />
      <EditorialFeed />

      <section className={styles.hero}>
        <div className="container">
          <span className={styles.kicker}>Blog DescompliCAZA</span>
          <h1 data-titulo data-cota><span data-tinta>Comprar melhor começa por entender melhor.</span></h1>
          <p>Dados, explicações e decisões práticas para quem está planejando comprar um imóvel.</p>
        </div>
      </section>

      <section className={styles.content}>
        <div className="container">
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.kicker}>Publicações</span>
              <h2 data-cota><span data-tinta>Artigos recentes</span></h2>
            </div>
            <p>Conteúdo editorial e informativo, sempre com fontes indicadas quando usamos dados de mercado.</p>
          </div>

          <div className={styles.articleGrid}>
            {articles.map((article, index) => {
              const titleId = `guide-publication-${index}`;
              return (
                <article key={article.href}>
                  <a
                    className={`${styles.publicationLink} ${article.featured ? styles.featuredCard : styles.card}`}
                    href={article.href}
                    aria-labelledby={titleId}
                  >
                    <div className={styles.visual} aria-hidden="true">
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <div />
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.meta}>
                        <span>{article.category}</span>
                        <time dateTime={article.dateTime}>{article.date}</time>
                      </div>
                      <h2 id={titleId}>{article.title}</h2>
                      <p>{article.description}</p>
                    </div>
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.toolsSection}>
        <div className={`container ${styles.toolsInner}`}>
          <div>
            <span className={styles.kicker}>Não fique só na teoria</span>
            <h2 data-cota><span data-tinta>Use as ferramentas do DescompliCAZA.</span></h2>
          </div>
          <div className={styles.toolLinks}>
            <a href="/calculadoras/entrada">Calculadora de entrada</a>
            <a href="/calculadoras/financiamento">Calculadora de financiamento</a>
            <a href="/calculadoras/amortizacao">Simulador de amortização</a>
            <a href="/calculadoras/faixa-minha-casa-minha-vida">Descobrir faixa MCMV</a>
            <a href="/checklists/documentos-mcmv">Checklist de documentos MCMV</a>
          </div>
        </div>
      </section>
    </main>
  );
}
