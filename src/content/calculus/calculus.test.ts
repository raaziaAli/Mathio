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

  it("gives a worked solution for every auto-graded question", () => {
    for (const { t, qs } of generated) {
      if (t.type === "written") continue;
      for (const q of qs) expect(q.solution?.length, t.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("has about 100 question templates", () => {
    expect(calculusQuestions.length).toBeGreaterThanOrEqual(100);
  });
});

describe("calculus templates are robust", () => {
  // Rare seeds can collapse distractors or divide by zero; sweep many versions of every question.
  it("generate thousands of valid versions each", () => {
    for (const t of calculusQuestions) {
      for (let seed = 1; seed <= 3000; seed++) {
        const q = t.generate(new Rng(seed * 2654435761));
        if (q.choices) expect(new Set(q.choices).size, `${t.id} seed ${seed}`).toBe(q.choices.length);
        const text = [q.prompt, q.answerDisplay, ...(q.choices ?? []), ...(q.solution ?? [])].join(" ");
        expect(text, `${t.id} seed ${seed}`).not.toMatch(/NaN|undefined|Infinity|\+ -|- -/);
      }
    }
  }, 60_000);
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

  // Tangent and secant line multiple choice: the correct line must match the curve, every distractor must not.
  const tangentQ = /^Which is the equation of the (?:line tangent to|secant line to) \\\((?:f\(x\)|y) = (.*?)\\\) (?:at \\\(x = (-?\d+)\\\)|through the points where \\\(x = (-?\d+)\\\) and \\\(x = (-?\d+)\\\))\?$/;
  const lineOf = (choice: string): ((x: number) => number) | null => {
    const mm = choice.match(/^\\\(y = (.*)\\\)$/);
    return mm ? f(texToMath(mm[1]), "x") : null;
  };
  const tangentTemplates = generated.filter(({ qs }) => tangentQ.test(qs[0].prompt));

  it("finds the tangent and secant line templates", () => {
    expect(tangentTemplates.length).toBe(3);
  });

  for (const { t, qs } of tangentTemplates) {
    it(`${t.id} lines are correct and distractors are wrong`, () => {
      for (const q of qs) {
        const [, expr, a, p1, p2] = q.prompt.match(tangentQ)!;
        const g = f(texToMath(expr), "x");
        const fits = (choice: string) => {
          const L = lineOf(choice);
          if (!L) return false;
          if (a !== undefined) {
            const x0 = Number(a);
            return close(L(x0), g(x0)) && close(L(x0 + 1) - L(x0), numericDerivative(texToMath(expr), x0));
          }
          return close(L(Number(p1)), g(Number(p1))) && close(L(Number(p2)), g(Number(p2)));
        };
        expect(fits(q.answer), `${q.prompt} -> ${q.answer}`).toBe(true);
        for (const c of q.choices!.filter((c) => c !== q.answer)) expect(fits(c), `${q.prompt}: ${c} also fits`).toBe(false);
      }
    });
  }

  // "Horizontal tangent" and "at rest" multiple choice: the derivative is 0 at exactly the listed points.
  const zeroQ = /^(?:At which \\\(x\\\) values does \\\(f\(x\) = (.*?)\\\) have a horizontal tangent line|A particle's position is \\\(s\(t\) = (.*?)\\\)\. At what times is it at rest)\?$/;
  const pointsOf = (choice: string) => [...choice.matchAll(/[xt] = (-?\d+)/g)].map((mm) => Number(mm[1]));
  const zeroTemplates = generated.filter(({ qs }) => zeroQ.test(qs[0].prompt));

  it("finds the horizontal tangent and rest templates", () => {
    expect(zeroTemplates.length).toBe(3);
  });

  for (const { t, qs } of zeroTemplates) {
    it(`${t.id} critical points are correct`, () => {
      for (const q of qs) {
        const [, fx, st] = q.prompt.match(zeroQ)!;
        const expr = fx ? texToMath(fx) : texToMath(st).replace(/t/g, "x");
        const isZero = (x: number) => Math.abs(numericDerivative(expr, x)) < 1e-4;
        // Every zero of the derivative on a fine integer grid must be listed, and nothing else.
        const zeros = Array.from({ length: 81 }, (_, i) => i - 40).filter((x) => {
          try {
            return isZero(x);
          } catch {
            return false;
          }
        });
        expect(pointsOf(q.answer).sort((x, y) => x - y), `${q.prompt} -> ${q.answer}`).toEqual(zeros);
        for (const c of q.choices!.filter((c) => c !== q.answer)) {
          const pts = pointsOf(c).sort((x, y) => x - y);
          expect(JSON.stringify(pts) === JSON.stringify(zeros), `${q.prompt}: ${c} is also correct`).toBe(false);
        }
      }
    });
  }

  // Piecewise questions: one-sided limits read the right piece, and the k that makes f continuous really does.
  const casesRe = /\\begin\{cases\} (.*?), & x < (-?\d+) \\\\ (.*?), & x \\ge (-?\d+) \\end\{cases\}/;
  const pieceTemplates = generated.filter(({ qs }) => casesRe.test(qs[0].prompt) && qs[0].type === "numeric");

  it("finds the piecewise templates", () => {
    expect(pieceTemplates.length).toBe(4);
  });

  for (const { t, qs } of pieceTemplates) {
    it(`${t.id} piecewise answers are correct`, () => {
      for (const q of qs) {
        const [, left, c, right] = q.prompt.match(casesRe)!;
        const x = Number(c);
        const ans = parseNumber(q.answer)!;
        const at = (tex: string) => Number(evaluate(texToMath(tex).replace(/k/g, `(${ans})`), { x }));
        if (q.prompt.startsWith("Find the value of")) {
          expect(close(at(left), at(right)), `${q.prompt} with k = ${ans}`).toBe(true);
        } else {
          const side = q.prompt.includes("^{-}") ? left : right;
          expect(close(at(side), ans), `${q.prompt} -> ${ans}`).toBe(true);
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
