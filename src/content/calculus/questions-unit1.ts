import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { frac, fracText, lin, m, num } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { evalPoly, lim, mulPoly, poly, sgn, type Term, xm, xMinus } from "./helpers";

const DNE = "The limit does not exist";

/** Distinct integers in a range. */
function distinct(r: Rng, n: number, min: number, max: number, exclude: number[] = []): number[] {
  const out = new Set<number>();
  while (out.size < n) {
    const v = r.int(min, max);
    if (!exclude.includes(v)) out.add(v);
  }
  return [...out];
}

/** Quadratic p x^2 + q x + c with small integer coefficients. */
function quad(r: Rng): Term[] {
  return [
    [r.nonzero(-4, 4), 2],
    [r.int(-8, 8), 1],
    [r.int(-9, 9), 0],
  ];
}

/** A two-piece function, as LaTeX cases. */
function piecewise(left: string, right: string, c: number, leftOp = "<", rightOp = "\\ge"): string {
  return `f(x) = \\begin{cases} ${left}, & x ${leftOp} ${c} \\\\ ${right}, & x ${rightOp} ${c} \\end{cases}`;
}

/** A three-piece function with its own value at c. */
function piecewise3(left: string, k: number, right: string, c: number): string {
  return `f(x) = \\begin{cases} ${left}, & x < ${c} \\\\ ${k}, & x = ${c} \\\\ ${right}, & x > ${c} \\end{cases}`;
}

/** Linear expression a x + b whose value at c is `target`. */
function lineThrough(r: Rng, c: number, target: number): string {
  const a = r.nonzero(-4, 4);
  return lin(a, target - a * c);
}

