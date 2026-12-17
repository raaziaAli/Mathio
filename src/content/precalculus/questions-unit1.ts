import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { frac, fracText, lin, m, paren, plusMinus } from "@/lib/questions/format";
import type { QuestionTemplate } from "@/lib/questions/types";
import { bin, distinct, fac, iv, ivm, lead, pm, poly, pt } from "./helpers";

/** a(x - h)^2 + k in tidy LaTeX. */
function vertexForm(a: number, h: number, k: number, v = "x"): string {
  const sq = h === 0 ? `${v}^2` : `${fac(h, v)}^2`;
  const head = `${lead(a)}${sq}`;
  return k === 0 ? head : `${head} ${plusMinus(k)}`;
}

/** a|x - h| + k in tidy LaTeX. */
function absForm(a: number, h: number, k: number): string {
  const head = `${lead(a)}|${bin(h)}|`;
  return k === 0 ? head : `${head} ${plusMinus(k)}`;
}

/** a√(x - h) + k in tidy LaTeX. */
function sqrtForm(a: number, h: number, k: number): string {
  const head = `${lead(a)}\\sqrt{${bin(h)}}`;
  return k === 0 ? head : `${head} ${plusMinus(k)}`;
}

const shiftWords = (h: number, k: number) => {
  const parts: string[] = [];
  if (h !== 0) parts.push(h > 0 ? `right ${h}` : `left ${-h}`);
  if (k !== 0) parts.push(k > 0 ? `up ${k}` : `down ${-k}`);
  return parts.join(" and ");
};

/** Integer slope reported as a fraction if needed. */
const rate = (num: number, den: number) => ({ answer: fracText(num, den), display: m(frac(num, den)) });

// ───────────── Lesson 1: Domain, range and rate of change ─────────────
const ineqSymbols = ["<", "\\le"] as const;

