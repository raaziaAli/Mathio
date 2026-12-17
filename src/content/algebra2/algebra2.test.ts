import katex from "katex";
import { abs, evaluate, subtract } from "mathjs";
import { describe, expect, it } from "vitest";
import { splitMath } from "@/lib/richtext";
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
        // No wrong choice may be the same solution set written differently.
        const key = (choice: string) =>
          [...new Set(solutions(choice).map((v) => String(evaluate(toMath(v))).replace(/\s/g, "")))].sort().join("|");
        for (const c of q.choices!) {
          if (c !== q.answer) expect(key(c), `${t.id} seed ${seed * 4241}: ${c} equals ${q.answer}`).not.toBe(key(q.answer));
        }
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

/** Checks for questions about features of a function, by evaluating the function itself. */
describe("algebra 2 feature answers match the function", () => {
  const num = (s: string) => evaluate(toMath(s)) as number;
  type Check = { name: string; re: RegExp; check: (q: ReturnType<(typeof algebra2Questions)[number]["generate"]>, m: RegExpMatchArray) => void };
  const near = (a: number, b: number, msg: string) => expect(Math.abs(a - b), msg).toBeLessThan(1e-6);

  const checks: Check[] = [
    {
      name: "zeros",
      re: /What are the zeros of \\\(f\(x\) = (.*?)\\\)\?/,
      check: (q, mm) => {
        for (const s of solutions(q.answer)) near(val(mm[1], num(s)), 0, `${mm[1]} at ${s}`);
      },
    },
    {
      name: "vertex",
      re: /vertex of the graph of \\\(y = (.*?)\\\)\?/,
      check: (q, mm) => {
        const [h, k] = mathOf(q.answer)[0].replace(/[()]/g, "").split(", ").map(Number);
        near(val(mm[1], h), k, `${mm[1]} at vertex ${h}`);
        near(val(mm[1], h + 1), val(mm[1], h - 1), `${mm[1]} symmetric about ${h}`);
      },
    },
    {
      name: "axis of symmetry",
      re: /axis of symmetry of the graph of \\\(y = (.*?)\\\)/,
      check: (q, mm) => {
        const h = Number(q.answer);
        near(val(mm[1], h + 1.5), val(mm[1], h - 1.5), `${mm[1]} symmetric about ${h}`);
      },
    },
    {
      name: "y-intercept",
      re: /y\\\)-intercept of the graph of \\\((?:y|f\(x\)) = (.*?)\\\)\?/,
      check: (q, mm) => near(val(mm[1], 0), Number(q.answer), mm[1]),
    },
    {
      name: "evaluate",
      re: /^Let \\\((?:f|p)\(x\) = (.*?)\\\)\. Find \\\((?:f|p)\((-?\d+)\)\\\)/,
      check: (q, mm) => near(val(mm[1], Number(mm[2])), Number(q.answer), mm[1]),
    },
    {
      name: "remainder",
      re: /remainder when \\\((.*?)\\\) is divided by \\\(\(x ([+-]) (\d+)\)\\\)/,
      check: (q, mm) => near(val(mm[1], (mm[2] === "-" ? 1 : -1) * Number(mm[3])), Number(q.answer), mm[1]),
    },
    {
      name: "factor",
      re: /a factor of \\\(p\(x\) = (.*?)\\\)\?/,
      check: (q, mm) => {
        for (const c of q.choices!) {
          const [, sign, n] = mathOf(c)[0].match(/\(x ([+-]) (\d+)\)/)!;
          const root = (sign === "-" ? 1 : -1) * Number(n);
          expect(Math.abs(val(mm[1], root)) < 1e-9, `${mm[1]}: ${c}`).toBe(c === q.answer);
        }
      },
    },
    {
      name: "extreme value",
      re: /(minimum|maximum) value of \\\(f\(x\) = (.*?)\\\)\?/,
      check: (q, mm) => {
        const ys = Array.from({ length: 401 }, (_, i) => val(mm[2], -20 + i / 10) as number);
        near(mm[1] === "minimum" ? Math.min(...ys) : Math.max(...ys), Number(q.answer), mm[2]);
      },
    },
    {
      name: "maximum height",
      re: /\\\(h\(t\) = (.*?)\\\)\. What is its maximum height/,
      check: (q, mm) => {
        const f = (t: number) => evaluate(toMath(mm[1]), { t }) as number;
        const ys = Array.from({ length: 101 }, (_, i) => f(i / 10));
        near(Math.max(...ys), Number(q.answer), mm[1]);
      },
    },
    {
      name: "time of maximum",
      re: /\\\(h\(t\) = (.*?)\\\)\. After how many seconds does it reach its highest point/,
      check: (q, mm) => {
        const f = (t: number) => evaluate(toMath(mm[1]), { t }) as number;
        const t = Number(q.answer);
        expect(f(t) > f(t - 0.1) && f(t) > f(t + 0.1), mm[1]).toBe(true);
      },
    },
  ];

  for (const c of checks) {
    it(`checks ${c.name}`, () => {
      let found = 0;
      for (const t of algebra2Questions) {
        for (let seed = 1; seed <= 60; seed++) {
          const q = t.generate(new Rng(seed * 8191));
          const mm = q.prompt.match(c.re);
          if (!mm) continue;
          found++;
          c.check(q, mm);
        }
      }
      expect(found, `no questions matched the ${c.name} check`).toBeGreaterThan(0);
    });
  }
});

describe("algebra 2 worked solutions", () => {
  for (const t of algebra2Questions.filter((x) => x.type !== "written")) {
    it(`${t.id} has a worked solution that renders`, () => {
      for (let seed = 1; seed <= 100; seed++) {
        const q = t.generate(new Rng(seed * 523));
        const where = `${t.id} seed ${seed * 523}`;
        expect(q.solution?.length, where).toBeGreaterThan(0);
        for (const step of q.solution!) {
          expect(step, where).not.toMatch(/NaN|undefined|Infinity|\+ -|- -|\+ \+/);
          for (const part of splitMath(step)) {
            if (part.kind === "text") expect(part.value, `${where}: ${step}`).not.toMatch(/\\\(|\\\)/);
            else expect(() => katex.renderToString(part.value, { throwOnError: true }), `${where}: ${part.value}`).not.toThrow();
          }
        }
      }
    });
  }
});
