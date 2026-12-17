/** LaTeX helpers for Algebra 2 questions: polynomials, factors, vertex form and complex numbers. */
import { frac } from "@/lib/questions/format";

/** Power of a variable: pow(1) -> "x", pow(3) -> "x^3". */
function pow(deg: number, v: string): string {
  if (deg === 0) return "";
  if (deg === 1) return v;
  return deg < 10 ? `${v}^${deg}` : `${v}^{${deg}}`;
}

/** Polynomial in standard form from coefficients, highest degree first: poly([3, 0, -2, 5]) -> "3x^3 - 2x + 5". */
export function poly(cs: number[], v = "x"): string {
  const n = cs.length - 1;
  let out = "";
  cs.forEach((c, i) => {
    if (c === 0) return;
    const deg = n - i;
    const abs = Math.abs(c);
    const body = deg === 0 ? `${abs}` : `${abs === 1 ? "" : abs}${pow(deg, v)}`;
    if (out === "") out = c < 0 ? `-${body}` : body;
    else out += c < 0 ? ` - ${body}` : ` + ${body}`;
  });
  return out === "" ? "0" : out;
}

/** Multiply two polynomials given as coefficient arrays (highest degree first). */
export function polyMul(a: number[], b: number[]): number[] {
  const out = new Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
}

/** Add two polynomials given as coefficient arrays (highest degree first). */
export function polyAdd(a: number[], b: number[]): number[] {
  const n = Math.max(a.length, b.length);
  const pa = [...new Array(n - a.length).fill(0), ...a];
  const pb = [...new Array(n - b.length).fill(0), ...b];
  return pa.map((x, i) => x + pb[i]);
}

/** Product of (x - r) over the roots, as coefficients. */
export function fromRoots(roots: number[]): number[] {
  return roots.reduce<number[]>((acc, r) => polyMul(acc, [1, -r]), [1]);
}

/** Evaluate a polynomial at x (Horner). */
export function evalPoly(cs: number[], x: number): number {
  return cs.reduce((acc, c) => acc * x + c, 0);
}

/** Factor for the zero r: fac(3) -> "(x - 3)", fac(-2) -> "(x + 2)", fac(0) -> "x". Optional power. */
export function fac(r: number, power = 1, v = "x"): string {
  const base = r === 0 ? v : `(${v} ${r > 0 ? "-" : "+"} ${Math.abs(r)})`;
  if (power === 1) return base;
  return `${base}^${power}`;
}

/** Leading coefficient in front of a product: lead(1) -> "", lead(-1) -> "-", lead(3) -> "3". */
export function lead(a: number): string {
  return a === 1 ? "" : a === -1 ? "-" : `${a}`;
}

/** Vertex form a(x - h)^2 + k with tidy signs. `aTex` overrides how a is written (for fractions). */
export function vform(a: number, h: number, k: number, aTex?: string): string {
  const inner = h === 0 ? "x^2" : `(x ${h > 0 ? "-" : "+"} ${Math.abs(h)})^2`;
  const head = aTex !== undefined ? `${aTex}${inner}` : `${lead(a)}${inner}`;
  if (k === 0) return head;
  return `${head} ${k > 0 ? "+" : "-"} ${Math.abs(k)}`;
}

/** Complex number a + bi: cplx(3, -1) -> "3 - i", cplx(0, 2) -> "2i", cplx(4, 0) -> "4". */
export function cplx(a: number, b: number): string {
  if (b === 0) return `${a}`;
  const absB = Math.abs(b) === 1 ? "" : `${Math.abs(b)}`;
  if (a === 0) return `${b < 0 ? "-" : ""}${absB}i`;
  return `${a} ${b > 0 ? "+" : "-"} ${absB}i`;
}

/** Simplify a square root: sqrtParts(12) -> [2, 3] meaning 2√3. */
export function sqrtParts(n: number): [number, number] {
  let outside = 1;
  let inside = n;
  for (let f = 2; f * f <= inside; f++) {
    while (inside % (f * f) === 0) {
      inside /= f * f;
      outside *= f;
    }
  }
  return [outside, inside];
}

/** Simplified √n as LaTeX: rootTex(12) -> "2\sqrt{3}", rootTex(16) -> "4". */
export function rootTex(n: number): string {
  const [o, i] = sqrtParts(n);
  if (i === 1) return `${o}`;
  return `${o === 1 ? "" : o}\\sqrt{${i}}`;
}

/** A list of solutions "x = a, b, c" in increasing order, with fractions as LaTeX. */
export function solutionSet(values: Array<[number, number]>): string {
  const uniq = [...new Map(values.map(([n, d]) => [n / d, [n, d] as [number, number]])).values()];
  uniq.sort((p, q) => p[0] / p[1] - q[0] / q[1]);
  return `x = ${uniq.map(([n, d]) => frac(n, d)).join(", ")}`;
}

/** "1 unit" or "3 units". */
export function units(n: number): string {
  return n === 1 ? "1 unit" : `${n} units`;
}
