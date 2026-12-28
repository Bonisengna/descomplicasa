const DEFAULT_SITE_URL = "https://descomplicaza.devpampa.com.br";

function normalizeSiteUrl(value: string): string {
  const url = new URL(value);

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("SITE_URL deve usar http ou https.");
  }

  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL deve conter apenas a origem, sem caminho, busca ou fragmento.");
  }

  return url.origin;
}

export const siteUrl = normalizeSiteUrl(
  process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL,
);

export function absoluteUrl(pathname = "/"): string {
  return new URL(pathname, `${siteUrl}/`).toString();
}

/** Imagem mostrada quando um link do site é compartilhado. */
export const socialImage = {
  url: "/compartilhar.png",
  width: 1200,
  height: 630,
  alt: "DescompliCAZA: vai comprar um imóvel? Calcule custos e entenda cada etapa.",
};
