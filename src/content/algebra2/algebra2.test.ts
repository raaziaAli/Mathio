import { abs, evaluate, subtract } from "mathjs";
import { describe, expect, it } from "vitest";
import { Rng } from "@/lib/questions/rng";
import { algebra2, algebra2Questions } from ".";

const SEEDS = 150;

/** Convert the LaTeX these templates produce into a math.js expression. */
function toMath(tex: string): string {
  let s = tex.replace(/\\left|\\right/g, "").replace(/([0-9a-z)])\\sqrt/g, "$1*\\sqrt");
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)");
    s = s.replace(/\^\{([^{}]*)\}/g, "^($1)");
  }
  return s.replace(/\\cdot/g, "*").replace(/\{|\}/g, "").replace(/([xi0-9)])\s*\(/g, "$1*(");
}

const mathOf = (rich: string) => [...rich.matchAll(/\\\((.*?)\\\)/g)].map((x) => x[1]);
const val = (expr: string, x: number) => evaluate(toMath(expr), { x });
const close = (a: unknown, b: unknown) => (abs(subtract(a as number, b as number)) as unknown as number) < 1e-6;

describe("algebra 2 course", () => {
  it("has 8 lessons in 2 units with unique a2- slugs", () => {
    expect(algebra2.lessons.length).toBe(8);
    expect(new Set(algebra2.lessons.map((l) => l.slug)).size).toBe(8);
    for (const l of algebra2.lessons) expect(l.slug.startsWith("a2-")).toBe(true);
    expect(algebra2Questions.length).toBeGreaterThanOrEqual(100);
  });
});

describe("algebra 2 equivalent-expression answers", () => {
  const re = /^(Simplify|Multiply|Expand|Factor|Rewrite|Which expression is equivalent to) \\\((.*?)\\\)/;
  const ts = algebra2Questions.filter((t) => t.type === "mc" && re.test(t.generate(new Rng(1)).prompt));

  it("finds the templates", () => expect(ts.length).toBeGreaterThanOrEqual(20));

  const xs = [1.3, -0.7, 2.9];
  for (const t of ts) {
    it(`${t.id} (${t.skill}): only the correct choice is equivalent`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 6007));
        const where = `${t.id} seed ${seed * 6007}`;
        const expr = q.prompt.match(re)![2];
        for (const choice of q.choices!) {
          const [c] = mathOf(choice);
          const same = xs.every((x) => close(val(expr, x), val(c, x)));
          expect(same, `${where}: ${expr} vs ${c}`).toBe(choice === q.answer);
        }
      }
    });
  }
});

/** Expand "x = a, \pm b, c \pm d" into a list of LaTeX values. */
function solutions(answer: string): string[] {
  return mathOf(answer).flatMap((seg) =>
    seg
      .replace(/^x = /, "")
      .split(", ")
      .flatMap((item) => {
        if (item.startsWith("\\pm ")) return [item.slice(4), `-(${item.slice(4)})`];
        const pm = item.split(" \\pm ");
        return pm.length === 2 ? [`${pm[0]} + ${pm[1]}`, `${pm[0]} - (${pm[1]})`] : [item];
      }),
  );
}

describe("algebra 2 multiple-choice solutions satisfy their equations", () => {
  const ts = algebra2Questions.filter((t) => t.type === "mc" && /^Solve \\\(.*=.*\\\)/.test(t.generate(new Rng(1)).prompt));

  it("finds the templates", () => expect(ts.length).toBeGreaterThanOrEqual(8));

  for (const t of ts) {
    it(`${t.id} (${t.skill})`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 4241));
        const eq = mathOf(q.prompt)[0];
        const [lhs, rhs] = eq.split("=");
        const sols = solutions(q.answer);
        expect(sols.length).toBeGreaterThan(0);
        for (const s of sols) {
          const x = evaluate(toMath(s));
          const l = evaluate(toMath(lhs), { x });
          const r = evaluate(toMath(rhs), { x });
          expect(close(l, r), `${t.id} seed ${seed * 4241}: ${eq} at x = ${s}`).toBe(true);
        }
      }
    });
  }
});
