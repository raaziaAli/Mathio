import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { coef, frac, fracText, lin, linFrac, m, money, paren, plusMinus, plusTerm, times } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import { linearSteps } from "@/lib/questions/steps";
import type { QuestionTemplate } from "@/lib/questions/types";

const pt = (x: number, y: number) => `(${x}, ${y})`;
const setOf = (items: number[]) => m(`\\{${items.join(", ")}\\}`);
const pairs = (ps: Array<[number, number]>) => m(`\\{${ps.map(([x, y]) => pt(x, y)).join(", ")}\\}`);

/** "\frac{dy}{dx} = reduced", skipping the second step when the fraction is already in lowest terms. */
function slopeChain(dy: number, dx: number): string {
  const reduced = frac(dy, dx);
  const raw = `\\frac{${dy}}{${dx}}`;
  return raw === reduced ? raw : `${raw} = ${reduced}`;
}

/** Distinct integers in a range. */
function distinct(r: Rng, n: number, min: number, max: number): number[] {
  const out = new Set<number>();
  while (out.size < n) out.add(r.int(min, max));
  return [...out];
}

// ───────────── Lesson 5: Functions ─────────────
const l5 = lessonTemplates("a1.l5", "functions", [
  {
    skill: "Evaluate a function",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-7, 7);
      const b = r.nonzero(-12, 12);
      const v = r.nonzero(-6, 6);
      return numQ({ prompt: `If ${m(`f(x) = ${lin(a, b)}`)}, find ${m(`f(${v})`)}.`, answer: a * v + b, solution: [`Replace every ${m("x")} with ${m(v)}: ${m(`f(${v}) = ${times(a, `(${v})`)} ${plusMinus(b)} = ${a * v + b}`)}`] });
    },
  },
  {
    skill: "Evaluate a quadratic function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const c = r.nonzero(-9, 9);
      const v = r.nonzero(-5, 5);
      return numQ({
        prompt: `If ${m(`g(x) = ${coef(a, "x^2")} ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`)}, find ${m(`g(${v})`)}.`,
        answer: a * v * v + c,
        solution: [`Replace ${m("x")} with ${m(v)} and square first: ${m(`g(${v}) = ${times(a, `(${v})^2`)} ${plusMinus(c)} = ${times(a, `(${v * v})`)} ${plusMinus(c)} = ${a * v * v + c}`)}`],
      });
    },
  },
  {
    skill: "Find the input for a given output",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-6, 6, [1, -1]);
      const b = r.nonzero(-12, 12);
      const x = r.nonzero(-8, 8);
      return numQ({
        prompt: `If ${m(`f(x) = ${lin(a, b)}`)}, find the value of ${m("x")} for which ${m(`f(x) = ${a * x + b}`)}.`,
        answer: x,
        display: m(`x = ${x}`),
        solution: [`Set the rule equal to the output: ${m(`${lin(a, b)} = ${a * x + b}`)}`, ...linearSteps(a, b, 0, a * x + b)],
      });
    },
  },
  {
    skill: "Decide whether a relation is a function",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const xs = distinct(r, 4, -6, 9);
      const ys = xs.map(() => r.int(-5, 9));
      const kind = r.pick(["function", "repeatInput"] as const);
      const ps: Array<[number, number]> = xs.map((x, i) => [x, ys[i]]);
      if (kind === "repeatInput") {
        // Same input, different output.
        ps[3] = [xs[0], ys[0] + r.nonzero(1, 4)];
      } else {
        // Repeat an output to tempt the "outputs can't repeat" misconception.
        ps[2] = [xs[2], ys[0]];
      }
      const yes = "Yes, each input has exactly one output";
      const noInput = "No, one input has two different outputs";
      const noOutput = "No, two inputs share the same output";
      return mcQ(r, {
        prompt: `Is the relation ${pairs(r.shuffle(ps))} a function?`,
        correct: kind === "function" ? yes : noInput,
        wrong: [yes, noInput, noOutput],
      });
    },
  },
  {
    skill: "Find the domain of a relation",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const xs = distinct(r, 4, -5, 8);
      const ys = distinct(r, 4, -5, 8);
      const ps: Array<[number, number]> = xs.map((x, i) => [x, ys[i]]);
      const sx = [...xs].sort((a, b) => a - b);
      const sy = [...ys].sort((a, b) => a - b);
      return mcQ(r, {
        prompt: `What is the domain of ${pairs(ps)}?`,
        correct: setOf(sx),
        wrong: [
          setOf(sy),
          setOf([...new Set([...sx, ...sy])].sort((a, b) => a - b)),
          setOf([sx[0], sx[3]]),
          setOf(sx.slice(0, 3)),
        ],
      });
    },
  },
  {
    skill: "Find the range of a relation",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const xs = distinct(r, 4, -5, 8);
      const ys = distinct(r, 3, -5, 8);
      const ps: Array<[number, number]> = xs.map((x, i) => [x, ys[i % 3]]);
      const sx = [...xs].sort((a, b) => a - b);
      const sy = [...ys].sort((a, b) => a - b);
      return mcQ(r, {
        prompt: `What is the range of ${pairs(ps)}?`,
        correct: setOf(sy),
        wrong: [setOf(sx), setOf([sy[0], sy[2]]), setOf([...new Set([...sx, ...sy])].sort((a, b) => a - b))],
      });
    },
  },
  {
    skill: "Use a rule to find an output",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 5);
      const b = r.nonzero(-9, 9);
      const v = r.nonzero(-8, 8);
      const words = ["double the input", "triple the input", "multiply the input by 4", "multiply the input by 5"][a - 2];
      return numQ({
        prompt: `A function machine follows the rule "${words}, then ${b > 0 ? `add ${b}` : `subtract ${-b}`}." What is the output when the input is ${v}?`,
        answer: a * v + b,
      });
    },
  },
  {
    skill: "Read a linear function from a table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.nonzero(-10, 10);
      const xs = [0, 1, 2, 3];
      const target = r.int(6, 12);
      const table = `\\[\\begin{array}{c|cccc} x & ${xs.join(" & ")} \\\\ \\hline f(x) & ${xs.map((x) => a * x + b).join(" & ")} \\end{array}\\]`;
      return numQ({
        prompt: `The table shows a linear function. ${table} What is ${m(`f(${target})`)}?`,
        answer: a * target + b,
        display: `${m(`f(x) = ${lin(a, b)}`)}, so ${m(`f(${target}) = ${a * target + b}`)}`,
      });
    },
  },
  {
    skill: "Evaluate a function in context",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const price = r.int(8, 25);
      const fee = r.int(2, 10);
      const n = r.int(2, 9);
      return numQ({
        prompt: `The cost in dollars of ${m("n")} tickets to a show is ${m(`C(n) = ${price}n + ${fee}`)}. What is ${m(`C(${n})`)}?`,
        answer: price * n + fee,
      });
    },
  },
  {
    skill: "Interpret function notation in context",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const t = r.int(2, 9);
      const h = r.int(20, 300);
      return mcQ(r, {
        prompt: `${m("H(t)")} is the height of a drone, in feet, ${m("t")} minutes after takeoff. What does ${m(`H(${t}) = ${h}`)} mean?`,
        correct: `${t} minutes after takeoff, the drone is ${h} feet high.`,
        wrong: [
          `${h} minutes after takeoff, the drone is ${t} feet high.`,
          `The drone rises ${h} feet every ${t} minutes.`,
          `The drone's height times ${t} is ${h} feet.`,
        ],
      });
    },
  },
  {
    skill: "Explain whether a relation is a function",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const x = r.int(1, 9);
      const y1 = r.int(-5, 5);
      const y2 = y1 + r.nonzero(1, 5);
      const other = r.int(10, 15);
      return writtenQ({
        prompt: `Priya says ${pairs([
          [x, y1],
          [other, y1],
          [x, y2],
        ])} is a function because "no output is used twice with different inputs." Do you agree? Explain.`,
        model: `No. The input ${x} is paired with two different outputs, ${y1} and ${y2}, so it is not a function. Repeated outputs (like ${y1}) are allowed; repeated inputs with different outputs are not.`,
        rubric: "1 point: correct conclusion (not a function). 1 point: points to the input with two outputs and corrects Priya's reasoning.",
      });
    },
  },
  {
    skill: "Combine function values",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.nonzero(-9, 9);
      const p = r.nonzero(-5, 5);
      const q = r.nonzero(-5, 5, [p]);
      const f = (x: number) => a * x + b;
      return numQ({
        prompt: `If ${m(`f(x) = ${lin(a, b)}`)}, find ${m(`f(${p}) + f(${q})`)}.`,
        answer: f(p) + f(q),
      });
    },
  },
  {
    skill: "Identify a relation that is not a function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const make = (bad: boolean) => {
        const xs = distinct(r, 3, -5, 9);
        const ps: Array<[number, number]> = xs.map((x) => [x, r.int(-5, 9)]);
        if (bad) ps.push([xs[1], ps[1][1] + r.nonzero(1, 4)]);
        else ps.push([distinct(r, 1, 10, 15)[0], ps[0][1]]);
        return pairs(r.shuffle(ps));
      };
      return mcQ(r, {
        prompt: "Which relation is not a function?",
        correct: make(true),
        wrong: [make(false), make(false), make(false)],
      });
    },
  },
  {
    skill: "Find the outputs for a set of inputs",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-4, 4, [1, -1]);
      const b = r.nonzero(-6, 6);
      const dom = distinct(r, 3, -3, 4).sort((p, q) => p - q);
      const f = (x: number) => a * x + b;
      const range = [...new Set(dom.map(f))].sort((p, q) => p - q);
      return mcQ(r, {
        prompt: `The function ${m(`f(x) = ${lin(a, b)}`)} has domain ${setOf(dom)}. What is its range?`,
        correct: setOf(range),
        wrong: [setOf(dom), setOf(dom.map((x) => a * x).sort((p, q) => p - q)), setOf(dom.map((x) => x + b).sort((p, q) => p - q))],
      });
    },
  },
]);

