import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { coef, frac, fracText, lin, m, paren } from "@/lib/questions/format";
import type { QuestionTemplate } from "@/lib/questions/types";
import { cases, d, distinctInts, INF, NEG_INF, poly, polyAt, polyDeriv, polyMul, ratio, table, xMinus } from "./helpers";

/** "+ 3" / "- 3" for appending a constant inside LaTeX. */
const pm = (c: number) => (c >= 0 ? `+ ${c}` : `- ${-c}`);

/** Sum of coefficient-term pairs with tidy signs: [[2, "x"], [-3, ""]] -> "2x - 3". Zero terms are skipped. */
function signedTerms(terms: Array<[number, string]>): string {
  let out = "";
  for (const [c, t] of terms) {
    if (c === 0) continue;
    const body = t === "" ? `${Math.abs(c)}` : coef(Math.abs(c), t);
    out += out === "" ? (c < 0 ? `-${body}` : body) : ` ${c < 0 ? "-" : "+"} ${body}`;
  }
  return out || "0";
}

/** x to a power, written simply: xPow(1) -> "x", xPow(3) -> "x^3". */
const xPow = (k: number) => (k === 1 ? "x" : `x^${k}`);

/** Nice angles for trig derivatives: LaTeX, sin and cos values. */
const ANGLES = [
  { tex: "0", sin: 0, cos: 1 },
  { tex: "\\frac{\\pi}{2}", sin: 1, cos: 0 },
  { tex: "\\pi", sin: 0, cos: -1 },
  { tex: "\\frac{3\\pi}{2}", sin: -1, cos: 0 },
];

