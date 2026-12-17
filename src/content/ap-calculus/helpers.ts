/** Formatting helpers used only by the AP Calculus question bank. */
import { frac } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";

/** One polynomial term with its sign handled by the caller: term(3, 2) -> "3x^2", term(1, 1) -> "x". */
function termBody(absC: number, p: number, v: string): string {
  const pow = p === 0 ? "" : p === 1 ? v : p < 10 && p > 0 ? `${v}^${p}` : `${v}^{${p}}`;
  if (p === 0) return `${absC}`;
  return absC === 1 ? pow : `${absC}${pow}`;
}

/**
 * Polynomial from coefficients, highest degree first: poly([1, -3, 0, 2]) -> "x^3 - 3x^2 + 2".
 * Zero coefficients are skipped; the zero polynomial is "0".
 */
export function poly(coeffs: number[], v = "x"): string {
  const deg = coeffs.length - 1;
  let out = "";
  coeffs.forEach((c, i) => {
    if (c === 0) return;
    const p = deg - i;
    const body = termBody(Math.abs(c), p, v);
    if (out === "") out = c < 0 ? `-${body}` : body;
    else out += c < 0 ? ` - ${body}` : ` + ${body}`;
  });
  return out === "" ? "0" : out;
}

/** Evaluate a polynomial (highest degree first) at x. */
export function polyAt(coeffs: number[], x: number): number {
  return coeffs.reduce((acc, c) => acc * x + c, 0);
}

/** Derivative of a polynomial (highest degree first). */
export function polyDeriv(coeffs: number[]): number[] {
  const deg = coeffs.length - 1;
  const out = coeffs.slice(0, -1).map((c, i) => c * (deg - i));
  return out.length ? out : [0];
}

/** Multiply two polynomials (highest degree first). */
export function polyMul(a: number[], b: number[]): number[] {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

/** "x - 3" for root 3, "x + 2" for root -2, "x" for root 0. */
export function xMinus(r: number, v = "x"): string {
  if (r === 0) return v;
  return r > 0 ? `${v} - ${r}` : `${v} + ${-r}`;
}

/** A piecewise function as display LaTeX (no delimiters). Each row is [expression, condition]. */
export function cases(name: string, rows: Array<[string, string]>): string {
  return `${name} = \\begin{cases} ${rows.map(([e, c]) => `${e}, & ${c}`).join(" \\\\ ")} \\end{cases}`;
}

/** A two-row table as display LaTeX: header row label and values. */
export function table(xLabel: string, xs: Array<string | number>, yLabel: string, ys: Array<string | number>): string {
  return `\\begin{array}{c|${"c".repeat(xs.length)}} ${xLabel} & ${xs.join(" & ")} \\\\ \\hline ${yLabel} & ${ys.join(" & ")} \\end{array}`;
}

/** Display math: d("x^2") -> "\[x^2\]". */
export function d(latex: string): string {
  return `\\[${latex}\\]`;
}

/** Number as LaTeX-safe text, trimming float noise: 2.0000000001 -> "2". */
export function n(x: number): string {
  return `${Math.round(x * 1e6) / 1e6}`;
}

/** Distinct integers in a range, excluding some values. */
export function distinctInts(r: Rng, count: number, min: number, max: number, exclude: number[] = []): number[] {
  const out = new Set<number>();
  for (let i = 0; out.size < count; i++) {
    if (i > 1000) throw new Error("Not enough distinct integers");
    const v = r.int(min, max);
    if (!exclude.includes(v)) out.add(v);
  }
  return [...out];
}

export const INF = "\\infty";
export const NEG_INF = "-\\infty";
export const DNE = "The limit does not exist";

/** A fraction followed by its reduced form when that differs: ratio(6, 8) -> "\frac{6}{8} = \frac{3}{4}", ratio(3, 4) -> "\frac{3}{4}". */
export function ratio(num: number, den: number): string {
  const raw = `\\frac{${num}}{${den}}`;
  const reduced = frac(num, den);
  return raw === reduced ? raw : `${raw} = ${reduced}`;
}