// ───────────── Lesson 6: Slope ─────────────
function slopePoints(r: Rng) {
  const x1 = r.int(-8, 8);
  const y1 = r.int(-8, 8);
  const x2 = x1 + r.nonzero(-7, 7);
  const y2 = y1 + r.nonzero(-9, 9);
  return { x1, y1, x2, y2 };
}

const l6 = lessonTemplates("a1.l6", "slope", [
  {
    skill: "Find slope from two points",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { x1, y1, x2, y2 } = slopePoints(r);
      return numQ({
        prompt: `Find the slope of the line through ${m(pt(x1, y1))} and ${m(pt(x2, y2))}.`,
        answer: fracText(y2 - y1, x2 - x1),
        display: m(`m = \\frac{${y2} - ${paren(y1)}}{${x2} - ${paren(x1)}} = ${slopeChain(y2 - y1, x2 - x1)}`),
        tolerance: 0.01,
        solution: [`Slope is change in ${m("y")} over change in ${m("x")}: ${m(`m = \\frac{y_2 - y_1}{x_2 - x_1}`)}`, `${m(`m = \\frac{${y2} - ${paren(y1)}}{${x2} - ${paren(x1)}} = ${slopeChain(y2 - y1, x2 - x1)}`)}`],
      });
    },
  },
  {
    skill: "Find rate of change from a table",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const step = r.int(1, 4);
      const rate = r.nonzero(-6, 8);
      const start = r.int(0, 40);
      const xs = [0, 1, 2, 3].map((i) => i * step);
      const table = `\\[\\begin{array}{c|cccc} x & ${xs.join(" & ")} \\\\ \\hline y & ${xs.map((x) => start + rate * x).join(" & ")} \\end{array}\\]`;
      return numQ({ prompt: `What is the rate of change shown in the table? ${table}`, answer: rate });
    },
  },
  {
    skill: "Classify a slope",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const kind = r.pick(["pos", "neg", "zero", "undef"] as const);
      const x1 = r.int(-6, 6);
      const y1 = r.int(-6, 6);
      const dx = r.int(1, 6);
      const dy = r.int(1, 6);
      const p2 = {
        pos: [x1 + dx, y1 + dy],
        neg: [x1 + dx, y1 - dy],
        zero: [x1 + dx, y1],
        undef: [x1, y1 + dy],
      }[kind];
      const labels = { pos: "Positive", neg: "Negative", zero: "Zero", undef: "Undefined" };
      return mcQ(r, {
        prompt: `The line through ${m(pt(x1, y1))} and ${m(pt(p2[0], p2[1]))} has what kind of slope?`,
        correct: labels[kind],
        wrong: Object.values(labels),
      });
    },
  },
  {
    skill: "Find a unit rate in context",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const rate = r.int(3, 18);
      const t1 = r.int(2, 4);
      const t2 = t1 + r.int(2, 5);
      const base = r.int(10, 80);
      return numQ({
        prompt: `A cyclist's odometer reads ${base + rate * t1} miles after ${t1} hours and ${base + rate * t2} miles after ${t2} hours. At what constant rate, in miles per hour, is the cyclist riding?`,
        answer: rate,
      });
    },
  },
  {
    skill: "Compare rates of change",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const rates = distinct(r, 3, 2, 12);
      const hours = [r.int(2, 5), r.int(2, 5), r.int(2, 5)];
      const names = r.shuffle(["Maya", "Omar", "Lena", "Theo", "Rosa"]).slice(0, 3);
      const best = rates.indexOf(Math.max(...rates));
      const lines = names.map((n, i) => `${n} reads ${rates[i] * hours[i] * 5} pages in ${hours[i]} hours`);
      return mcQ(r, {
        prompt: `${lines.join("; ")}. Who reads at the fastest rate?`,
        correct: names[best],
        wrong: names.filter((_, i) => i !== best).concat(["They all read at the same rate"]),
      });
    },
  },
  {
    skill: "Find a missing coordinate from the slope",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const mm = r.nonzero(-4, 4);
      const x1 = r.int(-5, 5);
      const y1 = r.int(-5, 5);
      const x2 = x1 + r.nonzero(-5, 5);
      const y2 = y1 + mm * (x2 - x1);
      return numQ({
        prompt: `A line with slope ${m(mm)} passes through ${m(pt(x1, y1))} and ${m(`(${x2}, k)`)}. Find ${m("k")}.`,
        answer: y2,
        display: m(`k = ${y2}`),
        solution: [`Use the slope formula: ${m(`\\frac{k - ${paren(y1)}}{${x2} - ${paren(x1)}} = ${mm}`)}`, `Multiply both sides by ${m(x2 - x1)}: ${m(`k - ${paren(y1)} = ${mm * (x2 - x1)}`)}`, `So ${m(`k = ${y2}`)}`],
      });
    },
  },
  {
    skill: "Find slope through the origin",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-9, 9);
      const y = r.nonzero(-12, 12);
      return numQ({
        prompt: `Find the slope of the line through ${m("(0, 0)")} and ${m(pt(x, y))}.`,
        answer: fracText(y, x),
        display: m(frac(y, x)),
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Find a negative rate of change in context",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const rate = r.int(2, 8);
      const start = r.int(60, 120);
      const t = r.int(3, 8);
      return numQ({
        prompt: `A pool holds ${start * 10} gallons. After ${t} hours of draining it holds ${start * 10 - rate * 10 * t} gallons. What is the rate of change, in gallons per hour? (Include the sign.)`,
        answer: -rate * 10,
      });
    },
  },
  {
    skill: "Interpret slope in context",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const rate = r.int(2, 9) * 5;
      return writtenQ({
        prompt: `The graph of a plumber's charge ${m("y")} (dollars) against time ${m("x")} (hours) is a line with slope ${rate}. Explain what the slope means, and describe how the graph would change if the slope were larger.`,
        model: `The plumber charges $${rate} for each additional hour. A larger slope means a higher hourly rate, so the line would be steeper.`,
        rubric: "1 point: interprets slope as dollars per hour. 1 point: a larger slope means a steeper line and a higher rate.",
      });
    },
  },
  {
    skill: "Choose the steepest line",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const slopes = distinct(r, 3, 1, 9).map((v) => v * r.sign());
      const idx = slopes.map(Math.abs).indexOf(Math.max(...slopes.map(Math.abs)));
      const eqs = slopes.map((s) => m(`y = ${lin(s, r.nonzero(-9, 9))}`));
      return mcQ(r, {
        prompt: "Which line is the steepest?",
        correct: eqs[idx],
        wrong: eqs.filter((_, i) => i !== idx).concat(["All three are equally steep"]),
      });
    },
  },
  {
    skill: "Find slope from rise and run",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const rise = r.int(1, 9);
      const run = r.int(1, 9);
      const down = r.next() < 0.4;
      return numQ({
        prompt: `A line goes ${down ? "down" : "up"} ${rise} units for every ${run} units it moves to the right. What is its slope?`,
        answer: fracText(down ? -rise : rise, run),
        display: m(frac(down ? -rise : rise, run)),
        tolerance: 0.01,
      });
    },
  },
]);

