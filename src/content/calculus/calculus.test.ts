import { evaluate } from "mathjs";
import { describe, expect, it } from "vitest";
import { parseNumber } from "@/lib/questions/grade";
import { Rng } from "@/lib/questions/rng";
import { calculus, calculusQuestions } from ".";

const SEEDS = 150;

/** Convert the LaTeX the calculus templates produce into a math.js expression. */
function texToMath(tex: string): string {
  let s = tex.replace(/\\left|\\right|\\,/g, "").replace(/\\cdot/g, "*");
  for (let i = 0; i < 20; i++) {
    const before = s;
    s = s
      .replace(/\\sqrt\[(\d+)\]\{([^{}]*)\}/g, "nthRoot($2, $1)")
      .replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)")
      .replace(/\^\{([^{}]*)\}/g, "^($1)")
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
    if (s === before) break;
  }
  if (/[\\{}]/.test(s)) throw new Error(`Cannot convert: ${tex}`);
  return s;
}

const f = (expr: string, v: string) => (x: number) => Number(evaluate(expr, { [v]: x }));

function numericDerivative(expr: string, x: number): number {
  const g = f(expr, "x");
  const h = 1e-5;
  return (g(x + h) - g(x - h)) / (2 * h);
}

const close = (a: number, b: number) => Math.abs(a - b) <= 1e-4 * Math.max(1, Math.abs(b));

const generated = calculusQuestions.map((t) => ({
  t,
  qs: Array.from({ length: SEEDS }, (_, i) => t.generate(new Rng((i + 1) * 15485863))),
}));

describe("calculus course", () => {
  it("has 8 lessons in 2 units with unique, prefixed slugs", () => {
    expect(calculus.lessons).toHaveLength(8);
    expect(new Set(calculus.lessons.map((l) => l.slug)).size).toBe(8);
    for (const l of calculus.lessons) expect(l.slug.startsWith("calc-")).toBe(true);
    for (const t of calculusQuestions) expect(t.id.startsWith("calc.")).toBe(true);
  });

  it("has about 100 question templates", () => {
    expect(calculusQuestions.length).toBeGreaterThanOrEqual(100);
  });
});

describe("calculus answers are mathematically correct", () => {
  const derivAt = /^If \\\(f\(x\) = (.*?)\\\), find \\\(f'\((-?\d+)\)\\\)\.$/;
  const whichDeriv = /^If \\\(f\(x\) = (.*?)\\\), which expression is \\\(f'\(x\)\\\)\?$/;
  const limitQ = /^Find \\\(\\lim_\{([xh]) \\to (-?\d+)(?:\^\{([+-])\})?\} (.*?)\\\)\.$/;

  const counts = { derivAt: 0, whichDeriv: 0, limit: 0 };

  for (const { t, qs } of generated) {
    it(`${t.id} (${t.skill})`, () => {
      for (const q of qs) {
        let match = q.prompt.match(derivAt);
        if (match) {
          counts.derivAt++;
          const want = numericDerivative(texToMath(match[1]), Number(match[2]));
          expect(close(parseNumber(q.answer)!, want), `${q.prompt} -> ${q.answer}, numeric ${want}`).toBe(true);
          continue;
        }
        match = q.prompt.match(whichDeriv);
        if (match) {
          counts.whichDeriv++;
          const fx = texToMath(match[1]);
          const xs = [0.37, 1.61, 2.83];
          const want = xs.map((x) => numericDerivative(fx, x));
          const valuesOf = (choice: string) => xs.map(f(texToMath(choice.replace(/^\\\(|\\\)$/g, "")), "x"));
          const right = valuesOf(q.answer);
          right.forEach((v, i) => expect(close(v, want[i]), `${q.prompt} correct choice ${q.answer}`).toBe(true));
          for (const c of q.choices!.filter((c) => c !== q.answer)) {
            const vals = valuesOf(c);
            expect(vals.some((v, i) => !close(v, want[i])), `${q.prompt} distractor ${c} is also correct`).toBe(true);
          }
          continue;
        }
        match = q.prompt.match(limitQ);
        if (match && q.type === "numeric") {
          counts.limit++;
          const [, v, a, side, expr] = match;
          const g = f(texToMath(expr), v);
          const eps = 1e-6;
          const pts = side === "-" ? [Number(a) - eps] : side === "+" ? [Number(a) + eps] : [Number(a) - eps, Number(a) + eps];
          for (const x of pts) {
            expect(Math.abs(g(x) - parseNumber(q.answer)!), `${q.prompt} -> ${q.answer} (value ${g(x)} at ${x})`).toBeLessThan(1e-3);
          }
        }
      }
    });
  }

  it("checks a large share of templates automatically", () => {
    expect(counts.derivAt).toBeGreaterThanOrEqual(10 * SEEDS);
    expect(counts.whichDeriv).toBeGreaterThanOrEqual(6 * SEEDS);
    expect(counts.limit).toBeGreaterThanOrEqual(12 * SEEDS);
  });
});