// ───────────── Lesson 1: Rates of change ─────────────
const l1 = lessonTemplates("calc.l1", "calc-rates-of-change", [
  {
    skill: "Average rate of change of a quadratic",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const f = quad(r);
      const [a, b] = distinct(r, 2, -4, 6).sort((x, y) => x - y);
      const fa = evalPoly(f, a);
      const fb = evalPoly(f, b);
      return numQ({
        prompt: `Find the average rate of change of ${m(`f(x) = ${poly(f)}`)} on the interval ${m(`[${a}, ${b}]`)}.`,
        answer: fracText(fb - fa, b - a),
        display: m(`\\frac{f(${b}) - f(${a})}{${b} - (${a})} = \\frac{${fb} - (${fa})}{${b - a}} = ${frac(fb - fa, b - a)}`),
      });
    },
  },
  {
    skill: "Average rate of change from a table",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const xs = [0, 2, 4, 6, 8];
      const ys = xs.map(() => r.int(-20, 40));
      const [i, j] = distinct(r, 2, 0, 4).sort((a, b) => a - b);
      const table = `\\begin{array}{c|ccccc} x & ${xs.join(" & ")} \\\\ \\hline g(x) & ${ys.join(" & ")} \\end{array}`;
      return numQ({
        prompt: `Use the table to find the average rate of change of ${m("g")} from ${m(`x = ${xs[i]}`)} to ${m(`x = ${xs[j]}`)}. \\[${table}\\]`,
        answer: fracText(ys[j] - ys[i], xs[j] - xs[i]),
      });
    },
  },
  {
    skill: "Average velocity of a falling object",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const h0 = r.int(10, 40) * 10;
      const t1 = r.int(0, 2);
      const t2 = t1 + r.int(1, 3);
      const s = (t: number) => h0 - 16 * t * t;
      return numQ({
        prompt: `A stone is dropped from a cliff. Its height after ${m("t")} seconds is ${m(`s(t) = ${h0} - 16t^2`)} feet. Find its average velocity, in feet per second, from ${m(`t = ${t1}`)} to ${m(`t = ${t2}`)}.`,
        answer: (s(t2) - s(t1)) / (t2 - t1),
        display: `${m((s(t2) - s(t1)) / (t2 - t1))} ft/s (negative because the height is decreasing)`,
      });
    },
  },
  {
    skill: "Slope of a secant line",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const f: Term[] = [
        [r.pick([1, -1, 2]), 3],
        [r.int(-3, 3), 2],
        [r.int(-6, 6), 1],
      ];
      const [a, b] = distinct(r, 2, -3, 3).sort((x, y) => x - y);
      return numQ({
        prompt: `Find the slope of the secant line to ${m(`y = ${poly(f)}`)} through the points where ${m(`x = ${a}`)} and ${m(`x = ${b}`)}.`,
        answer: fracText(evalPoly(f, b) - evalPoly(f, a), b - a),
      });
    },
  },
  {
    skill: "Estimate an instantaneous rate with a small interval",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const p = r.nonzero(-3, 3);
      const q = r.int(-6, 6);
      const a = r.int(-3, 4);
      const f: Term[] = [
        [p, 2],
        [q, 1],
      ];
      return numQ({
        prompt: `Estimate the instantaneous rate of change of ${m(`f(x) = ${poly(f)}`)} at ${m(`x = ${a}`)} by finding the average rate of change on ${m(`[${a}, ${a}.001]`)} and rounding to the nearest whole number.`,
        answer: 2 * p * a + q,
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Estimate an instantaneous rate from shrinking intervals",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const L = r.int(-12, 20);
      const k = r.int(2, 9);
      const rows = [0.1, 0.01, 0.001];
      const right = rows.map((h) => num(L + k * h));
      const left = rows.map((h) => num(L - k * h));
      const table = `\\begin{array}{c|ccc} \\text{interval} & [2, 2.1] & [2, 2.01] & [2, 2.001] \\\\ \\hline \\text{average rate} & ${right.join(" & ")} \\end{array}`;
      const table2 = `\\begin{array}{c|ccc} \\text{interval} & [1.9, 2] & [1.99, 2] & [1.999, 2] \\\\ \\hline \\text{average rate} & ${left.join(" & ")} \\end{array}`;
      return numQ({
        prompt: `The tables show average rates of change of a function ${m("f")} on shrinking intervals next to ${m("x = 2")}. Estimate the instantaneous rate of change at ${m("x = 2")}. \\[${table}\\] \\[${table2}\\]`,
        answer: L,
      });
    },
  },
  {
    skill: "Interpret an average rate of change",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(0, 5);
      const b = a + r.int(2, 6);
      const k = r.int(2, 9);
      const loss = r.next() < 0.5;
      const rate = loss ? -k : k;
      const dir = loss ? "lost" : "gained";
      return mcQ(r, {
        prompt: `${m("V(t)")} is the number of gallons of water in a tank ${m("t")} minutes after a valve is opened. The average rate of change of ${m("V")} on ${m(`[${a}, ${b}]`)} is ${m(rate)}. What does this mean?`,
        correct: `Between minute ${a} and minute ${b}, the tank ${dir} an average of ${k} gallons per minute.`,
        wrong: [
          `At minute ${b}, the tank holds ${k} gallons.`,
          `The tank ${dir} exactly ${k} gallons every minute between minute ${a} and minute ${b}.`,
          `Between minute ${a} and minute ${b}, the tank ${dir} a total of ${k} gallons.`,
        ],
      });
    },
  },
  {
    skill: "Average rate of change of a square root function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b] = distinct(r, 2, 0, 9).sort((x, y) => x - y);
      return numQ({
        prompt: `Find the average rate of change of ${m("f(x) = \\sqrt{x}")} on ${m(`[${a * a}, ${b * b}]`)}.`,
        answer: fracText(b - a, b * b - a * a),
        display: m(`\\frac{${b} - ${a}}{${b * b} - ${a * a}} = ${frac(b - a, b * b - a * a)}`),
      });
    },
  },
  {
    skill: "Equation of a secant line",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [a, b] = distinct(r, 2, -4, 5).sort((x, y) => x - y);
      const s = a + b;
      const y0 = a * a;
      const yint = y0 - s * a;
      return mcQ(r, {
        prompt: `Which is the equation of the secant line to ${m("y = x^2")} through the points where ${m(`x = ${a}`)} and ${m(`x = ${b}`)}?`,
        correct: m(`y = ${lin(s, yint)}`),
        wrong: [m(`y = ${lin(s, y0)}`), m(`y = ${lin(b - a, yint)}`), m(`y = ${lin(-s, yint)}`), m(`y = ${lin(s, -yint)}`), m(`y = ${lin(2 * a, yint)}`), m(`y = ${lin(s + 1, yint)}`)],
      });
    },
  },
  {
    skill: "Compare average rates of change on different intervals",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const intervals: Array<[number, number]> = [
        [0, 2],
        [1, 3],
        [2, 4],
        [0, 4],
      ];
      for (;;) {
        const ys = [0, 1, 2, 3, 4].map(() => r.int(-10, 25));
        const rates = intervals.map(([a, b]) => (ys[b] - ys[a]) / (b - a));
        const best = Math.max(...rates);
        if (rates.filter((x) => x === best).length !== 1) continue;
        const label = ([a, b]: [number, number]) => m(`[${a}, ${b}]`);
        const table = `\\begin{array}{c|ccccc} x & 0 & 1 & 2 & 3 & 4 \\\\ \\hline h(x) & ${ys.join(" & ")} \\end{array}`;
        const correct = intervals[rates.indexOf(best)];
        return mcQ(r, {
          prompt: `On which interval does ${m("h")} have the greatest average rate of change? \\[${table}\\]`,
          correct: label(correct),
          wrong: intervals.filter((i) => i !== correct).map(label),
        });
      }
    },
  },
  {
    skill: "Find an endpoint for a given average rate",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 4);
      const b = a + r.int(1, 6);
      return numQ({
        prompt: `The average rate of change of ${m("f(x) = x^2")} on ${m(`[${a}, b]`)} is ${m(a + b)}. Find ${m("b")}, where ${m(`b > ${a}`)}.`,
        answer: b,
        display: m(`\\frac{b^2 - ${a * a}}{b - (${a})} = b + (${a}) = ${a + b}`) + `, so ${m(`b = ${b}`)}`,
      });
    },
  },
  {
    skill: "Estimate an instantaneous velocity (show work)",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.pick([4, 5, 8, 10]);
      const a = r.int(1, 4);
      const avg = (h: number) => num((c * ((a + h) ** 2 - a * a)) / h);
      return writtenQ({
        prompt: `A ball rolls down a ramp. After ${m("t")} seconds it has traveled ${m(`d(t) = ${c}t^2`)} feet. (a) Find the average velocity on ${m(`[${a}, ${a + 0.1}]`)} and on ${m(`[${a}, ${a + 0.01}]`)}. (b) Estimate the velocity at exactly ${m(`t = ${a}`)} and explain how you know.`,
        model: `(a) ${m(avg(0.1))} ft/s and ${m(avg(0.01))} ft/s. (b) About ${m(2 * c * a)} ft/s: the average velocities get closer and closer to ${m(2 * c * a)} as the interval shrinks.`,
        rubric:
          "1 point: both average velocities correct with work shown. 1 point: estimate of the instantaneous velocity with an explanation based on the shrinking intervals.",
      });
    },
  },
  {
    skill: "Explain secant lines and tangent lines",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const a = r.int(1, 5);
      return writtenQ({
        prompt: `Jordan wants the speed of a car at exactly ${m(`t = ${a}`)} seconds and computes ${m(`\\frac{s(${a}) - s(${a})}{${a} - ${a}}`)}. Explain what goes wrong, and describe a method that will work.`,
        model: `The fraction is ${m("\\frac{0}{0}")}, which has no value: an interval of zero width gives no information. Instead, compute average speeds on shorter and shorter intervals such as ${m(`[${a}, ${a}.1]`)}, ${m(`[${a}, ${a}.01]`)} and ${m(`[${a}, ${a}.001]`)} (and from the left) and see what value they approach. That value is the instantaneous speed, the slope of the tangent line.`,
        rubric:
          "1 point: identifies that the computation gives 0/0 (no value). 1 point: describes shrinking intervals and the value they approach.",
      });
    },
  },
]);

