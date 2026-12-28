"use client";

import { useEffect, useRef, useState } from "react";

export function Header() {
  const [open, setOpen] = useState(false);

  const toggleRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="/" aria-label="DescompliCAZA - início" onClick={close}>
          <span className="brand-dot" aria-hidden="true" />
          <span className="brand-copy">
            <strong className="brand-wordmark" aria-label="DescompliCAZA">
              <span className="brand-descompli">Descompli</span><span className="brand-caza">CAZA</span>
            </strong>
            <small>Tudo o que você precisa entender antes de comprar um imóvel.</small>
          </span>
        </a>

        <button
          ref={toggleRef}
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="main-navigation"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav id="main-navigation" className={`main-nav ${open ? "is-open" : ""}`} aria-label="Navegação principal">
          <a href="/#calculadoras" onClick={close}>Calculadoras</a>
          <a href="/#checklists" onClick={close}>Checklists</a>
          <a href="/#guias" onClick={close}>Guias</a>
          <a href="/blog" onClick={close}>Blog</a>
          <a href="/#sobre" onClick={close}>Sobre</a>
          <a className="button button-small" href="/calculadoras/financiamento" onClick={close}>Simular financiamento</a>
        </nav>
      </div>
    </header>
    <div id="conteudo" tabIndex={-1} />
    </>
  );
}
