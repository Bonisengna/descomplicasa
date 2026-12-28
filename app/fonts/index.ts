import localFont from "next/font/local";

// Fontes servidas pelo próprio site (licença OFL, subconjunto latino).
// O Next baixa cada uma junto com a página e ajusta a fonte provisória às mesmas medidas.
// Nos títulos a provisória é feita à mão, em globals.css, porque o ajuste do Next ignora o peso 800.
const titulo = localFont({ src: "./manrope.woff2", weight: "600 800", variable: "--fonte-titulo", display: "swap", adjustFontFallback: false, fallback: ["Titulo Arial", "Titulo Roboto"] });
const texto = localFont({ src: "./inter.woff2", weight: "400 700", variable: "--fonte-texto", display: "swap" });
const marca = localFont({ src: "./dm-serif-display.woff2", weight: "400", variable: "--fonte-marca", display: "swap", adjustFontFallback: "Times New Roman" });

export const fontVariables = `${titulo.variable} ${texto.variable} ${marca.variable}`;