// ───────────── Lesson 7: Slope-intercept form ─────────────
const l7 = lessonTemplates("a1.l7", "slope-intercept", [
  {
    skill: "Identify the slope",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const b = r.nonzero(-12, 12);
      const flipped = r.next() < 0.3;
      const eq = flipped ? `y = ${b} ${plusTerm(a)}` : `y = ${lin(a, b)}`;
      return numQ({ prompt: `What is the slope of ${m(eq)}?`, answer: a });
    },
  },
  {
    skill: "Identify the y-intercept",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const b = r.nonzero(-12, 12);
      return numQ({ prompt: `What is the ${m("y")}-intercept of ${m(`y = ${lin(a, b)}`)}?`, answer: b, display: `${m(b)}, the point ${m(pt(0, b))}` });
    },
  },
  {
    skill: "Find the slope from standard form",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const A = r.nonzero(-6, 6);
      const B = r.nonzero(-6, 6, [1, -1]);
      const C = r.nonzero(-12, 12);
      return numQ({
        prompt: `What is the slope of the line ${m(`${coef(A)} ${plusTerm(B, "y")} = ${C}`)}?`,
        answer: fracText(-A, B),
        display: m(frac(-A, B)),
        tolerance: 0.01,
        solution: [`Solve for ${m("y")}: move the ${m("x")}-term to the other side, ${m(`${coef(B, "y")} = ${coef(-A)} ${plusMinus(C)}`)}, then divide every term by ${m(B)}`, `The coefficient of ${m("x")} is ${m(`\\frac{${-A}}{${B}} = ${frac(-A, B)}`)}`],
      });
    },
  },
  {
    skill: "Find the y-intercept from standard form",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const A = r.nonzero(-6, 6);
      const B = r.nonzero(-6, 6, [1, -1]);
      const C = B * r.nonzero(-8, 8);
      return numQ({
        prompt: `What is the ${m("y")}-intercept of the line ${m(`${coef(A)} ${plusTerm(B, "y")} = ${C}`)}?`,
        answer: C / B,
        solution: [`Solve for ${m("y")}: ${m(`${coef(B, "y")} = ${coef(-A)} ${plusMinus(C)}`)}`, `Divide every term by ${m(B)}. The constant term is ${m(`\\frac{${C}}{${B}} = ${C / B}`)}`],
      });
    },
  },
  {
    skill: "Rewrite an equation in slope-intercept form",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const A = r.nonzero(-6, 6);
      const B = r.pick([1, 2, 3, -1, -2, -3]);
      const C = B * r.nonzero(-6, 6);
      return mcQ(r, {
        prompt: `Which equation is ${m(`${coef(A)} ${plusTerm(B, "y")} = ${C}`)} written in slope-intercept form?`,
        correct: m(`y = ${linFrac(-A, B, C / B)}`),
        wrong: [
          m(`y = ${linFrac(A, B, C / B)}`),
          m(`y = ${linFrac(-A, B, C)}`),
          m(`y = ${linFrac(-A, 1, C / B)}`),
          m(`y = ${linFrac(A, B, -C / B)}`),
        ],
      });
    },
  },
  {
    skill: "Write a linear equation from a context",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const start = r.int(10, 80);
      const rate = r.int(2, 15);
      const ctx = r.pick([
        { s: `A plant is ${start} cm tall and grows ${rate} cm per week.`, v: "week" },
        { s: `A savings account has $${start} and grows by $${rate} each week.`, v: "week" },
        { s: `A tank holds ${start} liters and fills at ${rate} liters per minute.`, v: "minute" },
      ]);
      return mcQ(r, {
        prompt: `${ctx.s} Which equation gives the amount ${m("y")} after ${m("x")} ${ctx.v}s?`,
        correct: m(`y = ${rate}x + ${start}`),
        wrong: [m(`y = ${start}x + ${rate}`), m(`y = ${rate + start}x`), m(`y = ${rate}x - ${start}`)],
      });
    },
  },
  {
    skill: "Use a linear model to predict",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const rate = r.int(15, 60);
      const fee = r.int(20, 150);
      const x = r.int(2, 10);
      return numQ({
        prompt: `A moving truck costs ${m(`y = ${rate}x + ${fee}`)} dollars for ${m("x")} days. What is the cost, in dollars, for ${x} days?`,
        answer: rate * x + fee,
      });
    },
  },
  {
    skill: "Interpret the y-intercept in context",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const rate = r.int(10, 40);
      const fee = r.int(25, 120);
      return mcQ(r, {
        prompt: `The cost of renting a party tent is ${m(`y = ${rate}x + ${fee}`)}, where ${m("x")} is the number of hours. What does ${fee} represent?`,
        correct: `A fixed $${fee} charge, no matter how many hours`,
        wrong: [`The cost per hour`, `The total cost for ${fee} hours`, `The number of hours you can rent for $${rate}`],
      });
    },
  },
  {
    skill: "Identify a point on a line",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.nonzero(-9, 9);
      const x = r.nonzero(-5, 5);
      const y = a * x + b;
      return mcQ(r, {
        prompt: `Which point lies on the line ${m(`y = ${lin(a, b)}`)}?`,
        correct: m(pt(x, y)),
        // Classic slips (swapped coordinates, off by the slope), minus any that happen to lie on the line.
        wrong: [
          [y, x],
          [x, y + r.nonzero(-3, 3)],
          [x + 1, y - a],
          [-x, y],
          [x - 1, y + a + r.nonzero(1, 3)],
        ]
          .filter(([px, py]) => a * px + b !== py)
          .map(([px, py]) => m(pt(px, py))),
      });
    },
  },
  {
    skill: "Write an equation from slope and intercept",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-8, 8, [1]);
      const b = r.nonzero(-10, 10, [a]);
      return mcQ(r, {
        prompt: `Which line has slope ${m(a)} and ${m("y")}-intercept ${m(b)}?`,
        correct: m(`y = ${lin(a, b)}`),
        wrong: [m(`y = ${lin(b, a)}`), m(`y = ${lin(a, -b)}`), m(`y = ${lin(-a, b)}`)],
      });
    },
  },
  {
    skill: "Describe how to graph a line",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const p = r.nonzero(-4, 4);
      const q = r.int(2, 5);
      const pp = p % q === 0 ? p + 1 : p;
      const b = r.nonzero(-6, 6);
      return writtenQ({
        prompt: `Explain how to graph ${m(`y = ${linFrac(pp, q, b)}`)} without making a table. Name two points on the line.`,
        model: `Plot the ${m("y")}-intercept ${m(pt(0, b))}. The slope is ${m(frac(pp, q))}, so move right ${q} and ${pp > 0 ? "up" : "down"} ${Math.abs(pp)} to reach ${m(pt(q, b + pp))}. Draw the line through both points.`,
        rubric: "1 point: starts at the y-intercept. 1 point: uses rise over run correctly to find a second point.",
      });
    },
  },
  {
    skill: "Find the x-intercept",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const x0 = r.nonzero(-8, 8);
      const b = -a * x0;
      return numQ({
        prompt: `Find the ${m("x")}-intercept of ${m(`y = ${lin(a, b)}`)}. (Give the ${m("x")}-value.)`,
        answer: x0,
        display: `${m(x0)}, the point ${m(pt(x0, 0))}`,
        solution: [`The ${m("x")}-intercept is where ${m("y = 0")}: ${m(`0 = ${lin(a, b)}`)}`, ...linearSteps(a, b, 0, 0)],
      });
    },
  },
  {
    skill: "Write an equation from a table",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.nonzero(-9, 9, [a]);
      const xs = [0, 1, 2, 3];
      const table = `\\[\\begin{array}{c|cccc} x & ${xs.join(" & ")} \\\\ \\hline y & ${xs.map((x) => a * x + b).join(" & ")} \\end{array}\\]`;
      return mcQ(r, {
        prompt: `Which equation matches the table? ${table}`,
        correct: m(`y = ${lin(a, b)}`),
        wrong: [m(`y = ${lin(b, a)}`), m(`y = ${lin(a, b + a)}`), m(`y = ${lin(-a, b)}`)],
      });
    },
  },
  {
    skill: "Write the equation of a horizontal line",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const x = r.nonzero(-9, 9);
      const y = r.nonzero(-9, 9, [x]);
      return mcQ(r, {
        prompt: `Which is the equation of the horizontal line through ${m(pt(x, y))}?`,
        correct: m(`y = ${y}`),
        wrong: [m(`x = ${x}`), m(`y = ${x}`), m(`x = ${y}`), m(`y = ${lin(y, 0)}`)],
      });
    },
  },
]);