const l1 = lessonTemplates("pc.l1", "pc-function-behavior", [
  {
    skill: "Write an inequality in interval notation",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(-9, 3);
      const b = a + r.int(2, 9);
      const lo = r.pick(ineqSymbols);
      const hi = r.pick(ineqSymbols);
      const lc = lo === "\\le";
      const hc = hi === "\\le";
      return mcQ(r, {
        prompt: `Write ${m(`${a} ${lo} x ${hi} ${b}`)} in interval notation.`,
        solution: [`A square bracket means the endpoint is included (${m("\\le")} or ${m("\\ge")}); a parenthesis means it is not (${m("<")} or ${m(">")}).`, `Left end ${m(a)} is ${lc ? "included: [" : "not included: ("}. Right end ${m(b)} is ${hc ? "included: ]" : "not included: )"}.`, `Answer: ${ivm(iv(a, b, lc, hc))}`],
        correct: ivm(iv(a, b, lc, hc)),
        wrong: [ivm(iv(a, b, !lc, !hc)), ivm(iv(a, b, !lc, hc)), ivm(iv(a, b, lc, !hc)), m(`[${b}, ${a}]`)],
      });
    },
  },
  {
    skill: "Write an unbounded interval",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-12, 12);
      const kind = r.pick([">", "\\ge", "<", "\\le"] as const);
      const right = kind === ">" || kind === "\\ge";
      const closed = kind === "\\ge" || kind === "\\le";
      const correct = right ? iv(a, Infinity, closed) : iv(-Infinity, a, false, closed);
      const flip = right ? iv(a, Infinity, !closed) : iv(-Infinity, a, false, !closed);
      const other = right ? iv(-Infinity, a, false, closed) : iv(a, Infinity, closed);
      const badInf = right ? `${closed ? "[" : "("}${a}, \\infty]` : `[-\\infty, ${a}${closed ? "]" : ")"}`;
      return mcQ(r, {
        prompt: `Write ${m(`x ${kind} ${a}`)} in interval notation.`,
        solution: [right ? `The values start at ${m(a)} and go up forever, toward ${m("\\infty")}.` : `The values come from ${m("-\\infty")} and go up to ${m(a)}.`, `${m(a)} is ${closed ? "included, so it gets a square bracket" : "not included, so it gets a parenthesis"}. ${m("\\infty")} is never reached, so it always gets a parenthesis.`, `Answer: ${m(correct)}`],
        correct: m(correct),
        wrong: [m(flip), m(other), m(badInf)],
      });
    },
  },
  {
    skill: "Average rate of change of a quadratic",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const b = r.int(-6, 6);
      const c = r.int(-9, 9);
      const p = r.int(-4, 3);
      const q = p + r.int(1, 5);
      const f = (x: number) => a * x * x + b * x + c;
      const rc = rate(f(q) - f(p), q - p);
      return numQ({
        prompt: `Find the average rate of change of ${m(`f(x) = ${poly([a, b, c])}`)} from ${m(`x = ${p}`)} to ${m(`x = ${q}`)}.`,
        solution: [`Average rate of change from ${m(`x = ${p}`)} to ${m(`x = ${q}`)} is ${m(`\\frac{f(${q}) - f(${p})}{${q} - ${paren(p)}}`)}.`, `${m(`f(${q}) = ${f(q)}`)} and ${m(`f(${p}) = ${f(p)}`)}.`, `${m(`\\frac{${f(q)} - ${paren(f(p))}}{${q - p}} = \\frac{${f(q) - f(p)}}{${q - p}} = ${frac(f(q) - f(p), q - p)}`)}`],
        answer: rc.answer,
        display: `${m(`\\frac{f(${q}) - f(${p})}{${q} - ${paren(p)}} = \\frac{${f(q)} - ${paren(f(p))}}{${q - p}}`)} ${m(`= ${frac(f(q) - f(p), q - p)}`)}`,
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
      const [i, j] = distinct(r, 2, 0, 4).sort((x, y) => x - y);
      const table = `\\[\\begin{array}{c|ccccc} x & ${xs.join(" & ")} \\\\ \\hline g(x) & ${ys.join(" & ")} \\end{array}\\]`;
      const rc = rate(ys[j] - ys[i], xs[j] - xs[i]);
      return numQ({
        prompt: `Use the table to find the average rate of change of ${m("g")} from ${m(`x = ${xs[i]}`)} to ${m(`x = ${xs[j]}`)}. ${table}`,
        solution: [`Read ${m(`g(${xs[i]}) = ${ys[i]}`)} and ${m(`g(${xs[j]}) = ${ys[j]}`)} from the table.`, `Change in output over change in input: ${m(`\\frac{${ys[j]} - ${paren(ys[i])}}{${xs[j]} - ${xs[i]}} = \\frac{${ys[j] - ys[i]}}{${xs[j] - xs[i]}} = ${frac(ys[j] - ys[i], xs[j] - xs[i])}`)}`],
        answer: rc.answer,
        display: `${m(`\\frac{${ys[j]} - ${paren(ys[i])}}{${xs[j]} - ${xs[i]}}`)} ${m(`= ${frac(ys[j] - ys[i], xs[j] - xs[i])}`)}`,
      });
    },
  },
  {
    skill: "Average rate of change in context",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const t1 = r.int(1, 4);
      const t2 = t1 + r.int(2, 6);
      const per = r.int(3, 12);
      const d1 = per * t1 + r.int(0, 20);
      const d2 = d1 + per * (t2 - t1);
      return numQ({
        prompt: `A delivery van's distance from the warehouse is ${d1} miles after ${t1} ${t1 === 1 ? "hour" : "hours"} and ${d2} miles after ${t2} hours. What is the van's average rate of change of distance, in miles per hour, over that time?`,
        solution: [`Change in distance: ${m(`${d2} - ${d1} = ${d2 - d1}`)} miles. Change in time: ${m(`${t2} - ${t1} = ${t2 - t1}`)} hours.`, `Average rate of change: ${m(`\\frac{${d2 - d1}}{${t2 - t1}} = ${per}`)} miles per hour.`],
        answer: per,
        display: `${m(`\\frac{${d2} - ${d1}}{${t2} - ${t1}} = ${per}`)} miles per hour`,
      });
    },
  },
  {
    skill: "Find where a parabola is decreasing",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, 2, 3, -1, -2, -3]);
      const h = r.nonzero(-7, 7);
      const k = r.int(-9, 9);
      const correct = a > 0 ? iv(-Infinity, h) : iv(h, Infinity);
      const other = a > 0 ? iv(h, Infinity) : iv(-Infinity, h);
      return mcQ(r, {
        prompt: `On what interval is ${m(`f(x) = ${vertexForm(a, h, k)}`)} decreasing?`,
        solution: [`The vertex is at ${m(`x = ${h}`)}. Since ${m(`a = ${a}`)} is ${a > 0 ? "positive, the parabola opens up" : "negative, the parabola opens down"}.`, a > 0 ? "Opening up, it falls until the vertex and then rises." : "Opening down, it rises until the vertex and then falls.", `So it is decreasing on ${m(correct)}. Intervals of increase and decrease use ${m("x")}-values, not ${m("y")}-values.`],
        correct: m(correct),
        wrong: [m(other), m(a > 0 ? iv(-Infinity, k) : iv(k, Infinity)), m(a > 0 ? iv(-Infinity, -h) : iv(-h, Infinity))],
      });
    },
  },
  {
    skill: "Find where a parabola is increasing",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, 2, -1, -2, -4]);
      const h = r.nonzero(-7, 7);
      const k = r.nonzero(-9, 9, [h, -h]);
      const correct = a > 0 ? iv(h, Infinity) : iv(-Infinity, h);
      const other = a > 0 ? iv(-Infinity, h) : iv(h, Infinity);
      return mcQ(r, {
        prompt: `On what interval is ${m(`f(x) = ${vertexForm(a, h, k)}`)} increasing?`,
        solution: [`The vertex is at ${m(`x = ${h}`)}. Since ${m(`a = ${a}`)} is ${a > 0 ? "positive, the parabola opens up" : "negative, the parabola opens down"}.`, a > 0 ? "Opening up, it falls until the vertex and then rises." : "Opening down, it rises until the vertex and then falls.", `So it is increasing on ${m(correct)}. Intervals of increase and decrease use ${m("x")}-values, not ${m("y")}-values.`],
        correct: m(correct),
        wrong: [m(other), m(a > 0 ? iv(k, Infinity) : iv(-Infinity, k)), m(a > 0 ? iv(-h, Infinity) : iv(-Infinity, -h))],
      });
    },
  },
  {
    skill: "Domain of a square root function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const h = r.nonzero(-9, 9);
      const k = r.nonzero(-9, 9, [h, -h]);
      return mcQ(r, {
        prompt: `What is the domain of ${m(`f(x) = \\sqrt{${bin(h)}} ${plusMinus(k)}`)}?`,
        solution: [`The expression under a square root cannot be negative: ${m(`${bin(h)} \\ge 0`)}, so ${m(`x \\ge ${h}`)}.`, `The ${m(plusMinus(k))} outside the root moves the graph up or down and does not change the domain.`, `Domain: ${m(iv(h, Infinity, true))}`],
        correct: m(iv(h, Infinity, true)),
        wrong: [m(iv(-h, Infinity, true)), m(iv(k, Infinity, true)), m(iv(h, Infinity)), m(iv(-Infinity, Infinity))],
      });
    },
  },
  {
    skill: "Range of a quadratic in vertex form",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, 3, -1, -2, 2, -3]);
      const h = r.nonzero(-8, 8);
      const k = r.nonzero(-9, 9, [h, -h]);
      const correct = a > 0 ? iv(k, Infinity, true) : iv(-Infinity, k, false, true);
      const flip = a > 0 ? iv(-Infinity, k, false, true) : iv(k, Infinity, true);
      const useH = a > 0 ? iv(h, Infinity, true) : iv(-Infinity, h, false, true);
      return mcQ(r, {
        prompt: `What is the range of ${m(`f(x) = ${vertexForm(a, h, k)}`)}?`,
        solution: [`The vertex is ${m(pt(h, k))}, so the ${a > 0 ? "lowest" : "highest"} output is ${m(k)}.`, `The parabola opens ${a > 0 ? "up" : "down"}, so every output is ${m(a > 0 ? `y \\ge ${k}` : `y \\le ${k}`)}.`, `Range: ${m(correct)}`],
        correct: m(correct),
        wrong: [m(flip), m(useH), m(iv(-Infinity, Infinity))],
      });
    },
  },
  {
    skill: "Domain of a reciprocal function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-9, 9);
      const n = r.nonzero(1, 9);
      return mcQ(r, {
        prompt: `What is the domain of ${m(`f(x) = \\frac{${n}}{${bin(c)}}`)}?`,
        solution: [`Division by zero is not allowed, so ${m(`${bin(c)} \\ne 0`)}, which means ${m(`x \\ne ${c}`)}.`, `Every other real number works: ${ivm(iv(-Infinity, c), iv(c, Infinity))}`],
        correct: ivm(iv(-Infinity, c), iv(c, Infinity)),
        wrong: [ivm(iv(-Infinity, -c), iv(-c, Infinity)), m(iv(c, Infinity)), m(iv(-Infinity, Infinity)), ivm(iv(-Infinity, c, false, true), iv(c, Infinity, true))],
      });
    },
  },
  {
    skill: "Find a maximum or minimum value",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.pick([1, 2, -1, -2, 3, -3]);
      const h = r.nonzero(-8, 8);
      const k = r.nonzero(-15, 15, [h]);
      return numQ({
        prompt: `What is the ${a > 0 ? "minimum" : "maximum"} value of ${m(`f(x) = ${vertexForm(a, h, k)}`)}?`,
        solution: [`In vertex form ${m("a(x - h)^2 + k")} the vertex is ${m(pt(h, k))}.`, `${m(`${fac(h)}^2`)} is never negative. Multiplying by ${m(a)} makes the first term always ${a > 0 ? "at least" : "at most"} 0, so ${m("f(x)")} is never ${a > 0 ? "below" : "above"} ${m(k)}.`, `The ${a > 0 ? "minimum" : "maximum"} value is ${m(k)}, at ${m(`x = ${h}`)}.`],
        answer: k,
        display: `${m(k)}, reached at ${m(`x = ${h}`)}`,
      });
    },
  },
  {
    skill: "Interpret average rate of change",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const y1 = r.int(2018, 2021);
      const y2 = y1 + r.int(2, 5);
      const change = r.nonzero(-60, 80) * 10;
      const ratePer = change / (y2 - y1);
      const n = Math.round(ratePer * 100) / 100;
      return mcQ(r, {
        prompt: `${m("P(t)")} is the number of members of a hiking club in year ${m("t")}. The average rate of change of ${m("P")} from ${y1} to ${y2} is ${m(n)} members per year. What does this mean?`,
        solution: [`The average rate of change compares only the first and last years: ${m(`\\frac{P(${y2}) - P(${y1})}{${y2} - ${y1}}`)}.`, `So membership ${n > 0 ? "grew" : "fell"} by about ${Math.abs(n)} members per year on average. It does not say the change was the same every year, or give the total.`],
        correct: `On average, membership ${n > 0 ? "grew" : "fell"} by about ${Math.abs(n)} members per year between ${y1} and ${y2}.`,
        wrong: [
          `Membership ${n > 0 ? "grew" : "fell"} by exactly ${Math.abs(n)} members every single year from ${y1} to ${y2}.`,
          `The club had ${Math.abs(n)} members in ${y2}.`,
          `Membership ${n > 0 ? "grew" : "fell"} by ${Math.abs(n)} members in total between ${y1} and ${y2}.`,
        ],
      });
    },
  },
  {
    skill: "Explain what average rate of change hides",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(1, 3);
      const p = r.int(1, 4);
      // f(x) = a x^2 - 2ap x is symmetric about x = p, so f(0) = f(2p).
      const f = (x: number) => a * x * x - 2 * a * p * x;
      return writtenQ({
        prompt: `Let ${m(`f(x) = ${poly([a, -2 * a * p, 0])}`)}. Find the average rate of change of ${m("f")} from ${m("x = 0")} to ${m(`x = ${2 * p}`)}. Jonah says this means ${m("f")} is constant on that interval. Is he right? Explain using the graph or values of ${m("f")}.`,
        model: `${m(`\\frac{f(${2 * p}) - f(0)}{${2 * p}} = \\frac{${f(2 * p)} - 0}{${2 * p}} = 0`)}. Jonah is wrong: ${m("f")} is a parabola that decreases to ${m(`f(${p}) = ${f(p)}`)} and then increases back to 0. A zero average rate of change only means the starting and ending values are equal.`,
        rubric: "1 point: correct average rate of change (0). 1 point: explains that f decreases then increases, so the average hides the change in between.",
      });
    },
  },
]);