// ───────────── Lesson 2: Limits from tables and graphs ─────────────
const l2 = lessonTemplates("calc.l2", "calc-limits-numerically", [
  {
    skill: "Estimate a limit from a table",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-5, 6);
      const L = r.int(-15, 15);
      const k1 = r.int(2, 9) * r.sign();
      const k2 = r.int(2, 9) * r.sign();
      const hs = [0.1, 0.01, 0.001];
      const left = hs.map((h) => num(L + k1 * h));
      const right = [...hs].reverse().map((h) => num(L + k2 * h));
      const xsL = hs.map((h) => num(a - h));
      const xsR = [...hs].reverse().map((h) => num(a + h));
      const table = `\\begin{array}{c|ccc|ccc} x & ${xsL.join(" & ")} & ${xsR.join(" & ")} \\\\ \\hline f(x) & ${left.join(" & ")} & ${right.join(" & ")} \\end{array}`;
      return numQ({
        prompt: `Use the table to estimate ${m(lim(a, "f(x)"))}. \\[${table}\\]`,
        answer: L,
      });
    },
  },
  {
    skill: "Left-hand limit of a piecewise function",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.int(-3, 4);
      const L = r.int(-9, 9);
      const R = r.int(-9, 9);
      return numQ({
        prompt: `Find ${m(lim(c, "f(x)", "-"))} for ${m(piecewise(lineThrough(r, c, L), lineThrough(r, c, R), c))}`,
        answer: L,
      });
    },
  },
  {
    skill: "Right-hand limit of a piecewise function",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.int(-3, 4);
      const L = r.int(-9, 9);
      const p = r.nonzero(-2, 2);
      const R = r.int(-9, 9);
      const right = poly([
        [p, 2],
        [R - p * c * c, 0],
      ]);
      return numQ({
        prompt: `Find ${m(lim(c, "f(x)", "+"))} for ${m(piecewise(lineThrough(r, c, L), right, c))}`,
        answer: R,
      });
    },
  },
  {
    skill: "Decide whether a two-sided limit exists",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.int(-3, 4);
      const L = r.int(-8, 8);
      const exists = r.next() < 0.5;
      const R = exists ? L : L + r.int(1, 5) * r.sign();
      const kk = r.nonzero(-9, 9, [L, R]);
      const correct = exists ? m(L) : DNE;
      return mcQ(r, {
        prompt: `Find ${m(lim(c, "f(x)"))} for ${m(piecewise3(lineThrough(r, c, L), kk, lineThrough(r, c, R), c))}`,
        correct,
        wrong: exists ? [m(kk), DNE, m(L + kk)] : [m(L), m(R), m(kk)],
      });
    },
  },
  {
    skill: "Limit at a hole",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-4, 4);
      const b = r.int(-9, 9);
      const L = c * c + b;
      const kk = r.nonzero(-9, 9, [L]);
      return numQ({
        prompt: `Let ${m(`f(x) = ${poly([[1, 2], [b, 0]])}`)} for ${m(`x \\ne ${c}`)}, and ${m(`f(${c}) = ${kk}`)}. Find ${m(lim(c, "f(x)"))}.`,
        answer: L,
        display: `${m(L)} (the value ${m(`f(${c}) = ${kk}`)} does not affect the limit)`,
      });
    },
  },
  {
    skill: "One-sided limits of the greatest integer function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const n = r.int(-4, 6);
      const k = r.int(-5, 5);
      const side = r.pick(["-", "+"] as const);
      const expr = k === 0 ? "\\lfloor x \\rfloor" : `\\left(\\lfloor x \\rfloor ${sgn(k)}\\right)`;
      return numQ({
        prompt: `${m("\\lfloor x \\rfloor")} is the greatest integer less than or equal to ${m("x")}. Find ${m(lim(n, expr, side))}.`,
        answer: (side === "-" ? n - 1 : n) + k,
      });
    },
  },
  {
    skill: "Estimate a trigonometric limit with a table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 9);
      const b = r.int(1, 5);
      const den = b === 1 ? "x" : `${b}x`;
      return numQ({
        prompt: `Use a table of values (in radians) to estimate ${m(lim(0, `\\frac{\\sin(${a}x)}{${den}}`))}. Give an exact fraction or a decimal.`,
        answer: fracText(a, b),
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "One-sided infinite limits",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.int(-4, 5);
      const k = r.nonzero(-6, 6);
      const side = r.pick(["-", "+"] as const);
      const positive = (k > 0) === (side === "+");
      return mcQ(r, {
        prompt: `Describe ${m(lim(c, `\\frac{${k}}{${xm(c)}}`, side))}.`,
        correct: positive ? m("\\infty") : m("-\\infty"),
        wrong: [positive ? m("-\\infty") : m("\\infty"), m(0), m(k)],
      });
    },
  },
  {
    skill: "Two-sided limit with a vertical asymptote",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.int(-4, 5);
      const k = r.int(1, 9);
      const even = r.next() < 0.5;
      const den = even ? `(${xm(c)})^2` : xm(c);
      return mcQ(r, {
        prompt: `Which best describes ${m(lim(c, `\\frac{${k}}{${den}}`))}?`,
        correct: even
          ? `It grows without bound: ${m("\\infty")}, so the limit does not exist as a number`
          : "It does not exist: the function heads to \\(\\infty\\) on one side and \\(-\\infty\\) on the other",
        wrong: [
          even
            ? "It does not exist: the function heads to \\(\\infty\\) on one side and \\(-\\infty\\) on the other"
            : `It grows without bound: ${m("\\infty")}, so the limit does not exist as a number`,
          `It equals ${m(0)}`,
          `It equals ${m(k)}`,
        ],
      });
    },
  },
  {
    skill: "Recognize a jump in a table",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-3, 5);
      const A = r.int(-8, 8);
      const B = A + r.int(2, 6) * r.sign();
      const hs = [0.1, 0.01, 0.001];
      const left = hs.map((h) => num(A - 2 * h));
      const right = [...hs].reverse().map((h) => num(B + 3 * h));
      const xsL = hs.map((h) => num(a - h));
      const xsR = [...hs].reverse().map((h) => num(a + h));
      const table = `\\begin{array}{c|ccc|ccc} x & ${xsL.join(" & ")} & ${xsR.join(" & ")} \\\\ \\hline g(x) & ${left.join(" & ")} & ${right.join(" & ")} \\end{array}`;
      const mid = (A + B) / 2;
      return mcQ(r, {
        prompt: `Based on the table, what is ${m(lim(a, "g(x)"))}? \\[${table}\\]`,
        correct: DNE,
        wrong: [m(A), m(B), m(num(mid))],
      });
    },
  },
  {
    skill: "Read limits from a described graph",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.int(-3, 4);
      const [A, B, K] = distinct(r, 3, -6, 8);
      const which = r.pick(["left", "right", "value"] as const);
      const ask = { left: m(lim(c, "f(x)", "-")), right: m(lim(c, "f(x)", "+")), value: m(`f(${c})`) }[which];
      const answer = { left: A, right: B, value: K }[which];
      return numQ({
        prompt: `The graph of ${m("f")} approaches the point ${m(`(${c}, ${A})`)} from the left, where there is an open circle, and starts again at ${m(`(${c}, ${B})`)} going to the right, also with an open circle. A filled dot sits at ${m(`(${c}, ${K})`)}. Find ${ask}.`,
        answer,
      });
    },
  },
  {
    skill: "Sketch a graph that meets limit conditions",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const c = r.int(-2, 3);
      const [A, B, K] = distinct(r, 3, -4, 5);
      return writtenQ({
        prompt: `Sketch the graph of a function ${m("f")} with ${m(`${lim(c, "f(x)", "-")} = ${A}`)}, ${m(`${lim(c, "f(x)", "+")} = ${B}`)} and ${m(`f(${c}) = ${K}`)}. Then explain whether ${m(lim(c, "f(x)"))} exists.`,
        model: `Any graph that approaches an open circle at ${m(`(${c}, ${A})`)} from the left, leaves an open circle at ${m(`(${c}, ${B})`)} to the right, and has a filled dot at ${m(`(${c}, ${K})`)}. The two-sided limit does not exist because the one-sided limits ${m(A)} and ${m(B)} are different.`,
        rubric:
          "1 point: graph shows both one-sided behaviors and the filled dot correctly. 1 point: states the limit does not exist because the one-sided limits differ.",
      });
    },
  },
  {
    skill: "Explain a limit where the function is undefined",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const num1 = poly(mulPoly(xMinus(a), xMinus(-a)));
      return writtenQ({
        prompt: `Sam says ${m(lim(a, `\\frac{${num1}}{${xm(a)}}`))} cannot exist because the function is not defined at ${m(`x = ${a}`)}. Use a table of values to find the limit, and explain why Sam is wrong.`,
        model: `Values near ${m(`x = ${a}`)} (for example ${m(num(a - 0.01))} and ${m(num(a + 0.01))}) give outputs near ${m(2 * a)}, so the limit is ${m(2 * a)}. A limit describes what ${m("f(x)")} approaches as ${m("x")} gets close to ${m(a)}; it never uses the value at ${m(a)} itself, so the function does not even need to be defined there.`,
        rubric: "1 point: correct limit supported by a table. 1 point: explains that a limit does not depend on the value at the point.",
      });
    },
  },
]);

