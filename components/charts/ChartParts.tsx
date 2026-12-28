"use client";

import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import { niceTicks, reaisCurto } from "./ChartsMath";
import styles from "./FinancingCharts.module.css";

export type Serie = { name: string; color: string; dashed?: boolean; values: number[] };

export function useSeen() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    node.dataset.state = "waiting";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      node.dataset.state = "drawn";
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      delete node.dataset.state;
    };
  }, []);
  return ref;
}

export function yearFromPointer(event: PointerEvent<HTMLElement>, count: number) {
  const box = event.currentTarget.getBoundingClientRect();
  const position = Math.floor(((event.clientX - box.left) / box.width) * count);
  return Math.min(Math.max(position, 0), count - 1);
}

export function Axis({ ticks }: { ticks: number[] }) {
  const max = ticks[ticks.length - 1];
  return (
    <div className={styles.axis} aria-hidden="true">
      {ticks.map((tick) => (
        <span key={tick} style={{ bottom: `${(tick / max) * 100}%` }}><i>{reaisCurto(tick)}</i></span>
      ))}
    </div>
  );
}

export function YearScale({ count }: { count: number }) {
  const step = count <= 10 ? 1 : count <= 20 ? 5 : 10;
  const marks = Array.from({ length: count }, (_, index) => index + 1)
    .filter((year) => year === 1 || (year % step === 0 && (count - year >= step / 2 || year === count)) || year === count);
  return (
    <div className={styles.years} aria-hidden="true">
      {marks.map((year) => (
        <span key={year} style={{ left: `${((year - 0.5) / count) * 100}%` }}>{year === 1 ? "Ano 1" : year}</span>
      ))}
    </div>
  );
}

export function LineCompare({ series: [first, second], index, onSelect, labelAt }: {
  series: [Serie, Serie]; index: number; onSelect: (index: number) => void; labelAt?: number;
}) {
  const count = first.values.length;
  const ref = useSeen();
  const ticks = niceTicks(Math.max(...first.values, ...second.values));
  const max = ticks[ticks.length - 1];
  const x = (position: number) => ((position + 0.5) / count) * 100;
  const y = (value: number) => 100 - (value / max) * 100;
  const path = ({ values }: Serie) => values.map((value, position) => `${position ? "L" : "M"}${x(position)} ${y(value)}`).join("");
  const spot = Math.min(labelAt ?? count - 1, count - 1);
  const secondAbove = second.values[spot] >= first.values[spot];

  return (
    <div ref={ref}>
      <div className={styles.frame} aria-hidden="true">
        <Axis ticks={ticks} />
        <div
          className={styles.plot}
          onPointerMove={(event) => onSelect(yearFromPointer(event, count))}
          onPointerDown={(event) => onSelect(yearFromPointer(event, count))}
        >
          <svg className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none">
            {[first, second].map((serie) => (
              <path key={serie.name} d={path(serie)} stroke={serie.color} strokeDasharray={serie.dashed ? "7 4" : undefined} />
            ))}
          </svg>
          <i className={styles.crosshair} style={{ left: `${x(index)}%` }} />
          {[first, second].map((serie) => (
            <i key={serie.name} className={styles.dot} style={{ left: `${x(index)}%`, top: `${y(serie.values[index])}%`, background: serie.color }} />
          ))}
          {[first, second].map((serie, position) => (
            <span
              key={serie.name}
              className={styles.lineLabel}
              data-above={position === 1 ? secondAbove : !secondAbove}
              data-end={spot === count - 1}
              data-long={serie.name.length > 6}
              style={{ left: `${x(spot)}%`, top: `${y(serie.values[spot])}%` }}
            >{serie.name}</span>
          ))}
        </div>
        <YearScale count={count} />
      </div>
    </div>
  );
}