// ───────────── Lesson 5: Speed at an Instant (rates of change and the definition) ─────────────
const l5 = lessonTemplates("apc.l5", "apc-rate-of-change", [
  {
    skill: "Average rate of change of a function",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const p = r.pick([3, 2]) === 3 ? [r.nonzero(-2, 2), r.int(-3, 3), r.int(-6, 6), r.int(-9, 9)] : [r.nonzero(-4, 4), r.int(-8, 8), r.int(-9, 9)];
      const [a, b] = distinctInts(r, 2, -3, 4).sort((x, y) => x - y);
      return numQ({
        prompt: `Find the average rate of change of \\(f(x) = ${poly(p)}\\) on the interval \\([${a}, ${b}]\\).`,
        solution: [
          `Evaluate the endpoints: ${m(`f(${b}) = ${polyAt(p, b)}`)} and ${m(`f(${a}) = ${polyAt(p, a)}`)}.`,
          `Average rate of change: ${m(`\\frac{f(${b}) - f(${a})}{${b} - ${paren(a)}} = ${ratio(polyAt(p, b) - polyAt(p, a), b - a)}`)}.`,
        ],
        answer: fracText(polyAt(p, b) - polyAt(p, a), b - a),
      });
    },
  },
  {
    skill: "Average rate of change from a table",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const step = r.pick([2, 3, 5, 10]);
      const ts = [0, 1, 2, 3, 4].map((i) => i * step);
      let temp = r.int(40, 90);
      const ys = ts.map((_, i) => (i === 0 ? temp : (temp += r.int(-9, 4))));
      const [i, j] = distinctInts(r, 2, 0, 4).sort((x, y) => x - y);
      return numQ({
        prompt: `The table gives the temperature \\(T(t)\\), in °C, of a liquid at time \\(t\\) minutes. Find the average rate of change of \\(T\\) on \\([${ts[i]}, ${ts[j]}]\\), in °C per minute.${d(table("t", ts, "T(t)", ys))}`,
        solution: [
          `Read the table: ${m(`T(${ts[j]}) = ${ys[j]}`)} and ${m(`T(${ts[i]}) = ${ys[i]}`)}.`,
          `${m(`\\frac{${ys[j]} - ${ys[i]}}{${ts[j]} - ${ts[i]}} = ${ratio(ys[j] - ys[i], ts[j] - ts[i])}`)} °C per minute.`,
        ],
        answer: fracText(ys[j] - ys[i], ts[j] - ts[i]),
      });
    },
  },
  {
    skill: "Estimate a derivative from a table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const step = r.pick([2, 4, 6]);
      const ts = [0, 1, 2, 3].map((i) => i * step);
      let v = r.int(150, 300);
      const ys = ts.map(() => (v -= r.int(0, 20)));
      const i = r.int(0, 2);
      const mid = (ts[i] + ts[i + 1]) / 2;
      return numQ({
        prompt: `A tank holds \\(W(t)\\) gallons of water at time \\(t\\) minutes. Use the table to estimate \\(W'(${mid})\\) in gallons per minute.${d(table("t", ts, "W(t)", ys))}`,
        solution: [
          `${m(`t = ${mid}`)} is between ${m(ts[i])} and ${m(ts[i + 1])}, the closest data on either side. Use the average rate of change on that interval.`,
          `${m(`W'(${mid}) \\approx \\frac{${ys[i + 1]} - ${ys[i]}}{${ts[i + 1]} - ${ts[i]}} = ${frac(ys[i + 1] - ys[i], step)}`)} gallons per minute.${ys[i + 1] < ys[i] ? " Negative means the tank is losing water." : " The volume did not change on that interval."}`,
        ],
        answer: fracText(ys[i + 1] - ys[i], step),
      });
    },
  },
  {
    skill: "Use the limit definition for a quadratic",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const p = [r.nonzero(-4, 4), r.int(-8, 8), r.int(-9, 9)];
      const a = r.int(-4, 4);
      return numQ({
        prompt: `If \\(f(x) = ${poly(p)}\\), find \\(f'(${a})\\) using the limit definition of the derivative.`,
        solution: [
          `Write the difference quotient ${m(`\\frac{f(${a} + h) - f(${a})}{h}`)} and expand ${m(`f(${a} + h)`)}.`,
          `After subtracting ${m(`f(${a})`)}, the numerator is ${m(signedTerms([[2 * p[0] * a + p[1], "h"], [p[0], "h^2"]]))}.`,
          `Divide by \\(h\\): ${m(signedTerms([[2 * p[0] * a + p[1], ""], [p[0], "h"]]))}. As ${m("h \\to 0")}, ${m(`f'(${a}) = ${2 * p[0] * a + p[1]}`)}.`,
        ],
        answer: polyAt(polyDeriv(p), a),
      });
    },
  },
  {
    skill: "Recognize a derivative in a limit",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(1, 4);
      const k = r.pick([2, 3, 4]);
      return numQ({
        prompt: `Find \\(\\lim_{h \\to 0} \\frac{(${a} + h)^${k} - ${a ** k}}{h}\\) by recognizing it as a derivative.`,
        solution: [
          `This matches ${m(`\\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}`)} with ${m(`f(x) = x^${k}`)} and ${m(`a = ${a}`)}, since ${m(`${a}^${k} = ${a ** k}`)}.`,
          `${m(`f'(x) = ${k}x^${k - 1 === 1 ? "" : k - 1}`.replace(/\^$/, ""))}, so ${m(`f'(${a}) = ${k} \\cdot ${a}${k - 1 === 1 ? "" : `^${k - 1}`} = ${k * a ** (k - 1)}`)}. (You can also expand and simplify to check.)`,
        ],
        answer: k * a ** (k - 1),
      });
    },
  },
  {
    skill: "Derivative of a square root from the definition",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const k = r.int(1, 7);
      return numQ({
        prompt: `Find \\(\\lim_{h \\to 0} \\frac{\\sqrt{${k * k} + h} - ${k}}{h}\\).`,
        solution: [
          `Multiply top and bottom by the conjugate ${m(`\\sqrt{${k * k} + h} + ${k}`)}. The numerator becomes ${m(`(${k * k} + h) - ${k * k} = h`)}.`,
          `Cancel \\(h\\): ${m(`\\frac{1}{\\sqrt{${k * k} + h} + ${k}} \\to \\frac{1}{${k} + ${k}} = \\frac{1}{${2 * k}}`)}. This is the slope of ${m("\\sqrt{x}")} at ${m(`x = ${k * k}`)}.`,
        ],
        answer: fracText(1, 2 * k),
      });
    },
  },
  {
    skill: "Choose the limit that defines a derivative",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 5);
      const k = r.pick([2, 3, 4]);
      const v = a ** k;
      return mcQ(r, {
        prompt: `Let \\(f(x) = x^${k}\\). Which expression is equal to \\(f'(${a})\\)?`,
        solution: [
          `By definition, ${m(`f'(${a}) = \\lim_{h \\to 0} \\frac{f(${a} + h) - f(${a})}{h}`)}.`,
          `Here ${m(`f(${a} + h) = (${a} + h)^${k}`)} and ${m(`f(${a}) = ${v}`)}, and the denominator is just \\(h\\).`,
        ],
        correct: m(`\\lim_{h \\to 0} \\frac{(${a} + h)^${k} - ${v}}{h}`),
        wrong: [
          m(`\\lim_{h \\to 0} \\frac{${a}^${k} + h - ${v}}{h}`),
          m(`\\lim_{h \\to 0} \\frac{(${a} + h)^${k} - ${v}}{${a} + h}`),
          m(`\\lim_{x \\to ${a}} \\frac{x^${k} - ${v}}{x + ${a}}`),
        ],
      });
    },
  },
  {
    skill: "Average velocity",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const p = [r.nonzero(-3, 3), r.int(-6, 12), r.int(0, 20)];
      const [t1, t2] = distinctInts(r, 2, 0, 6).sort((x, y) => x - y);
      return numQ({
        prompt: `A particle's position at time \\(t\\) seconds is \\(s(t) = ${poly(p, "t")}\\) meters. Find its average velocity on \\([${t1}, ${t2}]\\) in meters per second.`,
        solution: [
          `Positions: ${m(`s(${t2}) = ${polyAt(p, t2)}`)} and ${m(`s(${t1}) = ${polyAt(p, t1)}`)}.`,
          `Average velocity ${m(`= \\frac{s(${t2}) - s(${t1})}{${t2} - ${t1}} = ${ratio(polyAt(p, t2) - polyAt(p, t1), t2 - t1)}`)} m/s.`,
        ],
        answer: fracText(polyAt(p, t2) - polyAt(p, t1), t2 - t1),
      });
    },
  },
  {
    skill: "Instantaneous velocity of a falling object",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const v0 = r.pick([0, 16, 32, 48, 64, 80]);
      const h0 = r.pick([100, 144, 200, 256]);
      const t = r.int(1, 3);
      return numQ({
        prompt: `A ball's height after \\(t\\) seconds is \\(h(t) = ${poly([-16, v0, h0], "t")}\\) feet. Find its instantaneous velocity at \\(t = ${t}\\) seconds, in feet per second.`,
        solution: [
          `Instantaneous velocity is the derivative of height: ${m(`h'(t) = -32t${v0 === 0 ? "" : ` + ${v0}`}`)}.`,
          `${m(`h'(${t}) = -32(${t})${v0 === 0 ? "" : ` + ${v0}`} = ${-32 * t + v0}`)} ft/s${-32 * t + v0 < 0 ? ": negative, so the ball is falling" : -32 * t + v0 > 0 ? ": positive, so the ball is rising" : ": the ball is at its highest point"}.`,
        ],
        answer: -32 * t + v0,
      });
    },
  },
  {
    skill: "Interpret a derivative with units",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const t = r.int(2, 12);
      const v = r.nonzero(-9, 9);
      const amount = r.int(50, 400);
      const up = v > 0;
      return mcQ(r, {
        prompt: `\\(V(t)\\) is the volume of water in a tank, in liters, \\(t\\) minutes after a valve opens. What does \\(V'(${t}) = ${v}\\) mean, given \\(V(${t}) = ${amount}\\)?`,
        solution: [
          `${m(`V'(${t})`)} is the instantaneous rate of change of volume at ${t} minutes, in liters per minute. It is not an amount of water.`,
          `The sign tells the direction: ${up ? "positive means the volume is increasing" : "negative means the volume is decreasing"}. ${m(`V(${t}) = ${amount}`)} is how much water there is, which is a different fact.`,
        ],
        correct: `At ${t} minutes, the volume is ${up ? "increasing" : "decreasing"} at ${Math.abs(v)} liters per minute.`,
        wrong: [
          `At ${t} minutes, the volume is ${up ? "decreasing" : "increasing"} at ${Math.abs(v)} liters per minute.`,
          `After ${t} minutes, the tank holds ${v} liters.`,
          `The volume changes by ${v} liters over the first ${t} minutes.`,
          `At ${t} minutes, the volume is changing at ${amount} liters per minute.`,
        ],
      });
    },
  },
  {
    skill: "Identify the function and point in a derivative limit",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 9);
      const fam = r.int(0, 3);
      const forms = [
        { lim: `\\frac{\\sqrt{${a} + h} - \\sqrt{${a}}}{h}`, f: "\\sqrt{x}", other: "\\sqrt{x + h}" },
        { lim: `\\frac{\\sin(${a} + h) - \\sin ${a}}{h}`, f: "\\sin x", other: "\\cos x" },
        { lim: `\\frac{e^{${a} + h} - e^${a}}{h}`, f: "e^x", other: "e^{x + h}" },
        { lim: `\\frac{\\ln(${a} + h) - \\ln ${a}}{h}`, f: "\\ln x", other: "\\frac{1}{x}" },
      ][fam];
      return mcQ(r, {
        prompt: `The limit \\(\\lim_{h \\to 0} ${forms.lim}\\) is \\(f'(a)\\) for which function \\(f\\) and number \\(a\\)?`,
        solution: [
          `Compare with ${m(`\\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}`)}: the function applied to ${m(`${a} + h`)} and to ${m(a)} is \\(f\\).`,
          `So ${m(`f(x) = ${forms.f}`)} and ${m(`a = ${a}`)}. The variable \\(h\\) goes to 0, so it cannot be \\(a\\).`,
        ],
        correct: `\\(f(x) = ${forms.f}\\), \\(a = ${a}\\)`,
        wrong: [`\\(f(x) = ${forms.f}\\), \\(a = 0\\)`, `\\(f(x) = ${forms.other}\\), \\(a = ${a}\\)`, `\\(f(x) = ${forms.f}\\), \\(a = h\\)`],
      });
    },
  },
  {
    skill: "Derive a derivative from the definition",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const b = r.int(-8, 8);
      const c = r.int(-9, 9);
      const p = [a, b, c];
      const numer = signedTerms([[2 * a, "xh"], [a, "h^2"], [b, "h"]]);
      const rest = signedTerms([[2 * a, "x"], [b, ""], [a, "h"]]);
      return writtenQ({
        prompt: `Use the limit definition \\(f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}\\) to find \\(f'(x)\\) for \\(f(x) = ${poly(p)}\\). Show every step.`,
        model: `Expanding \\(f(x + h)\\) and subtracting \\(f(x)\\) leaves \\(${numer}\\). Dividing by \\(h\\): \\(\\frac{f(x+h) - f(x)}{h} = ${rest}\\). As \\(h \\to 0\\), \\(f'(x) = ${lin(2 * a, b)}\\).`,
        rubric: "1 pt: correct difference quotient with f(x + h) expanded and simplified before h → 0. 1 pt: f'(x) = " + lin(2 * a, b) + " with correct limit notation.",
      });
    },
  },
]);