// ───────────── Lesson 2: Transformations ─────────────
const l2 = lessonTemplates("pc.l2", "pc-transformations", [
  {
    skill: "Describe a translation of a parabola",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const h = r.nonzero(-8, 8);
      const k = r.nonzero(-8, 8, [h, -h]);
      return mcQ(r, {
        prompt: `How is the graph of ${m(`g(x) = ${vertexForm(1, h, k)}`)} related to the graph of ${m("f(x) = x^2")}?`,
        solution: [`Compare with ${m("(x - h)^2 + k")}: ${m(`h = ${h}`)} and ${m(`k = ${k}`)}.`, `The vertex moves to where ${m(`${bin(h)} = 0`)}, which is ${m(`x = ${h}`)}: ${h > 0 ? `right ${h}` : `left ${-h}`}. Adding ${m(k)} outside moves it ${k > 0 ? `up ${k}` : `down ${-k}`}.`],
        correct: `It is shifted ${shiftWords(h, k)}.`,
        wrong: [`It is shifted ${shiftWords(-h, k)}.`, `It is shifted ${shiftWords(h, -k)}.`, `It is shifted ${shiftWords(-h, -k)}.`],
      });
    },
  },
  {
    skill: "Image of a point under a transformation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const x = r.int(-6, 6);
      const y = r.nonzero(-6, 6);
      const a = r.pick([2, 3, -1, -2, 4]);
      const h = r.nonzero(-5, 5);
      const k = r.nonzero(-7, 7);
      const g = `${lead(a)}f(${bin(h)}) ${plusMinus(k)}`;
      return mcQ(r, {
        prompt: `The point ${m(pt(x, y))} is on the graph of ${m("y = f(x)")}. Which point must be on the graph of ${m(`y = ${g}`)}?`,
        solution: [`Inside the function, ${m(bin(h))} moves every point ${h > 0 ? `right ${h}` : `left ${-h}`}: ${m(`x: ${x} \\to ${x + h}`)}.`, `Outside, multiply the ${m("y")}-value by ${m(a)} first, then add ${m(k)}: ${m(`${lead(a)}(${y}) ${plusMinus(k)} = ${a * y + k}`)}.`, `The new point is ${m(pt(x + h, a * y + k))}.`],
        correct: m(pt(x + h, a * y + k)),
        wrong: [m(pt(x - h, a * y + k)), m(pt(x + h, a * (y + k))), m(pt(a * x + h, y + k)), m(pt(x - h, a * (y + k)))],
      });
    },
  },
  {
    skill: "Write a transformed absolute value function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const h = r.nonzero(-7, 7);
      const k = r.nonzero(-7, 7, [h, -h]);
      const flip = r.next() < 0.5;
      const a = flip ? -1 : 1;
      const desc = `${flip ? "reflected across the \\(x\\)-axis, then " : ""}shifted ${shiftWords(h, k)}`;
      return mcQ(r, {
        prompt: `The graph of ${m("y = |x|")} is ${desc}. What is the equation of the new graph?`,
        solution: [flip ? `Reflecting across the ${m("x")}-axis puts a negative sign in front: ${m("y = -|x|")}.` : `Start from ${m("y = |x|")}.`, `Moving ${h > 0 ? `right ${h}` : `left ${-h}`} replaces ${m("x")} with ${m(bin(h))}. Moving ${k > 0 ? `up ${k}` : `down ${-k}`} adds ${m(k)} outside.`, `Result: ${m(`y = ${absForm(a, h, k)}`)}`],
        correct: m(`y = ${absForm(a, h, k)}`),
        wrong: [m(`y = ${absForm(a, -h, k)}`), m(`y = ${absForm(a, h, -k)}`), m(`y = ${absForm(-a, h, k)}`), m(`y = ${absForm(a, k, h)}`)],
      });
    },
  },
  {
    skill: "Find the vertex of an absolute value function",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, -1, 2, -3, 3]);
      const h = r.nonzero(-9, 9);
      const k = r.nonzero(-9, 9, [h, -h]);
      return mcQ(r, {
        prompt: `What is the vertex of the graph of ${m(`y = ${absForm(a, h, k)}`)}?`,
        solution: [`The vertex is where the inside of the absolute value is 0: ${m(`${bin(h)} = 0`)}, so ${m(`x = ${h}`)}.`, `There ${m(`y = ${k}`)}, so the vertex is ${m(pt(h, k))}.`],
        correct: m(pt(h, k)),
        wrong: [m(pt(-h, k)), m(pt(h, -k)), m(pt(k, h)), m(pt(-h, -k))],
      });
    },
  },
  {
    skill: "Find the starting point of a square root graph",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, -1, 2, -2, 3]);
      const h = r.nonzero(-9, 9);
      const k = r.nonzero(-9, 9, [h, -h]);
      return mcQ(r, {
        prompt: `The graph of ${m(`y = ${sqrtForm(a, h, k)}`)} starts at a single endpoint. What is it?`,
        solution: [`The graph starts where the expression under the root is 0: ${m(`${bin(h)} = 0`)}, so ${m(`x = ${h}`)}.`, `There ${m(`y = ${lead(a)}\\sqrt{0} ${plusMinus(k)} = ${k}`)}, so the endpoint is ${m(pt(h, k))}.`],
        correct: m(pt(h, k)),
        wrong: [m(pt(-h, k)), m(pt(h, -k)), m(pt(-h, -k)), m(pt(h, a * k))],
      });
    },
  },
  {
    skill: "Distinguish inside and outside shifts",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const c = r.int(2, 9);
      const inside = r.next() < 0.5;
      const neg = r.next() < 0.5;
      const expr = inside ? `f(x ${neg ? "-" : "+"} ${c})` : `f(x) ${neg ? "-" : "+"} ${c}`;
      const correct = inside ? (neg ? `Right ${c} units` : `Left ${c} units`) : neg ? `Down ${c} units` : `Up ${c} units`;
      return mcQ(r, {
        prompt: `How does the graph of ${m(`y = ${expr}`)} compare to the graph of ${m("y = f(x)")}?`,
        solution: [inside ? `The change is inside the function, so the shift is horizontal. The graph reaches each output when the input is ${c} ${neg ? "larger, so it moves right" : "smaller, so it moves left"}.` : `The change is outside the function, so the shift is vertical: every output is ${c} ${neg ? "smaller" : "larger"}.`, `Answer: ${correct}.`],
        correct,
        wrong: [`Right ${c} units`, `Left ${c} units`, `Up ${c} units`, `Down ${c} units`].filter((w) => w !== correct),
      });
    },
  },
  {
    skill: "Identify a reflection",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const kind = r.pick(["x", "y"] as const);
      const parent = r.pick(["\\sqrt{x}", "x^3 + 2", "2^{x}", "|x - 1|"]);
      const sub = parent.replace(/x/g, "(-x)").replace("{(-x)}", "{-x}");
      const expr = kind === "x" ? `-(${parent})` : sub;
      return mcQ(r, {
        prompt: `If ${m(`f(x) = ${parent}`)}, which transformation takes the graph of ${m("f")} to the graph of ${m(`y = ${expr}`)}?`,
        solution: [kind === "x" ? `${m("y = -f(x)")} changes the sign of every output: ${m("(x, y) \\to (x, -y)")}. That is a reflection across the ${m("x")}-axis.` : `${m("y = f(-x)")} changes the sign of every input: ${m("(x, y) \\to (-x, y)")}. That is a reflection across the ${m("y")}-axis.`],
        correct: kind === "x" ? "A reflection across the \\(x\\)-axis" : "A reflection across the \\(y\\)-axis",
        wrong: [
          "A reflection across the \\(x\\)-axis",
          "A reflection across the \\(y\\)-axis",
          "A reflection across the line \\(y = x\\)",
          "A vertical stretch by a factor of \\(-1\\) followed by a shift down",
        ],
      });
    },
  },
  {
    skill: "Evaluate a transformed function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.pick([2, 3, -1, -2]);
      const h = r.nonzero(-5, 5);
      const k = r.nonzero(-8, 8);
      const v = r.int(-6, 6);
      return numQ({
        prompt: `Let ${m("f(x) = x^2")} and ${m(`g(x) = ${lead(a)}f(${bin(h)}) ${plusMinus(k)}`)}. Find ${m(`g(${v})`)}.`,
        solution: [`Substitute ${m(`x = ${v}`)} inside first: ${m(`${v}${pm(-h)} = ${v - h}`)}, so ${m(`g(${v}) = ${lead(a)}f(${v - h}) ${plusMinus(k)}`)}.`, `${m(`f(${v - h}) = (${v - h})^2 = ${(v - h) ** 2}`)}`, `${m(`g(${v}) = ${lead(a)}(${(v - h) ** 2}) ${plusMinus(k)} = ${a * (v - h) ** 2 + k}`)}`],
        answer: a * (v - h) ** 2 + k,
      });
    },
  },
  {
    skill: "Find a vertical stretch factor",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.pick([2, 3, 4, -2, -3, 5]);
      const h = r.nonzero(-6, 6);
      const k = r.nonzero(-8, 8);
      const d = r.pick([1, 2]);
      return numQ({
        prompt: `A parabola has vertex ${m(pt(h, k))} and passes through ${m(pt(h + d, k + a * d * d))}. Its equation is ${m(`y = a${fac(h)}^2 ${plusMinus(k)}`)}. What is ${m("a")}?`,
        solution: [`Substitute the point into the equation: ${m(`${k + a * d * d} = a(${h + d}${pm(-h)})^2 ${plusMinus(k)}`)}`, `${m(`${k + a * d * d} = ${d === 1 ? "" : d * d}a ${plusMinus(k)}`)}`, `${m(`${a * d * d} = ${d === 1 ? "" : d * d}a`)}, so ${m(`a = ${a}`)}`],
        answer: a,
        display: `${m(`${k + a * d * d} = a(${d})^2 ${plusMinus(k)}`)}, so ${m(`a = ${a}`)}`,
      });
    },
  },
  {
    skill: "Range of a transformed square root",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, 2, -1, -3]);
      const h = r.nonzero(-9, 9);
      const k = r.nonzero(-9, 9, [h, -h]);
      const correct = a > 0 ? iv(k, Infinity, true) : iv(-Infinity, k, false, true);
      return mcQ(r, {
        prompt: `What is the range of ${m(`y = ${sqrtForm(a, h, k)}`)}?`,
        solution: [`${m(`\\sqrt{${bin(h)}}`)} takes every value ${m("\\ge 0")}.`, a > 0 ? `Multiplying by a positive number keeps it ${m("\\ge 0")}; adding ${m(k)} gives ${m(`y \\ge ${k}`)}.` : `Multiplying by a negative number makes it ${m("\\le 0")}; adding ${m(k)} gives ${m(`y \\le ${k}`)}.`, `Range: ${m(correct)}`],
        correct: m(correct),
        wrong: [
          m(a > 0 ? iv(-Infinity, k, false, true) : iv(k, Infinity, true)),
          m(a > 0 ? iv(h, Infinity, true) : iv(-Infinity, h, false, true)),
          m(iv(-Infinity, Infinity)),
        ],
      });
    },
  },
  {
    skill: "Use a point to evaluate a transformation",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.int(-5, 5);
      const d = r.nonzero(-8, 8);
      const a = r.pick([2, 3, -1, -2]);
      const h = r.nonzero(-4, 4);
      const k = r.nonzero(-6, 6);
      return numQ({
        prompt: `${m(`f(${c}) = ${d}`)} and ${m(`g(x) = ${lead(a)}f(${bin(h)}) ${plusMinus(k)}`)}. Find ${m(`g(${c + h})`)}.`,
        solution: [`${m(`g(${c + h}) = ${lead(a)}f(${c + h}${pm(-h)}) ${plusMinus(k)} = ${lead(a)}f(${c}) ${plusMinus(k)}`)}`, `Use ${m(`f(${c}) = ${d}`)}: ${m(`${lead(a)}(${d}) ${plusMinus(k)} = ${a * d + k}`)}`],
        answer: a * d + k,
        display: `${m(`g(${c + h}) = ${lead(a)}f(${c}) ${plusMinus(k)} = ${a * d + k}`)}`,
      });
    },
  },
  {
    skill: "Explain the direction of a horizontal shift",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const h = r.int(2, 6);
      return writtenQ({
        prompt: `Sam says the graph of ${m(`y = (x - ${h})^2`)} is the graph of ${m("y = x^2")} shifted left ${h}, "because of the minus sign." Is Sam right? Use at least one point to explain.`,
        model: `No, it shifts right ${h}. The vertex of ${m("y = x^2")} is at ${m("x = 0")}, but ${m(`(x - ${h})^2 = 0`)} when ${m(`x = ${h}`)}, so the vertex moves to ${m(pt(h, 0))}. Each output of ${m("x^2")} now happens ${h} units later (further right), since the input must be ${h} larger to give the same value.`,
        rubric: "1 point: says it shifts right, not left. 1 point: justifies with a specific point (such as the vertex) or the input reasoning.",
      });
    },
  },
  {
    skill: "Explain the order of transformations",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(2, 4);
      const k = r.int(2, 6);
      return writtenQ({
        prompt: `Ana stretched ${m("y = x^2")} vertically by a factor of ${a} and then shifted it down ${k}. Ben shifted it down ${k} first and then stretched it by ${a}. Write each student's equation. Do they get the same graph? Explain.`,
        model: `Ana: ${m(`y = ${a}x^2 - ${k}`)}. Ben: ${m(`y = ${a}(x^2 - ${k}) = ${a}x^2 - ${a * k}`)}. The graphs differ: Ben's vertex is at ${m(pt(0, -a * k))}, Ana's is at ${m(pt(0, -k))}. Stretching after the shift also stretches the shift.`,
        rubric: "1 point: both equations correct. 1 point: concludes the graphs differ and explains why (the stretch multiplies the shift).",
      });
    },
  },
]);

