import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { coef, frac, fracText, lin, m, paren } from "@/lib/questions/format";
import type { QuestionTemplate } from "@/lib/questions/types";
import { cases, d, distinctInts, poly, polyAt, polyDeriv, polyMul, table, xMinus } from "./helpers";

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
        answer: mm * Math.sign(mm * p + k),
      });
    },
  },
  {
    skill: "Sign of the derivative from a description",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const [a, b] = distinctInts(r, 2, -5, 6).sort((x, y) => x - y);
      const kind = r.int(0, 2);
      const p = kind === 2 ? a : r.int(a + 1, b - 1 < a + 1 ? a + 1 : b - 1);
      const inc = r.next() < 0.5;
      const desc =
        kind === 2
          ? `\\(f\\) is differentiable, ${inc ? "increasing" : "decreasing"} for \\(x < ${a}\\) and ${inc ? "decreasing" : "increasing"} for \\(x > ${a}\\)`
          : `\\(f\\) is differentiable and ${inc ? "increasing" : "decreasing"} on \\((${a}, ${b + (b - 1 < a + 1 ? 2 : 0)})\\)`;
      const correct = kind === 2 ? m(`f'(${a}) = 0`) : m(inc ? `f'(${p}) > 0` : `f'(${p}) < 0`);
      return mcQ(r, {
        prompt: `${desc}. Which must be true?`,
        correct,
        wrong: [m(`f'(${p}) > 0`), m(`f'(${p}) < 0`), m(`f'(${p}) = 0`), `\\(f'(${p})\\) does not exist`],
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
      return numQ({ prompt: `If \\(f(x) = ${poly(p)}\\), find \\(f'(${a})\\).`, answer: polyAt(polyDeriv(p), a) });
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
        correct: line(s, y0 - s * a),
        wrong: [line(s, y0), line(s, y0 + s * a), line(y0, s - y0 * a), line(-s, y0 + s * a), line(s + a, y0 - s * a), line(s, s * a - y0)],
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