// ───────────── Lesson 6: Corners and Cusps (differentiability) ─────────────
const KINDS = {
  corner: "Not differentiable: a corner",
  cusp: "Not differentiable: a cusp",
  vertical: "Not differentiable: a vertical tangent",
  jump: "Not differentiable: a discontinuity",
  ok: "Differentiable there",
} as const;

const l6 = lessonTemplates("apc.l6", "apc-differentiability", [
  {
    skill: "Classify a point of non-differentiability",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-4, 4);
      const k = r.nonzero(-3, 3);
      const kind = r.pick(["corner", "cusp", "vertical", "ok"] as const);
      const ax = xMinus(a);
      const f = {
        corner: `${coef(k, `|${ax}|`)}`,
        cusp: `${coef(k, `(${ax})^{2/3}`)}`,
        vertical: `${coef(k, `\\sqrt[3]{${ax}}`)}`,
        ok: `${coef(k, `(${ax})^3`)}`,
      }[kind];
      return mcQ(r, {
        prompt: `Let \\(f(x) = ${f}\\). Which describes \\(f\\) at \\(x = ${a}\\)?`,
        solution: [
          kind === "corner" ? `An absolute value has slope ${m(-Math.abs(k))} on one side of ${m(a)} and ${m(Math.abs(k))} on the other: the one-sided slopes differ, a corner.` : kind === "cusp" ? `Near ${m(a)}, ${m(`(${ax})^{2/3}`)} has slopes that go to ${m(INF)} on one side and ${m(NEG_INF)} on the other: a cusp.` : kind === "vertical" ? `A cube root is continuous, but its slope grows without bound at ${m(a)} on both sides: a vertical tangent.` : `${m(f)} is a polynomial, so it is differentiable everywhere. Its derivative at ${m(a)} is 0.`,
        ],
        correct: KINDS[kind],
        wrong: Object.values(KINDS),
      });
    },
  },
  {
    skill: "Match slopes to make a function differentiable",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-3, 3);
      const p = r.int(-6, 6);
      return numQ({
        prompt: `For some constants \\(a\\) and \\(b\\), \\(f\\) is differentiable at \\(x = ${c}\\). Find \\(a\\). ${d(cases("f(x)", [[poly([1, 0, p]), `x \\le ${c}`], ["ax + b", `x > ${c}`]]))}`,
        solution: [
          `Differentiable means the one-sided slopes match. The left piece has derivative ${m("2x")}, so its slope at ${m(c)} is ${m(2 * c)}.`,
          `The right piece ${m("ax + b")} has slope \\(a\\), so ${m(`a = ${2 * c}`)}.`,
        ],
        answer: 2 * c,
      });
    },
  },
  {
    skill: "Match values and slopes to make a function differentiable",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-3, 3);
      const k = r.pick([1, 2, -1, 3]);
      const p = r.int(-6, 6);
      // f = kx^2 + p on the left; a = 2kc, b = kc^2 + p - 2kc^2 = p - kc^2
      return numQ({
        prompt: `For some constants \\(a\\) and \\(b\\), \\(f\\) is differentiable at \\(x = ${c}\\). Find \\(b\\). ${d(cases("f(x)", [[poly([k, 0, p]), `x \\le ${c}`], ["ax + b", `x > ${c}`]]))}`,
        solution: [
          `Slopes match: the left piece has derivative ${m(`${2 * k}x`)}, so ${m(`a = ${2 * k * c}`)}.`,
          `Values match (differentiable implies continuous): ${m(`${k * c * c + p} = ${2 * k * c} \\cdot ${paren(c)} + b`)}.`,
          `Solve: ${m(`b = ${k * c * c + p} - ${paren(2 * k * c * c)} = ${p - k * c * c}`)}.`,
        ],
        answer: p - k * c * c,
      });
    },
  },
  {
    skill: "One-sided derivative of a piecewise function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.int(-3, 3);
      const m1 = r.nonzero(-6, 6);
      const m2 = r.nonzero(-6, 6, [m1]);
      const v = r.int(-6, 6);
      const right = r.next() < 0.5;
      return numQ({
        prompt: `Let ${d(cases("f(x)", [[poly([m1, v - m1 * c]), `x \\le ${c}`], [poly([m2, v - m2 * c]), `x > ${c}`]]))} Compute \\(\\lim_{h \\to 0^${right ? "+" : "-"}} \\frac{f(${c} + h) - f(${c})}{h}\\).`,
        solution: [
          `For \\(h ${right ? ">" : "<"} 0\\), the point ${m(`${c} + h`)} is ${right ? "right" : "left"} of ${m(c)}, so use the ${right ? "second" : "first"} piece. Both pieces equal ${m(v)} at ${m(c)}.`,
          `That piece is a line with slope ${m(right ? m2 : m1)}, so the difference quotient equals ${m(right ? m2 : m1)} for every such \\(h\\).`,
        ],
        answer: right ? m2 : m1,
      });
    },
  },
  {
    skill: "Derivative of an absolute value function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const mm = r.nonzero(-4, 4);
      const k = r.int(-8, 8);
      let p = r.int(-5, 5);
      if (mm * p + k === 0) p += 1;
      return numQ({
        prompt: `For \\(f(x) = |${lin(mm, k)}|\\), find \\(f'(${p})\\).`,
        solution: [
          `At ${m(`x = ${p}`)}, ${m(lin(mm, k))} equals ${m(mm * p + k)}, which is ${mm * p + k > 0 ? "positive" : "negative"}. So near ${m(p)}, ${m(`f(x) = ${mm * p + k > 0 ? lin(mm, k) : lin(-mm, -k)}`)}.`,
          `That is a line, so ${m(`f'(${p}) = ${mm * Math.sign(mm * p + k)}`)}.`,
        ],
        answer: mm * Math.sign(mm * p + k),
      });
    },
  },
  {
    skill: "Sign of the derivative from a description",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const [a, b0] = distinctInts(r, 2, -5, 6).sort((x, y) => x - y);
      const b = b0 - a < 2 ? a + 2 : b0;
      const turning = r.int(0, 2) === 2;
      const inc = r.next() < 0.5;
      if (turning) {
        return mcQ(r, {
          prompt: `\\(f\\) is differentiable, ${inc ? "increasing" : "decreasing"} for \\(x < ${a}\\) and ${inc ? "decreasing" : "increasing"} for \\(x > ${a}\\). Which must be true?`,
          solution: [
            `\\(f\\) changes from ${inc ? "increasing to decreasing" : "decreasing to increasing"} at ${m(a)}, so it has a turning point there.`,
            `A differentiable function has a horizontal tangent at a turning point, so ${m(`f'(${a}) = 0`)}.`,
          ],
          correct: m(`f'(${a}) = 0`),
          wrong: [m(`f'(${a}) > 0`), m(`f'(${a}) < 0`), `\\(f'(${a})\\) does not exist`],
        });
      }
      // Increasing does not force f' > 0 at every point (x^3 at 0), so ask what is impossible instead.
      const p = r.int(a + 1, b - 1);
      return mcQ(r, {
        prompt: `\\(f\\) is differentiable and ${inc ? "increasing" : "decreasing"} on \\((${a}, ${b})\\). Which of these could NOT be true?`,
        solution: [
          `If ${m(`f'(${p})`)} were ${inc ? "negative" : "positive"}, \\(f\\) would be ${inc ? "decreasing" : "increasing"} near ${m(p)}, which contradicts ${inc ? "increasing" : "decreasing"} on the whole interval.`,
          `${m(`f'(${p}) = 0`)} is possible: ${m(inc ? "x^3" : "-x^3")} is ${inc ? "increasing" : "decreasing"} everywhere but has derivative 0 at ${m("x = 0")}. ${inc ? m(`f'(${p}) > 0`) : m(`f'(${p}) < 0`)} and ${inc ? m(`f(${p}) < f(${b})`) : m(`f(${p}) > f(${b})`)} are also possible.`,
        ],
        correct: m(inc ? `f'(${p}) < 0` : `f'(${p}) > 0`),
        wrong: [m(inc ? `f'(${p}) > 0` : `f'(${p}) < 0`), m(`f'(${p}) = 0`), m(inc ? `f(${p}) < f(${b})` : `f(${p}) > f(${b})`)],
      });
    },
  },
  {
    skill: "Read increasing intervals from the sign of f'",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [a, b] = distinctInts(r, 2, -5, 5).sort((x, y) => x - y);
      const s = r.sign();
      const sg = (v: number) => (v > 0 ? "+" : "-");
      const signs = [s, -s, s];
      const intervals = [`(-\\infty, ${a})`, `(${a}, ${b})`, `(${b}, \\infty)`];
      const inc = intervals.filter((_, i) => signs[i] > 0);
      const dec = intervals.filter((_, i) => signs[i] < 0);
      const join = (xs: string[]) => m(xs.join(" \\cup "));
      return mcQ(r, {
        prompt: `The sign of \\(f'(x)\\) is shown below, and \\(f'(${a}) = f'(${b}) = 0\\). On which interval(s) is \\(f\\) increasing?${d(table("x", intervals, "f'(x)", signs.map(sg)))}`,
        solution: [
          `\\(f\\) is increasing exactly where ${m("f'(x) > 0")}, the intervals marked +.`,
          `Those are ${join(inc)}.`,
        ],
        correct: join(inc),
        wrong: [join(dec), join(intervals), m(`(${a}, ${b})`), m(`(${b}, \\infty)`), m(`(-\\infty, ${a})`)],
      });
    },
  },
  {
    skill: "Differentiability and continuity",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-6, 6);
      const kind = r.int(0, 2);
      const prompts = [
        `\\(f\\) is differentiable at \\(x = ${a}\\). Which must be true?`,
        `\\(f\\) is continuous at \\(x = ${a}\\). Which must be true?`,
        `\\(f\\) is not continuous at \\(x = ${a}\\). Which must be true?`,
      ];
      const answers = [
        `\\(\\lim_{x \\to ${a}} f(x) = f(${a})\\)`,
        `\\(\\lim_{x \\to ${a}} f(x)\\) exists`,
        `\\(f\\) is not differentiable at \\(x = ${a}\\)`,
      ];
      const distract = [
        `\\(f'(${a}) = 0\\)`,
        kind === 0 ? `\\(f'(${a}) > 0\\)` : `\\(f\\) is differentiable at \\(x = ${a}\\)`,
        `\\(f(${a})\\) is not defined`,
        `\\(f\\) has a vertical asymptote at \\(x = ${a}\\)`,
      ];
      return mcQ(r, {
        prompt: prompts[kind],
        solution: [
          kind === 0 ? `Differentiable at a point implies continuous there, and continuity means ${answers[0]}.` : kind === 1 ? `Continuity requires the limit to exist (and equal \\(f(${a})\\)). It does not guarantee differentiability.` : `If \\(f\\) were differentiable at ${m(a)}, it would be continuous there. It is not, so it cannot be differentiable.`,
        ],
        correct: answers[kind],
        wrong: r.shuffle(distract),
      });
    },
  },
  {
    skill: "Derivative of a linear piece",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const [x1, x2] = distinctInts(r, 2, -6, 8).sort((x, y) => x - y);
      const y1 = r.int(-9, 9);
      const y2 = r.int(-9, 9);
      const p = x1 + (x2 - x1) / 2;
      return numQ({
        prompt: `On the interval \\((${x1}, ${x2})\\), the graph of \\(f\\) is the line segment from \\((${x1}, ${y1})\\) to \\((${x2}, ${y2})\\). Find \\(f'(${p})\\).`,
        solution: [
          `On that interval the graph is a straight line, so ${m(`f'(${p})`)} is the slope of the segment.`,
          `${m(`\\frac{${y2} - ${paren(y1)}}{${x2} - ${paren(x1)}} = ${ratio(y2 - y1, x2 - x1)}`)}`,
        ],
        answer: fracText(y2 - y1, x2 - x1),
      });
    },
  },
  {
    skill: "Decide whether a piecewise function is differentiable",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-3, 3);
      const kind = r.int(0, 2);
      // Left piece x^2; tangent at c is 2c x - c^2.
      let right: number[];
      if (kind === 0) right = [2 * c, -c * c];
      else if (kind === 1) {
        const s = r.nonzero(-5, 5, [2 * c]);
        right = [s, c * c - s * c];
      } else right = [2 * c, -c * c + r.nonzero(-4, 4)];
      const opts = [
        "Continuous and differentiable at that point",
        "Continuous but not differentiable at that point",
        "Neither continuous nor differentiable at that point",
        "Differentiable but not continuous at that point",
      ];
      return mcQ(r, {
        prompt: `Which describes \\(f\\) at \\(x = ${c}\\)? ${d(cases("f(x)", [["x^2", `x \\le ${c}`], [poly(right), `x > ${c}`]]))}`,
        solution: [
          `Values at ${m(c)}: the left piece gives ${m(c * c)}; the right piece approaches ${m(polyAt(right, c))}.`,
          `Slopes at ${m(c)}: the left piece has slope ${m(2 * c)}; the right piece has slope ${m(right[0])}.`,
          kind === 0 ? `Values and slopes both match, so \\(f\\) is continuous and differentiable.` : kind === 1 ? `Values match but slopes do not: continuous, not differentiable (a corner).` : `The values do not match, so \\(f\\) is not continuous, and so it cannot be differentiable.`,
        ],
        correct: opts[kind],
        wrong: opts,
      });
    },
  },
  {
    skill: "One-sided slopes at a corner",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-5, 5);
      const k = r.nonzero(-5, 5);
      const c = r.int(-6, 6);
      const left = r.next() < 0.5;
      return numQ({
        prompt: `Let \\(f(x) = ${coef(k, `|${xMinus(a)}|`)}${c === 0 ? "" : ` ${pm(c)}`}\\). Compute \\(\\lim_{h \\to 0^${left ? "-" : "+"}} \\frac{f(${a} + h) - f(${a})}{h}\\).`,
        solution: [
          `${left ? "Left" : "Right"} of ${m(a)}, ${m(`|${xMinus(a)}| = ${left ? `-(${xMinus(a)})` : xMinus(a)}`)}, so \\(f\\) is a line with slope ${m(left ? -k : k)}.`,
          `The constant ${m(c)} does not change the slope. The one-sided limit is ${m(left ? -k : k)}.`,
        ],
        answer: left ? -k : k,
      });
    },
  },
  {
    skill: "Justify differentiability of a piecewise function",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const c = r.nonzero(-2, 3);
      const p = r.int(-5, 5);
      const a = 2 * c;
      const b = p - c * c;
      return writtenQ({
        prompt: `Find \\(a\\) and \\(b\\) so that \\(f\\) is differentiable at \\(x = ${c}\\). Explain why you need two conditions. ${d(cases("f(x)", [[poly([1, 0, p]), `x \\le ${c}`], ["ax + b", `x > ${c}`]]))}`,
        model: `Differentiable implies continuous, so the values must match: \\(${c * c + p} = ${c === 1 ? "a" : c === -1 ? "-a" : `${paren(c)}a`} + b\\). The one-sided slopes must also match: \\(2(${c}) = a\\), so \\(a = ${a}\\). Then \\(b = ${c * c + p} - ${paren(a * c)} = ${b}\\).`,
        rubric: "1 pt: matches values (continuity) and slopes. 1 pt: a = " + a + ", b = " + b + ".",
      });
    },
  },
]);

