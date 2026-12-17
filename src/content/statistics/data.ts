/**
 * Small statistics helpers for the Statistics course question templates.
 * Kept inside the course folder so other courses are not affected.
 */
import type { Rng } from "@/lib/questions/rng";

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs: number[]) => sum(xs) / xs.length;
export const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);

export function median(xs: number[]): number {
  const s = sorted(xs);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

/**
 * Quartiles by the "median of each half" method used on most graphing calculators:
 * when n is odd, the median itself is left out of both halves.
 */
export function quartiles(xs: number[]): { q1: number; q3: number } {
  const s = sorted(xs);
  const n = s.length;
  const lower = s.slice(0, Math.floor(n / 2));
  const upper = s.slice(Math.ceil(n / 2));
  return { q1: median(lower), q3: median(upper) };
}

export function fiveNumber(xs: number[]) {
  const s = sorted(xs);
  const { q1, q3 } = quartiles(s);
  return { min: s[0], q1, med: median(s), q3, max: s[s.length - 1] };
}

/** Sample variance (divide by n - 1). */
export function variance(xs: number[]): number {
  const mu = mean(xs);
  return sum(xs.map((x) => (x - mu) ** 2)) / (xs.length - 1);
}

/** Sample standard deviation. */
export const sd = (xs: number[]) => Math.sqrt(variance(xs));

export function correlation(xs: number[], ys: number[]): number {
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < xs.length; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

/** Least-squares regression line y-hat = a + b x. */
export function lsrl(xs: number[], ys: number[]): { a: number; b: number } {
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < xs.length; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
  }
  const b = sxy / sxx;
  return { a: my - b * mx, b };
}

/** Round to a number of decimal places, without floating point noise. */
export function round(x: number, places = 1): number {
  const f = 10 ** places;
  return Math.round((x + Number.EPSILON * Math.sign(x)) * f) / f;
}

/** Data list for plain text: "4, 9, 12". */
export const list = (xs: number[]) => xs.join(", ");

/** n distinct-ish integers in [lo, hi] (repeats allowed). */
export function sample(rng: Rng, n: number, lo: number, hi: number): number[] {
  return Array.from({ length: n }, () => rng.int(lo, hi));
}

/** n distinct integers in [lo, hi]. */
export function distinct(rng: Rng, n: number, lo: number, hi: number): number[] {
  const set = new Set<number>();
  while (set.size < n) set.add(rng.int(lo, hi));
  return rng.shuffle([...set]);
}

/** Display table as LaTeX: header row plus body rows, with a rule under the header. */
export function table(header: (string | number)[], rows: (string | number)[][]): string {
  const cols = "c".repeat(header.length).split("").join("|");
  const line = (r: (string | number)[]) => r.join(" & ");
  return `\\[\\begin{array}{${cols}} ${line(header)} \\\\ \\hline ${rows.map(line).join(" \\\\ ")} \\end{array}\\]`;
}

/** Text inside a LaTeX table cell. */
export const tx = (s: string) => `\\text{${s}}`;

/** Two-column table laid out horizontally: a row of x values and a row of y values. */
export function xyTable(xLabel: string, yLabel: string, xs: number[], ys: number[]): string {
  const cols = "c|" + "c".repeat(xs.length);
  return `\\[\\begin{array}{${cols}} ${tx(xLabel)} & ${xs.join(" & ")} \\\\ \\hline ${tx(yLabel)} & ${ys.join(" & ")} \\end{array}\\]`;
}

/** Signed number for a regression equation: "24.6 - 1.8x". */
export function lineEq(a: number, b: number, x = "x", y = "\\hat{y}"): string {
  const abs = Math.abs(b) === 1 ? "" : Math.abs(b);
  return `${y} = ${a} ${b < 0 ? "-" : "+"} ${abs}${x}`;
}