// ───────────── Lesson 3: Limits algebraically ─────────────
const l3 = lessonTemplates("calc.l3", "calc-limits-algebraically", [
  {
    skill: "Limit of a polynomial by substitution",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const f: Term[] = [
        [r.nonzero(-3, 3), 3],
        [r.int(-5, 5), 2],
        [r.int(-9, 9), 1],
        [r.int(-9, 9), 0],
      ];
      const a = r.int(-3, 3);
      return numQ({ prompt: `Find ${m(lim(a, `\\left(${poly(f)}\\right)`))}.`, answer: evalPoly(f, a) });
    },
  },
  {
    skill: "Limit of a rational function by substitution",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      for (;;) {
        const a = r.int(-4, 4);
        const top: Term[] = [
          [1, 2],
          [r.int(-6, 6), 1],
          [r.int(-9, 9), 0],
        ];
        const bot: Term[] = [
          [r.nonzero(-3, 3), 1],
          [r.int(-9, 9), 0],
        ];
        const d = evalPoly(bot, a);
        if (d === 0) continue;
        return numQ({
          prompt: `Find ${m(lim(a, `\\frac{${poly(top)}}{${poly(bot)}}`))}.`,
          answer: fracText(evalPoly(top, a), d),
        });
      }
    },
  },
  {
    skill: "Limit by factoring a trinomial",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const [a, s] = distinct(r, 2, -7, 7, [0]);
      const top = mulPoly(xMinus(a), xMinus(s));
      return numQ({
        prompt: `Find ${m(lim(a, `\\frac{${poly(top)}}{${xm(a)}}`))}.`,
        answer: a - s,
        display: m(`\\lim_{x \\to ${a}} (${xm(s)}) = ${a - s}`),
      });
    },
  },
  {
    skill: "Limit with a difference of squares",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const flip = r.next() < 0.5;
      const denTex = flip ? `${a} - x` : xm(a);
      return numQ({
        prompt: `Find ${m(lim(a, `\\frac{x^2 - ${a * a}}{${denTex}}`))}.`,
        answer: flip ? -2 * a : 2 * a,
      });
    },
  },
  {
    skill: "Limit of a ratio of quadratics",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, s, t] = distinct(r, 3, -6, 6);
      const top = mulPoly(xMinus(a), xMinus(s));
      const bot = mulPoly(xMinus(a), xMinus(t));
      return numQ({
        prompt: `Find ${m(lim(a, `\\frac{${poly(top)}}{${poly(bot)}}`))}.`,
        answer: fracText(a - s, a - t),
        display: m(`\\frac{${a} - (${s})}{${a} - (${t})} = ${frac(a - s, a - t)}`),
      });
    },
  },
  {
    skill: "Limit by rationalizing a square root",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(1, 9);
      return numQ({
        prompt: `Find ${m(lim(a * a, `\\frac{\\sqrt{x} - ${a}}{x - ${a * a}}`))}.`,
        answer: fracText(1, 2 * a),
        display: m(`\\lim_{x \\to ${a * a}} \\frac{1}{\\sqrt{x} + ${a}} = \\frac{1}{${2 * a}}`),
      });
    },
  },
  {
    skill: "Rationalize a shifted square root",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(1, 6);
      const k = r.nonzero(-5, 9);
      const c = a * a - k;
      const den = c === 0 ? "x" : xm(c);
      return numQ({
        prompt: `Find ${m(lim(c, `\\frac{\\sqrt{x ${sgn(k)}} - ${a}}{${den}}`))}.`,
        answer: fracText(1, 2 * a),
      });
    },
  },
  {
    skill: "Limit of a complex fraction",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const oneOverA = a > 0 ? `\\frac{1}{${a}}` : `\\frac{1}{${-a}}`;
      const top = a > 0 ? `\\frac{1}{x} - ${oneOverA}` : `\\frac{1}{x} + ${oneOverA}`;
      return numQ({
        prompt: `Find ${m(lim(a, `\\frac{${top}}{${xm(a)}}`))}.`,
        answer: fracText(-1, a * a),
        display: m(`\\lim_{x \\to ${a}} \\frac{-1}{${a}x} = ${frac(-1, a * a)}`),
      });
    },
  },
  {
    skill: "Limit with a difference of cubes",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const cube = a ** 3;
      return numQ({
        prompt: `Find ${m(lim(a, `\\frac{x^3 ${sgn(-cube)}}{${xm(a)}}`))}.`,
        answer: 3 * a * a,
        display: m(`\\lim_{x \\to ${a}} \\left(${poly([[1, 2], [a, 1], [a * a, 0]])}\\right) = ${3 * a * a}`),
      });
    },
  },
  {
    skill: "Decide what substitution tells you",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-5, 5);
      const kind = r.pick(["zeroOverZero", "nonzeroOverZero"] as const);
      if (kind === "nonzeroOverZero") {
        const k = r.nonzero(-6, 6, [-c]);
        const top = xm(-k);
        return mcQ(r, {
          prompt: `What is ${m(lim(c, `\\frac{${top}}{${xm(c)}}`))}?`,
          correct: DNE,
          wrong: [m(0), m(1), m(c + k)],
        });
      }
      const s = r.nonzero(-6, 6, [c]);
      const top = poly(mulPoly(xMinus(c), xMinus(s)));
      const ans = c - s;
      return mcQ(r, {
        prompt: `What is ${m(lim(c, `\\frac{${top}}{${xm(c)}}`))}?`,
        correct: m(ans),
        wrong: [DNE, m(0), m(c + s), m(-ans)],
      });
    },
  },
  {
    skill: "Use limit laws",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 5);
      const A = r.nonzero(-8, 8);
      const B = r.nonzero(-8, 8);
      const p = r.int(2, 5);
      const q = r.int(2, 4);
      return numQ({
        prompt: `Suppose ${m(`${lim(a, "f(x)")} = ${A}`)} and ${m(`${lim(a, "g(x)")} = ${B}`)}. Find ${m(lim(a, `\\left[${p}f(x) - ${q}g(x) + f(x)g(x)\\right]`))}.`,
        answer: p * A - q * B + A * B,
      });
    },
  },
  {
    skill: "Limit of a difference quotient",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      return numQ({
        prompt: `Find ${m(`\\lim_{h \\to 0} \\frac{(${a} + h)^2 - ${a * a}}{h}`)}.`,
        answer: 2 * a,
        display: m(`\\lim_{h \\to 0} (${2 * a} + h) = ${2 * a}`),
      });
    },
  },
  {
    skill: "Evaluate a 0/0 limit (show work)",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const [a, s] = distinct(r, 2, -6, 6, [0]);
      const top = poly(mulPoly(xMinus(a), xMinus(s)));
      return writtenQ({
        prompt: `Find ${m(lim(a, `\\frac{${top}}{${xm(a)}}`))}. Show your work, and explain why it is allowed to cancel a factor even though the expression is not defined at ${m(`x = ${a}`)}.`,
        model: `Substitution gives ${m("\\frac{0}{0}")}. Factor: ${m(`\\frac{(${xm(a)})(${xm(s)})}{${xm(a)}} = ${xm(s)}`)} for ${m(`x \\ne ${a}`)}. The limit is ${m(a - s)}. Canceling is allowed because the limit only looks at ${m("x")} values near ${m(a)}, never at ${m(a)} itself, and for those values the two expressions are equal.`,
        rubric: "1 point: factors, cancels and gets the correct limit. 1 point: explains that the limit never uses x = a.",
      });
    },
  },
]);

