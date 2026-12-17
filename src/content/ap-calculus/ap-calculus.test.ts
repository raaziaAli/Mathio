import { evaluate } from "mathjs";
import { describe, expect, it } from "vitest";
import { parseNumber } from "@/lib/questions/grade";
import { Rng } from "@/lib/questions/rng";
import { apCalculus, apCalculusQuestions } from ".";

const SEEDS = 150;

/** Convert the LaTeX used in AP Calculus prompts into a math.js expression. */
function latexToMath(tex: string): string {
  let s = tex.replace(/\\left|\\right/g, "").replace(/\\cdot/g, "*").replace(/\\pi/g, "pi");
  // Innermost-first rewriting of \frac and \sqrt so nesting works.
  for (let i = 0; i < 6; i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)");
  }
  s = s.replace(/\\(sin|cos|tan|sec|csc|cot)\s*([a-z])(?![a-z(])/g, "$1($2)");
  s = s.replace(/\\ln\s*([a-z])(?![a-z(])/g, "log($1)").replace(/\\ln/g, "log");
  s = s.replace(/\\(sin|cos|tan|sec|csc|cot)/g, "$1");
  s = s.replace(/\{/g, "(").replace(/\}/g, ")");
  return s;
}

const close = (got: number, want: number, tol: number) => Math.abs(got - want) <= tol * Math.max(1, Math.abs(want));

describe("AP Calculus course", () => {
  it("has every lesson slug prefixed and unique", () => {
    const slugs = apCalculus.lessons.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s.startsWith("apc-")).toBe(true);
  });

  it("has about 12 templates per lesson", () => {
    expect(apCalculusQuestions.length).toBeGreaterThanOrEqual(90);
  });

  it("converts LaTeX to math.js", () => {
    expect(evaluate(latexToMath("\\frac{\\sqrt{x + 4} - 2}{x}"), { x: 5 })).toBeCloseTo(0.2);
    expect(evaluate(latexToMath("3\\sin x - 2\\cos x"), { x: 0 })).toBeCloseTo(-2);
    expect(evaluate(latexToMath("(x^2 + 1)\\ln x"), { x: Math.E })).toBeCloseTo(Math.E ** 2 + 1);
    expect(evaluate(latexToMath("\\frac{\\frac{1}{x} - \\frac{1}{3}}{x - 3}"), { x: 4 })).toBeCloseTo(-1 / 12);
  });
});

describe("AP Calculus answers are mathematically correct", () => {
  // "Find \(\lim_{v \to a} EXPR\)." with a finite a or infinity: evaluate EXPR numerically near a.
  const limitRe = /^Find \\\(\\lim_\{([a-z]) \\to (-?\\infty|-?\d+)\} (.*?)\\\)/;
  // "If \(f(x) = EXPR\), find \(f'(a)\)": compare with a central difference.
  const derivRe = /^If \\\(([a-z])\(x\) = (.*?)\\\), find \\\(\1'\((.*?)\)\\\)/;

  const limitTemplates = apCalculusQuestions.filter((t) => t.type === "numeric" && limitRe.test(t.generate(new Rng(1)).prompt));
  const derivTemplates = apCalculusQuestions.filter((t) => t.type === "numeric" && derivRe.test(t.generate(new Rng(1)).prompt));

  it("finds templates to check", () => {
    expect(limitTemplates.length).toBeGreaterThanOrEqual(10);
    expect(derivTemplates.length).toBeGreaterThanOrEqual(8);
  });

  for (const t of limitTemplates) {
    it(`${t.id} (${t.skill}) limits match a numerical estimate`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 6007));
        const [, v, at, tex] = q.prompt.match(limitRe)!;
        const expr = latexToMath(tex);
        const want = parseNumber(q.answer)!;
        const f = (x: number) => Number(evaluate(expr, { [v]: x }));
        let samples: number[];
        if (at.includes("infty")) {
          const sign = at.startsWith("-") ? -1 : 1;
          const big = tex.includes("e^") ? 40 : 1e7;
          samples = [f(sign * big)];
        } else {
          const a = Number(at);
          samples = [f(a - 1e-6), f(a + 1e-6)];
        }
        for (const s of samples) {
          expect(close(s, want, 1e-3), `${t.id} seed ${seed * 6007}: ${tex} -> ${s}, answer ${q.answer}`).toBe(true);
        }
      }
    });
  }

  for (const t of derivTemplates) {
    it(`${t.id} (${t.skill}) derivatives match a numerical estimate`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 7001));
        const [, , tex, atTex] = q.prompt.match(derivRe)!;
        const expr = latexToMath(tex);
        const a = Number(evaluate(latexToMath(atTex)));
        const h = 1e-5;
        const f = (x: number) => Number(evaluate(expr, { x }));
        const est = (f(a + h) - f(a - h)) / (2 * h);
        expect(close(est, parseNumber(q.answer)!, 1e-4), `${t.id} seed ${seed * 7001}: f(x) = ${tex} at ${atTex}: ${est} vs ${q.answer}`).toBe(true);
      }
    });
  }
});
