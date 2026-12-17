/**
 * Checks that every Algebra 1 question is mathematically right, not just well formed:
 * the keyed answer is correct, and no distractor is accidentally correct too.
 * Each check re-derives the answer independently from the question text.
 */
import { evaluate } from "mathjs";
import { describe, expect, it } from "vitest";
import { getTemplate, questionTemplates } from "@/content";
import { parseNumber } from "@/lib/questions/grade";
import { Rng } from "@/lib/questions/rng";
import type { GeneratedQuestion } from "@/lib/questions/types";
import { splitMath } from "@/lib/richtext";

const SEEDS = 150;

/** LaTeX we generate -> math.js syntax. */
function tex(s: string): string {
  let out = s;
  for (let i = 0; i < 3; i++) out = out.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  return out.replace(/\\cdot/g, "*").replace(/\{|\}/g, "").replace(/\\le/g, "<=").replace(/\\ge/g, ">=");
}

const math = (text: string) => splitMath(text).filter((p) => p.kind !== "text").map((p) => p.value);
const ev = (expr: string, scope: Record<string, number> = {}) => Number(evaluate(tex(expr), scope));
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const XS = [-3.7, -1, 0.5, 2, 4.3];

/** Two expressions in one variable agree at several points. */
function equivalent(a: string, b: string, v = "x") {
  return XS.every((x) => close(ev(a, { [v]: x }), ev(b, { [v]: x })));
}

/** "y = expr" -> expr */
const rhsOfY = (choice: string) => math(choice)[0].replace(/^y\s*=\s*/, "");

function run(id: string, check: (q: GeneratedQuestion, seed: number) => void) {
  it(`${id}: ${getTemplate(id)!.skill}`, () => {
    for (let seed = 1; seed <= SEEDS; seed++) check(getTemplate(id)!.generate(new Rng(seed * 2654435761)), seed);
  });
}

/** The keyed choice is the only one that satisfies `ok`. */
function exactlyCorrect(q: GeneratedQuestion, ok: (choice: string) => boolean, seed: number) {
  const passing = q.choices!.filter(ok);
  expect(passing, `seed ${seed}: ${q.prompt}\nchoices: ${q.choices!.join(" | ")}`).toEqual([q.answer]);
}

const num = (q: GeneratedQuestion) => parseNumber(q.answer)!;

