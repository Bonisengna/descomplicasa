import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { siteUrl, socialImage } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";
import "./brand.css";
import "./spacing.css";
import "./motion.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DescompliCAZA | Entenda antes de comprar um imóvel",
    template: "%s | DescompliCAZA",
  },
  description:
    "Calculadoras, checklists e guias para entender custos, documentos e etapas antes de comprar um imóvel.",
  keywords: [
    "comprar imóvel",
    "financiamento imobiliário",
    "ITBI",
    "escritura de imóvel",
    "registro de imóvel",
    "checklist compra imóvel",
  ],
  openGraph: {
    title: "DescompliCAZA | Entenda antes de comprar um imóvel",
    description:
      "Calcule custos, confira documentos e entenda cada etapa da compra do imóvel.",
    type: "website",
    locale: "pt_BR",
    siteName: "DescompliCAZA",
    url: siteUrl,
    images: [socialImage],
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={fontVariables}>
      <body>
        {children}
        <Footer />
      </body>
    </html>
  );
}