// ───────────── Lesson 3: Combining and composing functions ─────────────
const l3 = lessonTemplates("pc.l3", "pc-composition", [
  {
    skill: "Evaluate a composition",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.int(-9, 9);
      const c = r.nonzero(-6, 6);
      const v = r.int(-4, 4);
      const g = v * v + c;
      return numQ({
        prompt: `Let ${m(`f(x) = ${lin(a, b)}`)} and ${m(`g(x) = x^2 ${plusMinus(c)}`)}. Find ${m(`f(g(${v}))`)}.`,
        solution: [`Work from the inside out: ${m(`g(${v}) = (${v})^2 ${plusMinus(c)} = ${g}`)}`, `Then ${m(`f(${g}) = ${lead(a)}(${g})${pm(b)} = ${a * g + b}`)}`],
        answer: a * g + b,
        display: `${m(`g(${v}) = ${g}`)}, so ${m(`f(${g}) = ${a * g + b}`)}`,
      });
    },
  },
  {
    skill: "Evaluate a composition in the other order",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.int(-9, 9);
      const c = r.nonzero(-6, 6);
      const v = r.int(-4, 4);
      const f = a * v + b;
      return numQ({
        prompt: `Let ${m(`f(x) = ${lin(a, b)}`)} and ${m(`g(x) = x^2 ${plusMinus(c)}`)}. Find ${m(`g(f(${v}))`)}.`,
        solution: [`Work from the inside out: ${m(`f(${v}) = ${lead(a)}(${v})${pm(b)} = ${f}`)}`, `Then ${m(`g(${f}) = (${f})^2 ${plusMinus(c)} = ${f * f + c}`)}`],
        answer: f * f + c,
        display: `${m(`f(${v}) = ${f}`)}, so ${m(`g(${f}) = ${f * f + c}`)}`,
      });
    },
  },
  {
    skill: "Add functions",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.int(-9, 9);
      const p = r.nonzero(-3, 3);
      const q = r.int(-6, 6);
      const v = r.int(-5, 5);
      return numQ({
        prompt: `If ${m(`f(x) = ${lin(a, b)}`)} and ${m(`g(x) = ${poly([p, q, 0])}`)}, find ${m(`(f + g)(${v})`)}.`,
        solution: [`${m(`(f + g)(${v}) = f(${v}) + g(${v})`)}`, `${m(`f(${v}) = ${a * v + b}`)} and ${m(`g(${v}) = ${p * v * v + q * v}`)}`, `${m(`${a * v + b} + ${paren(p * v * v + q * v)} = ${a * v + b + p * v * v + q * v}`)}`],
        answer: a * v + b + p * v * v + q * v,
      });
    },
  },
  {
    skill: "Multiply functions",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const b = r.int(-7, 7);
      const c = r.nonzero(-7, 7);
      const v = r.int(-5, 5);
      return numQ({
        prompt: `If ${m(`f(x) = ${lin(a, b)}`)} and ${m(`g(x) = ${bin(-c)}`)}, find ${m(`(fg)(${v})`)}.`,
        solution: [`${m(`(fg)(${v}) = f(${v}) \\cdot g(${v})`)}`, `${m(`f(${v}) = ${a * v + b}`)} and ${m(`g(${v}) = ${v + c}`)}`, `${m(`${a * v + b} \\cdot ${paren(v + c)} = ${(a * v + b) * (v + c)}`)}`],
        answer: (a * v + b) * (v + c),
      });
    },
  },
  {
    skill: "Divide functions",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.int(-9, 9);
      const c = r.nonzero(-6, 6);
      let v = r.int(-5, 5);
      if (v + c === 0) v += 1;
      return numQ({
        prompt: `If ${m(`f(x) = ${lin(a, b)}`)} and ${m(`g(x) = ${bin(-c)}`)}, find ${m(`\\left(\\frac{f}{g}\\right)(${v})`)}. Give an exact answer.`,
        solution: [`${m(`f(${v}) = ${a * v + b}`)} and ${m(`g(${v}) = ${v + c}`)}`, `${m(`\\frac{f(${v})}{g(${v})} = \\frac{${a * v + b}}{${v + c}} = ${frac(a * v + b, v + c)}`)}`],
        answer: fracText(a * v + b, v + c),
        display: m(`\\frac{${a * v + b}}{${v + c}} = ${frac(a * v + b, v + c)}`),
      });
    },
  },
  {
    skill: "Compose two linear functions",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-5, 5, [1]);
      const b = r.nonzero(-9, 9);
      const c = r.nonzero(-5, 5, [1]);
      const d = r.nonzero(-9, 9, [b]);
      // f(g(x)) = a(cx + d) + b
      return mcQ(r, {
        prompt: `If ${m(`f(x) = ${lin(a, b)}`)} and ${m(`g(x) = ${lin(c, d)}`)}, what is ${m("f(g(x))")}?`,
        solution: [`Replace ${m("x")} in ${m("f")} with all of ${m(`g(x) = ${lin(c, d)}`)}: ${m(`f(g(x)) = ${lead(a)}(${lin(c, d)}) ${plusMinus(b)}`)}`, `Distribute and combine: ${m(`${lin(a * c, a * d)} ${plusMinus(b)} = ${lin(a * c, a * d + b)}`)}`],
        correct: m(lin(a * c, a * d + b)),
        wrong: [m(lin(a * c, c * b + d)), m(lin(a * c, d + b)), m(lin(a + c, b + d)), m(lin(a * c, b * d))],
      });
    },
  },
  {
    skill: "Compose a quadratic with a linear function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = r.nonzero(-4, 4, [1, -1]);
      const q = r.nonzero(-6, 6);
      const k = r.nonzero(-9, 9);
      // f(x) = x^2 + k, g(x) = px + q
      return mcQ(r, {
        prompt: `If ${m(`f(x) = x^2 ${plusMinus(k)}`)} and ${m(`g(x) = ${lin(p, q)}`)}, what is ${m("f(g(x))")}?`,
        solution: [`Replace ${m("x")} in ${m("f")} with ${m(lin(p, q))}: ${m(`f(g(x)) = (${lin(p, q)})^2 ${plusMinus(k)}`)}`, `Square the binomial, including the middle term ${m(`2 \\cdot ${p < 0 ? `(${p}x)` : `${p}x`} \\cdot ${paren(q)}`)}: ${m(`(${lin(p, q)})^2 = ${poly([p * p, 2 * p * q, q * q])}`)}`, `Add ${m(k)}: ${m(poly([p * p, 2 * p * q, q * q + k]))}`],
        correct: m(poly([p * p, 2 * p * q, q * q + k])),
        wrong: [m(poly([p * p, 0, q * q + k])), m(poly([p, 0, p * k + q])), m(poly([p, 2 * p * q, q * q + k])), m(poly([p * p, 2 * p * q, q + k]))],
      });
    },
  },
  {
    skill: "Compose functions from a table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const xs = [1, 2, 3, 4, 5];
      const g = xs.map(() => r.int(1, 5));
      const f = xs.map(() => r.int(-9, 9));
      const v = r.pick(xs);
      const table = `\\[\\begin{array}{c|ccccc} x & ${xs.join(" & ")} \\\\ \\hline f(x) & ${f.join(" & ")} \\\\ g(x) & ${g.join(" & ")} \\end{array}\\]`;
      const gv = g[v - 1];
      return numQ({
        prompt: `Use the table to find ${m(`f(g(${v}))`)}. ${table}`,
        solution: [`Inside first: find ${m(v)} in the ${m("x")} row and read ${m(`g(${v}) = ${gv}`)}.`, `Then find ${m(gv)} in the ${m("x")} row and read ${m(`f(${gv}) = ${f[gv - 1]}`)}.`],
        answer: f[gv - 1],
        display: `${m(`g(${v}) = ${gv}`)}, so ${m(`f(${gv}) = ${f[gv - 1]}`)}`,
      });
    },
  },
  {
    skill: "Compose a function with itself",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4, [1]);
      const b = r.nonzero(-8, 8);
      const v = r.int(-5, 5);
      const once = a * v + b;
      return numQ({
        prompt: `If ${m(`f(x) = ${lin(a, b)}`)}, find ${m(`f(f(${v}))`)}.`,
        solution: [`${m(`f(${v}) = ${lead(a)}(${v}) ${plusMinus(b)} = ${once}`)}`, `Feed that output back in: ${m(`f(${once}) = ${lead(a)}(${once}) ${plusMinus(b)} = ${a * once + b}`)}`],
        answer: a * once + b,
        display: `${m(`f(${v}) = ${once}`)}, so ${m(`f(${once}) = ${a * once + b}`)}`,
      });
    },
  },
  {
    skill: "Decompose a function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 7);
      const b = r.nonzero(-9, 9);
      const n = r.int(3, 6);
      const inner = lin(a, b);
      return mcQ(r, {
        prompt: `${m(`h(x) = (${inner})^${n}`)}. Which pair of functions gives ${m("h(x) = f(g(x))")}?`,
        solution: [`The first thing done to ${m("x")} is computing ${m(inner)}, so that is the inner function ${m(`g(x) = ${inner}`)}.`, `The last step raises the result to the power ${m(n)}, so the outer function is ${m(`f(x) = x^${n}`)}.`, `Check: ${m(`f(g(x)) = (${inner})^${n}`)}`],
        correct: `${m(`f(x) = x^${n}`)} and ${m(`g(x) = ${inner}`)}`,
        wrong: [
          `${m(`f(x) = ${inner}`)} and ${m(`g(x) = x^${n}`)}`,
          `${m(`f(x) = ${a}x^${n}`)} and ${m(`g(x) = x ${plusMinus(b)}`)}`,
          `${m(`f(x) = x^${n}`)} and ${m(`g(x) = ${a}x`)}`,
        ],
      });
    },
  },
  {
    skill: "Domain of a composition",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.int(1, 5);
      const b = r.nonzero(-12, 12);
      const bound: [number, number] = [-b, a];
      const opp: [number, number] = [b, a];
      return mcQ(r, {
        prompt: `Let ${m("f(x) = \\sqrt{x}")} and ${m(`g(x) = ${lin(a, b)}`)}. What is the domain of ${m("f(g(x))")}?`,
        solution: [`${m("f")} needs a non-negative input, so ${m(`${lin(a, b)} \\ge 0`)}.`, `${m(`${lin(a, 0)} \\ge ${-b}`)}, so ${m(`x \\ge ${frac(-b, a)}`)}.`, `Domain: ${m(iv(bound, Infinity, true))}`],
        correct: m(iv(bound, Infinity, true)),
        wrong: [m(iv(opp, Infinity, true)), m(iv(0, Infinity, true)), m(iv(-Infinity, bound, false, true)), m(iv(-Infinity, Infinity))],
      });
    },
  },
  {
    skill: "Compose functions in context",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const rate = r.int(40, 70);
      const per = r.int(20, 35);
      const h = r.int(2, 6);
      const miles = rate * h;
      // gallons = miles / per; cost = 4 * gallons. Pick prices so answer is clean-ish.
      const price = r.pick([3, 4, 5]);
      const cost = Math.round(((miles / per) * price) * 100) / 100;
      return numQ({
        prompt: `A car travels ${m(`d(t) = ${rate}t`)} miles in ${m("t")} hours. It uses ${m(`g(d) = \\frac{d}{${per}}`)} gallons of gas to go ${m("d")} miles, and gas costs $${price} per gallon, so the cost is ${m(`C(g) = ${price}g`)} dollars. Find ${m(`C(g(d(${h})))`)}, rounded to the nearest cent.`,
        solution: [`Work from the inside out: ${m(`d(${h}) = ${rate}(${h}) = ${miles}`)} miles.`, `${m(`g(${miles}) = \\frac{${miles}}{${per}} \\approx ${Math.round((miles / per) * 1000) / 1000}`)} gallons.`, `${m(`C = ${price} \\cdot \\frac{${miles}}{${per}} \\approx ${cost}`)} dollars.`],
        answer: cost,
        display: `${m(`d(${h}) = ${miles}`)}, ${m(`g(${miles}) \\approx ${Math.round((miles / per) * 1000) / 1000}`)}, cost ${m(`\\approx ${cost}`)} dollars`,
        tolerance: 0.011,
      });
    },
  },
  {
    skill: "Explain whether composition order matters",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(2, 5);
      const b = r.int(1, 6);
      return writtenQ({
        prompt: `Let ${m(`f(x) = ${a}x`)} and ${m(`g(x) = x + ${b}`)}. Find ${m("f(g(x))")} and ${m("g(f(x))")}. Are they equal? Describe in words what each composition does to an input.`,
        model: `${m(`f(g(x)) = ${a}(x + ${b}) = ${a}x + ${a * b}`)} and ${m(`g(f(x)) = ${a}x + ${b}`)}. They are not equal. ${m("f(g(x))")} adds ${b} first and then multiplies by ${a}; ${m("g(f(x))")} multiplies by ${a} first and then adds ${b}.`,
        rubric: "1 point: both compositions correct. 1 point: says they are not equal and describes the order of operations in each.",
      });
    },
  },
]);