// ───────────── Lesson 4: Continuity ─────────────
const l4 = lessonTemplates("calc.l4", "calc-continuity", [
  {
    skill: "Make a piecewise linear function continuous",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      // f(x) = kx + p for x < c, qx - k for x >= c. Continuous when kc + p = qc - k.
      const c = r.int(-3, 4);
      const k = r.nonzero(-6, 6);
      const q = r.nonzero(-4, 4);
      const p = q * c - k - k * c;
      return numQ({
        prompt: `Find the value of ${m("k")} that makes ${m(piecewise(`kx ${sgn(p)}`.replace(/ \+ 0$/, ""), `${q === 1 ? "" : q === -1 ? "-" : q}x - k`, c))} continuous at ${m(`x = ${c}`)}.`,
        answer: k,
        display: m(`k(${c}) ${sgn(p)} = ${q}(${c}) - k \\Rightarrow k = ${k}`),
      });
    },
  },
  {
    skill: "Make a piecewise quadratic function continuous",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      // x^2 + k for x < c, kx + d for x >= c. c^2 + k = kc + d.
      const c = r.pick([-3, -2, -1, 0, 2, 3, 4]);
      const k = r.nonzero(-6, 6);
      const d = c * c + k - k * c;
      const right = d === 0 ? "kx" : `kx ${sgn(d)}`;
      return numQ({
        prompt: `Find the value of ${m("k")} that makes ${m(piecewise("x^2 + k", right, c))} continuous everywhere.`,
        answer: k,
      });
    },
  },
  {
    skill: "Remove a removable discontinuity",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-8, 8);
      return numQ({
        prompt: `Let ${m(`f(x) = \\frac{x^2 - ${a * a}}{${xm(a)}}`)} for ${m(`x \\ne ${a}`)}. What value should ${m(`f(${a})`)} have so that ${m("f")} is continuous at ${m(`x = ${a}`)}?`,
        answer: 2 * a,
      });
    },
  },
  {
    skill: "Classify a discontinuity",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-5, 5);
      const kind = r.pick(["removable", "infinite", "jump"] as const);
      let fx: string;
      if (kind === "removable") {
        const s = r.nonzero(-6, 6, [c]);
        fx = `f(x) = \\frac{${poly(mulPoly(xMinus(c), xMinus(s)))}}{${xm(c)}}`;
      } else if (kind === "infinite") {
        const s = r.nonzero(-6, 6, [c]);
        fx = `f(x) = \\frac{${xm(s)}}{${xm(c)}}`;
      } else {
        const L = r.int(-5, 5);
        const R = L + r.int(1, 4) * r.sign();
        fx = piecewise(lineThrough(r, c, L), lineThrough(r, c, R), c);
      }
      const labels = {
        removable: "Removable (a hole)",
        jump: "Jump",
        infinite: "Infinite (a vertical asymptote)",
      };
      return mcQ(r, {
        prompt: `What type of discontinuity does ${m(fx)} have at ${m(`x = ${c}`)}?`,
        correct: labels[kind],
        wrong: [...Object.values(labels), "None: the function is continuous there"],
      });
    },
  },
  {
    skill: "Check the three conditions for continuity",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.int(-3, 4);
      const L = r.int(-6, 6);
      const kind = r.pick(["continuous", "valueOff", "jump"] as const);
      const R = kind === "jump" ? L + r.int(1, 4) * r.sign() : L;
      const K = kind === "valueOff" ? L + r.int(1, 4) * r.sign() : L;
      const answers = {
        continuous: "Yes: the limit exists and equals the function value",
        valueOff: "No: the limit exists but does not equal the function value",
        jump: "No: the limit does not exist",
      };
      return mcQ(r, {
        prompt: `Is ${m(piecewise3(lineThrough(r, c, L), K, lineThrough(r, c, R), c))} continuous at ${m(`x = ${c}`)}?`,
        correct: answers[kind],
        wrong: [...Object.values(answers), "No: the function is not defined there"],
      });
    },
  },
  {
    skill: "Find where a rational function is discontinuous",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const [s, t, z] = distinct(r, 3, -7, 7, [0]);
      const bot = poly(mulPoly(xMinus(s), xMinus(t)));
      const [lo, hi] = [s, t].sort((a, b) => a - b);
      return mcQ(r, {
        prompt: `Where is ${m(`f(x) = \\frac{${xm(z)}}{${bot}}`)} discontinuous?`,
        correct: m(`x = ${lo} \\text{ and } x = ${hi}`),
        wrong: [
          m(`x = ${z}`),
          m(`x = ${-hi} \\text{ and } x = ${-lo}`),
          m(`x = ${lo}, x = ${hi} \\text{ and } x = ${z}`),
          "Nowhere: it is a rational function",
        ],
      });
    },
  },
  {
    skill: "Use the IVT to locate a zero from a table",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const n = r.int(0, 3); // sign change between n and n+1
      const sign = r.sign();
      const ys = [0, 1, 2, 3, 4].map((x) => (x <= n ? -sign : sign) * r.int(1, 12));
      const table = `\\begin{array}{c|ccccc} x & 0 & 1 & 2 & 3 & 4 \\\\ \\hline f(x) & ${ys.join(" & ")} \\end{array}`;
      const iv = (a: number) => m(`(${a}, ${a + 1})`);
      return mcQ(r, {
        prompt: `${m("f")} is continuous on ${m("[0, 4]")}. Based on the table, on which interval must ${m("f")} have a zero? \\[${table}\\]`,
        correct: iv(n),
        wrong: [0, 1, 2, 3].filter((a) => a !== n).map(iv),
      });
    },
  },
  {
    skill: "Decide which values the IVT guarantees",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-3, 2);
      const b = a + r.int(2, 5);
      const A = r.int(-10, 0);
      const B = A + r.int(6, 14);
      const up = r.next() < 0.5;
      const [fa, fb] = up ? [A, B] : [B, A];
      const inside = r.int(A + 1, B - 1);
      return mcQ(r, {
        prompt: `${m("f")} is continuous on ${m(`[${a}, ${b}]`)}, with ${m(`f(${a}) = ${fa}`)} and ${m(`f(${b}) = ${fb}`)}. Which equation must have a solution in ${m(`(${a}, ${b})`)}?`,
        correct: m(`f(x) = ${inside}`),
        wrong: [m(`f(x) = ${A - r.int(1, 5)}`), m(`f(x) = ${B + r.int(1, 5)}`), m(`f(x) = ${B + 6}`)],
      });
    },
  },
  {
    skill: "Locate a zero of a cubic between integers",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      for (;;) {
        const c = r.nonzero(-40, 40);
        const p = (x: number) => x ** 3 + x + c;
        let n = -5;
        while (p(n + 1) <= 0) n++;
        if (p(n + 1) === 0 || p(n) === 0) continue;
        const iv = (a: number) => m(`(${a}, ${a + 1})`);
        return mcQ(r, {
          prompt: `Between which two consecutive integers does ${m(`p(x) = x^3 + x ${sgn(c)}`)} have a zero? Justify with the IVT.`,
          correct: iv(n),
          wrong: [iv(n - 1), iv(n + 1), iv(-n - 1)],
        });
      }
    },
  },
  {
    skill: "Limit of a continuous function by substitution",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-5, 5);
      const s = r.int(Math.abs(a) + 1, 9);
      const b = s * s - a * a;
      return numQ({
        prompt: `Find ${m(lim(a, `\\sqrt{x^2 + ${b}}`))}.`,
        answer: s,
      });
    },
  },
  {
    skill: "Continuity of a function with absolute value",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-5, 5);
      const k = r.int(1, 9);
      const kind = r.pick(["jump", "continuous"] as const);
      const expr =
        kind === "jump"
          ? `f(x) = \\frac{${k === 1 ? "" : k}|${xm(c)}|}{${xm(c)}}`
          : `f(x) = ${k === 1 ? "" : k}|${xm(c)}|`;
      const answers = {
        jump: `Not continuous: jump discontinuity (one-sided limits ${m(-k)} and ${m(k)})`,
        continuous: "Continuous (but it has a corner)",
      };
      return mcQ(r, {
        prompt: `Describe the continuity of ${m(expr)} at ${m(`x = ${c}`)}.`,
        correct: answers[kind],
        wrong: [...Object.values(answers), "Not continuous: removable discontinuity", "Not continuous: infinite discontinuity"],
      });
    },
  },
  {
    skill: "Justify a solution with the IVT",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const n = r.int(1, 3);
      const target = n ** 3 + n + r.int(1, 3 * n * n + 3 * n + 1);
      const p = (x: number) => x ** 3 + x;
      return writtenQ({
        prompt: `Use the Intermediate Value Theorem to explain why ${m(`x^3 + x = ${target}`)} has a solution between ${m(`x = ${n}`)} and ${m(`x = ${n + 1}`)}.`,
        model: `Let ${m("f(x) = x^3 + x")}, a polynomial, so it is continuous on ${m(`[${n}, ${n + 1}]`)}. ${m(`f(${n}) = ${p(n)}`)} and ${m(`f(${n + 1}) = ${p(n + 1)}`)}. Since ${m(target)} is between ${m(p(n))} and ${m(p(n + 1))}, the IVT says ${m(`f(c) = ${target}`)} for some ${m("c")} in ${m(`(${n}, ${n + 1})`)}.`,
        rubric: "1 point: states f is continuous on the interval. 1 point: evaluates both endpoints and concludes using the IVT.",
      });
    },
  },
  {
    skill: "Explain and repair a discontinuity",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const [a, s] = distinct(r, 2, -6, 6, [0]);
      const top = poly(mulPoly(xMinus(a), xMinus(s)));
      const other = r.nonzero(-6, 6, [a, s]);
      const bot = poly(mulPoly(xMinus(a), xMinus(other)));
      return writtenQ({
        prompt: `${m(`f(x) = \\frac{${top}}{${bot}}`)}. Find and classify each discontinuity. For any removable discontinuity, give the value that would repair it.`,
        model: `${m("f")} is not defined at ${m(`x = ${a}`)} and ${m(`x = ${other}`)}. For ${m(`x \\ne ${a}`)}, ${m(`f(x) = \\frac{${xm(s)}}{${xm(other)}}`)}. At ${m(`x = ${a}`)}: removable, repaired by ${m(`f(${a}) = ${frac(a - s, a - other)}`)}. At ${m(`x = ${other}`)}: infinite (vertical asymptote).`,
        rubric: "1 point: both discontinuities found and classified. 1 point: correct repair value for the removable one.",
      });
    },
  },
]);

export const unit1Questions: QuestionTemplate[] = [...l1, ...l2, ...l3, ...l4];
