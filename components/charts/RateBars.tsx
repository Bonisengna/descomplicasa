import styles from "./FinancingCharts.module.css";

type Props = { title: string; description: string; items: { label: string; value: number }[] };

const percent = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Poucos meses conhecidos: cada barra leva o próprio valor, a partir do zero. */
export function RateBars({ title, description, items }: Props) {
  const max = Math.max(...items.map((item) => item.value));
  return (
    <figure className={`${styles.panel} ${styles.inArticle}`}>
      <figcaption><h3>{title}</h3><p>{description}</p></figcaption>
      <dl className={styles.rates}>
        {items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd><i aria-hidden="true" style={{ width: `${(item.value / max) * 100}%` }} /><span>{percent.format(item.value)}%</span></dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