// ───────────── Lesson 7: Shortcut Rules (basic derivative rules) ─────────────
const l7 = lessonTemplates("apc.l7", "apc-derivative-rules", [
  {
    skill: "Derivative of a polynomial at a point",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const p = [r.nonzero(-3, 3), r.int(-5, 5), r.int(-9, 9), r.int(-9, 9)];
      const a = r.int(-3, 3);
      return numQ({
        prompt: `If \\(f(x) = ${poly(p)}\\), find \\(f'(${a})\\).`,
        solution: [
          `Use the power rule on each term (the constant's derivative is 0): ${m(`f'(x) = ${poly(polyDeriv(p))}`)}.`,
          `Substitute: ${m(`f'(${a}) = ${polyAt(polyDeriv(p), a)}`)}.`,
        ],
        answer: polyAt(polyDeriv(p), a),
      });
    },
  },
  {
    skill: "Power rule with negative exponents",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-8, 8);
      const k = r.int(1, 3);
      const b = r.int(-6, 6);
      const p = r.pick([1, 2, -1, -2]);
      // f'(p) = -k a p^(-k-1) + b
      const num = -k * a + b * p ** (k + 1);
      return numQ({
        prompt: `If \\(f(x) = ${a < 0 ? "-" : ""}\\frac{${Math.abs(a)}}{${xPow(k)}}${b === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${coef(Math.abs(b), "x")}`}\\), find \\(f'(${p})\\).`,
        solution: [
          `Rewrite with a negative exponent: ${m(`f(x) = ${coef(a, `x^{${-k}}`)}${b === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${coef(Math.abs(b), "x")}`}`)}.`,
          `Power rule: ${m(`f'(x) = ${coef(-k * a, `x^{${-k - 1}}`)}${b === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${Math.abs(b)}`}`)}.`,
          `Substitute ${m(`x = ${p}`)}: ${m(`${-k * a} \\cdot ${paren(p)}^{${-k - 1}}${b === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${Math.abs(b)}`} = ${frac(num, p ** (k + 1))}`)}.`,
        ],
        answer: fracText(num, p ** (k + 1)),
      });
    },
  },
  {
    skill: "Power rule with a square root",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-8, 8);
      const k = r.int(1, 5);
      const b = r.int(-5, 5);
      return numQ({
        prompt: `If \\(f(x) = ${coef(a, "\\sqrt{x}")}${b === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${coef(Math.abs(b), "x")}`}\\), find \\(f'(${k * k})\\).`,
        solution: [
          `Rewrite ${m("\\sqrt{x} = x^{1/2}")}, so ${m(`\\frac{d}{dx}\\sqrt{x} = \\frac{1}{2}x^{-1/2} = \\frac{1}{2\\sqrt{x}}`)}.`,
          `${m(`f'(x) = \\frac{${a}}{2\\sqrt{x}}${b === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${Math.abs(b)}`}`)}. At ${m(`x = ${k * k}`)}, ${m(`\\sqrt{${k * k}} = ${k}`)}.`,
          `${m(`f'(${k * k}) = \\frac{${a}}{${2 * k}}${b === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${Math.abs(b)}`} = ${frac(a + 2 * b * k, 2 * k)}`)}`,
        ],
        answer: fracText(a + 2 * b * k, 2 * k),
      });
    },
  },
  {
    skill: "Differentiate a polynomial",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const p = [r.nonzero(-5, 5), r.nonzero(-6, 6), r.nonzero(-9, 9), r.nonzero(-9, 9)];
      const dp = polyDeriv(p);
      return mcQ(r, {
        prompt: `Find \\(f'(x)\\) if \\(f(x) = ${poly(p)}\\).`,
        solution: [
          `Power rule on each term: bring the exponent down and subtract 1. The constant term's derivative is 0.`,
          `${m(`f'(x) = ${poly(dp)}`)}`,
        ],
        correct: m(poly(dp)),
        wrong: [
          m(poly([...dp, p[3]])),
          m(poly([p[0] * 3, p[1], p[2]])),
          m(poly([p[0] * 3, p[1] * 2, p[2]].map((c, i) => (i === 0 ? p[0] * 4 : c)))),
          m(poly([p[0], p[1], p[2]])),
        ],
      });
    },
  },
  {
    skill: "Differentiate a power of x in the denominator",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const k = r.int(2, 5);
      return mcQ(r, {
        prompt: `Find \\(\\frac{d}{dx}\\left(\\frac{${a}}{x^${k}}\\right)\\).`,
        solution: [
          `Rewrite: ${m(`\\frac{${a}}{x^${k}} = ${coef(a, `x^{${-k}}`)}`)}.`,
          `Power rule: multiply the coefficient by the exponent, ${m(`${paren(a)} \\cdot ${paren(-k)} = ${-k * a}`)}, and subtract 1 from the exponent: ${m(coef(-k * a, `x^{${-k - 1}}`))}.`,
        ],
        correct: m(coef(-k * a, `x^{${-k - 1}}`)),
        wrong: [
          m(coef(-k * a, `x^{${-k + 1}}`)),
          m(a % k === 0 ? coef(a / k, `x^{${-k - 1}}`) : `${frac(a, k)}x^{${-k - 1}}`),
          m(`\\frac{${a}}{${coef(k, xPow(k - 1))}}`),
          m(coef(-k * a, `x^{${-k}}`)),
        ],
      });
    },
  },
  {
    skill: "Derivatives of sine and cosine",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const b = r.nonzero(-6, 6);
      const ang = r.pick(ANGLES);
      return numQ({
        prompt: `If \\(f(x) = ${coef(a, "\\sin x")} ${b > 0 ? "+" : "-"} ${coef(Math.abs(b), "\\cos x")}\\), find \\(f'(${ang.tex})\\).`,
        solution: [
          `${m("\\frac{d}{dx}\\sin x = \\cos x")} and ${m("\\frac{d}{dx}\\cos x = -\\sin x")}, so ${m(`f'(x) = ${coef(a, "\\cos x")} ${b > 0 ? "-" : "+"} ${coef(Math.abs(b), "\\sin x")}`)}.`,
          `At ${m(`x = ${ang.tex}`)}: ${m(`\\cos ${ang.tex} = ${ang.cos}`)} and ${m(`\\sin ${ang.tex} = ${ang.sin}`)}, so ${m(`f'(${ang.tex}) = ${a * ang.cos - b * ang.sin}`)}.`,
        ],
        answer: a * ang.cos - b * ang.sin,
      });
    },
  },
  {
    skill: "Derivative of ln x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-8, 8);
      const b = r.nonzero(-3, 3);
      const p = r.int(1, 4);
      return numQ({
        prompt: `If \\(f(x) = ${coef(a, "\\ln x")} ${b > 0 ? "+" : "-"} ${coef(Math.abs(b), "x^2")}\\), find \\(f'(${p})\\).`,
        solution: [
          `${m("\\frac{d}{dx}\\ln x = \\frac{1}{x}")}, so ${m(`f'(x) = \\frac{${a}}{x} ${b > 0 ? "+" : "-"} ${coef(Math.abs(2 * b), "x")}`)}.`,
          `${m(`f'(${p}) = \\frac{${a}}{${p}} ${b > 0 ? "+" : "-"} ${Math.abs(2 * b * p)} = ${frac(a + 2 * b * p * p, p)}`)}`,
        ],
        answer: fracText(a + 2 * b * p * p, p),
      });
    },
  },
  {
    skill: "Equation of a tangent line",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = [r.nonzero(-2, 2), r.int(-4, 4), r.int(-6, 6)];
      const cubic = r.next() < 0.5;
      const f = cubic ? [r.nonzero(-1, 1), ...p] : p;
      const a = r.nonzero(-3, 3);
      const y0 = polyAt(f, a);
      const s = polyAt(polyDeriv(f), a);
      const line = (slope: number, b: number) => m(`y = ${lin(slope, b)}`);
      return mcQ(r, {
        prompt: `Which is the equation of the line tangent to \\(f(x) = ${poly(f)}\\) at \\(x = ${a}\\)?`,
        solution: [
          `Point: ${m(`f(${a}) = ${y0}`)}. Slope: ${m(`f'(x) = ${poly(polyDeriv(f))}`)}, so ${m(`f'(${a}) = ${s}`)}.`,
          `Point-slope form: ${m(`y = ${y0} + ${paren(s)}(${xMinus(a)})`)}, which simplifies to ${m(`y = ${lin(s, y0 - s * a)}`)}.`,
        ],
        correct: line(s, y0 - s * a),
        wrong: [line(s, y0), line(s, y0 + s * a), line(y0, s - y0 * a), line(-s, y0 + s * a), line(s + a, y0 - s * a), line(s, s * a - y0), line(s + 2, y0 - (s + 2) * a), line(s - 2, y0 + 2)],
      });
    },
  },
  {
    skill: "Find where a tangent line is horizontal",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const k = r.int(1, 5);
      const c = r.int(-9, 9);
      const p = [1, 0, -3 * k * k, c];
      return numQ({
        prompt: `The graph of \\(f(x) = ${poly(p)}\\) has two horizontal tangent lines. Find the positive \\(x\\)-value where one occurs.`,
        solution: [
          `A horizontal tangent has slope 0. ${m(`f'(x) = 3x^2 - ${3 * k * k}`)}.`,
          `${m(`3x^2 = ${3 * k * k}`)}, so ${m(`x^2 = ${k * k}`)} and ${m(`x = \\pm ${k}`)}. The positive value is ${m(k)}.`,
        ],
        answer: k,
      });
    },
  },
  {
    skill: "Use a tangent line",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const p = [r.nonzero(-2, 2), r.int(-5, 5), r.int(-6, 6)];
      const a = r.nonzero(-3, 3);
      const y0 = polyAt(p, a);
      const s = polyAt(polyDeriv(p), a);
      return numQ({
        prompt: `Find the \\(y\\)-intercept of the line tangent to \\(f(x) = ${poly(p)}\\) at \\(x = ${a}\\).`,
        solution: [
          `Point: ${m(`f(${a}) = ${y0}`)}. Slope: ${m(`f'(${a}) = ${s}`)}.`,
          `Tangent line: ${m(`y = ${y0} + ${paren(s)}(${xMinus(a)}) = ${lin(s, y0 - s * a)}`)}. Its \\(y\\)-intercept is ${m(y0 - s * a)}.`,
        ],
        answer: y0 - s * a,
      });
    },
  },
  {
    skill: "Differentiate exponential, log and trig terms",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.nonzero(-5, 5);
      const c = r.int(2, 6);
      const trig = r.pick(["sin", "cos"] as const);
      const f = `${coef(a, "e^x")} ${b > 0 ? "+" : "-"} ${coef(Math.abs(b), `\\${trig} x`)} + ${c}\\ln x`;
      const dTrig = trig === "sin" ? `${b > 0 ? "+" : "-"} ${coef(Math.abs(b), "\\cos x")}` : `${b > 0 ? "-" : "+"} ${coef(Math.abs(b), "\\sin x")}`;
      const wrongTrig = trig === "sin" ? `${b > 0 ? "-" : "+"} ${coef(Math.abs(b), "\\cos x")}` : `${b > 0 ? "+" : "-"} ${coef(Math.abs(b), "\\sin x")}`;
      return mcQ(r, {
        prompt: `Find \\(f'(x)\\) if \\(f(x) = ${f}\\).`,
        solution: [
          `Differentiate term by term: ${m("\\frac{d}{dx}e^x = e^x")}, ${m(trig === "sin" ? "\\frac{d}{dx}\\sin x = \\cos x" : "\\frac{d}{dx}\\cos x = -\\sin x")}, and ${m("\\frac{d}{dx}\\ln x = \\frac{1}{x}")}.`,
          trig === "cos" ? `Watch the sign: the derivative of ${m("\\cos x")} is ${m("-\\sin x")}, so the ${b > 0 ? "plus" : "minus"} sign in front of the cosine term becomes a ${b > 0 ? "minus" : "plus"}.` : `The derivative of ${m("\\sin x")} is ${m("\\cos x")}, so the sign in front of that term stays the same.`,
        ],
        correct: m(`${coef(a, "e^x")} ${dTrig} + \\frac{${c}}{x}`),
        wrong: [
          m(`${coef(a, "e^x")} ${wrongTrig} + \\frac{${c}}{x}`),
          m(`${coef(a, "xe^{x - 1}")} ${dTrig} + \\frac{${c}}{x}`),
          m(`${coef(a, "e^x")} ${dTrig} + ${c}e^x`),
          m(`${coef(a, "e^x")} ${dTrig} + \\frac{1}{${c}x}`),
        ],
      });
    },
  },
  {
    skill: "Derivative of e^x at a point",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-7, 7);
      const b = r.nonzero(-4, 4);
      const c = r.int(-6, 6);
      return numQ({
        prompt: `If \\(f(x) = ${coef(a, "e^x")} ${b > 0 ? "+" : "-"} ${coef(Math.abs(b), "x^2")} ${c === 0 ? "" : pm(c)}\\), find \\(f'(0)\\).`.replace("  ", " "),
        solution: [
          `${m(`f'(x) = ${coef(a, "e^x")} ${b > 0 ? "+" : "-"} ${coef(Math.abs(2 * b), "x")}`)}. The constant's derivative is 0.`,
          `At \\(x = 0\\): ${m("e^0 = 1")} and the \\(x\\) term is 0, so ${m(`f'(0) = ${a}`)}.`,
        ],
        answer: a,
      });
    },
  },
  {
    skill: "Write and check a tangent line",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const k = r.int(1, 4);
      const a = r.nonzero(-5, 5);
      const x0 = k * k;
      const y0 = 2 * a * k;
      const s = fracText(a, k);
      return writtenQ({
        prompt: `Write an equation of the line tangent to \\(y = ${2 * a}\\sqrt{x}\\) at \\(x = ${x0}\\). Use it to approximate \\(y\\) at \\(x = ${x0} + 0.1\\).`,
        model: `\\(y' = ${coef(a, "x^{-1/2}")}\\), so the slope at \\(x = ${x0}\\) is \\(${frac(a, k)}\\) and the point is \\((${x0}, ${y0})\\). Tangent line: \\(y = ${y0} + ${frac(a, k).startsWith("-") ? `(${frac(a, k)})` : frac(a, k)}(x - ${x0})\\). At \\(x = ${x0}.1\\): \\(y \\approx ${y0} + 0.1 \\cdot ${frac(a, k).startsWith("-") ? `(${frac(a, k)})` : frac(a, k)} \\approx ${Math.round((y0 + (0.1 * a) / k) * 1000) / 1000}\\).`,
        rubric: "1 pt: slope " + s + " and point (" + x0 + ", " + y0 + ") with a correct tangent line. 1 pt: correct approximation from the tangent line.",
      });
    },
  },
]);

