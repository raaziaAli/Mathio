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

describe("AP Calculus worked solutions", () => {
  for (const t of apCalculusQuestions.filter((x) => x.type !== "written")) {
    it(`${t.id} has a solution that reaches the keyed answer`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 8009));
        expect(q.solution?.length, `${t.id} seed ${seed}`).toBeGreaterThanOrEqual(1);
        const text = q.solution!.join(" ");
        // Numeric answers must appear in the steps, so the worked solution and the key can never disagree.
        if (q.type === "numeric") {
          const key = q.answerDisplay.replace(/^\\\(|\\\)$/g, "");
          expect(text.includes(key), `${t.id} seed ${seed}: solution does not reach ${key}: ${text}`).toBe(true);
        }
      }
    });
  }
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

  // Multiple choice limits, including infinite and one-sided ones: the keyed choice must match the numbers.
  const mcLimitRe = /^Find \\\(\\lim_\{([a-z]) \\to (-?\\infty|-?\d+)(\^[+-])?\} (.*?)\\\)/;
  const mcLimitTemplates = apCalculusQuestions.filter((t) => t.type === "mc" && mcLimitRe.test(t.generate(new Rng(1)).prompt));

  it("finds multiple choice limit templates", () => {
    expect(mcLimitTemplates.length).toBeGreaterThanOrEqual(5);
  });

  for (const t of mcLimitTemplates) {
    it(`${t.id} (${t.skill}) keyed choice matches the numbers`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 5003));
        const [, v, at, side, tex] = q.prompt.match(mcLimitRe)!;
        const expr = latexToMath(tex);
        const f = (x: number) => Number(evaluate(expr, { [v]: x }));
        let samples: number[];
        if (at.includes("infty")) {
          const sign = at.startsWith("-") ? -1 : 1;
          samples = [f(sign * (tex.includes("e^") ? 200 : 1e7))];
        } else {
          const a = Number(at);
          samples = side === "^-" ? [f(a - 1e-6)] : side === "^+" ? [f(a + 1e-6)] : [f(a - 1e-6), f(a + 1e-6)];
        }
        const where = `${t.id} seed ${seed * 5003}: ${q.prompt} keyed ${q.answer}, samples ${samples}`;
        if (q.answer === "\\(\\infty\\)") samples.forEach((s) => expect(s, where).toBeGreaterThan(1e3));
        else if (q.answer === "\\(-\\infty\\)") samples.forEach((s) => expect(s, where).toBeLessThan(-1e3));
        else if (q.answer.startsWith("The limit does not exist")) {
          expect(samples.length, where).toBe(2);
          expect(Math.abs(samples[0] - samples[1]), where).toBeGreaterThan(1);
        } else {
          const want = Number(evaluate(latexToMath(q.answer.replace(/^\\\(|\\\)$/g, ""))));
          samples.forEach((s) => expect(close(s, want, 1e-3), where).toBe(true));
        }
      }
    });
  }

  // Removable discontinuities: the value that fills the hole is the limit.
  const holeRe = /f\(x\) = (\\frac\{.*\}\{.*\})\\\) (?:is not defined at|has a hole at) \\\(x = (-?\d+)\\\)/;
  const holeTemplates = apCalculusQuestions.filter((t) => t.type === "numeric" && holeRe.test(t.generate(new Rng(1)).prompt));
  // "Find the value of k that makes f continuous at x = c": with k substituted, both pieces must meet at c.
  const contRe = /^Find the value of \\\(k\\\) that makes \\\(([a-z])\\\) continuous at \\\(x = (-?\d+)\\\)/;
  const contTemplates = apCalculusQuestions.filter((t) => t.type === "numeric" && contRe.test(t.generate(new Rng(1)).prompt));

  it("finds hole and continuity templates", () => {
    expect(holeTemplates.length).toBeGreaterThanOrEqual(2);
    expect(contTemplates.length).toBeGreaterThanOrEqual(3);
  });

  for (const t of holeTemplates) {
    it(`${t.id} (${t.skill}) fills the hole with the limit`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 4001));
        const [, tex, at] = q.prompt.match(holeRe)!;
        const f = (x: number) => Number(evaluate(latexToMath(tex), { x }));
        const a = Number(at);
        for (const x of [a - 1e-6, a + 1e-6]) expect(close(f(x), parseNumber(q.answer)!, 1e-3), `${t.id} seed ${seed}: ${tex}`).toBe(true);
      }
    });
  }

  for (const t of contTemplates) {
    it(`${t.id} (${t.skill}) makes the pieces meet`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 3001));
        const c = Number(q.prompt.match(contRe)![2]);
        const rows = q.prompt.match(/\\begin\{cases\} (.*) \\end\{cases\}/)![1].split(" \\\\ ").map((row) => row.split(",")[0]);
        expect(rows.length).toBe(2);
        const k = parseNumber(q.answer)!;
        const [left, right] = rows.map((e) => (x: number) => Number(evaluate(latexToMath(e).replace(/\bk(?=x)/g, "k*"), { x, k })));
        const where = `${t.id} seed ${seed}: ${rows.join(" | ")} with k = ${q.answer}`;
        expect(close(left(c - 1e-7), right(c + 1e-7), 1e-4), where).toBe(true);
        expect(close(left(c - 1e-7), right(c), 1e-4) || close(left(c), right(c + 1e-7), 1e-4), where).toBe(true);
      }
    });
  }

  it("apc.l7.8 keyed tangent line touches the curve with the right slope", () => {
    const t = apCalculusQuestions.find((x) => x.id === "apc.l7.8")!;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = t.generate(new Rng(seed * 2003));
      const [, tex, at] = q.prompt.match(/f\(x\) = (.*?)\\\) at \\\(x = (-?\d+)\\\)/)!;
      const line = q.answer.replace(/^\\\(y = |\\\)$/g, "");
      const f = (x: number) => Number(evaluate(latexToMath(tex), { x }));
      const g = (x: number) => Number(evaluate(latexToMath(line), { x }));
      const a = Number(at);
      const where = `seed ${seed}: f = ${tex}, keyed ${line}`;
      expect(close(g(a), f(a), 1e-6), where).toBe(true);
      expect(close(g(a + 1) - g(a), (f(a + 1e-5) - f(a - 1e-5)) / 2e-5, 1e-4), where).toBe(true);
    }
  });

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
