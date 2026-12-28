"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { parseNumber } from "@/lib/finance/number";
import styles from "./NumberField.module.css";

type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  rangeMessage: string;
  prefix?: string;
  suffix?: string;
  hint?: ReactNode;
  error?: string;
  money?: boolean;
  integer?: boolean;
  large?: boolean;
  /** Campo opcional: mostra este texto quando o valor é zero e aceita ficar vazio. */
  placeholder?: string;
  children?: ReactNode;
};

/** O texto fica livre durante a digitação; os limites só são aplicados ao sair do campo. */
export function NumberField({ label, value, onChange, min, max, rangeMessage, prefix, suffix, hint, error, money = false, integer = false, large = false, placeholder, children }: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const editing = draft !== null;

  // Seleciona antes da próxima tecla; adiar isto faria o primeiro dígito digitado sumir.
  useLayoutEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const format = (number: number, useGrouping: boolean) =>
    new Intl.NumberFormat("pt-BR", { useGrouping, maximumFractionDigits: integer ? 0 : 2 }).format(number);
  const show = (grouping: boolean) => (placeholder && value === 0 ? "" : format(value, grouping));
  const typed = draft === null ? null : parseNumber(draft, money);
  const outOfRange = typed !== null && (typed < min || typed > max);
  const message = outOfRange ? rangeMessage : error;

  return (
    <div className={styles.field} data-large={large}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.shell} data-invalid={Boolean(message)}>
        {prefix && <span>{prefix}</span>}
        <input
          ref={inputRef}
          id={id}
          type="text"
          autoComplete="off"
          inputMode={integer ? "numeric" : "decimal"}
          placeholder={placeholder}
          value={draft ?? show(money)}
          aria-invalid={Boolean(message)}
          aria-describedby={message || hint ? `${id}-ajuda` : undefined}
          onFocus={() => setDraft(show(false))}
          onChange={(event) => {
            const text = event.target.value.replace(integer ? /\D/g : /[^\d.,]/g, "");
            const next = parseNumber(text, money);
            setDraft(text);
            if (next === null && placeholder) onChange(0);
            if (next !== null && next >= min && next <= max) onChange(next);
          }}
          onBlur={() => {
            if (typed !== null) onChange(Math.min(Math.max(typed, min), max));
            setDraft(null);
          }}
        />
        {suffix && <span>{suffix}</span>}
      </div>
      {children}
      {(message || hint) && (
        <small id={`${id}-ajuda`} className={message ? styles.error : undefined}>{message || hint}</small>
      )}
    </div>
  );
}
