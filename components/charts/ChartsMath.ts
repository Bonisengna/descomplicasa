export function niceTicks(max: number, count = 4) {
  if (!(max > 0)) return [0, 1];
  const rough = max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((unit) => unit * power).find((candidate) => candidate >= rough) ?? 10 * power;
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, index) => index * step);
}

const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

export const reais = (value: number) => `R$ ${integer.format(value)}`;

export function reaisCurto(value: number) {
  if (value >= 1e6) return `R$ ${decimal.format(value / 1e6)} mi`;
  if (value >= 1e4) return `R$ ${integer.format(value / 1e3)} mil`;
  return reais(value);
}
