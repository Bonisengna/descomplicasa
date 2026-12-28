"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import styles from "./PurchaseDemo.module.css";

const property = { label: "Valor do imóvel", amount: 300_000, color: undefined };
const initialCosts = [
  { label: "Entrada", amount: 60_000, color: "var(--chart-amortizacao)" },
  { label: "ITBI estimado", amount: 9_000, color: "var(--chart-juros)" },
  { label: "Escritura", amount: 2_800, color: "var(--chart-price)" },
  { label: "Registro", amount: 3_200, color: "var(--chart-outros)" },
  { label: "Outros custos", amount: 2_450, color: "var(--gray)" },
];

const costs = [property, ...initialCosts];
const total = initialCosts.reduce((sum, cost) => sum + cost.amount, 0);
const formatAmount = new Intl.NumberFormat("pt-BR");
const rowInterval = 420;
const characterInterval = 58;
const totalDelay = costs.length * rowInterval + 120;
const visibleThreshold = 0.2;

function AnimatedAmount({ amount, delay, onComplete }: { amount: number; delay: number; onComplete?: () => void }) {
  const formatted = formatAmount.format(amount);

  return (
    <>
      <span className={styles.accessibleAmount}>R$ {formatted}</span>
      <span
        aria-hidden="true"
        className={styles.amount}
        onAnimationEnd={onComplete && ((event) => {
          if (event.target === event.currentTarget.lastElementChild) onComplete();
        })}
      >
        <span className={styles.character} style={{ "--reveal-at": `${delay}ms` } as CSSProperties}>
          R${" "}
        </span>
        {Array.from(formatted, (character, index) => (
          <span
            className={styles.character}
            key={index}
            style={{ "--reveal-at": `${delay + index * characterInterval}ms` } as CSSProperties}
          >
            {character}
          </span>
        ))}
      </span>
    </>
  );
}

export function PurchaseDemo() {
  const cardRef = useRef<HTMLElement>(null);
  const finishCycleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || typeof IntersectionObserver === "undefined" || typeof matchMedia !== "function") return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (typeof motion.addEventListener !== "function") return;

    let visible = false;
    const stop = () => {
      card.dataset.reveal = "complete";
    };
    const stopWhenHidden = () => {
      if (document.hidden) stop();
    };

    finishCycleRef.current = stop;

    // Toca uma vez a cada entrada na tela, sem repetir enquanto o cartão está visível.
    const observer = new IntersectionObserver(([entry]) => {
      const nowVisible = Boolean(entry && entry.intersectionRatio >= visibleThreshold);
      if (nowVisible && !visible && !document.hidden && !motion.matches) card.dataset.reveal = "playing";
      if (!nowVisible) stop();
      visible = nowVisible;
    }, { threshold: visibleThreshold });

    stop();
    motion.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stopWhenHidden);
    observer.observe(card);

    return () => {
      stop();
      observer.disconnect();
      motion.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stopWhenHidden);
      finishCycleRef.current = null;
      delete card.dataset.reveal;
    };
  }, []);

  return (
    <section ref={cardRef} className={styles.card}>
      <h2>Quanto custa começar a compra?</h2>
      <dl className={styles.costs}>
        {costs.map(({ label, amount, color }, index) => (
          <div className={styles.row} key={label}>
            <dt>{color && <i style={{ background: color }} />}{label}</dt>
            <dd><AnimatedAmount amount={amount} delay={index * rowInterval} /></dd>
          </div>
        ))}
        <div className={styles.total}>
          <dt>Custo inicial ilustrativo</dt>
          <dd><AnimatedAmount amount={total} delay={totalDelay} onComplete={() => finishCycleRef.current?.()} /></dd>
        </div>
      </dl>
      <div className={styles.share} aria-hidden="true">
        {initialCosts.map(({ label, amount, color }) => (
          <span key={label} style={{ flexGrow: amount, background: color }} />
        ))}
      </div>
      <p className={styles.note}>Valores ilustrativos. Use as calculadoras para estimar seus custos.</p>
    </section>
  );
}