describe("Lesson 1: expressions", () => {
  for (const id of ["a1.l1.1", "a1.l1.2"]) {
    run(id, (q, seed) => {
      const [expr, given] = math(q.prompt);
      const v = Number(given.split("=")[1]);
      expect(num(q), `seed ${seed}`).toBeCloseTo(ev(expr, { x: v }));
    });
  }
  run("a1.l1.3", (q) => {
    const [expr, a, b] = math(q.prompt);
    expect(num(q)).toBeCloseTo(ev(expr, { a: Number(a.split("=")[1]), b: Number(b.split("=")[1]) }));
  });
  for (const id of ["a1.l1.4", "a1.l1.5", "a1.l1.6", "a1.l1.11"]) {
    run(id, (q, seed) => {
      const [expr] = math(q.prompt);
      exactlyCorrect(q, (c) => equivalent(math(c)[0], expr), seed);
    });
  }
  run("a1.l1.8", (q, seed) => {
    const [fee, rate] = [...q.prompt.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
    const v = math(q.prompt)[0];
    exactlyCorrect(q, (c) => [1, 2, 5].every((n) => close(ev(math(c)[0], { [v]: n }), fee + rate * n)), seed);
  });
  run("a1.l1.9", (q) => {
    const expr = math(q.prompt)[0];
    const hours = Number(q.prompt.match(/an? (\d+)-hour/)![1]);
    expect(num(q)).toBeCloseTo(ev(expr, { h: hours }));
  });
  run("a1.l1.10", (q) => {
    const expr = math(q.prompt)[0];
    // Constant term is the value at x = 0; x-coefficient is the derivative at 0.
    const c = ev(expr, { x: 0 });
    const b = (ev(expr, { x: 1 }) - ev(expr, { x: -1 })) / 2;
    expect(num(q)).toBe(q.prompt.includes("constant term") ? c : b);
  });
  run("a1.l1.13", (q, seed) => {
    const [len, wid] = math(q.prompt);
    exactlyCorrect(q, (c) => equivalent(math(c)[0], `2*(${len}) + 2*(${wid})`), seed);
  });
});

describe("Lesson 2: solving equations", () => {
  run("a1.l2.8", (q) => {
    const [fee, rate, total] = [...q.prompt.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
    expect(fee + rate * num(q)).toBe(total);
  });
  run("a1.l2.9", (q) => {
    const [, a, op, b, result] = q.prompt.match(/by (\d+), then (add|subtract) (\d+)\. The result is (-?\d+)/)!;
    expect(Number(a) * num(q) + (op === "add" ? 1 : -1) * Number(b)).toBe(Number(result));
  });
  run("a1.l2.10", (q, seed) => {
    const eq = math(q.prompt)[1];
    const [l, r] = eq.split("=");
    exactlyCorrect(q, (c) => close(ev(l, { x: Number(math(c)[0]) }), ev(r)), seed);
  });
  run("a1.l2.11", (q, seed) => {
    const [price, fee, total] = [...q.prompt.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
    const tickets = (total - fee) / price;
    exactlyCorrect(q, (c) => {
      const [l, r] = math(c)[0].split("=");
      return close(ev(l, { t: tickets }), ev(r)) && !close(ev(l, { t: tickets + 1 }), ev(r));
    }, seed);
  });
});

describe("Lesson 3: variables on both sides", () => {
  const kind = (eq: string) => {
    const [l, r] = eq.split("=");
    const d0 = ev(l, { x: 0 }) - ev(r, { x: 0 });
    const d1 = ev(l, { x: 1 }) - ev(r, { x: 1 });
    if (!close(d0, d1)) return "one";
    return close(d0, 0) ? "infinite" : "none";
  };
  run("a1.l3.4", (q) => {
    const k = kind(math(q.prompt)[0]);
    expect(q.answer).toBe({ one: "Exactly one solution", none: "No solution", infinite: "Infinitely many solutions" }[k]);
  });
  run("a1.l3.8", (q, seed) => exactlyCorrect(q, (c) => kind(math(c)[0]) === "none", seed));
  run("a1.l3.5", (q) => {
    const [a, fee, b] = [...q.prompt.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
    expect(a * num(q)).toBe(fee + b * num(q));
  });
  run("a1.l3.11", (q) => {
    const [h1, r1, h2, r2] = [...q.prompt.matchAll(/(\d+) cm/g)].map((m) => Number(m[1]));
    expect(h1 - r1 * num(q)).toBe(h2 - r2 * num(q));
    // Both candles must still be burning when they reach the same height.
    expect(h2 - r2 * num(q)).toBeGreaterThanOrEqual(2);
  });
});

describe("Lesson 4: inequalities", () => {
  const holds = (ineq: string, x: number) => Boolean(evaluate(tex(ineq), { x }));
  run("a1.l4.3", (q) => {
    const [budget, fixed, price] = [...q.prompt.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
    const n = num(q);
    expect(fixed + price * n).toBeLessThanOrEqual(budget);
    expect(fixed + price * (n + 1)).toBeGreaterThan(budget);
  });
  run("a1.l4.4", (q) => {
    const [goal, have, per] = [...q.prompt.matchAll(/\$(\d+)/g)].map((m) => Number(m[1]));
    const n = num(q);
    expect(have + per * n).toBeGreaterThanOrEqual(goal);
    expect(have + per * (n - 1)).toBeLessThan(goal);
  });
  run("a1.l4.5", (q, seed) => {
    const ineq = math(q.prompt)[1];
    exactlyCorrect(q, (c) => holds(ineq, Number(math(c)[0])), seed);
  });
  run("a1.l4.6", (q) => {
    const [ineq] = math(q.prompt);
    const k = Number(ineq.split(/<|>|\\le|\\ge/)[1]);
    const closed = holds(ineq, k);
    const right = holds(ineq, k + 1);
    expect(q.answer.startsWith(closed ? "Closed" : "Open")).toBe(true);
    expect(q.answer.endsWith(right ? "right" : "left")).toBe(true);
  });
});

describe("Lesson 5: functions", () => {
  const fOf = (q: GeneratedQuestion) => math(q.prompt)[0].replace(/^[fg]\(x\)\s*=\s*/, "");
  for (const id of ["a1.l5.1", "a1.l5.2"]) {
    run(id, (q) => {
      const at = Number(math(q.prompt)[1].match(/\((-?\d+)\)/)![1]);
      expect(num(q)).toBe(ev(fOf(q), { x: at }));
    });
  }
  run("a1.l5.3", (q) => {
    const target = Number(math(q.prompt)[2].split("=")[1]);
    expect(ev(fOf(q), { x: num(q) })).toBe(target);
  });
  run("a1.l5.4", (q) => {
    const pairs = [...math(q.prompt)[0].matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const isFunction = pairs.every(([x, y]) => pairs.every(([x2, y2]) => x !== x2 || y === y2));
    expect(q.answer.startsWith("Yes")).toBe(isFunction);
  });
  const setVals = (s: string) => s.replace(/\\[{}]/g, "").split(",").map((v) => Number(v.trim())).sort((a, b) => a - b);
  const pairsOf = (s: string) => [...s.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  for (const [id, idx] of [["a1.l5.5", 0], ["a1.l5.6", 1]] as const) {
    run(id, (q, seed) => {
      const want = [...new Set(pairsOf(math(q.prompt)[0]).map((p) => p[idx]))].sort((a, b) => a - b);
      exactlyCorrect(q, (c) => JSON.stringify(setVals(math(c)[0])) === JSON.stringify(want), seed);
    });
  }
  run("a1.l5.14", (q, seed) => {
    const [fx, dom] = math(q.prompt);
    const f = fx.replace(/^f\(x\) = /, "");
    const want = [...new Set(setVals(dom).map((x) => ev(f, { x })))].sort((a, b) => a - b);
    exactlyCorrect(q, (c) => JSON.stringify(setVals(math(c)[0])) === JSON.stringify(want), seed);
  });
  run("a1.l5.12", (q) => {
    const [p, r] = [...math(q.prompt)[1].matchAll(/f\((-?\d+)\)/g)].map((m) => Number(m[1]));
    expect(num(q)).toBe(ev(fOf(q), { x: p }) + ev(fOf(q), { x: r }));
  });
  run("a1.l5.13", (q, seed) => {
    const pairs = (s: string) => [...s.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const notFn = (c: string) => pairs(c).some(([x, y]) => pairs(c).some(([x2, y2]) => x === x2 && y !== y2));
    exactlyCorrect(q, (c) => notFn(math(c)[0]), seed);
  });
});

describe("Lesson 6: slope", () => {
  const pts = (q: GeneratedQuestion) =>
    [...q.prompt.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  for (const id of ["a1.l6.1", "a1.l6.7"]) {
    run(id, (q) => {
      const [[x1, y1], [x2, y2]] = pts(q);
      expect(num(q)).toBeCloseTo((y2 - y1) / (x2 - x1), 6);
    });
  }
  run("a1.l6.3", (q) => {
    const [[x1, y1], [x2, y2]] = pts(q);
    const kind = x1 === x2 ? "Undefined" : y1 === y2 ? "Zero" : (y2 - y1) / (x2 - x1) > 0 ? "Positive" : "Negative";
    expect(q.answer).toBe(kind);
  });
  run("a1.l6.6", (q) => {
    const m = Number(math(q.prompt)[0]);
    const [x1, y1] = pts(q)[0];
    const x2 = Number(q.prompt.match(/\((-?\d+), k\)/)![1]);
    expect((num(q) - y1) / (x2 - x1)).toBe(m);
  });
  run("a1.l6.11", (q) => {
    const [, dir, rise, run_] = q.prompt.match(/goes (up|down) (\d+) units for every (\d+)/)!;
    expect(num(q)).toBeCloseTo(((dir === "down" ? -1 : 1) * Number(rise)) / Number(run_), 6);
  });
  run("a1.l6.10", (q, seed) => {
    const slope = (c: string) => Math.abs(ev(rhsOfY(c), { x: 1 }) - ev(rhsOfY(c), { x: 0 }));
    const lines = q.choices!.filter((c) => c.startsWith("\\("));
    const max = Math.max(...lines.map(slope));
    exactlyCorrect(q, (c) => c.startsWith("\\(") && slope(c) === max, seed);
  });
});

describe("Lesson 7: slope-intercept form", () => {
  const std = (q: GeneratedQuestion) => {
    const [l, r] = math(q.prompt).find((s) => s.includes("="))!.split("=");
    return { l, C: ev(r) };
  };
  run("a1.l7.1", (q) => {
    const e = math(q.prompt)[0].replace(/^y = /, "");
    expect(num(q)).toBe(ev(e, { x: 1 }) - ev(e, { x: 0 }));
  });
  run("a1.l7.3", (q) => {
    const { l, C } = std(q);
    // Solve for y at x = 0 and x = 1 using linearity in y.
    const yAt = (x: number) => (C - ev(l, { x, y: 0 })) / (ev(l, { x, y: 1 }) - ev(l, { x, y: 0 }));
    expect(num(q)).toBeCloseTo(yAt(1) - yAt(0), 6);
  });
  run("a1.l7.4", (q) => {
    const { l, C } = std(q);
    expect(num(q)).toBeCloseTo((C - ev(l, { x: 0, y: 0 })) / (ev(l, { x: 0, y: 1 }) - ev(l, { x: 0, y: 0 })), 6);
  });
  run("a1.l7.5", (q, seed) => {
    const { l, C } = std(q);
    exactlyCorrect(q, (c) => XS.every((x) => close(ev(l, { x, y: ev(rhsOfY(c), { x }) }), C)), seed);
  });
  run("a1.l7.9", (q, seed) => {
    const line = math(q.prompt)[0].replace(/^y = /, "");
    exactlyCorrect(q, (c) => {
      const [, x, y] = math(c)[0].match(/\((-?\d+), (-?\d+)\)/)!;
      return close(ev(line, { x: Number(x) }), Number(y));
    }, seed);
  });
  run("a1.l7.10", (q, seed) => {
    const [m, b] = math(q.prompt).filter((s) => s !== "y").map(Number);
    exactlyCorrect(q, (c) => equivalent(rhsOfY(c), `${m}*x + ${b}`), seed);
  });
  run("a1.l7.14", (q, seed) => {
    const [, , y] = math(q.prompt)[0].match(/\((-?\d+), (-?\d+)\)/)!;
    exactlyCorrect(q, (c) => math(c)[0] === `y = ${y}`, seed);
  });
  run("a1.l7.12", (q) => {
    expect(ev(math(q.prompt)[1].replace(/^y = /, ""), { x: num(q) })).toBe(0);
  });
});

describe("Lesson 8: linear models", () => {
  const pts = (s: string) => [...s.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const through = (c: string, ps: number[][]) => ps.every(([x, y]) => close(ev(rhsOfY(c), { x }), y));
  run("a1.l8.1", (q) => {
    const m = Number(math(q.prompt)[0]);
    const [[x, y]] = pts(q.prompt);
    expect(num(q)).toBe(y - m * x);
  });
  run("a1.l8.2", (q, seed) => {
    const m = Number(math(q.prompt)[0]);
    const ps = pts(q.prompt);
    exactlyCorrect(q, (c) => through(c, ps) && close(ev(rhsOfY(c), { x: 1 }) - ev(rhsOfY(c), { x: 0 }), m), seed);
  });
  run("a1.l8.3", (q, seed) => exactlyCorrect(q, (c) => through(c, pts(q.prompt)), seed));
  run("a1.l8.4", (q) => {
    const [[x1, y1], [x2, y2]] = pts(q.prompt);
    expect(num(q)).toBe(y1 - ((y2 - y1) / (x2 - x1)) * x1);
  });
  run("a1.l8.9", (q, seed) => {
    const orig = math(q.prompt)[0].replace(/^y = /, "");
    const m = ev(orig, { x: 1 }) - ev(orig, { x: 0 });
    const ps = pts(q.prompt);
    exactlyCorrect(
      q,
      (c) => through(c, ps) && close(ev(rhsOfY(c), { x: 1 }) - ev(rhsOfY(c), { x: 0 }), m) && !equivalent(rhsOfY(c), orig),
      seed,
    );
  });
  run("a1.l7.13", (q, seed) => {
    const table = math(q.prompt)[0];
    const xs = table.match(/x & ([^\\]+)\\\\/)![1].split("&").map(Number);
    const ys = table.match(/y & ([^\\]+?) \\end/)![1].split("&").map(Number);
    exactlyCorrect(q, (c) => xs.every((x, i) => close(ev(rhsOfY(c), { x }), ys[i])), seed);
  });
  run("a1.l8.12", (q, seed) => {
    const lines = [...q.prompt.matchAll(/\$(\d+) to join plus \$(\d+) per month/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(lines[0][0] + lines[0][1] * num(q), `seed ${seed}`).toBe(lines[1][0] + lines[1][1] * num(q));
  });
});

describe("robustness", () => {
  it("every Algebra 1 template generates without errors for 5,000 seeds", () => {
    const failures: string[] = [];
    for (const t of questionTemplates.filter((x) => x.id.startsWith("a1."))) {
      for (let seed = 0; seed < 5000; seed++) {
        try {
          t.generate(new Rng(seed));
        } catch (e) {
          failures.push(`${t.id} seed ${seed}: ${(e as Error).message}`);
        }
      }
    }
    expect(failures.slice(0, 5)).toEqual([]);
  });

  it("formats coefficients of 1 without a visible 1", () => {
    for (const t of questionTemplates.filter((x) => x.id.startsWith("a1."))) {
      for (let seed = 0; seed < 300; seed++) {
        const q = t.generate(new Rng(seed));
        for (const text of [q.prompt, ...(q.solution ?? [])]) {
          for (const tex of math(text)) {
            expect(tex, `${t.id} seed ${seed}`).not.toMatch(/(^|[^\d.])1(x|t|n|h|\()|\+ 1x/);
          }
        }
      }
    }
  });
});