// ───────────── Lesson 4: Inverse functions ─────────────
const l4 = lessonTemplates("pc.l4", "pc-inverses", [
  {
    skill: "Find the inverse of a linear function",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-7, 7, [1, -1]);
      const b = r.nonzero(-9, 9);
      return mcQ(r, {
        prompt: `Find ${m("f^{-1}(x)")} for ${m(`f(x) = ${lin(a, b)}`)}.`,
        solution: [`Write ${m(`y = ${lin(a, b)}`)} and swap ${m("x")} and ${m("y")}: ${m(`x = ${lin(a, b, "y")}`)}`, `${b > 0 ? "Subtract" : "Add"} ${m(Math.abs(b))}: ${m(`${bin(b)} = ${a}y`)}`, `Divide by ${m(a)}: ${m(`f^{-1}(x) = \\frac{${bin(b)}}{${a}}`)}`],
        correct: m(`\\frac{${bin(b)}}{${a}}`),
        wrong: [m(`\\frac{${bin(-b)}}{${a}}`), m(`\\frac{x}{${a}} ${plusMinus(-b)}`), m(`\\frac{1}{${lin(a, b)}}`), m(lin(-a, -b))],
      });
    },
  },
  {
    skill: "Use input-output pairs of an inverse",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-9, 9);
      const b = r.nonzero(-20, 20, [a]);
      return numQ({
        prompt: `${m("f")} is a one-to-one function with ${m(`f(${a}) = ${b}`)}. What is ${m(`f^{-1}(${b})`)}?`,
        solution: [`An inverse reverses inputs and outputs: ${m(`f(${a}) = ${b}`)} means ${m(`f^{-1}(${b}) = ${a}`)}.`],
        answer: a,
      });
    },
  },
  {
    skill: "Evaluate an inverse function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-6, 6, [1, -1]);
      const b = r.nonzero(-9, 9);
      const v = r.int(-15, 15);
      return numQ({
        prompt: `If ${m(`f(x) = ${lin(a, b)}`)}, find ${m(`f^{-1}(${v})`)}. Give an exact answer.`,
        solution: [`${m(`f^{-1}(${v})`)} is the input that gives the output ${m(v)}, so solve ${m(`${lin(a, b)} = ${v}`)}.`, `${m(`${a}x = ${v - b}`)}, so ${m(`x = ${frac(v - b, a)}`)}`],
        answer: fracText(v - b, a),
        display: `Solve ${m(`${lin(a, b)} = ${v}`)}: ${m(`x = ${frac(v - b, a)}`)}`,
      });
    },
  },
  {
    skill: "Read an inverse from a table",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const xs = [-2, -1, 0, 1, 2, 3];
      const ys = distinct(r, 6, -12, 15);
      const i = r.int(0, 5);
      const table = `\\[\\begin{array}{c|cccccc} x & ${xs.join(" & ")} \\\\ \\hline h(x) & ${ys.join(" & ")} \\end{array}\\]`;
      return numQ({
        prompt: `The table shows a one-to-one function ${m("h")}. Find ${m(`h^{-1}(${ys[i]})`)}. ${table}`,
        solution: [`${m(`h^{-1}(${ys[i]})`)} asks which input gives the output ${m(ys[i])}.`, `Find ${m(ys[i])} in the ${m("h(x)")} row. The input above it is ${m(xs[i])}.`],
        answer: xs[i],
      });
    },
  },
  {
    skill: "Find the inverse of a cubic",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, 2, 3]);
      const c = r.nonzero(-9, 9);
      const f = `${lead(a)}x^3 ${plusMinus(c)}`;
      const top = bin(c);
      const correct = a === 1 ? `\\sqrt[3]{${top}}` : `\\sqrt[3]{\\frac{${top}}{${a}}}`;
      const wrongSign = a === 1 ? `\\sqrt[3]{${bin(-c)}}` : `\\sqrt[3]{\\frac{${bin(-c)}}{${a}}}`;
      return mcQ(r, {
        prompt: `Find ${m("f^{-1}(x)")} for ${m(`f(x) = ${f}`)}.`,
        solution: [`Swap ${m("x")} and ${m("y")}: ${m(`x = ${lead(a)}y^3 ${plusMinus(c)}`)}`, `${c > 0 ? "Subtract" : "Add"} ${m(Math.abs(c))}${a === 1 ? "" : ` and divide by ${m(a)}`}: ${m(`y^3 = ${a === 1 ? top : `\\frac{${top}}{${a}}`}`)}`, `Take the cube root: ${m(`f^{-1}(x) = ${correct}`)}`],
        correct: m(correct),
        wrong: [m(wrongSign), m(`\\frac{1}{${f}}`), m(`\\sqrt[3]{${lead(a)}x} ${plusMinus(-c)}`), m(`\\sqrt{${top}}`)],
      });
    },
  },
  {
    skill: "Invert a function with division",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 8);
      const b = r.nonzero(-9, 9);
      return mcQ(r, {
        prompt: `Find ${m("f^{-1}(x)")} for ${m(`f(x) = \\frac{${bin(-b)}}{${a}}`)}.`,
        solution: [`Swap ${m("x")} and ${m("y")}: ${m(`x = \\frac{${bin(-b, "y")}}{${a}}`)}`, `Multiply both sides by ${m(a)}: ${m(`${a}x = ${bin(-b, "y")}`)}`, `${b > 0 ? "Subtract" : "Add"} ${m(Math.abs(b))}: ${m(`f^{-1}(x) = ${lin(a, -b)}`)}`],
        correct: m(lin(a, -b)),
        wrong: [m(lin(a, b)), m(`${a}${fac(-b)}`), m(`\\frac{${a}}{${bin(-b)}}`)],
      });
    },
  },
  {
    skill: "Find the inverse of a reciprocal function",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-9, 9, [1, -1]);
      const c = r.nonzero(-7, 7);
      return mcQ(r, {
        prompt: `Find ${m("f^{-1}(x)")} for ${m(`f(x) = \\frac{${a}}{${bin(c)}}`)}.`,
        solution: [`Swap ${m("x")} and ${m("y")}: ${m(`x = \\frac{${a}}{${bin(c, "y")}}`)}`, `Multiply by ${m(bin(c, "y"))} and divide by ${m("x")}: ${m(`${bin(c, "y")} = \\frac{${a}}{x}`)}`, `${c > 0 ? "Add" : "Subtract"} ${m(Math.abs(c))}: ${m(`f^{-1}(x) = \\frac{${a}}{x} ${plusMinus(c)}`)}`],
        correct: m(`\\frac{${a}}{x} ${plusMinus(c)}`),
        wrong: [m(`\\frac{${a}}{x} ${plusMinus(-c)}`), m(`\\frac{${bin(c)}}{${a}}`), m(`\\frac{${a}}{${bin(-c)}}`)],
      });
    },
  },
  {
    skill: "Identify a one-to-one function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-5, 5, [1, -1]);
      const b = r.nonzero(-9, 9);
      const h = r.nonzero(-6, 6);
      const ones = [m(`f(x) = ${lin(a, b)}`), m(`f(x) = x^3 ${plusMinus(b)}`), m(`f(x) = \\sqrt{${bin(h)}}`)];
      const notOnes = [m(`f(x) = ${fac(h)}^2`), m(`f(x) = |x| ${plusMinus(b)}`), m(`f(x) = x^4 ${plusMinus(b)}`), m(`f(x) = ${b}`)];
      const pick1 = r.pick(ones);
      return mcQ(r, {
        prompt: "Which function has an inverse that is also a function?",
        solution: [`A function has an inverse function only if it is one-to-one: every horizontal line meets its graph at most once.`, `${pick1} passes this test. A parabola, an absolute value graph, an even power and a constant function all repeat outputs, so they fail.`],
        correct: pick1,
        wrong: r.shuffle(notOnes),
      });
    },
  },
  {
    skill: "Find a point on the inverse graph",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const x = r.int(-9, 9);
      const y = r.nonzero(-9, 9, [x, -x]);
      return mcQ(r, {
        prompt: `The point ${m(pt(x, y))} is on the graph of a one-to-one function ${m("f")}. Which point must be on the graph of ${m("f^{-1}")}?`,
        solution: [`An inverse swaps inputs and outputs: ${m(`f(${x}) = ${y}`)} means ${m(`f^{-1}(${y}) = ${x}`)}.`, `So ${m(pt(y, x))} is on the graph of ${m("f^{-1}")}. This is the reflection of ${m(pt(x, y))} across ${m("y = x")}.`],
        correct: m(pt(y, x)),
        wrong: [m(pt(-x, -y)), m(pt(-y, -x)), m(pt(x, -y)), m(pt(-x, y))],
      });
    },
  },
  {
    skill: "Compose a function with its inverse",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 9);
      const b = r.nonzero(-9, 9);
      const v = r.int(-30, 30);
      const order = r.next() < 0.5;
      return numQ({
        prompt: `${m(`f(x) = ${a}x^3 ${plusMinus(b)}`)} has an inverse function. Without finding ${m("f^{-1}")}, find ${m(order ? `f^{-1}(f(${v}))` : `f(f^{-1}(${v}))`)}.`,
        solution: [`${m("f")} and ${m("f^{-1}")} undo each other, so applying one after the other returns the starting number.`, `The answer is ${m(v)}.`],
        answer: v,
        display: `${m(v)}: a function and its inverse undo each other.`,
      });
    },
  },
  {
    skill: "Use an inverse in context",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const p = r.int(6, 18);
      const f = r.int(10, 60);
      const n = r.int(5, 40);
      const total = p * n + f;
      return numQ({
        prompt: `A climbing gym charges ${m(`C(n) = ${p}n + ${f}`)} dollars for ${m("n")} visits, including a one-time fee. Find ${m(`C^{-1}(${total})`)} and say what it means.`,
        solution: [`${m(`C^{-1}(${total})`)} is the number of visits that costs $${total}, so solve ${m(`${p}n + ${f} = ${total}`)}.`, `${m(`${p}n = ${total - f}`)}, so ${m(`n = ${n}`)}.`, `It means $${total} pays for ${n} visits.`],
        answer: n,
        display: `${m(`C^{-1}(${total}) = \\frac{${total} - ${f}}{${p}} = ${n}`)}: $${total} pays for ${n} visits.`,
      });
    },
  },
  {
    skill: "Find the inverse of a square root function",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const h = r.nonzero(-9, 9);
      return mcQ(r, {
        prompt: `Find the inverse of ${m(`f(x) = \\sqrt{${bin(h)}}`)}, ${m(`x \\ge ${h}`)}.`,
        solution: [`Swap ${m("x")} and ${m("y")}: ${m(`x = \\sqrt{${bin(h, "y")}}`)}`, `Square both sides: ${m(`x^2 = ${bin(h, "y")}`)}, so ${m(`y = x^2 ${plusMinus(h)}`)}`, `The outputs of ${m("f")} are never negative, and they become the inputs of ${m("f^{-1}")}, so the domain is ${m("x \\ge 0")}.`],
        correct: `${m(`f^{-1}(x) = x^2 ${plusMinus(h)}`)}, ${m("x \\ge 0")}`,
        wrong: [
          `${m(`f^{-1}(x) = x^2 ${plusMinus(-h)}`)}, ${m("x \\ge 0")}`,
          `${m(`f^{-1}(x) = ${fac(-h)}^2`)}, ${m(`x \\ge ${-h}`)}`,
          `${m(`f^{-1}(x) = \\frac{1}{\\sqrt{${bin(h)}}}`)}, ${m(`x > ${h}`)}`,
        ],
      });
    },
  },
  {
    skill: "Verify inverses with composition",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(2, 6);
      const b = r.nonzero(-9, 9);
      const right = r.next() < 0.5;
      const g = right ? `\\frac{${bin(b)}}{${a}}` : `\\frac{x}{${a}} ${plusMinus(-b)}`;
      const fg = right ? "x" : lin(1, -a * b + b);
      return writtenQ({
        prompt: `Use composition to decide whether ${m(`f(x) = ${lin(a, b)}`)} and ${m(`g(x) = ${g}`)} are inverses. Show your work.`,
        model: right
          ? `${m(`f(g(x)) = ${a}\\cdot\\frac{${bin(b)}}{${a}} ${plusMinus(b)} = x`)} and ${m(`g(f(x)) = \\frac{${lin(a, b)} ${plusMinus(-b)}}{${a}} = x`)}. Both are ${m("x")}, so they are inverses.`
          : `${m(`f(g(x)) = ${a}\\left(\\frac{x}{${a}} ${plusMinus(-b)}\\right) ${plusMinus(b)} = ${fg}`)}, which is not ${m("x")}, so they are not inverses. (The inverse is ${m(`\\frac{${bin(b)}}{${a}}`)}.)`,
        rubric: "1 point: correctly computes at least one composition. 1 point: correct conclusion based on whether the compositions equal x.",
      });
    },
  },
]);

export const unit1Questions: QuestionTemplate[] = [...l1, ...l2, ...l3, ...l4];

