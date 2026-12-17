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

/** Attach worked steps to a generated question. */
export function solved<T extends object>(q: T, solution: string[]): T & { solution: string[] } {
  return { ...q, solution };
}

// ───────────── Worked-step helpers ─────────────

const ordinal = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${s}`;
};

/** "(a - b)" with tidy signs for deviations. */
const dev = (x: number, mu: number) => `(${x} - ${mu < 0 ? `(${mu})` : mu})`;

/** Steps for the mean: add, then divide. */
export function meanSteps(xs: number[], places = 1): string[] {
  const total = sum(xs);
  const mu = total / xs.length;
  return [
    `Add the values: \\(${xs.join(" + ")} = ${total}\\).`,
    `Divide by the number of values, ${xs.length}: \\(\\frac{${total}}{${xs.length}} ${Number.isInteger(mu * 10 ** places) ? "=" : "\\approx"} ${round(mu, places)}\\).`,
  ];
}

/** Steps for the median: order, then find the middle. */
export function medianSteps(xs: number[], label = "median"): string[] {
  const s = sorted(xs);
  const n = s.length;
  const steps = [`Put the ${n} values in order: ${list(s)}.`];
  if (n % 2) {
    steps.push(`With ${n} values, the ${label} is the ${ordinal((n + 1) / 2)} value: ${s[(n - 1) / 2]}.`);
  } else {
    const a = s[n / 2 - 1];
    const b = s[n / 2];
    steps.push(
      `With ${n} values, the ${label} is the average of the ${ordinal(n / 2)} and ${ordinal(n / 2 + 1)} values: \\(\\frac{${a} + ${b}}{2} = ${(a + b) / 2}\\).`,
    );
  }
  return steps;
}

/** Steps for Q1 and Q3 by the "median of each half" method. */
export function quartileSteps(xs: number[]): string[] {
  const s = sorted(xs);
  const n = s.length;
  const lower = s.slice(0, Math.floor(n / 2));
  const upper = s.slice(Math.ceil(n / 2));
  const { q1, q3 } = quartiles(s);
  return [
    `Put the ${n} values in order: ${list(s)}.`,
    n % 2
      ? `The median is ${median(s)}. Leave it out and split the rest into a lower half and an upper half.`
      : `The median is between ${s[n / 2 - 1]} and ${s[n / 2]}, so the lower half is the first ${n / 2} values and the upper half is the last ${n / 2}.`,
    `Lower half: ${list(lower)}. Its median is \\(Q_1 = ${q1}\\).`,
    `Upper half: ${list(upper)}. Its median is \\(Q_3 = ${q3}\\).`,
  ];
}

/** Steps for the sample variance and standard deviation. */
export function sdSteps(xs: number[], finish: "sd" | "variance" = "sd", places = 1): string[] {
  const mu = mean(xs);
  const sq = xs.map((x) => (x - mu) ** 2);
  const ss = sum(sq);
  const v = ss / (xs.length - 1);
  const steps = [
    `Find the mean: \\(\\bar{x} = \\frac{${sum(xs)}}{${xs.length}} = ${round(mu, 4)}\\).`,
    `Square each deviation from the mean: ${xs.map((x, i) => `\\(${dev(x, round(mu, 4))}^2 = ${round(sq[i], 4)}\\)`).join(", ")}.`,
    `Add the squares: \\(${sq.map((q) => round(q, 4)).join(" + ")} = ${round(ss, 4)}\\).`,
    `Divide by \\(n - 1 = ${xs.length - 1}\\) to get the variance: \\(\\frac{${round(ss, 4)}}{${xs.length - 1}} ${
      Number.isInteger(v * 100) ? "=" : "\\approx"
    } ${round(v, 2)}\\).`,
  ];
  if (finish === "sd") steps.push(`Take the square root: \\(s = \\sqrt{${round(v, 4)}} \\approx ${round(Math.sqrt(v), places)}\\).`);
  return steps;
}

/** "= v" when rounding loses nothing, otherwise "\approx v" (LaTeX). */
export function approx(value: number, places: number): string {
  const v = round(value, places);
  return `${Math.abs(v - value) < 1e-9 ? "=" : "\\approx"} ${v}`;
}
