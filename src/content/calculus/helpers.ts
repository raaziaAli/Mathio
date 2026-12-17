/**
 * Formatting helpers for calculus questions. Kept inside the course so the shared
 * question library stays small.
 */
import { frac } from "@/lib/questions/format";

/** A polynomial term c·x^p with an integer coefficient and a whole-number power. */
export type Term = [coef: number, power: number];

function termTex(c: number, p: number, v: string): string {
  const abs = Math.abs(c);
  if (p === 0) return `${abs}`;
  const pow = p === 1 ? v : `${v}^{${p}}`;
  return abs === 1 ? pow : `${abs}${pow}`;
}

/**
 * Polynomial as LaTeX with tidy signs, highest power first:
 * poly([[3, 2], [-1, 1], [5, 0]]) -> "3x^{2} - x + 5". Zero terms are dropped.
 */
export function poly(terms: Term[], v = "x"): string {
  const ts = combine(terms).filter(([c]) => c !== 0);
  if (ts.length === 0) return "0";
  return ts
    .map(([c, p], i) => {
      const body = termTex(c, p, v);
      if (i === 0) return c < 0 ? `-${body}` : body;
      return c < 0 ? `- ${body}` : `+ ${body}`;
    })
    .join(" ");
}

/** Merge like powers and sort from highest power to lowest. */
export function combine(terms: Term[]): Term[] {
  const byPow = new Map<number, number>();
  for (const [c, p] of terms) byPow.set(p, (byPow.get(p) ?? 0) + c);
  return [...byPow.entries()].sort((a, b) => b[0] - a[0]).map(([p, c]) => [c, p]);
}

export function evalPoly(terms: Term[], x: number): number {
  return terms.reduce((s, [c, p]) => s + c * x ** p, 0);
}

/** Derivative of a polynomial, term by term. */
export function derivPoly(terms: Term[]): Term[] {
  return combine(terms)
    .filter(([, p]) => p > 0)
    .map(([c, p]) => [c * p, p - 1]);
}

/** Multiply two polynomials. */
export function mulPoly(a: Term[], b: Term[]): Term[] {
  const out: Term[] = [];
  for (const [c1, p1] of a) for (const [c2, p2] of b) out.push([c1 * c2, p1 + p2]);
  return combine(out);
}

/** (x - r) as a polynomial. */
export const xMinus = (r: number): Term[] => [
  [1, 1],
  [-r, 0],
];

/** Wrap a polynomial in parentheses unless it is a single term. */
export function wrap(terms: Term[], v = "x"): string {
  const ts = combine(terms).filter(([c]) => c !== 0);
  return ts.length > 1 ? `\\left(${poly(ts, v)}\\right)` : poly(ts, v);
}

/** A limit expression: lim(3, "x^2") -> "\lim_{x \to 3} x^2". Side "-" or "+" gives a one-sided limit. */
export function lim(a: number | string, expr: string, side: "" | "-" | "+" = "") {
  const to = side ? `${a}^{${side}}` : `${a}`;
  return `\\lim_{x \\to ${to}} ${expr}`;
}

/** Rational number as LaTeX or plain text in one call. */
export function q(n: number, d = 1) {
  return { tex: frac(n, d), value: n / d };
}

/** Signed constant inside a LaTeX expression: sgn(-4) -> "- 4", sgn(4) -> "+ 4". */
export function sgn(n: number): string {
  return n >= 0 ? `+ ${n}` : `- ${-n}`;
}

/** x minus a constant: xm(3) -> "x - 3", xm(-3) -> "x + 3", xm(0) -> "x". */
export function xm(a: number, v = "x"): string {
  if (a === 0) return v;
  return a > 0 ? `${v} - ${a}` : `${v} + ${-a}`;
}

/** Number in parentheses when negative, for substitution: pr(-3) -> "(-3)". */
export function pr(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

/** A polynomial with a value substituted for the variable: subst([[2, 2], [-1, 1]], 3) -> "2(3)^{2} - (3)". */
export function subst(terms: Term[], a: number, v = "x"): string {
  return poly(terms, v).replace(new RegExp(v, "g"), `(${a})`);
}

/** Append an expression with a tidy sign: plusExpr("-3x") -> "- 3x", plusExpr("2x") -> "+ 2x". */
export function plusExpr(expr: string): string {
  return expr.startsWith("-") ? `- ${expr.slice(1)}` : `+ ${expr}`;
}

/** A fraction followed by its reduced form when they differ: fracSteps(6, 4) -> "\frac{6}{4} = \frac{3}{2}". */
export function fracSteps(n: number, d: number): string {
  const raw = `\\frac{${n}}{${d}}`;
  const reduced = frac(n, d);
  return raw === reduced ? raw : `${raw} = ${reduced}`;
}
