import { reais } from "./ChartsMath";
import styles from "./FinancingCharts.module.css";

type Props = { title: string; description: string; note: string; items: { label: string; gain: number }[] };

/** Compara o efeito de mudanças independentes; as que não mudam nada continuam na lista. */
export function LeverBars({ title, description, note, items }: Props) {
  const max = Math.max(...items.map((item) => item.gain), 1);
  return (
    <figure className={styles.panel}>
      <figcaption><h2 className={styles.panelTitle} data-cota><span data-tinta>{title}</span></h2><p>{description}</p></figcaption>
      <dl className={styles.levers}>
        {items.map(({ label, gain }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {gain >= 1 && <i aria-hidden="true" style={{ width: `${(gain / max) * 100}%` }} />}
              <span>{gain >= 1 ? `+ ${reais(gain)}` : "Não muda agora"}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className={styles.unit}>{note}</p>
    </figure>
  );
}
