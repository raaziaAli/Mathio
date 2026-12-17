import { frac, lin, m, num } from "./format";

/** Exact fraction for integers, a tidy decimal otherwise. */
const q = (n: number, d: number) => (Number.isInteger(n) && Number.isInteger(d) ? frac(n, d) : num(n / d));
const r = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * Worked steps for solving a·x + b = c·x + d, written the way a student would show them.
 * `start` lets a template show an earlier step first (e.g. distributing parentheses).
 */
export function linearSteps(a: number, b: number, c: number, d: number, start: string[] = []): string[] {
  const steps = [...start];
  let A = a;
  let D = d;
  if (c !== 0) {
    A = r(a - c);
    steps.push(
      `${c > 0 ? "Subtract" : "Add"} ${m(`${Math.abs(c) === 1 ? "" : Math.abs(c)}x`)} ${c > 0 ? "from" : "to"} both sides so the variable is on one side: ${m(`${lin(A, b)} = ${d}`)}`,
    );
  }
  if (b !== 0) {
    D = r(d - b);
    steps.push(`${b > 0 ? "Subtract" : "Add"} ${m(Math.abs(b))} ${b > 0 ? "from" : "to"} both sides: ${m(`${lin(A, 0)} = ${D}`)}`);
  }
  if (A !== 1) {
    steps.push(`Divide both sides by ${m(A)}: ${m(`x = ${q(D, A)}`)}`);
  }
  steps.push(`Check: substitute ${m(`x = ${q(D, A)}`)} into the original equation and confirm both sides are equal.`);
  return steps;
}

/** Worked steps for a·x + b (op) c, including the sign flip when dividing by a negative. */
export function inequalitySteps(a: number, b: number, c: number, op: string, flipped: string, start: string[] = []): string[] {
  const steps = [...start];
  const rhs = r(c - b);
  if (b !== 0) steps.push(`${b > 0 ? "Subtract" : "Add"} ${m(Math.abs(b))} ${b > 0 ? "from" : "to"} both sides: ${m(`${lin(a, 0)} ${op} ${rhs}`)}`);
  if (a !== 1) {
    const final = a < 0 ? flipped : op;
    steps.push(
      `Divide both sides by ${m(a)}${a < 0 ? ". Dividing by a negative number reverses the inequality sign" : ""}: ${m(`x ${final} ${q(rhs, a)}`)}`,
    );
  }
  steps.push("Check: pick a number in your solution and one outside it, and test both in the original inequality.");
  return steps;
}
