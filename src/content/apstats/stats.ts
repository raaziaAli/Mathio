/**
 * Statistics helpers for the AP Statistics question bank.
 * Kept inside the course folder so other courses can grow their own helpers
 * without merge conflicts.
 */
import type { Rng } from "@/lib/questions/rng";

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs: number[]) => sum(xs) / xs.length;

export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

/**
 * Quartiles by the method used on graphing calculators and AP exams:
 * the median of each half, leaving out the overall median when n is odd.
 */
export function quartiles(xs: number[]): { q1: number; q3: number } {
  const s = [...xs].sort((a, b) => a - b);
  const half = Math.floor(s.length / 2);
  return { q1: median(s.slice(0, half)), q3: median(s.slice(s.length - half)) };
}

export function fiveNumber(xs: number[]) {
  const { q1, q3 } = quartiles(xs);
  return { min: Math.min(...xs), q1, med: median(xs), q3, max: Math.max(...xs) };
}

/** Sample standard deviation (divide by n - 1). */
export function sd(xs: number[]): number {
  const mu = mean(xs);
  return Math.sqrt(sum(xs.map((x) => (x - mu) ** 2)) / (xs.length - 1));
}

export function correlation(xs: number[], ys: number[]): number {
  const mx = mean(xs);
  const my = mean(ys);
  const sx = sd(xs);
  const sy = sd(ys);
  return sum(xs.map((x, i) => ((x - mx) / sx) * ((ys[i] - my) / sy))) / (xs.length - 1);
}

/** Least-squares regression line ŷ = a + b·x. */
export function lsrl(xs: number[], ys: number[]): { a: number; b: number; r: number } {
  const r = correlation(xs, ys);
  const b = (r * sd(ys)) / sd(xs);
  return { a: mean(ys) - b * mean(xs), b, r };
}

/** Error function (Abramowitz and Stegun 7.1.26, error below 1.5e-7). */
function erf(x: number): number {
  const s = Math.sign(x);
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}

/** Area under the standard normal curve to the left of z. */
export function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

/** z with the given area to its left. */
export function invNorm(p: number): number {
  let lo = -8;
  let hi = 8;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (normalCdf(mid) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Round to d decimal places, as a number. */
export function round(x: number, d: number): number {
  const f = 10 ** d;
  return Math.round(x * f) / f;
}

/** Fixed decimals as text, with "-0.00" cleaned up. */
export function fixed(x: number, d: number): string {
  const s = round(x, d).toFixed(d);
  return /^-0\.?0*$/.test(s) ? s.slice(1) : s;
}

/** Normal-ish integer sample: mean mu, spread sigma, clamped to [min, max]. */
export function sample(r: Rng, n: number, mu: number, sigma: number, min = -Infinity, max = Infinity): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    // Sum of uniforms is close to normal and stays deterministic with the seeded Rng.
    const z = (r.next() + r.next() + r.next() + r.next() - 2) * Math.sqrt(3);
    out.push(Math.min(max, Math.max(min, Math.round(mu + sigma * z))));
  }
  return out;
}

/** Data list as inline-math-ready LaTeX: "12,\ 15,\ 18". */
export const list = (xs: number[]) => xs.join(",\\ ");

/**
 * A LaTeX array for a table. `rows` are already-formatted cells; plain words should be wrapped with \text{}.
 * The first row is the header and is separated by a rule.
 */
export function table(rows: Array<Array<string | number>>, align?: string): string {
  const cols = rows[0].length;
  const spec = align ?? `l|${"c".repeat(cols - 1)}`;
  const body = rows.map((row, i) => row.join(" & ") + (i === 0 ? " \\\\ \\hline" : " \\\\")).join(" ");
  return `\\[\\begin{array}{${spec}} ${body} \\end{array}\\]`;
}

/** Wrap a word for use inside math. */
export const tx = (s: string) => `\\text{${s}}`;

/** Stemplot as display math. Values are whole numbers; stems are tens. */
export function stemplot(xs: number[], key: string): string {
  const s = [...xs].sort((a, b) => a - b);
  const lo = Math.floor(s[0] / 10);
  const hi = Math.floor(s[s.length - 1] / 10);
  const rows: string[] = [];
  for (let stem = lo; stem <= hi; stem++) {
    const leaves = s.filter((x) => Math.floor(x / 10) === stem).map((x) => x % 10);
    rows.push(`${stem} & ${leaves.join("\\;") || "\\;"}`);
  }
  return `\\[\\begin{array}{r|l} ${rows.join(" \\\\ ")} \\end{array}\\]Key: ${key}. `;
}
