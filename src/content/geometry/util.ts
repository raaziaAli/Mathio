import { lin, m } from "@/lib/questions/format";
import { linearSteps } from "@/lib/questions/steps";
import type { Pt } from "@/lib/figures/svg";

/** Angle measure written as an expression in LaTeX: angleExpr(3, 5) -> "(3x + 5)^\circ". */
export function angleExpr(a: number, b: number): string {
  return b === 0 ? `${lin(a, 0)}^\\circ` : `(${lin(a, b)})^\\circ`;
}

/** An ordered pair as inline math: pt(3, -2) -> "\((3, -2)\)". */
export function pt(x: number | string, y: number | string): string {
  return m(`(${x}, ${y})`);
}

/** Simplest radical form: rootTex(72) -> "6\sqrt{2}", rootTex(49) -> "7". */
export function rootTex(n: number): string {
  if (n === 0) return "0";
  let k = 1;
  let r = n;
  for (let f = 2; f * f <= r; f++) {
    while (r % (f * f) === 0) {
      r /= f * f;
      k *= f;
    }
  }
  if (r === 1) return `${k}`;
  return k === 1 ? `\\sqrt{${r}}` : `${k}\\sqrt{${r}}`;
}

/** Triangle with base from (0, 0) to (1, 0) and the given angles (degrees) at those two vertices. */
export function triangleFromAngles(a: number, b: number): [Pt, Pt, Pt] {
  const rad = Math.PI / 180;
  const ac = Math.sin(b * rad) / Math.sin((a + b) * rad);
  return [
    [0, 0],
    [1, 0],
    [ac * Math.cos(a * rad), ac * Math.sin(a * rad)],
  ];
}

/** Worked answer for a "find x" question: "Vertical angles are congruent: \(3x + 5 = 2x + 9\), so \(x = 4\)." */
export function solved(reason: string, equation: string, x: number, extra = ""): string {
  return `${reason}: ${m(equation)}, so ${m(`x = ${x}`)}${extra ? `. ${extra}` : ""}`;
}

const signed = (b: number) => (b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${-b}`);

/** Worked steps for two expressions that must be equal. */
export function equalSteps(reason: string, a: number, b: number, c: number, d: number): string[] {
  return [`${reason}: ${m(`${lin(a, b)} = ${lin(c, d)}`)}`, ...linearSteps(a, b, c, d)];
}

/** Worked steps for two expressions that add to `total`. */
export function sumSteps(reason: string, a: number, b: number, c: number, d: number, total: number): string[] {
  return [
    `${reason}: ${m(`(${lin(a, b)}) + (${lin(c, d)}) = ${total}`)}`,
    `Combine like terms: ${m(`${lin(a + c, b + d)} = ${total}`)}`,
    ...linearSteps(a + c, b + d, 0, total),
  ];
}

/** "Substitute x = 7: AB = 5(7) + 4 = 39" (with a degree sign when `deg`). */
export function evalStep(name: string, a: number, b: number, x: number, deg = false): string {
  const v = a * x + b;
  return `Substitute ${m(`x = ${x}`)}: ${m(`${name} = ${a === 1 ? "" : a}(${x})${signed(b)} = ${v}${deg ? "^\\circ" : ""}`)}`;
}

/** Steps that simplify a square root: √72 = √(36 · 2) = 6√2. */
export function rootSteps(n: number): string[] {
  const simple = rootTex(n);
  if (simple === `\\sqrt{${n}}`) return [`${m(n)} has no perfect-square factor other than 1, so ${m(`\\sqrt{${n}}`)} is already in simplest form.`];
  const k = Number(simple.match(/^(\d+)/)![1]);
  const r = n / (k * k);
  if (r === 1) return [`${m(n)} is a perfect square: ${m(`\\sqrt{${n}} = ${k}`)}`];
  return [`Look for the largest perfect-square factor: ${m(`${n} = ${k * k} \\cdot ${r}`)}`, `${m(`\\sqrt{${n}} = \\sqrt{${k * k}} \\cdot \\sqrt{${r}} = ${simple}`)}`];
}