// ───────────── Lesson 8: Growing Rectangles (product and quotient rules) ─────────────
const TRIG_DERIVS = [
  { f: "\\tan x", d: "\\sec^2 x" },
  { f: "\\sec x", d: "\\sec x \\tan x" },
  { f: "\\cot x", d: "-\\csc^2 x" },
  { f: "\\csc x", d: "-\\csc x \\cot x" },
];

/** Random table values for f, f', g, g' at a point, with g nonzero. */
function fgTable(r: { int(a: number, b: number): number; nonzero(a: number, b: number): number }) {
  return { f: r.int(-6, 6), fp: r.int(-6, 6), g: r.nonzero(-6, 6), gp: r.int(-6, 6) };
}

const fgPrompt = (a: number, v: { f: number; fp: number; g: number; gp: number }) =>
  d(table("x", [a], "f(x)", [v.f]).replace("\\end{array}", `\\\\ f'(x) & ${v.fp} \\\\ g(x) & ${v.g} \\\\ g'(x) & ${v.gp} \\end{array}`));

const l8 = lessonTemplates("apc.l8", "apc-product-quotient", [
  {
    skill: "Product rule from a table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 5);
      const v = fgTable(r);
      return numQ({
        prompt: `Let \\(h(x) = f(x)g(x)\\). Use the table to find \\(h'(${a})\\).${fgPrompt(a, v)}`,
        solution: [
          `Product rule: ${m(`h'(${a}) = f'(${a})g(${a}) + f(${a})g'(${a})`)}.`,
          `${m(`= ${paren(v.fp)} \\cdot ${paren(v.g)} + ${paren(v.f)} \\cdot ${paren(v.gp)} = ${v.fp * v.g} + ${paren(v.f * v.gp)} = ${v.fp * v.g + v.f * v.gp}`)}`,
        ],
        answer: v.fp * v.g + v.f * v.gp,
      });
    },
  },
  {
    skill: "Quotient rule from a table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 5);
      const v = fgTable(r);
      return numQ({
        prompt: `Let \\(k(x) = \\frac{f(x)}{g(x)}\\). Use the table to find \\(k'(${a})\\).${fgPrompt(a, v)}`,
        solution: [
          `Quotient rule: ${m(`k'(${a}) = \\frac{f'(${a})g(${a}) - f(${a})g'(${a})}{[g(${a})]^2}`)}.`,
          `${m(`= \\frac{${paren(v.fp)} \\cdot ${paren(v.g)} - ${paren(v.f)} \\cdot ${paren(v.gp)}}{${paren(v.g)}^2} = ${ratio(v.fp * v.g - v.f * v.gp, v.g * v.g)}`)}`,
        ],
        answer: fracText(v.fp * v.g - v.f * v.gp, v.g * v.g),
      });
    },
  },
  {
    skill: "Product rule at a point",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const u = [r.nonzero(-4, 4), r.nonzero(-6, 6)];
      const v = [r.nonzero(-3, 3), 0, r.nonzero(-6, 6)];
      const a = r.int(-3, 3);
      return numQ({
        prompt: `If \\(f(x) = (${poly(u)})(${poly(v)})\\), find \\(f'(${a})\\).`,
        solution: [
          `Product rule with ${m(`u = ${poly(u)}`)} and ${m(`v = ${poly(v)}`)}: ${m(`u' = ${u[0]}`)} and ${m(`v' = ${coef(2 * v[0], "x")}`)}.`,
          `At ${m(`x = ${a}`)}: ${m(`u = ${polyAt(u, a)}`)}, ${m(`u' = ${u[0]}`)}, ${m(`v = ${polyAt(v, a)}`)}, ${m(`v' = ${2 * v[0] * a}`)}.`,
          `${m(`f'(${a}) = u'v + uv' = ${paren(u[0])} \\cdot ${paren(polyAt(v, a))} + ${paren(polyAt(u, a))} \\cdot ${paren(2 * v[0] * a)} = ${polyAt(polyDeriv(polyMul(u, v)), a)}`)}`,
        ],
        answer: polyAt(polyDeriv(polyMul(u, v)), a),
      });
    },
  },
  {
    skill: "Quotient rule at a point",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      let a = 0, b = 0, c = 0, dd = 0, p = 0;
      for (let i = 0; i < 100; i++) {
        a = r.nonzero(-5, 5);
        b = r.int(-6, 6);
        c = r.nonzero(-3, 3);
        dd = r.int(-6, 6);
        p = r.int(-3, 3);
        if (c * p + dd !== 0 && a * dd - b * c !== 0) break;
      }
      const den = c * p + dd;
      return numQ({
        prompt: `If \\(f(x) = \\frac{${lin(a, b)}}{${lin(c, dd)}}\\), find \\(f'(${p})\\).`,
        solution: [
          `Quotient rule: ${m(`f'(x) = \\frac{${a}(${lin(c, dd)}) - (${lin(a, b)})(${c})}{(${lin(c, dd)})^2} = \\frac{${a * dd - b * c}}{(${lin(c, dd)})^2}`)}.`,
          `At ${m(`x = ${p}`)}, the denominator is ${m(`(${den})^2 = ${den * den}`)}, so ${m(`f'(${p}) = ${frac(a * dd - b * c, den * den)}`)}.`,
        ],
        answer: fracText(a * dd - b * c, den * den),
      });
    },
  },
  {
    skill: "Differentiate a power times e^x",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 6);
      const a = r.nonzero(-5, 5);
      const t1 = `${coef(a * k, xPow(k - 1))}e^x`;
      const t2 = `${coef(Math.abs(a), xPow(k))}e^x`;
      return mcQ(r, {
        prompt: `Find \\(\\frac{d}{dx}\\left(${coef(a, xPow(k))}e^x\\right)\\).`,
        solution: [
          `Product rule: (derivative of the first) × (second) + (first) × (derivative of the second).`,
          `${m(`\\frac{d}{dx}(${coef(a, xPow(k))}) = ${coef(a * k, xPow(k - 1))}`)} and ${m("\\frac{d}{dx}e^x = e^x")}, giving ${m(`${t1} ${a < 0 ? "-" : "+"} ${t2}`)}.`,
        ],
        correct: m(`${t1} ${a < 0 ? "-" : "+"} ${t2}`),
        wrong: [m(t1), m(`${coef(a, xPow(k))}e^x`), m(`${t1} ${a < 0 ? "+" : "-"} ${t2}`), m(`${coef(a * k, xPow(k - 1))}e^{x - 1}`)],
      });
    },
  },
  {
    skill: "Differentiate a power times a trig function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 5);
      const trig = r.pick(["sin", "cos"] as const);
      const xk1 = xPow(k - 1);
      const first = `${k}${xk1}\\${trig} x`;
      const second = trig === "sin" ? `+ x^${k}\\cos x` : `- x^${k}\\sin x`;
      const secondWrong = trig === "sin" ? `- x^${k}\\cos x` : `+ x^${k}\\sin x`;
      return mcQ(r, {
        prompt: `Find \\(\\frac{d}{dx}\\left(x^${k}\\${trig} x\\right)\\).`,
        solution: [
          `Product rule: ${m(`(x^${k})'\\${trig} x + x^${k}(\\${trig} x)'`)}.`,
          `${m(`(x^${k})' = ${k}${xk1}`)} and ${m(trig === "sin" ? "(\\sin x)' = \\cos x" : "(\\cos x)' = -\\sin x")}, so the derivative is ${m(`${first} ${second}`)}.`,
        ],
        correct: m(`${first} ${second}`),
        wrong: [
          m(`${first} ${secondWrong}`),
          m(`${k}${xk1}${trig === "sin" ? "\\cos x" : "(-\\sin x)"}`),
          m(`${first}`),
        ],
      });
    },
  },
  {
    skill: "Differentiate a rational function with the quotient rule",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      let a = 0, b = 0, c = 0, dd = 0;
      do {
        a = r.nonzero(-5, 5);
        b = r.int(-6, 6);
        c = r.nonzero(-4, 4);
        dd = r.nonzero(-6, 6);
      } while (a * dd - b * c === 0 || a === c);
      const den = `(${lin(c, dd)})^2`;
      return mcQ(r, {
        prompt: `Find \\(\\frac{d}{dx}\\left(\\frac{${lin(a, b)}}{${lin(c, dd)}}\\right)\\).`,
        solution: [
          `Quotient rule: ${m(`\\frac{(${a})(${lin(c, dd)}) - (${lin(a, b)})(${c})}{(${lin(c, dd)})^2}`)}.`,
          `The \\(x\\)-terms cancel in the numerator: ${m(`(${lin(a * c, a * dd)}) - (${lin(a * c, b * c)}) = ${a * dd - b * c}`)}.`,
        ],
        correct: m(`\\frac{${a * dd - b * c}}{${den}}`),
        wrong: [m(`\\frac{${b * c - a * dd}}{${den}}`), m(`\\frac{${a * dd - b * c}}{${lin(c, dd)}}`), m(frac(a, c))],
      });
    },
  },
  {
    skill: "Derivatives of tan, sec, cot and csc",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const i = r.int(0, 3);
      const t = TRIG_DERIVS[i];
      return mcQ(r, {
        prompt: `Find \\(\\frac{d}{dx}(${t.f})\\).`,
        solution: [
          `Write ${m(t.f)} using sine and cosine and apply the quotient rule (or memorize the result).`,
          `${m(`\\frac{d}{dx}(${t.f}) = ${t.d}`)}. The co-functions (cot, csc) have a negative sign.`,
        ],
        correct: m(t.d),
        wrong: TRIG_DERIVS.map((x) => m(x.d)).concat(m(i % 2 === 0 ? "\\sec x \\tan x" : "\\sec^2 x")),
      });
    },
  },
  {
    skill: "Product rule with ln x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const b = r.int(-6, 6);
      const k = r.int(1, 3);
      // f = (x^k + b) ln x; f'(1) = k·1·0 + (1 + b)/1
      return numQ({
        prompt: `If \\(f(x) = (${poly([1, ...new Array(k - 1).fill(0), b])})\\ln x\\), find \\(f'(1)\\).`,
        solution: [
          `Product rule: ${m(`f'(x) = ${k === 1 ? "" : coef(k, xPow(k - 1))}\\ln x + (${poly([1, ...new Array(k - 1).fill(0), b])}) \\cdot \\frac{1}{x}`)}.`,
          `At \\(x = 1\\), ${m("\\ln 1 = 0")}, so ${m(`f'(1) = 0 + (1 ${b >= 0 ? "+" : "-"} ${Math.abs(b)}) \\cdot 1 = ${1 + b}`)}.`,
        ],
        answer: 1 + b,
      });
    },
  },
  {
    skill: "Rate of change of an area",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const L = r.int(5, 20);
      const W = r.int(3, 15);
      const dL = r.int(1, 4);
      const dW = r.int(-3, 3);
      return numQ({
        prompt: `A rectangle's length is ${L} cm and growing at ${dL} cm/s. Its width is ${W} cm and ${dW >= 0 ? `growing at ${dW}` : `shrinking at ${-dW}`} cm/s. At this moment, how fast is the area changing, in cm² per second?`,
        solution: [
          `Area ${m("A = LW")}. Both factors change, so use the product rule: ${m("A' = L'W + LW'")}.`,
          `${m(`A' = (${dL})(${W}) + (${L})(${dW}) = ${dL * W + L * dW}`)} cm² per second.`,
        ],
        answer: dL * W + L * dW,
      });
    },
  },
  {
    skill: "Product rule with a power of x and a table",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const k = r.int(1, 3);
      const f = r.int(-6, 6);
      const fp = r.int(-6, 6);
      return numQ({
        prompt: `\\(f(${a}) = ${f}\\) and \\(f'(${a}) = ${fp}\\). If \\(h(x) = ${k === 1 ? "x" : `x^${k}`}f(x)\\), find \\(h'(${a})\\).`,
        solution: [
          `Product rule: ${m(`h'(x) = ${k === 1 ? "1" : coef(k, xPow(k - 1))} \\cdot f(x) + ${xPow(k)} \\cdot f'(x)`)}.`,
          `${m(`h'(${a}) = ${k === 1 ? "1" : `${k} \\cdot ${paren(a)}${k - 1 === 1 ? "" : `^${k - 1}`}`} \\cdot ${paren(f)} + ${paren(a)}${k === 1 ? "" : `^${k}`} \\cdot ${paren(fp)} = ${k * a ** (k - 1) * f + a ** k * fp}`)}`,
        ],
        answer: k * a ** (k - 1) * f + a ** k * fp,
      });
    },
  },
  {
    skill: "Tangent line using the quotient rule",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const c = r.int(1, 4);
      const a = r.int(1, 3);
      // f(x) = x / (x^2 + c), at x = a
      const den = a * a + c;
      const num = c - a * a;
      return writtenQ({
        prompt: `Let \\(f(x) = \\frac{x}{x^2 + ${c}}\\). Find \\(f'(x)\\), then write an equation of the tangent line at \\(x = ${a}\\).`,
        model: `\\(f'(x) = \\frac{(1)(x^2 + ${c}) - x(2x)}{(x^2 + ${c})^2} = \\frac{${c} - x^2}{(x^2 + ${c})^2}\\). \\(f(${a}) = ${frac(a, den)}\\) and \\(f'(${a}) = ${frac(num, den * den)}\\), so ${num === 0 ? `the tangent line is horizontal: \\(y = ${frac(a, den)}\\)` : `\\(y = ${frac(a, den)} + ${num < 0 ? `(${frac(num, den * den)})` : frac(num, den * den)}(x - ${a})\\)`}.`,
        rubric: "1 pt: correct quotient rule derivative. 1 pt: correct point and slope in the tangent line.",
      });
    },
  },
]);

export const unit2Questions: QuestionTemplate[] = [...l5, ...l6, ...l7, ...l8];
