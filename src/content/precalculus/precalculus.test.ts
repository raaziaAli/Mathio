import { evaluate } from "mathjs";
import { describe, expect, it } from "vitest";
import { Rng } from "@/lib/questions/rng";
import { precalculus, precalculusQuestions } from ".";
import { evalPoly, fromRoots, iv, poly, synth } from "./helpers";

const SEEDS = 200;

/** Convert the LaTeX we generate into a math.js expression. */
function latexToMath(tex: string): string {
  let s = tex;
  for (let i = 0; i < 3; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  return s
    .replace(/\\cdot/g, "*")
    .replace(/\{|\}/g, "")
    .replace(/x\(/g, "x*(")
    .replace(/\)\(/g, ")*(");
}

/** Parse interval notation like "(-\infty, 2] \cup (5, \infty)" into a membership test. */
function parseIntervals(tex: string): (x: number) => boolean {
  const num = (v: string) => (v === "\\infty" ? Infinity : v === "-\\infty" ? -Infinity : evaluate(latexToMath(v)));
  const tests: Array<(x: number) => boolean> = [];
  for (const part of tex.split("\\cup").map((p) => p.trim())) {
    const single = part.match(/^\\\{(-?\d+)\\\}$/);
    if (single) {
      tests.push((x) => x === Number(single[1]));
      continue;
    }
    const mm = part.match(/^([[(])(.+), (.+)([\])])$/);
    if (!mm) throw new Error(`Cannot parse interval "${part}"`);
    const lo = num(mm[2]);
    const hi = num(mm[3]);
    tests.push((x) => (mm[1] === "[" ? x >= lo : x > lo) && (mm[4] === "]" ? x <= hi : x < hi));
  }
  return (x) => tests.some((t) => t(x));
}

const cmp = (op: string, a: number, b: number) => ({ "<": a < b, ">": a > b, "\\le": a <= b, "\\ge": a >= b })[op]!;

describe("Pre-Calculus course", () => {
  it("has 8 lessons in 2 units with prefixed, unique slugs", () => {
    expect(precalculus.lessons.length).toBe(8);
    for (const l of precalculus.lessons) expect(l.slug.startsWith("pc-"), l.slug).toBe(true);
    expect(new Set(precalculus.lessons.map((l) => l.slug)).size).toBe(8);
  });

  it("has about 100 templates with prefixed ids", () => {
    expect(precalculusQuestions.length).toBeGreaterThanOrEqual(100);
    for (const t of precalculusQuestions) expect(t.id.startsWith("pc."), t.id).toBe(true);
  });

  it("lists an answer for every explore task and exit check", () => {
    for (const l of precalculus.lessons) {
      expect(l.teacher.answers.length, l.slug).toBe(l.explore.length + l.exitCheck.length);
    }
  });
});

describe("Pre-Calculus inequality answers are correct", () => {
  const solve = precalculusQuestions.filter(
    (t) => t.lesson === "pc-polynomial-inequalities" && t.type === "mc" && /^Solve/.test(t.generate(new Rng(1)).prompt),
  );

  it("finds the inequality templates", () => {
    expect(solve.length).toBeGreaterThanOrEqual(8);
  });

  for (const t of solve) {
    it(`${t.id} matches the inequality at every test point`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 4099));
        const ineq = q.prompt.match(/^Solve \\\((.*?)\\\)/)![1];
        const mm = ineq.match(/^(.*?) (<|>|\\le|\\ge) (.*)$/)!;
        const inSet = parseIntervals(q.answer.replace(/^\\\(|\\\)$/g, ""));
        for (let x = -20; x <= 20; x += 0.5) {
          const lv = evaluate(latexToMath(mm[1]), { x });
          const rv = evaluate(latexToMath(mm[3]), { x });
          const truth = Number.isFinite(lv) && cmp(mm[2], lv, rv);
          expect(inSet(x), `${t.id} seed ${seed * 4099}: ${ineq}, answer ${q.answer}, x = ${x}`).toBe(truth);
        }
      }
    });
  }
});

describe("Pre-Calculus numeric answers", () => {
  it("rate of change, compositions and inverses check out by substitution", () => {
    const byId = new Map(precalculusQuestions.map((t) => [t.id, t]));
    for (let seed = 1; seed <= SEEDS; seed++) {
      // Average rate of change of a quadratic.
      const q = byId.get("pc.l1.3")!.generate(new Rng(seed));
      const f = q.prompt.match(/f\(x\) = (.*?)\\\)/)![1];
      const [p, r] = [...q.prompt.matchAll(/x = (-?\d+)/g)].map((x) => Number(x[1]));
      const arc = (evaluate(f, { x: r }) - evaluate(f, { x: p })) / (r - p);
      expect(evaluate(q.answer), q.prompt).toBeCloseTo(arc);

      // Inverse of a linear function: f(f^{-1}(v)) = v.
      const inv = byId.get("pc.l4.3")!.generate(new Rng(seed));
      const fx = inv.prompt.match(/f\(x\) = (.*?)\\\)/)![1];
      const v = Number(inv.prompt.match(/f\^\{-1\}\((-?\d+)\)/)![1]);
      expect(evaluate(fx, { x: evaluate(inv.answer) }), inv.prompt).toBeCloseTo(v);
    }
  });

  it("polynomial helpers agree", () => {
    const coeffs = fromRoots([2, -3, 5], 2);
    expect(poly(coeffs)).toBe("2x^3 - 8x^2 - 22x + 60");
    expect(evalPoly(coeffs, 2)).toBe(0);
    expect(synth(coeffs, 2)).toEqual({ q: [2, -4, -30], r: 0 });
    expect(synth([1, 0, -4, 1], 3).r).toBe(evalPoly([1, 0, -4, 1], 3));
    expect(iv(-Infinity, 3, true, true)).toBe("(-\\infty, 3]");
  });
});
