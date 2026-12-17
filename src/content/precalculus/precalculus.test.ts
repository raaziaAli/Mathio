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

  it("gives a worked solution for every auto-graded question", () => {
    for (const t of precalculusQuestions.filter((t) => t.type !== "written")) {
      for (let seed = 1; seed <= 20; seed++) {
        const q = t.generate(new Rng(seed * 31));
        expect(q.solution?.length, t.id).toBeGreaterThan(0);
        expect(q.solution!.join(" "), t.id).not.toMatch(/(^|[^\d.])1x|\^1(?!\d)|\(x [+-] 0\)/);
      }
    }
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

/** LaTeX to math.js, including roots, absolute values and implicit products. */
function texToMath(tex: string): string {
  let s = tex;
  for (let i = 0; i < 4; i++) {
    s = s
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
      .replace(/\\sqrt\[3\]\{([^{}]*)\}/g, "cbrt($1)")
      .replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)");
  }
  return s
    .replace(/\\left|\\right/g, "")
    .replace(/\\cdot/g, "*")
    .replace(/\{|\}/g, "")
    .replace(/x\(/g, "x*(")
    .replace(/\)\(/g, ")*(");
}

const strip = (s: string) => s.replace(/^\\\(|\\\)$/g, "");
const ev = (tex: string, x?: number) => evaluate(texToMath(tex), x === undefined ? {} : { x });
const byId = new Map(precalculusQuestions.map((t) => [t.id, t]));
const gen = (id: string, seed: number) => byId.get(id)!.generate(new Rng(seed * 6007 + 11));
const SAMPLE_X = [-3.7, -1.3, 0.6, 2.2, 4.9];

describe("Pre-Calculus answers checked independently", () => {
  it("inverse functions undo the original function", () => {
    for (const id of ["pc.l4.1", "pc.l4.5", "pc.l4.6", "pc.l4.7"]) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = gen(id, seed);
        const f = q.prompt.match(/f\(x\) = (.*?)\\\)/)![1];
        const g = strip(q.answer);
        for (const x of SAMPLE_X) {
          const back = ev(f, ev(g, x));
          if (Number.isFinite(back)) expect(back, `${id}: f = ${f}, inverse ${g}, x = ${x}`).toBeCloseTo(x, 6);
        }
        // Every wrong choice must fail somewhere.
        for (const c of q.choices!.filter((c) => c !== q.answer)) {
          const fails = SAMPLE_X.some((x) => {
            const back = ev(f, ev(strip(c), x));
            return !Number.isFinite(back) || Math.abs(back - x) > 1e-6;
          });
          expect(fails, `${id}: distractor ${c} is also an inverse of ${f}`).toBe(true);
        }
      }
    }
  });

  it("compositions match the formulas", () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const id of ["pc.l3.6", "pc.l3.7"]) {
        const q = gen(id, seed);
        const f = q.prompt.match(/f\(x\) = (.*?)\\\)/)![1];
        const g = q.prompt.match(/g\(x\) = (.*?)\\\)/)![1];
        for (const x of SAMPLE_X) expect(ev(strip(q.answer), x), `${id} ${q.prompt}`).toBeCloseTo(ev(f, ev(g, x)), 6);
      }
      for (const id of ["pc.l3.1", "pc.l3.2", "pc.l3.3", "pc.l3.4", "pc.l3.5"]) {
        const q = gen(id, seed);
        const f = q.prompt.match(/f\(x\) = (.*?)\\\)/)![1];
        const g = q.prompt.match(/g\(x\) = (.*?)\\\)/)![1];
        const v = Number(q.prompt.match(/\((-?\d+)\)\)?\\\)\.( Give|$)/)![1]);
        const fv = ev(f, v);
        const gv = ev(g, v);
        const want = { "pc.l3.1": ev(f, gv), "pc.l3.2": ev(g, fv), "pc.l3.3": fv + gv, "pc.l3.4": fv * gv, "pc.l3.5": fv / gv }[id]!;
        expect(evaluate(q.answer), `${id} ${q.prompt}`).toBeCloseTo(want, 6);
      }
    }
  });

  it("polynomial division answers multiply back to the dividend", () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      // Quotient times divisor equals the polynomial.
      for (const id of ["pc.l6.3", "pc.l6.4"]) {
        const q = gen(id, seed);
        const [p, d] = id === "pc.l6.3" ? q.prompt.match(/\\\(\((.*)\) \\div \((.*)\)\\\)/)!.slice(1) : q.prompt.match(/Divide \\\((.*?)\\\) by \\\((.*?)\\\)/)!.slice(1);
        for (const x of SAMPLE_X) expect(ev(strip(q.answer), x) * ev(d, x), `${id} ${q.prompt}`).toBeCloseTo(ev(p, x), 6);
      }
      // Quotient and remainder.
      const q9 = gen("pc.l6.9", seed);
      const [p9, d9] = q9.prompt.match(/Divide \\\((.*?)\\\) by \\\((.*?)\\\)/)!.slice(1);
      const [qq, rr] = q9.answer.match(/^\\\((.*?)\\\), remainder \\\((.*?)\\\)$/)!.slice(1);
      for (const x of SAMPLE_X) expect(ev(qq, x) * ev(d9, x) + Number(rr)).toBeCloseTo(ev(p9, x), 6);
      // Quotient plus remainder over divisor.
      const q10 = gen("pc.l6.10", seed);
      const p10 = q10.prompt.match(/Write \\\((.*?)\\\) in/)![1];
      for (const x of SAMPLE_X) expect(ev(strip(q10.answer), x), q10.prompt).toBeCloseTo(ev(p10, x), 6);
      // Remainders are p(c).
      for (const id of ["pc.l6.1", "pc.l6.2", "pc.l6.5"]) {
        const q = gen(id, seed);
        const [p, c] = q.prompt.match(/\\\((?:p\(x\) = )?(.*?)\\\) is divided by \\\(x ([+-] \d+)\\\)/)!.slice(1);
        const root = -Number(c.replace(" ", ""));
        expect(Number(q.answer), `${id} ${q.prompt}`).toBe(Math.round(ev(p, root)));
      }
      // Complete factorizations and coefficient problems.
      const q12 = gen("pc.l6.12", seed);
      const p12 = q12.prompt.match(/factor of \\\((.*?)\\\)/)![1];
      for (const x of SAMPLE_X) expect(ev(strip(q12.answer), x), q12.prompt).toBeCloseTo(ev(p12, x), 6);
      const q7 = gen("pc.l6.7", seed);
      const [c7, p7] = q7.prompt.match(/\\\(x ([+-] \d+)\\\) a factor of \\\((.*?)\\\)/)!.slice(1);
      const k7 = Number(q7.answer);
      expect(ev(p7.replace("kx", `(${k7})*x`), -Number(c7.replace(" ", ""))), q7.prompt).toBeCloseTo(0, 6);
    }
  });

  it("polynomial and rational function features are right", () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      // Zeros of the written polynomial are the stated zeros, with the stated leading coefficient.
      const q9 = gen("pc.l5.9", seed);
      const zs = q9.prompt.match(/zeros \\\((.*?)\\\)/)![1].split(", ").map(Number);
      const lc = Number(q9.prompt.match(/coefficient \\\((-?\d+)\\\)/)![1]);
      const f9 = strip(q9.answer).replace("f(x) = ", "");
      for (const z of zs) expect(ev(f9, z)).toBeCloseTo(0, 6);
      expect(ev(f9, 1000) / 1e9).toBeCloseTo(lc, 1);

      // y-intercept is f(0).
      const q7 = gen("pc.l5.7", seed);
      expect(Number(q7.answer)).toBe(Math.round(ev(q7.prompt.match(/f\(x\) = (.*?)\\\)/)![1], 0)));

      // Rational intercepts and holes.
      for (const id of ["pc.l7.6", "pc.l7.7"]) {
        const q = gen(id, seed);
        const f = q.prompt.match(/f\(x\) = (.*?)\\\)\./)![1];
        if (id === "pc.l7.6") expect(ev(f, evaluate(q.answer)), q.prompt).toBeCloseTo(0, 6);
        else expect(ev(f, 0), q.prompt).toBeCloseTo(evaluate(q.answer), 6);
      }
      const q5 = gen("pc.l7.5", seed);
      const f5 = q5.prompt.match(/f\(x\) = (.*?)\\\)/)![1];
      const [hx, hy] = strip(q5.answer).slice(1, -1).split(", ").map(Number);
      expect(ev(f5, hx + 1e-7), q5.prompt).toBeCloseTo(hy, 4);

      // Horizontal asymptote: f(x) for huge x approaches the answer.
      const q2 = gen("pc.l7.2", seed);
      const f2 = q2.prompt.match(/f\(x\) = (.*?)\\\)/)![1];
      expect(ev(f2, 1e7), q2.prompt).toBeCloseTo(evaluate(q2.answer), 4);
    }
  });

  it("transformations move points correctly", () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      // Use f(x) = x^2 + x + 1 (no symmetry) as a test function through the given point's rule.
      const q = gen("pc.l2.8", seed);
      const g = q.prompt.match(/g\(x\) = (.*?)\\\)/)![1].replace(/f\(([^)]*)\)/, "(($1)^2)");
      const v = Number(q.prompt.match(/g\((-?\d+)\)\\\)\.$/)![1]);
      expect(Number(q.answer), q.prompt).toBe(ev(g, v));
    }
  });
});