// ───────────── Lesson 8: Linear models ─────────────
const l8 = lessonTemplates("a1.l8", "linear-models", [
  {
    skill: "Find b from a slope and a point",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const mm = r.nonzero(-6, 6);
      const b = r.nonzero(-10, 10);
      const x = r.nonzero(-5, 5);
      return numQ({
        prompt: `A line with slope ${m(mm)} passes through ${m(pt(x, mm * x + b))}. Its equation is ${m("y = mx + b")}. What is ${m("b")}?`,
        answer: b,
        solution: [`Substitute the slope and the point into ${m("y = mx + b")}: ${m(`${mm * x + b} = ${times(mm, `(${x})`)} + b`)}`, `Simplify: ${m(`${mm * x + b} = ${mm * x} + b`)}, so ${m(`b = ${b}`)}`],
      });
    },
  },
  {
    skill: "Write an equation from a slope and a point",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const mm = r.nonzero(-6, 6, [1, -1]);
      const b = r.nonzero(-10, 10);
      const x = r.nonzero(-5, 5);
      const y = mm * x + b;
      return mcQ(r, {
        prompt: `Which is the equation of the line with slope ${m(mm)} through ${m(pt(x, y))}?`,
        correct: m(`y = ${lin(mm, b)}`),
        wrong: [m(`y = ${lin(mm, y)}`), m(`y = ${lin(mm, y + mm * x)}`), m(`y = ${lin(-mm, b)}`)],
        solution: [`Substitute into ${m("y = mx + b")}: ${m(`${y} = ${times(mm, `(${x})`)} + b`)}`, `Solve for ${m("b")}: ${m(`b = ${y} - ${paren(mm * x)} = ${b}`)}`, `So the line is ${m(`y = ${lin(mm, b)}`)}`],
      });
    },
  },
  {
    skill: "Write an equation from two points",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const mm = r.nonzero(-5, 5);
      const b = r.nonzero(-9, 9);
      const x1 = r.int(-4, 2);
      const x2 = x1 + r.int(1, 4);
      return mcQ(r, {
        prompt: `Which is the equation of the line through ${m(pt(x1, mm * x1 + b))} and ${m(pt(x2, mm * x2 + b))}?`,
        correct: m(`y = ${lin(mm, b)}`),
        wrong: [m(`y = ${lin(-mm, b)}`), m(`y = ${lin(mm, -b)}`), m(`y = ${lin(b, mm)}`), m(`y = ${lin(mm, b + mm)}`)],
        solution: [`Slope: ${m(`m = \\frac{${mm * x2 + b} - ${paren(mm * x1 + b)}}{${x2} - ${paren(x1)}} = ${mm}`)}`, `Use ${m(`(${x1}, ${mm * x1 + b})`)} to find ${m("b")}: ${m(`${mm * x1 + b} = ${times(mm, `(${x1})`)} + b`)}, so ${m(`b = ${b}`)}`, `Equation: ${m(`y = ${lin(mm, b)}`)}`],
      });
    },
  },
  {
    skill: "Find b from two points",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const mm = r.nonzero(-5, 5);
      const b = r.nonzero(-9, 9);
      const x1 = r.int(1, 4);
      const x2 = x1 + r.int(1, 4);
      return numQ({
        prompt: `A line passes through ${m(pt(x1, mm * x1 + b))} and ${m(pt(x2, mm * x2 + b))}. What is its ${m("y")}-intercept?`,
        answer: b,
        solution: [`Slope: ${m(`m = \\frac{${mm * x2 + b} - ${paren(mm * x1 + b)}}{${x2} - ${x1}} = ${mm}`)}`, `Substitute one point: ${m(`${mm * x1 + b} = ${times(mm, `(${x1})`)} + b`)}, so ${m(`b = ${b}`)}`],
      });
    },
  },
  {
    skill: "Find the rate in a two-point context",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const rate = r.pick([1.25, 1.5, 1.75, 2, 2.25, 2.5, 3]);
      const base = r.int(2, 8);
      const d1 = r.int(2, 6);
      const d2 = d1 + r.int(2, 8);
      return numQ({
        prompt: `A ${d1}-mile taxi ride costs ${money(base + rate * d1)} and a ${d2}-mile ride costs ${money(base + rate * d2)}. The cost is linear. What is the cost per mile, in dollars?`,
        answer: rate,
        tolerance: 0.005,
      });
    },
  },
  {
    skill: "Find the starting amount in a two-point context",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const rate = r.pick([1.25, 1.5, 2, 2.5, 3]);
      const base = r.int(2, 8);
      const d1 = r.int(2, 6);
      const d2 = d1 + r.int(2, 8);
      return numQ({
        prompt: `A ${d1}-mile taxi ride costs ${money(base + rate * d1)} and a ${d2}-mile ride costs ${money(base + rate * d2)}. The cost is linear. What is the base fare (the cost for 0 miles), in dollars?`,
        answer: base,
        display: `${money(base)}`,
        tolerance: 0.005,
      });
    },
  },
  {
    skill: "Predict with a linear model",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const rate = r.int(3, 9);
      const start = r.int(20, 60);
      const t = r.int(4, 12);
      return numQ({
        prompt: `A sunflower is ${start} cm tall and grows ${rate} cm per week. Write a model and use it to find its height, in cm, after ${t} weeks.`,
        answer: start + rate * t,
        display: `${m(`y = ${rate}x + ${start}`)}; ${start + rate * t} cm`,
      });
    },
  },
  {
    skill: "Solve a linear model for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const rate = r.pick([1.5, 2, 2.5, 3]);
      const base = r.int(3, 7);
      const d = r.int(5, 20) * 2;
      return numQ({
        prompt: `A taxi charges ${m(`y = ${rate}x + ${base}`)} dollars for ${m("x")} miles. How many miles can you ride for ${money(rate * d + base)}?`,
        answer: d,
      });
    },
  },
  {
    skill: "Write a parallel line through a point",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const mm = r.nonzero(-5, 5);
      const b0 = r.nonzero(-9, 9);
      const x = r.nonzero(-5, 5);
      const y = r.nonzero(-9, 9);
      // Make sure the point is not on the original line, so the answer is a different (parallel) line.
      const yy = y === mm * x + b0 ? y + 1 : y;
      const b = yy - mm * x;
      return mcQ(r, {
        prompt: `Which line is parallel to ${m(`y = ${lin(mm, b0)}`)} and passes through ${m(pt(x, yy))}?`,
        correct: m(`y = ${lin(mm, b)}`),
        wrong: [m(`y = ${lin(mm, yy)}`), m(`y = ${lin(-mm, yy + mm * x)}`), m(`y = ${lin(mm, b0)}`), m(`y = ${lin(mm, yy + mm * x)}`)],
        solution: [`Parallel lines have the same slope, so ${m(`m = ${mm}`)}`, `Substitute the point: ${m(`${yy} = ${times(mm, `(${x})`)} + b`)}, so ${m(`b = ${b}`)}`, `Equation: ${m(`y = ${lin(mm, b)}`)}`],
      });
    },
  },
  {
    skill: "Find when a decreasing model reaches zero",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const rate = r.int(2, 10);
      const hours = r.int(5, 20);
      const ctx = r.pick([
        { s: `A phone battery is at ${rate * hours}% and drops ${rate} percentage points per hour.`, u: "hours" },
        { s: `A candle is ${rate * hours} mm tall and burns ${rate} mm per hour.`, u: "hours" },
        { s: `A water jug holds ${rate * hours} cups and a team drinks ${rate} cups per minute.`, u: "minutes" },
      ]);
      return numQ({ prompt: `${ctx.s} After how many ${ctx.u} will it reach 0?`, answer: hours, solution: [`Model: amount ${m(`= ${rate * hours} - ${rate}t`)}`, `Set it to 0: ${m(`${rate}t = ${rate * hours}`)}, so ${m(`t = ${hours}`)}`] });
    },
  },
  {
    skill: "Build and interpret a linear model",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const rate = r.int(3, 8) * 5;
      const base = r.int(2, 8) * 10;
      const w1 = r.int(2, 5);
      const w2 = w1 + r.int(2, 6);
      return writtenQ({
        prompt: `A gym's total cost is linear in the number of months. After ${w1} months a member has paid $${base + rate * w1}; after ${w2} months, $${base + rate * w2}. Write an equation for the total cost ${m("y")} after ${m("x")} months and explain what the slope and ${m("y")}-intercept mean.`,
        model: `Slope ${m(`\\frac{${rate * (w2 - w1)}}{${w2 - w1}} = ${rate}`)}; ${m(`y = ${rate}x + ${base}`)}. The member pays $${rate} per month after a $${base} joining fee.`,
        rubric: "1 point: correct equation. 1 point: interprets the slope as the monthly cost and the intercept as the joining fee.",
      });
    },
  },
  {
    skill: "Find when two linear models are equal",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const months = r.int(3, 12);
      const r1 = r.int(20, 45);
      const r2 = r1 - r.int(3, 10);
      const f1 = r.int(1, 5) * 10;
      const f2 = f1 + (r1 - r2) * months;
      return numQ({
        prompt: `Gym A charges $${f1} to join plus $${r1} per month. Gym B charges $${f2} to join plus $${r2} per month. After how many months is the total cost the same?`,
        answer: months,
        display: `${m(`${r1}x + ${f1} = ${r2}x + ${f2}`)}, so ${months} months`,
        solution: [`Set the two costs equal: ${m(`${r1}x + ${f1} = ${r2}x + ${f2}`)}`, `Subtract ${m(`${r2}x`)} and ${m(f1)}: ${m(`${r1 - r2}x = ${f2 - f1}`)}`, `Divide: ${m(`x = ${months}`)}`],
      });
    },
  },
]);

export const unit2Questions: QuestionTemplate[] = [...l5, ...l6, ...l7, ...l8];
