/** Formatting helpers specific to Pre-Calculus questions (intervals, polynomials, factors). */
import { frac, m } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";

/** Endpoint as LaTeX: -Infinity -> "-\infty", 1.5 -> "\frac{3}{2}" when given as [n, d]. */
function endpoint(v: number | [number, number]): string {
  if (Array.isArray(v)) return frac(v[0], v[1]);
  if (v === Infinity) return "\\infty";
  if (v === -Infinity) return "-\\infty";
  return `${v}`;
}

/** One interval in LaTeX. Brackets next to infinity are always parentheses. */
export function iv(lo: number | [number, number], hi: number | [number, number], loClosed = false, hiClosed = false): string {
  const l = loClosed && lo !== -Infinity ? "[" : "(";
  const h = hiClosed && hi !== Infinity ? "]" : ")";
  return `${l}${endpoint(lo)}, ${endpoint(hi)}${h}`;
}

/** Union of interval pieces: union("(-\infty, 2)", "(5, \infty)"). */
export function union(...parts: string[]): string {
  return parts.join(" \\cup ");
}

/** Interval notation wrapped as inline math. */
export function ivm(...parts: string[]): string {
  return m(union(...parts));
}

/** Polynomial from coefficients, highest degree first: poly([2, 0, -3, 1]) -> "2x^3 - 3x + 1". */
export function poly(coeffs: number[], v = "x"): string {
  const n = coeffs.length - 1;
  let out = "";
  coeffs.forEach((c, i) => {
    if (c === 0) return;
    const p = n - i;
    const abs = Math.abs(c);
    const body = p === 0 ? `${abs}` : `${abs === 1 ? "" : abs}${v}${p === 1 ? "" : `^${p}`}`;
    if (out === "") out = c < 0 ? `-${body}` : body;
    else out += c < 0 ? ` - ${body}` : ` + ${body}`;
  });
  return out === "" ? "0" : out;
}

/** Evaluate a polynomial given highest-degree-first coefficients. */
export function evalPoly(coeffs: number[], x: number): number {
  return coeffs.reduce((acc, c) => acc * x + c, 0);
}

/** Multiply two polynomials (highest degree first). */
export function mulPoly(a: number[], b: number[]): number[] {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

/** Expand a·∏(x - r) into coefficients. */
export function fromRoots(roots: number[], a = 1): number[] {
  return roots.reduce<number[]>((acc, r) => mulPoly(acc, [1, -r]), [a]);
}

/** Synthetic division by (x - c): returns quotient coefficients and remainder. */
export function synth(coeffs: number[], c: number): { q: number[]; r: number } {
  const out: number[] = [];
  let carry = 0;
  for (const k of coeffs) {
    carry = carry * c + k;
    out.push(carry);
  }
  const r = out.pop()!;
  return { q: out, r };
}

/** The factor (x - c) in tidy form: fac(3) -> "(x - 3)", fac(-2) -> "(x + 2)", fac(0) -> "x". */
export function fac(c: number, v = "x"): string {
  if (c === 0) return v;
  return c > 0 ? `(${v} - ${c})` : `(${v} + ${-c})`;
}

/** The binomial x - c without parentheses: bin(3) -> "x - 3". */
export function bin(c: number, v = "x"): string {
  if (c === 0) return v;
  return c > 0 ? `${v} - ${c}` : `${v} + ${-c}`;
}

/** Factor with exponent: facPow(2, 3) -> "(x - 2)^3", facPow(0, 2) -> "x^2". */
export function facPow(c: number, k: number): string {
  if (k === 1) return fac(c);
  return `${fac(c)}^${k}`;
}

/** Leading coefficient prefix: lead(1) -> "", lead(-1) -> "-", lead(3) -> "3". */
export function lead(a: number): string {
  if (a === 1) return "";
  if (a === -1) return "-";
  return `${a}`;
}

/** Distinct integers in a range, in random order. */
export function distinct(r: Rng, n: number, min: number, max: number, exclude: number[] = []): number[] {
  const out = new Set<number>();
  for (let i = 0; out.size < n && i < 10000; i++) {
    const k = r.int(min, max);
    if (!exclude.includes(k)) out.add(k);
  }
  if (out.size < n) throw new Error(`Not enough distinct integers in [${min}, ${max}]`);
  return [...out];
}

/** Ascending numeric sort. */
export const asc = (xs: number[]) => [...xs].sort((a, b) => a - b);

/** Point as LaTeX. */
export const pt = (x: number | string, y: number | string) => `(${x}, ${y})`;

/** Signed constant to append, or nothing for 0: pm(3) -> " + 3", pm(-2) -> " - 2", pm(0) -> "". */
export const pm = (n: number) => (n === 0 ? "" : n > 0 ? ` + ${n}` : ` - ${-n}`);

/**
 * A polynomial with x replaced by c, for worked solutions:
 * subst([3, -3, 0, 8], -1) -> "3(-1)^3 - 3(-1)^2 + 8".
 */
export function subst(coeffs: number[], c: number): string {
  const n = coeffs.length - 1;
  let out = "";
  coeffs.forEach((k, i) => {
    if (k === 0) return;
    const p = n - i;
    const abs = Math.abs(k);
    const body = p === 0 ? `${abs}` : `${abs === 1 ? "" : abs}(${c})${p === 1 ? "" : `^${p}`}`;
    if (out === "") out = k < 0 ? `-${body}` : body;
    else out += k < 0 ? ` - ${body}` : ` + ${body}`;
  });
  return out === "" ? "0" : out;
}
