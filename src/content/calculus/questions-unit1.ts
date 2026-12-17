import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { coef, frac, fracText, lin, m, num } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { evalPoly, fracSteps, lim, mulPoly, poly, pr, sgn, subst, type Term, xm, xMinus } from "./helpers";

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
        solution: [
          `The average rate of change on ${m(`[${a}, ${b}]`)} is ${m(`\\frac{f(${b}) - f(${a})}{${b} - ${pr(a)}}`)}, the slope of the secant line.`,
          `Evaluate: ${m(`f(${a}) = ${subst(f, a)} = ${fa}`)} and ${m(`f(${b}) = ${subst(f, b)} = ${fb}`)}.`,
          `Divide the change in output by the change in input: ${m(`\\frac{${fb} - ${pr(fa)}}{${b - a}} = ${frac(fb - fa, b - a)}`)}.`,
        ],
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
        solution: [
          `Read the table: ${m(`g(${xs[i]}) = ${ys[i]}`)} and ${m(`g(${xs[j]}) = ${ys[j]}`)}.`,
          `Average rate of change: ${m(`\\frac{${ys[j]} - ${pr(ys[i])}}{${xs[j]} - ${xs[i]}} = ${frac(ys[j] - ys[i], xs[j] - xs[i])}`)}.`,
        ],
        answer: fracText(ys[j] - ys[i], xs[j] - xs[i]),
      });
    },
  },
  {
    skill: "Average velocity of a falling object",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const h0 = r.int(30, 60) * 10;
      const t1 = r.int(0, 2);
      const t2 = t1 + r.int(1, 2); // keeps the stone above the ground
      const s = (t: number) => h0 - 16 * t * t;
      return numQ({
        prompt: `A stone is dropped from a cliff. Its height after ${m("t")} seconds is ${m(`s(t) = ${h0} - 16t^2`)} feet. Find its average velocity, in feet per second, from ${m(`t = ${t1}`)} to ${m(`t = ${t2}`)}.`,
        solution: [
          `Find the heights: ${m(`s(${t1}) = ${s(t1)}`)} and ${m(`s(${t2}) = ${s(t2)}`)} feet.`,
          `Average velocity is the change in position over the change in time: ${m(`\\frac{${s(t2)} - ${s(t1)}}{${t2} - ${t1}} = ${(s(t2) - s(t1)) / (t2 - t1)}`)} ft/s.`,
          "The negative sign means the height is decreasing: the stone is moving down.",
        ],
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
        solution: [
          `Evaluate at both points: ${m(`y(${a}) = ${evalPoly(f, a)}`)} and ${m(`y(${b}) = ${evalPoly(f, b)}`)}.`,
          `Slope: ${m(`\\frac{${evalPoly(f, b)} - ${pr(evalPoly(f, a))}}{${b} - ${pr(a)}} = ${frac(evalPoly(f, b) - evalPoly(f, a), b - a)}`)}.`,
        ],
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
        prompt: `Estimate the instantaneous rate of change of ${m(`f(x) = ${poly(f)}`)} at ${m(`x = ${a}`)} by finding the average rate of change on ${m(`[${a}, ${num(a + 0.001)}]`)} and rounding to the nearest whole number.`,
        solution: [
          `Compute ${m(`\\frac{f(${num(a + 0.001)}) - f(${a})}{0.001}`)}. A calculator gives ${m(num(2 * p * a + q + 0.001 * p))}.`,
          `Rounded to the nearest whole number: ${m(2 * p * a + q)}.`,
          "On such a tiny interval the secant slope is almost exactly the tangent slope.",
        ],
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
        solution: [
          `From the right the average rates are ${right.map((v) => m(v)).join(", ")}. From the left they are ${left.map((v) => m(v)).join(", ")}.`,
          `Both lists close in on ${m(L)} from opposite sides, so the instantaneous rate at ${m("x = 2")} is about ${m(L)}.`,
        ],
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
        solution: [
          "An average rate of change is (total change in output) divided by (elapsed time), so its units are gallons per minute.",
          `${m(rate)} gallons per minute over ${m(b - a)} minutes means a total change of ${m(rate * (b - a))} gallons. It is an average: the tank may have changed faster or slower at different moments.`,
        ],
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
        solution: [
          `${m(`f(${a * a}) = \\sqrt{${a * a}} = ${a}`)} and ${m(`f(${b * b}) = \\sqrt{${b * b}} = ${b}`)}.`,
          `${m(`\\frac{${b} - ${a}}{${b * b} - ${a * a}} = ${frac(b - a, b * b - a * a)}`)}.`,
        ],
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
        solution: [
          `The points are ${m(`(${a}, ${a * a})`)} and ${m(`(${b}, ${b * b})`)}.`,
          `Slope: ${m(`\\frac{${b * b} - ${a * a}}{${b} - ${pr(a)}} = ${s}`)}.`,
          `Point-slope form: ${m(`y - ${a * a} = ${s}(${xm(a)})`)}, which simplifies to ${m(`y = ${lin(s, yint)}`)}.`,
        ],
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
          solution: [
            ...intervals.map(([a, b]) => `${m(`[${a}, ${b}]`)}: ${m(`\\frac{${ys[b]} - ${pr(ys[a])}}{${b - a}} = ${frac(ys[b] - ys[a], b - a)}`)}`),
            `The greatest of these is on ${label(correct)}.`,
          ],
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
        solution:
          a === 0
            ? [
                `The average rate of change of ${m("x^2")} on ${m("[0, b]")} is ${m("\\frac{b^2 - 0}{b - 0} = \\frac{b^2}{b} = b")}.`,
                `It equals ${m(b)}, so ${m(`b = ${b}`)}.`,
              ]
            : [
                `The average rate of change of ${m("x^2")} on ${m(`[${a}, b]`)} is ${m(`\\frac{b^2 - ${a * a}}{${xm(a, "b")}}`)}.`,
                `Factor the difference of squares: ${m(`\\frac{(${xm(a, "b")})(${xm(-a, "b")})}{${xm(a, "b")}} = ${xm(-a, "b")}`)}.`,
                `Set ${m(`${xm(-a, "b")} = ${a + b}`)} and solve: ${m(`b = ${b}`)}.`,
              ],
        answer: b,
        display: m(`\\frac{b^2 - ${a * a}}{${xm(a, "b")}} = ${xm(-a, "b")} = ${a + b}`) + `, so ${m(`b = ${b}`)}`,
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
        solution: [
          `From the left, ${m("f(x)")} takes the values ${left.map((v) => m(v)).join(", ")}. From the right, ${right.map((v) => m(v)).join(", ")}.`,
          `Both sides get closer and closer to ${m(L)}, so the limit is ${m(L)}.`,
        ],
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
      const lp = lineThrough(r, c, L);
      const rp = lineThrough(r, c, R);
      return numQ({
        prompt: `Find ${m(lim(c, "f(x)", "-"))} for ${m(piecewise(lp, rp, c))}`,
        solution: [
          `As ${m(`x \\to ${c}^{-}`)}, ${m("x")} is less than ${m(c)}, so use the first piece, ${m(lp)}.`,
          `Substitute ${m(`x = ${c}`)}: ${m(`${lp.replace(/x/g, `(${c})`)} = ${L}`)}.`,
        ],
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
      const lp = lineThrough(r, c, L);
      return numQ({
        prompt: `Find ${m(lim(c, "f(x)", "+"))} for ${m(piecewise(lp, right, c))}`,
        solution: [
          `As ${m(`x \\to ${c}^{+}`)}, ${m("x")} is greater than ${m(c)}, so use the second piece, ${m(right)}.`,
          `Substitute ${m(`x = ${c}`)}: ${m(`${right.replace(/x/g, `(${c})`)} = ${R}`)}.`,
        ],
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
      const lp = lineThrough(r, c, L);
      const rp = lineThrough(r, c, R);
      return mcQ(r, {
        prompt: `Find ${m(lim(c, "f(x)"))} for ${m(piecewise3(lp, kk, rp, c))}`,
        solution: [
          `Left-hand limit: substitute ${m(`x = ${c}`)} into ${m(lp)} to get ${m(L)}. Right-hand limit: substitute into ${m(rp)} to get ${m(R)}.`,
          exists
            ? `Both one-sided limits equal ${m(L)}, so the limit is ${m(L)}. The value ${m(`f(${c}) = ${kk}`)} does not affect the limit.`
            : `The one-sided limits ${m(L)} and ${m(R)} are different, so the two-sided limit does not exist.`,
        ],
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
        solution: [
          `For ${m("x")} near ${m(c)} (but not equal to it), ${m(`f(x) = ${poly([[1, 2], [b, 0]])}`)}.`,
          `So the limit is ${m(`${subst([[1, 2], [b, 0]], c)} = ${L}`)}.`,
          `The single value ${m(`f(${c}) = ${kk}`)} does not change what ${m("f(x)")} approaches.`,
        ],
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
        solution: [
          side === "-"
            ? `Just to the left of ${m(n)} (for example ${m(`x = ${num(n - 0.01)}`)}), ${m(`\\lfloor x \\rfloor = ${n - 1}`)}.`
            : `Just to the right of ${m(n)} (for example ${m(`x = ${num(n + 0.01)}`)}), ${m(`\\lfloor x \\rfloor = ${n}`)}.`,
          `So the limit is ${m(k === 0 ? `${side === "-" ? n - 1 : n}` : `${side === "-" ? n - 1 : n} ${sgn(k)} = ${(side === "-" ? n - 1 : n) + k}`)}.`,
        ],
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
        solution: [
          `Try a small input: at ${m("x = 0.01")}, ${m(`\\frac{\\sin(${num(a * 0.01)})}{${num(b * 0.01)}} \\approx ${num(Math.sin(a * 0.01) / (b * 0.01))}`)}. At ${m("x = 0.001")} the value is even closer to ${m(frac(a, b))}.`,
          `Reason: for small angles in radians, ${m(`\\sin(${a}x) \\approx ${a}x`)}, so the fraction is close to ${m(`\\frac{${a}x}{${b === 1 ? "" : b}x} = ${frac(a, b)}`)}.`,
        ],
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
        solution: [
          `As ${m(`x \\to ${c}^{${side}}`)}, the denominator ${m(xm(c))} is a tiny ${side === "+" ? "positive" : "negative"} number.`,
          `${m(k)} divided by a tiny ${side === "+" ? "positive" : "negative"} number is a huge ${positive ? "positive" : "negative"} number, so the values head to ${m(positive ? "\\infty" : "-\\infty")}.`,
        ],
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
        solution: [
          even
            ? `The denominator ${m(den)} is a tiny positive number on both sides of ${m(c)}, so the fraction grows to ${m("\\infty")} from both sides.`
            : `The denominator ${m(den)} is negative just left of ${m(c)} and positive just right of it, so the values head to ${m("-\\infty")} on the left and ${m("\\infty")} on the right.`,
          "The values do not approach a finite number, so the limit does not exist as a number.",
        ],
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
        solution: [
          `From the left, ${m("g(x)")} approaches ${m(A)}. From the right, it approaches ${m(B)}.`,
          "The one-sided limits are different, so the two-sided limit does not exist. Averaging the two sides is not a limit.",
        ],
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
        solution: [
          `An open circle shows where the graph is heading but is not a point of the graph: ${m(A)} from the left and ${m(B)} from the right.`,
          `The filled dot is the actual value: ${m(`f(${c}) = ${K}`)}. So ${ask} is ${m(answer)}.`,
        ],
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
      return numQ({
        prompt: `Find ${m(lim(a, `\\left(${poly(f)}\\right)`))}.`,
        solution: [
          `Polynomials are continuous everywhere, so the limit equals the value: substitute ${m(`x = ${a}`)}.`,
          `${m(`${subst(f, a)} = ${evalPoly(f, a)}`)}.`,
        ],
        answer: evalPoly(f, a),
      });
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
          solution: [
            `Check the denominator first: ${m(`${subst(bot, a)} = ${d}`)}, which is not 0, so substitution works.`,
            `Numerator: ${m(`${subst(top, a)} = ${evalPoly(top, a)}`)}.`,
            `The limit is ${m(fracSteps(evalPoly(top, a), d))}.`,
          ],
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
        solution: [
          `Substituting ${m(`x = ${a}`)} gives ${m("\\frac{0}{0}")}, a signal to simplify.`,
          `Factor and cancel: ${m(`\\frac{(${xm(a)})(${xm(s)})}{${xm(a)}} = ${xm(s)}`)} for ${m(`x \\ne ${a}`)}.`,
          `Substitute: ${m(`${a} ${sgn(-s)} = ${a - s}`)}.`,
        ],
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
        solution: [
          `Substituting gives ${m("\\frac{0}{0}")}. Factor the numerator: ${m(`x^2 - ${a * a} = (${xm(a)})(${xm(-a)})`)}.`,
          flip
            ? `The denominator is ${m(`${a} - x = -(${xm(a)})`)}, so the fraction simplifies to ${m(`-(${xm(-a)})`)}.`
            : `Cancel the common factor: the fraction simplifies to ${m(xm(-a))}.`,
          `Substitute ${m(`x = ${a}`)}: ${m(flip ? -2 * a : 2 * a)}.`,
        ],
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
        solution: [
          `Substituting gives ${m("\\frac{0}{0}")}, so factor both quadratics.`,
          `${m(`\\frac{(${xm(a)})(${xm(s)})}{(${xm(a)})(${xm(t)})} = \\frac{${xm(s)}}{${xm(t)}}`)} for ${m(`x \\ne ${a}`)}.`,
          `Substitute: ${m(`\\frac{${a} ${sgn(-s)}}{${a} ${sgn(-t)}} = ${frac(a - s, a - t)}`)}.`,
        ],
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
        solution: [
          `Substituting gives ${m("\\frac{0}{0}")}. Multiply the top and bottom by the conjugate ${m(`\\sqrt{x} + ${a}`)}.`,
          `The numerator becomes ${m(`(\\sqrt{x})^2 - ${a * a} = x - ${a * a}`)}, which cancels with the denominator: ${m(`\\frac{1}{\\sqrt{x} + ${a}}`)}.`,
          `Substitute: ${m(`\\frac{1}{${a} + ${a}} = \\frac{1}{${2 * a}}`)}.`,
        ],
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
        solution: [
          `Substituting ${m(`x = ${c}`)} gives ${m(`\\frac{\\sqrt{${a * a}} - ${a}}{0} = \\frac{0}{0}`)}. Multiply the top and bottom by ${m(`\\sqrt{x ${sgn(k)}} + ${a}`)}.`,
          `The numerator becomes ${m(`(x ${sgn(k)}) - ${a * a} = ${den}`)}, which cancels with the denominator: ${m(`\\frac{1}{\\sqrt{x ${sgn(k)}} + ${a}}`)}.`,
          `Substitute: ${m(`\\frac{1}{${a} + ${a}} = \\frac{1}{${2 * a}}`)}.`,
        ],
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
      const n = Math.abs(a);
      const oneOverA = n === 1 ? "1" : `\\frac{1}{${n}}`;
      const top = a > 0 ? `\\frac{1}{x} - ${oneOverA}` : `\\frac{1}{x} + ${oneOverA}`;
      return numQ({
        prompt: `Find ${m(lim(a, `\\frac{${top}}{${xm(a)}}`))}.`,
        solution: [
          a > 0
            ? `Combine the fractions on top over the common denominator ${m(coef(n))}: ${m(`${top} = \\frac{${n} - x}{${coef(n)}}`)}.`
            : `Combine the fractions on top over the common denominator ${m(coef(n))}: ${m(`${top} = \\frac{${n} + x}{${coef(n)}}`)}.`,
          a > 0
            ? `Since ${m(`${n} - x = -(${xm(a)})`)}, dividing by ${m(xm(a))} leaves ${m(`\\frac{-1}{${coef(n)}}`)}.`
            : `Since ${m(`${n} + x = ${xm(a)}`)}, dividing by ${m(xm(a))} leaves ${m(`\\frac{1}{${coef(n)}}`)}.`,
          a > 0
            ? `Substitute ${m(`x = ${a}`)}: ${m(`\\frac{-1}{${n} \\cdot ${n}} = ${frac(-1, a * a)}`)}.`
            : `Substitute ${m(`x = ${a}`)}: ${m(`\\frac{1}{${n} \\cdot (${a})} = ${frac(-1, a * a)}`)}.`,
        ],
        answer: fracText(-1, a * a),
        display: m(`\\lim_{x \\to ${a}} ${a > 0 ? "\\frac{-1}" : "\\frac{1}"}{${coef(n)}} = ${frac(-1, a * a)}`),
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
        solution: [
          `Substituting gives ${m("\\frac{0}{0}")}. Factor the ${a > 0 ? "difference" : "sum"} of cubes: ${m(`x^3 ${sgn(-cube)} = (${xm(a)})\\left(${poly([[1, 2], [a, 1], [a * a, 0]])}\\right)`)}.`,
          `Cancel ${m(xm(a))} and substitute: ${m(`${subst([[1, 2], [a, 1], [a * a, 0]], a)} = ${3 * a * a}`)}.`,
        ],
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
          solution: [
            `Substitute ${m(`x = ${c}`)}: the numerator is ${m(c + k)} and the denominator is ${m(0)}.`,
            `A nonzero number over 0 means the values grow without bound. The denominator ${m(xm(c))} changes sign at ${m(c)}, so the values head to ${m("\\infty")} on one side and ${m("-\\infty")} on the other: the limit does not exist.`,
          ],
        });
      }
      const s = r.nonzero(-6, 6, [c]);
      const top = poly(mulPoly(xMinus(c), xMinus(s)));
      const ans = c - s;
      return mcQ(r, {
        prompt: `What is ${m(lim(c, `\\frac{${top}}{${xm(c)}}`))}?`,
        correct: m(ans),
        wrong: [DNE, m(0), m(c + s), m(-ans)],
        solution: [
          `Substituting ${m(`x = ${c}`)} gives ${m("\\frac{0}{0}")}. That does not mean the limit is 0 or does not exist: it means simplify.`,
          `Factor and cancel: ${m(`\\frac{(${xm(c)})(${xm(s)})}{${xm(c)}} = ${xm(s)}`)}, so the limit is ${m(`${c} ${sgn(-s)} = ${ans}`)}.`,
        ],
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
        solution: [
          "By the limit laws, the limit of a sum, difference, multiple or product is the sum, difference, multiple or product of the limits.",
          `Substitute the two limits: ${m(`${p}(${A}) - ${q}(${B}) + (${A})(${B}) = ${p * A} ${sgn(-q * B)} ${sgn(A * B)} = ${p * A - q * B + A * B}`)}.`,
        ],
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
        solution: [
          `Expand: ${m(`(${a} + h)^2 - ${a * a} = ${a * a} ${sgn(2 * a)}h + h^2 - ${a * a} = ${2 * a}h + h^2`)}.`,
          `Divide by ${m("h")}: ${m(`${2 * a} + h`)}. Now let ${m("h \\to 0")}: the limit is ${m(2 * a)}.`,
          `This is the slope of ${m("y = x^2")} at ${m(`x = ${a}`)}.`,
        ],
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
      const c = r.pick([-3, -2, 0, 1, 2, 3, 4]); // c = -1 would make every k work
      const k = r.nonzero(-6, 6);
      const q = r.nonzero(-4, 4);
      const p = q * c - k - k * c;
      return numQ({
        prompt: `Find the value of ${m("k")} that makes ${m(piecewise(`kx ${sgn(p)}`.replace(/ \+ 0$/, ""), `${q === 1 ? "" : q === -1 ? "-" : q}x - k`, c))} continuous at ${m(`x = ${c}`)}.`,
        solution: [
          `For ${m("f")} to be continuous at ${m(`x = ${c}`)}, the two pieces must give the same value there.`,
          `Left piece: ${m(`k(${c}) ${sgn(p)}`)}. Right piece: ${m(`${q}(${c}) - k`)}.`,
          `Set them equal: ${m(`k(${c}) ${sgn(p)} = ${q * c} - k`)}${c === 0 ? "" : `, so ${m(`${coef(c + 1, "k")} = ${q * c - p}`)}`}. Solve: ${m(`k = ${k}`)}.`,
        ],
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
        solution: [
          `The pieces must meet at ${m(`x = ${c}`)}: ${m(`(${c})^2 + k = k(${c}) ${sgn(d)}`)}.`,
          c === 0
            ? `Simplify: ${m(`k = ${d}`)}.`
            : `Collect the ${m("k")} terms: ${m(`${coef(1 - c, "k")} = ${d - c * c}`)}, so ${m(`k = ${k}`)}.`,
        ],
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
        solution: [
          `For ${m(`x \\ne ${a}`)}, factor and cancel: ${m(`\\frac{(${xm(a)})(${xm(-a)})}{${xm(a)}} = ${xm(-a)}`)}.`,
          `The limit as ${m(`x \\to ${a}`)} is ${m(`${a} ${sgn(a)} = ${2 * a}`)}. Defining ${m(`f(${a}) = ${2 * a}`)} fills the hole.`,
        ],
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
      let why: string;
      if (kind === "removable") {
        const s = r.nonzero(-6, 6, [c]);
        fx = `f(x) = \\frac{${poly(mulPoly(xMinus(c), xMinus(s)))}}{${xm(c)}}`;
        why = `Factor: ${m(`\\frac{(${xm(c)})(${xm(s)})}{${xm(c)}} = ${xm(s)}`)} for ${m(`x \\ne ${c}`)}. The limit exists (it is ${m(c - s)}), but ${m(`f(${c})`)} is not defined, so the graph has a hole.`;
      } else if (kind === "infinite") {
        const s = r.nonzero(-6, 6, [c]);
        fx = `f(x) = \\frac{${xm(s)}}{${xm(c)}}`;
        why = `Substituting ${m(`x = ${c}`)} gives ${m(`\\frac{${c - s}}{0}`)}: a nonzero number over 0, and nothing cancels. The values grow without bound near ${m(c)}.`;
      } else {
        const L = r.int(-5, 5);
        const R = L + r.int(1, 4) * r.sign();
        fx = piecewise(lineThrough(r, c, L), lineThrough(r, c, R), c);
        why = `The left piece approaches ${m(L)} and the right piece approaches ${m(R)} at ${m(`x = ${c}`)}. The one-sided limits differ.`;
      }
      const labels = {
        removable: "Removable (a hole)",
        jump: "Jump",
        infinite: "Infinite (a vertical asymptote)",
      };
      return mcQ(r, {
        prompt: `What type of discontinuity does ${m(fx)} have at ${m(`x = ${c}`)}?`,
        solution: [
          why,
          "Removable: the limit exists (a hole). Jump: the one-sided limits differ. Infinite: the function grows without bound.",
        ],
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
        solution: [
          `Left-hand limit: ${m(L)}. Right-hand limit: ${m(R)}. Function value: ${m(`f(${c}) = ${K}`)}.`,
          kind === "jump"
            ? "The one-sided limits differ, so the limit does not exist and f is not continuous."
            : kind === "valueOff"
              ? `The limit is ${m(L)}, but ${m(`f(${c}) = ${K}`)}, so the third condition fails.`
              : "The limit exists and equals the function value, so all three conditions hold.",
        ],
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
        solution: [
          "A rational function is discontinuous exactly where its denominator is 0.",
          `Factor: ${m(`${bot} = (${xm(s)})(${xm(t)})`)}, which is 0 at ${m(`x = ${lo}`)} and ${m(`x = ${hi}`)}.`,
          `The zero of the numerator, ${m(`x = ${z}`)}, only makes ${m(`f(${z}) = 0`)}; it is not a discontinuity.`,
        ],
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
        solution: [
          `${m(`f(${n}) = ${ys[n]}`)} and ${m(`f(${n + 1}) = ${ys[n + 1]}`)} have opposite signs, so 0 is between them.`,
          `${m("f")} is continuous, so by the Intermediate Value Theorem ${m("f(c) = 0")} for some ${m("c")} in ${m(`(${n}, ${n + 1})`)}. No other interval has a sign change.`,
        ],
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
        solution: [
          `By the IVT, a continuous ${m("f")} takes every value between ${m(fa)} and ${m(fb)} somewhere in ${m(`(${a}, ${b})`)}.`,
          `${m(inside)} is between them, so ${m(`f(x) = ${inside}`)} must have a solution. The other values are outside that range, so they are not guaranteed.`,
        ],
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
          solution: [
            `${m(`p(${n}) = ${p(n)}`)}, which is negative, and ${m(`p(${n + 1}) = ${p(n + 1)}`)}, which is positive.`,
            `${m("p")} is a polynomial, so it is continuous. By the IVT it has a zero in ${m(`(${n}, ${n + 1})`)}.`,
          ],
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
        solution: [
          `${m(`x^2 + ${b}`)} is always positive, so ${m(`\\sqrt{x^2 + ${b}}`)} is continuous and we can substitute.`,
          `${m(`\\sqrt{${pr(a)}^2 + ${b}} = \\sqrt{${s * s}} = ${s}`)}.`,
        ],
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
        solution: [
          kind === "jump"
            ? `For ${m(`x > ${c}`)}, ${m(`|${xm(c)}| = ${xm(c)}`)}, so ${m(`f(x) = ${k}`)}. For ${m(`x < ${c}`)}, ${m(`|${xm(c)}| = -(${xm(c)})`)}, so ${m(`f(x) = ${-k}`)}.`
            : `Both sides approach ${m(0)} and ${m(`f(${c}) = 0`)}, so ${m("f")} is continuous at ${m(`x = ${c}`)}.`,
          kind === "jump"
            ? `The one-sided limits ${m(-k)} and ${m(k)} differ, so there is a jump. (${m("f")} is not even defined at ${m(`x = ${c}`)}.)`
            : "The graph has a sharp corner there, but a corner does not break continuity.",
        ],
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
