import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { coef, frac, fracText, lin, m, paren, plusMinus, plusTerm, plusTimes, times } from "@/lib/questions/format";
import { inequalitySteps, linearSteps } from "@/lib/questions/steps";
import type { QuestionTemplate } from "@/lib/questions/types";

const ineq = (op: string, k: string | number) => m(`x ${op} ${k}`);
/** n/d exactly, plus a rounded decimal when it isn't a whole number: "\frac{51}{8} \approx 6.38". */
const approx = (n: number, d: number) => (n % d === 0 ? `${n / d}` : `${frac(n, d)} \\approx ${Math.round((n / d) * 100) / 100}`);
const OPS = { lt: "<", gt: ">", le: "\\le", ge: "\\ge" } as const;
const FLIP = { "<": ">", ">": "<", "\\le": "\\ge", "\\ge": "\\le" } as const;
type Op = (typeof OPS)[keyof typeof OPS];

// ───────────── Lesson 1: Expressions ─────────────
const l1 = lessonTemplates("a1.l1", "expressions", [
  {
    skill: "Evaluate a linear expression",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-9, 9, [1, -1]);
      const b = r.nonzero(-12, 12);
      const v = r.nonzero(-6, 6);
      return numQ({ prompt: `Evaluate ${m(lin(a, b))} when ${m(`x = ${v}`)}.`, answer: a * v + b, solution: [`Substitute ${m(v)} for ${m("x")}: ${m(`${times(a, `(${v})`)} ${plusMinus(b)}`)}`, `Multiply first, then add: ${m(`${a * v} ${plusMinus(b)} = ${a * v + b}`)}`] });
    },
  },
  {
    skill: "Evaluate an expression with an exponent",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const b = r.nonzero(-6, 6);
      const v = r.nonzero(-5, 5);
      const expr = `${coef(a, "x^2")} ${plusTerm(b)}`;
      return numQ({ prompt: `Evaluate ${m(expr)} when ${m(`x = ${v}`)}.`, answer: a * v * v + b * v, solution: [`Substitute ${m(v)} for ${m("x")}: ${m(`${times(a, `(${v})^2`)} ${plusTimes(b, `(${v})`)}`)}`, `Exponent first: ${m(`(${v})^2 = ${v * v}`)}, so ${m(`${times(a, `(${v * v})`)} ${plusTimes(b, `(${v})`)} = ${a * v * v} ${plusMinus(b * v)} = ${a * v * v + b * v}`)}`] });
    },
  },
  {
    skill: "Evaluate an expression with two variables",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const p = r.int(2, 7);
      const q = r.int(2, 7);
      const a = r.nonzero(-8, 8);
      const b = r.nonzero(-8, 8);
      return numQ({
        prompt: `Evaluate ${m(`${p}a - ${q}b`)} when ${m(`a = ${a}`)} and ${m(`b = ${b}`)}.`,
        answer: p * a - q * b,
        solution: [`Substitute: ${m(`${p}(${a}) - ${q}(${b})`)}`, `Multiply: ${m(`${p * a} - ${paren(q * b)} = ${p * a - q * b}`)}`],
      });
    },
  },
  {
    skill: "Combine like terms",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 9);
      const c = r.nonzero(-7, 7, [-a]);
      const b = r.nonzero(-9, 9);
      const d = r.nonzero(-9, 9, [-b]);
      const prompt = `Simplify ${m(`${lin(a, b)} ${plusTerm(c)} ${plusMinus(d)}`)}.`;
      return mcQ(r, {
        prompt,
        correct: m(lin(a + c, b + d)),
        wrong: [
          m(lin(a + c + b + d, 0)),
          m(lin(a + c, b - d)),
          m(lin(a - c, b + d)),
          m(lin(a + b, c + d)),
        ],
        solution: [`Group the ${m("x")}-terms and the constants: ${m(`(${a} ${plusMinus(c)})x + (${b} ${plusMinus(d)})`)}`, `Add the coefficients: ${m(lin(a + c, b + d))}`],
      });
    },
  },
  {
    skill: "Use the distributive property",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const k = r.nonzero(-6, 6, [1, -1]);
      const c = r.nonzero(-9, 9);
      return mcQ(r, {
        prompt: `Which expression is equivalent to ${m(`${k}(x ${plusMinus(c)})`)}?`,
        correct: m(lin(k, k * c)),
        wrong: [m(lin(k, c)), m(lin(1, k * c)), m(lin(k, -k * c)), m(lin(k + c, 0))],
        solution: [`Multiply ${m(k)} by both terms inside: ${m(`${k} \\cdot x = ${coef(k)}`)} and ${m(`${k} \\cdot ${paren(c)} = ${k * c}`)}`, `So the expression equals ${m(lin(k, k * c))}`],
      });
    },
  },
  {
    skill: "Distribute and combine like terms",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 6);
      const c = r.nonzero(-8, 8);
      const d = r.nonzero(-5, 5, [-k]);
      return mcQ(r, {
        prompt: `Simplify ${m(`${k}(x ${plusMinus(c)}) ${plusTerm(d)}`)}.`,
        correct: m(lin(k + d, k * c)),
        wrong: [m(lin(k + d, c)), m(lin(k * d, k * c)), m(lin(1 + d, k * c)), m(lin(k + d, -k * c))],
        solution: [`Distribute: ${m(`${lin(k, k * c)} ${plusTerm(d)}`)}`, `Combine the ${m("x")}-terms: ${m(lin(k + d, k * c))}`],
      });
    },
  },
  {
    skill: "Translate words into an expression",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 9);
      const b = r.int(2, 12);
      const less = r.next() < 0.5;
      const words = less ? `${b} less than ${a} times a number ${m("n")}` : `${b} more than ${a} times a number ${m("n")}`;
      const correct = less ? `${a}n - ${b}` : `${a}n + ${b}`;
      const wrong = less
        ? [`${b} - ${a}n`, `${a}(n - ${b})`, `${a}n + ${b}`]
        : [`${a}(n + ${b})`, `${b}n + ${a}`, `${a}n - ${b}`];
      return mcQ(r, { prompt: `Which expression represents "${words}"?`, correct: m(correct), wrong: wrong.map(m) });
    },
  },
  {
    skill: "Write an expression for a situation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const fee = r.int(2, 8) * 5;
      const rate = r.int(3, 12) * 5;
      const ctx = r.pick([
        { what: "A climbing gym charges", unit: "month", v: "m" },
        { what: "A music school charges", unit: "lesson", v: "L" },
        { what: "A tutoring center charges", unit: "session", v: "s" },
      ]);
      return mcQ(r, {
        prompt: `${ctx.what} a one-time fee of $${fee} plus $${rate} per ${ctx.unit}. Which expression gives the total cost for ${m(ctx.v)} ${ctx.unit}s?`,
        correct: m(`${rate}${ctx.v} + ${fee}`),
        wrong: [
          m(`${fee}${ctx.v} + ${rate}`),
          m(`${rate + fee}${ctx.v}`),
          m(`${rate}(${ctx.v} + ${fee})`),
        ],
      });
    },
  },
  {
    skill: "Evaluate an expression in context",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const rate = r.int(4, 15);
      const fee = r.int(5, 25);
      const h = r.int(2, 9);
      return numQ({
        prompt: `A kayak rental costs ${m(`${rate}h + ${fee}`)} dollars for ${m("h")} hours. How many dollars does ${h === 8 ? "an" : "a"} ${h}-hour rental cost?`,
        answer: rate * h + fee,
      });
    },
  },
  {
    skill: "Identify parts of an expression",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-9, 9, [1, -1]);
      const b = r.nonzero(-9, 9, [1, -1, a]);
      const c = r.nonzero(-20, 20);
      const which = r.pick(["coefficient of x", "constant term"] as const);
      const expr = `${coef(a, "x^2")} ${plusTerm(b)} ${plusMinus(c)}`;
      return numQ({ prompt: `What is the ${which} in ${m(expr)}?`, answer: which === "constant term" ? c : b });
    },
  },
  {
    skill: "Recognize equivalent expressions",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 5);
      const a = r.int(2, 6);
      const b = r.int(1, 9);
      const c = r.int(1, 6);
      // k(ax - b) + cx = (ka + c)x - kb
      return mcQ(r, {
        prompt: `Which expression is equivalent to ${m(`${k}(${a}x - ${b}) ${plusTerm(c)}`)}?`,
        correct: m(lin(k * a + c, -k * b)),
        wrong: [m(lin(k * a + c, -b)), m(lin(k * a + k * c, -k * b)), m(lin(a + c, -k * b)), m(lin(k * a + c, k * b))],
        solution: [`Distribute: ${m(`${lin(k * a, -k * b)} ${plusTerm(c)}`)}`, `Combine the ${m("x")}-terms: ${m(lin(k * a + c, -k * b))}`],
      });
    },
  },
  {
    skill: "Find and explain an evaluation error",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(2, 5);
      const v = -r.int(2, 5);
      const wrongVal = (a * v) ** 2;
      const right = a * v * v;
      return writtenQ({
        prompt: `Sam evaluated ${m(`${a}x^2`)} when ${m(`x = ${v}`)} and got ${wrongVal}. Explain Sam's mistake and find the correct value.`,
        model: `Sam multiplied first and then squared: ${m(`(${a} \\cdot ${paren(v)})^2 = ${wrongVal}`)}. Exponents come before multiplication, so ${m(`${a}${paren(v)}^2 = ${a}(${v * v}) = ${right}`)}.`,
        rubric: "1 point: identifies that the exponent applies only to x (order of operations). 1 point: correct value.",
      });
    },
  },
  {
    skill: "Write a perimeter expression",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 9);
      const w = r.int(3, 12);
      return mcQ(r, {
        prompt: `A rectangle has length ${m(`x + ${a}`)} and width ${m(w)}. Which expression gives its perimeter?`,
        correct: m(lin(2, 2 * a + 2 * w)),
        wrong: [m(lin(1, a + w)), m(lin(w, a * w)), m(lin(2, a + 2 * w)), m(lin(4, a + w))],
        solution: [`Perimeter is the sum of all four sides: ${m(`2(x + ${a}) + 2(${w})`)}`, `Distribute and combine: ${m(`2x + ${2 * a} + ${2 * w} = ${lin(2, 2 * a + 2 * w)}`)}`],
      });
    },
  },
]);

// ───────────── Lesson 2: Solving equations ─────────────
const l2 = lessonTemplates("a1.l2", "two-step-equations", [
  {
    skill: "Solve a one-step equation (addition)",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-15, 15);
      const a = r.nonzero(-12, 12);
      return numQ({ prompt: `Solve ${m(`${lin(1, a)} = ${x + a}`)}.`, answer: x, display: m(`x = ${x}`), solution: linearSteps(1, a, 0, x + a) });
    },
  },
  {
    skill: "Solve a one-step equation (multiplication)",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-12, 12);
      const a = r.nonzero(-9, 9, [1, -1]);
      return numQ({ prompt: `Solve ${m(`${a}x = ${a * x}`)}.`, answer: x, display: m(`x = ${x}`), solution: linearSteps(a, 0, 0, a * x) });
    },
  },
  {
    skill: "Solve a two-step equation",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-10, 10);
      const a = r.int(2, 9);
      const b = r.nonzero(-15, 15);
      return numQ({ prompt: `Solve ${m(`${lin(a, b)} = ${a * x + b}`)}.`, answer: x, display: m(`x = ${x}`), solution: linearSteps(a, b, 0, a * x + b) });
    },
  },
  {
    skill: "Solve a two-step equation with division",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 6);
      const q = r.nonzero(-8, 8);
      const x = a * q;
      const b = r.nonzero(-10, 10);
      return numQ({
        prompt: `Solve ${m(`\\frac{x}{${a}} ${plusMinus(b)} = ${q + b}`)}.`,
        answer: x,
        display: m(`x = ${x}`),
        solution: [`${b > 0 ? "Subtract" : "Add"} ${m(Math.abs(b))} ${b > 0 ? "from" : "to"} both sides: ${m(`\\frac{x}{${a}} = ${q}`)}`, `Multiply both sides by ${m(a)}: ${m(`x = ${x}`)}`, `Check: ${m(`\\frac{${x}}{${a}} ${plusMinus(b)} = ${q + b}`)} ✓`],
      });
    },
  },
  {
    skill: "Solve with a negative coefficient",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-10, 10);
      const a = -r.int(2, 9);
      const b = r.nonzero(-15, 15);
      return numQ({ prompt: `Solve ${m(`${lin(a, b)} = ${a * x + b}`)}.`, answer: x, display: m(`x = ${x}`), solution: linearSteps(a, b, 0, a * x + b) });
    },
  },
  {
    skill: "Solve an equation with parentheses",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-10, 10);
      const a = r.nonzero(-6, 6, [1, -1]);
      const b = r.nonzero(-9, 9);
      return numQ({
        prompt: `Solve ${m(`${a}(x ${plusMinus(b)}) = ${a * (x + b)}`)}.`,
        answer: x,
        display: m(`x = ${x}`),
        solution: linearSteps(a, a * b, 0, a * (x + b), [`Distribute ${m(a)}: ${m(`${lin(a, a * b)} = ${a * (x + b)}`)}`]),
      });
    },
  },
  {
    skill: "Solve an equation with a fraction answer",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 8);
      let n = r.nonzero(-20, 20);
      while (n % a === 0) n += 1;
      const b = r.nonzero(-12, 12);
      return numQ({
        prompt: `Solve ${m(`${lin(a, b)} = ${n + b}`)}. Give your answer as a fraction or decimal.`,
        answer: fracText(n, a),
        display: m(`x = ${frac(n, a)}`),
        tolerance: 0.01,
        solution: linearSteps(a, b, 0, n + b),
      });
    },
  },
  {
    skill: "Write and solve an equation for a situation",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const fee = r.int(3, 10) * 5;
      const rate = r.int(3, 12) * 5;
      const h = r.int(2, 8);
      const ctx = r.pick(["An electrician", "A plumber", "A dog walker", "A piano tuner"]);
      return numQ({
        prompt: `${ctx} charges a $${fee} visit fee plus $${rate} per hour. A bill came to $${fee + rate * h}. How many hours did the job take?`,
        answer: h,
        display: `${m(`${rate}h + ${fee} = ${fee + rate * h}`)}, so ${h} hours`,
        solution: [`Let ${m("h")} be the number of hours. Fee plus hourly charges equals the bill: ${m(`${rate}h + ${fee} = ${fee + rate * h}`)}`, ...linearSteps(rate, fee, 0, fee + rate * h).slice(0, -1).map((st) => st.replace(/x/g, "h"))],
      });
    },
  },
  {
    skill: "Solve a number puzzle",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const x = r.int(2, 15);
      const a = r.int(2, 7);
      const b = r.int(1, 20);
      const add = r.next() < 0.5;
      const result = add ? a * x + b : a * x - b;
      return numQ({
        prompt: `I think of a number, multiply it by ${a}, then ${add ? `add ${b}` : `subtract ${b}`}. The result is ${result}. What was my number?`,
        answer: x,
        solution: [`Write the puzzle as an equation: ${m(`${a}n ${add ? "+" : "-"} ${b} = ${result}`)}`, `Undo the steps in reverse order: ${add ? `subtract ${b}` : `add ${b}`} to get ${m(`${a}n = ${a * x}`)}, then divide by ${a}: ${m(`n = ${x}`)}`],
      });
    },
  },
  {
    skill: "Check whether a value is a solution",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const x = r.nonzero(-8, 8);
      const a = r.int(2, 7);
      const b = r.nonzero(-10, 10);
      const c = a * x + b;
      return mcQ(r, {
        prompt: `Which value of ${m("x")} is a solution of ${m(`${lin(a, b)} = ${c}`)}?`,
        correct: m(x),
        wrong: [m(-x), m(x + 1), m(x - 1), m(c)],
      });
    },
  },
  {
    skill: "Choose an equation for a situation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const price = r.int(6, 20);
      const fee = r.int(2, 9);
      const n = r.int(2, 8);
      const total = price * n + fee;
      return mcQ(r, {
        prompt: `Concert tickets cost $${price} each, plus a $${fee} processing fee for the whole order. Rosa paid $${total}. Which equation can be used to find the number of tickets ${m("t")} she bought?`,
        correct: m(`${price}t + ${fee} = ${total}`),
        wrong: [m(`${fee}t + ${price} = ${total}`), m(`${price}(t + ${fee}) = ${total}`), m(`${price + fee}t = ${total}`)],
      });
    },
  },
  {
    skill: "Solve and check, showing steps",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const x = r.nonzero(-9, 9);
      const a = r.int(2, 6);
      const b = r.nonzero(-9, 9);
      const c = r.int(2, 5);
      const rhs = a * (x + b) - c;
      return writtenQ({
        prompt: `Solve ${m(`${a}(x ${plusMinus(b)}) - ${c} = ${rhs}`)}. Show each step, then check your answer.`,
        model: `${m(`${a}(x ${plusMinus(b)}) = ${rhs + c}`)}, ${m(`x ${plusMinus(b)} = ${(rhs + c) / a}`)}, ${m(`x = ${x}`)}. Check: ${m(`${a}(${x + b}) - ${c} = ${rhs}`)} ✓`,
        rubric: "1 point: correct steps with inverse operations. 1 point: correct solution with a check by substitution.",
      });
    },
  },
  {
    skill: "Solve a one-step equation (division)",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 9);
      const q = r.nonzero(-12, 12);
      return numQ({ prompt: `Solve ${m(`\\frac{x}{${a}} = ${q}`)}.`, answer: a * q, display: m(`x = ${a * q}`), solution: [`Multiply both sides by ${m(a)} to undo the division: ${m(`x = ${a} \\cdot ${paren(q)} = ${a * q}`)}`] });
    },
  },
  {
    skill: "Solve an equation with decimals",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(-10, 20) * 2;
      const a = r.pick([0.5, 1.5, 2.5]);
      const b = r.pick([1.25, 2.5, 3.75, 4.5]);
      return numQ({
        prompt: `Solve ${m(`${a}x + ${b} = ${a * x + b}`)}.`,
        answer: x,
        display: m(`x = ${x}`),
        tolerance: 0.01,
        solution: linearSteps(a, b, 0, a * x + b),
      });
    },
  },
]);

// ───────────── Lesson 3: Variables on both sides ─────────────
const l3 = lessonTemplates("a1.l3", "variables-both-sides", [
  {
    skill: "Solve with variables on both sides",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-10, 10);
      const a = r.int(3, 9);
      const c = r.nonzero(-8, 8, [a, 0]);
      const b = r.nonzero(-15, 15);
      const d = (a - c) * x + b;
      return numQ({ prompt: `Solve ${m(`${lin(a, b)} = ${lin(c, d)}`)}.`, answer: x, display: m(`x = ${x}`), solution: linearSteps(a, b, c, d) });
    },
  },
  {
    skill: "Solve with parentheses and variables on both sides",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-8, 8);
      const k = r.int(2, 5);
      const b = r.nonzero(-6, 6);
      const c = r.nonzero(-7, 7, [k]);
      const d = k * (x + b) - c * x;
      return numQ({
        prompt: `Solve ${m(`${k}(x ${plusMinus(b)}) = ${lin(c, d)}`)}.`,
        answer: x,
        display: m(`x = ${x}`),
        solution: linearSteps(k, k * b, c, d, [`Distribute ${m(k)}: ${m(`${lin(k, k * b)} = ${lin(c, d)}`)}`]),
      });
    },
  },
  {
    skill: "Simplify, then solve with variables on both sides",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-8, 8);
      const a = r.int(2, 5);
      const b = r.nonzero(-6, 6);
      const c = r.nonzero(-4, 4);
      const d = r.nonzero(-6, 6, [a + c]);
      const e = (a + c - d) * x + a * b;
      return numQ({
        prompt: `Solve ${m(`${a}(x ${plusMinus(b)}) ${plusTerm(c)} = ${lin(d, e)}`)}.`,
        answer: x,
        display: m(`x = ${x}`),
        solution: linearSteps(a + c, a * b, d, e, [`Distribute and combine like terms on the left: ${m(`${lin(a + c, a * b)} = ${lin(d, e)}`)}`]),
      });
    },
  },
  {
    skill: "Decide the number of solutions",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 6);
      const b = r.nonzero(-6, 6);
      const kind = r.pick(["one", "none", "infinite"] as const);
      let rhs: string;
      if (kind === "infinite") rhs = lin(k, k * b);
      else if (kind === "none") rhs = lin(k, k * b + r.nonzero(-5, 5));
      else rhs = lin(k + r.nonzero(-3, 3, [-k]), k * b);
      const choices = {
        one: "Exactly one solution",
        none: "No solution",
        infinite: "Infinitely many solutions",
      };
      return mcQ(r, {
        prompt: `How many solutions does ${m(`${k}(x ${plusMinus(b)}) = ${rhs}`)} have?`,
        correct: choices[kind],
        wrong: Object.values(choices).concat(["Exactly two solutions"]),
      });
    },
  },
  {
    skill: "Compare two plans with an equation",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const months = r.int(4, 15);
      const b = r.int(5, 12);
      const a = b + r.int(2, 6);
      const fee = (a - b) * months;
      return numQ({
        prompt: `Plan A costs $${a} per month. Plan B costs a $${fee} sign-up fee plus $${b} per month. After how many months do the plans cost the same?`,
        answer: months,
        display: `${m(`${a}m = ${b}m + ${fee}`)}, so ${months} months`,
        solution: [`Write each plan's cost after ${m("m")} months and set them equal: ${m(`${a}m = ${b}m + ${fee}`)}`, `Subtract ${m(`${b}m`)}: ${m(`${a - b}m = ${fee}`)}`, `Divide by ${a - b}: ${m(`m = ${months}`)}`],
      });
    },
  },
  {
    skill: "Solve with variables on both sides (fraction answer)",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(5, 11);
      const c = r.int(1, a - 2);
      const diff = a - c;
      let n = r.nonzero(-20, 20);
      while (n % diff === 0) n += 1;
      const b = r.nonzero(-10, 10);
      const d = n + b; // a x + b = c x + d  =>  (a-c) x = d - b = n
      return numQ({
        prompt: `Solve ${m(`${lin(a, b)} = ${lin(c, d)}`)}. Give your answer as a fraction or decimal.`,
        answer: fracText(n, diff),
        display: m(`x = ${frac(n, diff)}`),
        tolerance: 0.01,
        solution: linearSteps(a, b, c, d),
      });
    },
  },
  {
    skill: "Choose a first step",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(5, 9);
      const c = r.int(2, a - 1);
      const b = -r.int(1, 9);
      const d = r.int(1, 20);
      return mcQ(r, {
        prompt: `Which first step gets the variable on only one side of ${m(`${lin(a, b)} = ${lin(c, d)}`)}?`,
        correct: `Subtract ${m(`${c}x`)} from both sides`,
        wrong: [
          `Add ${m(`${c}x`)} to both sides`,
          `Divide both sides by ${m(`${c}x`)}`,
          `Subtract ${m(`${a}x`)} from the left side only`,
        ],
      });
    },
  },
  {
    skill: "Identify an equation with no solution",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 5);
      const b = r.int(1, 6);
      const shift = r.nonzero(-4, 4);
      return mcQ(r, {
        prompt: "Which equation has no solution?",
        correct: m(`${k}(x + ${b}) = ${lin(k, k * b + shift)}`),
        wrong: [
          m(`${k}(x + ${b}) = ${lin(k, k * b)}`),
          m(`${k}(x + ${b}) = ${lin(k + 1, k * b + shift)}`),
          m(`${k}x + ${b} = ${lin(k - 1 || 1, b + shift)}`),
        ],
      });
    },
  },
  {
    skill: "Explain why an equation has no solution",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const k = r.int(2, 5);
      const b = r.int(1, 6);
      const c = k * b + r.nonzero(-4, 4);
      return writtenQ({
        prompt: `Explain why ${m(`${k}(x + ${b}) = ${lin(k, c)}`)} has no solution.`,
        model: `The left side is ${m(lin(k, k * b))}. Subtracting ${m(`${k}x`)} from both sides gives ${m(`${k * b} = ${c}`)}, which is false, so no value of ${m("x")} works. The two sides have the same rate but different starting values.`,
        rubric: "1 point: simplifies or subtracts to reach a false statement. 1 point: explains that no value makes it true.",
      });
    },
  },
  {
    skill: "Solve with decimals on both sides",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const x = r.int(2, 20) * 2;
      const a = r.pick([0.5, 1.5, 2.5, 0.8, 1.2]);
      const c = r.pick([0.2, 0.3, 0.4, 0.1].filter((v) => v < a));
      const b = r.int(1, 12);
      const d = Math.round(((a - c) * x + b) * 100) / 100;
      return numQ({
        prompt: `Solve ${m(`${a}x + ${b} = ${c}x + ${d}`)}.`,
        answer: x,
        display: m(`x = ${x}`),
        tolerance: 0.01,
        solution: linearSteps(a, b, c, d),
      });
    },
  },
  {
    skill: "Find when two changing quantities are equal",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const t = r.int(2, 9);
      const r1 = r.int(3, 6);
      const r2 = r.int(1, r1 - 1);
      // Both candles must still be burning when they match: at time t each is `left` cm tall.
      const left = r.int(2, 12);
      const h2 = r2 * t + left;
      const h1 = h2 + (r1 - r2) * t;
      return numQ({
        prompt: `Candle A is ${h1} cm tall and burns ${r1} cm per hour. Candle B is ${h2} cm tall and burns ${r2} cm per hour. After how many hours will they be the same height?`,
        answer: t,
        display: `${m(`${h1} - ${r1}t = ${h2} ${plusTerm(-r2, "t")}`)}, so ${t} hours`,
        solution: [`Height of each candle after ${m("t")} hours: A is ${m(`${h1} - ${r1}t`)}, B is ${m(`${h2} ${plusTerm(-r2, "t")}`)}`, `Set them equal and collect ${m("t")} on one side: ${m(`${h1 - h2} = ${coef(r1 - r2, "t")}`)}`, ...(r1 - r2 === 1 ? [] : [`Divide: ${m(`t = ${t}`)}`]), `Check: after ${t} hours both candles are ${left} cm tall, so both are still burning.`],
      });
    },
  },
]);

// ───────────── Lesson 4: Inequalities ─────────────
function solveIneq(a: number, b: number, c: number, op: Op): { op: Op; k: string } {
  // a x + b (op) c  =>  x (op') (c - b)/a
  const k = frac(c - b, a);
  return { op: a < 0 ? (FLIP[op] as Op) : op, k };
}

const l4 = lessonTemplates("a1.l4", "inequalities", [
  {
    skill: "Solve a two-step inequality",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 8);
      const x = r.nonzero(-9, 9);
      const b = r.nonzero(-12, 12);
      const op = r.pick(Object.values(OPS));
      const s = solveIneq(a, b, a * x + b, op);
      return mcQ(r, {
        prompt: `Solve ${m(`${lin(a, b)} ${op} ${a * x + b}`)}.`,
        correct: ineq(s.op, s.k),
        wrong: [ineq(FLIP[s.op], s.k), ineq(s.op, -x), ineq(FLIP[s.op], -x), ineq(s.op, x + b)],
        solution: inequalitySteps(a, b, a * x + b, op, FLIP[op]),
      });
    },
  },
  {
    skill: "Solve an inequality with a negative coefficient",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = -r.int(2, 8);
      const x = r.nonzero(-9, 9);
      const b = r.nonzero(-12, 12);
      const op = r.pick(Object.values(OPS));
      const s = solveIneq(a, b, a * x + b, op);
      return mcQ(r, {
        prompt: `Solve ${m(`${lin(a, b)} ${op} ${a * x + b}`)}.`,
        correct: ineq(s.op, s.k),
        wrong: [ineq(op, s.k), ineq(s.op, -x), ineq(op, -x)],
        explain: "the sign reverses when dividing by a negative",
        solution: inequalitySteps(a, b, a * x + b, op, FLIP[op]),
      });
    },
  },
  {
    skill: "Find the greatest whole number that fits a limit",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const ctx = r.pick([
        { start: "You have", cap: "to spend at a bookstore", item: "notebooks", per: "each" },
        { start: "A school has", cap: "to spend on a field trip", item: "student tickets", per: "each" },
        { start: "Leo has", cap: "for an online order with a flat shipping cost", item: "phone cases", per: "each" },
      ]);
      const price = r.int(3, 15);
      const fixed = r.int(4, 20);
      const budget = fixed + price * r.int(5, 20) + r.int(0, price - 1);
      const max = Math.floor((budget - fixed) / price);
      return numQ({
        prompt: `${ctx.start} $${budget} ${ctx.cap}. There is a fixed cost of $${fixed}, and ${ctx.item} cost $${price} ${ctx.per}. What is the greatest number of ${ctx.item} that can be bought?`,
        answer: max,
        display: `${m(`${price}n + ${fixed} \\le ${budget}`)}, so ${max}`,
        solution: [`Write an inequality: ${m(`${price}n + ${fixed} \\le ${budget}`)}`, `Subtract ${fixed}: ${m(`${price}n \\le ${budget - fixed}`)}`, `Divide by ${price}: ${m(`n \\le ${approx(budget - fixed, price)}`)}`, `You can't buy part of one, so the greatest whole number is ${max}.`],
      });
    },
  },
  {
    skill: "Find the least whole number to reach a goal",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const per = r.int(5, 20);
      const have = r.int(20, 150);
      const goal = have + per * r.int(5, 25) - r.int(0, per - 1);
      const min = Math.ceil((goal - have) / per);
      const ctx = r.pick([
        { each: "car they wash", plural: "cars" },
        { each: "bracelet they sell", plural: "bracelets" },
        { each: "dog they walk", plural: "dogs" },
        { each: "lawn they mow", plural: "lawns" },
      ]);
      return numQ({
        prompt: `A team needs at least $${goal}. They already have $${have} and earn $${per} for each ${ctx.each}. What is the least number of ${ctx.plural} needed to reach the goal?`,
        answer: min,
        display: `${m(`${per}n + ${have} \\ge ${goal}`)}, so ${min}`,
        solution: [`Write an inequality: ${m(`${per}n + ${have} \\ge ${goal}`)}`, `Subtract ${have}: ${m(`${per}n \\ge ${goal - have}`)}`, `Divide by ${per}: ${m(`n \\ge ${approx(goal - have, per)}`)}`, `Round up to a whole number, since rounding down would fall short: ${min}.`],
      });
    },
  },
  {
    skill: "Identify a solution of an inequality",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 6);
      const k = r.nonzero(-6, 6);
      const b = r.nonzero(-9, 9);
      // a x + b > a k + b  <=>  x > k
      return mcQ(r, {
        prompt: `Which value of ${m("x")} is a solution of ${m(`${lin(a, b)} > ${a * k + b}`)}?`,
        correct: m(k + r.int(1, 4)),
        wrong: [m(k), m(k - 1), m(k - r.int(2, 5))],
      });
    },
  },
  {
    skill: "Describe the graph of an inequality",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const k = r.nonzero(-9, 9);
      const op = r.pick(Object.values(OPS));
      const closed = op === "\\le" || op === "\\ge";
      const right = op === ">" || op === "\\ge";
      const describe = (c: boolean, rt: boolean) =>
        `${c ? "Closed" : "Open"} circle at ${m(k)}, shaded to the ${rt ? "right" : "left"}`;
      return mcQ(r, {
        prompt: `Which describes the graph of ${ineq(op, k)} on a number line?`,
        correct: describe(closed, right),
        wrong: [describe(!closed, right), describe(closed, !right), describe(!closed, !right)],
      });
    },
  },
  {
    skill: "Write an inequality from words",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const n = r.int(10, 90);
      const phrase = r.pick([
        { words: "at most", op: "\\le" },
        { words: "at least", op: "\\ge" },
        { words: "more than", op: ">" },
        { words: "fewer than", op: "<" },
      ] as const);
      const ctx = r.pick([
        "the number of people in a group",
        "the number of minutes a video lasts",
        "the number of pages in a report",
      ]);
      return mcQ(r, {
        prompt: `Let ${m("x")} be ${ctx}. Which inequality says that ${m("x")} is ${phrase.words} ${n}?`,
        correct: ineq(phrase.op, n),
        wrong: Object.values(OPS)
          .filter((o) => o !== phrase.op)
          .map((o) => ineq(o, n)),
      });
    },
  },
  {
    skill: "Solve an inequality with parentheses",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const k = r.nonzero(-5, 5, [1, -1]);
      const b = r.nonzero(-6, 6);
      const x = r.nonzero(-8, 8);
      const op = r.pick(Object.values(OPS));
      const rhs = k * (x + b);
      const s = solveIneq(k, k * b, rhs, op);
      return mcQ(r, {
        prompt: `Solve ${m(`${k}(x ${plusMinus(b)}) ${op} ${rhs}`)}.`,
        correct: ineq(s.op, s.k),
        wrong: [ineq(FLIP[s.op], s.k), ineq(s.op, x + 2 * b), ineq(FLIP[s.op], -x)],
        solution: inequalitySteps(k, k * b, rhs, op, FLIP[op], [`Distribute ${m(k)}: ${m(`${lin(k, k * b)} ${op} ${rhs}`)}`]),
      });
    },
  },
  {
    skill: "Explain when the inequality sign reverses",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = -r.int(2, 6);
      const x = r.nonzero(-6, 6);
      const b = r.int(1, 9);
      const c = a * x + b;
      return writtenQ({
        prompt: `Jordan solved ${m(`${lin(a, b)} < ${c}`)} and got ${m(`x < ${x}`)}. Is Jordan correct? Explain, and test a value to support your answer.`,
        model: `No. Subtracting ${b} gives ${m(`${a}x < ${c - b}`)}. Dividing by ${m(a)}, a negative number, reverses the sign: ${m(`x > ${x}`)}. Test ${m(`x = ${x + 1}`)}: ${m(`${a}(${x + 1}) + ${b} = ${a * (x + 1) + b} < ${c}`)} ✓, but Jordan's answer excludes it.`,
        rubric: "1 point: identifies that the sign must reverse when dividing by a negative. 1 point: correct solution supported by a test value.",
      });
    },
  },
  {
    skill: "Solve an inequality with variables on both sides",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 9);
      const c = r.nonzero(-6, 9, [a]);
      const x = r.nonzero(-8, 8);
      const b = r.nonzero(-10, 10);
      const op = r.pick(Object.values(OPS));
      const d = (a - c) * x + b;
      const s = solveIneq(a - c, b, d, op); // (a-c)x + b op d
      return mcQ(r, {
        prompt: `Solve ${m(`${lin(a, b)} ${op} ${lin(c, d)}`)}.`,
        correct: ineq(s.op, s.k),
        wrong: [ineq(FLIP[s.op], s.k), ineq(s.op, -x), ineq(FLIP[s.op], -x)],
        solution: inequalitySteps(a - c, b, d, op, FLIP[op], [`${c > 0 ? "Subtract" : "Add"} ${m(coef(Math.abs(c)))} ${c > 0 ? "from" : "to"} both sides: ${m(`${lin(a - c, b)} ${op} ${d}`)}`]),
      });
    },
  },
  {
    skill: "Solve a one-step inequality",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-9, 9, [1, -1]);
      const x = r.nonzero(-9, 9);
      const op = r.pick(Object.values(OPS));
      const s = solveIneq(a, 0, a * x, op);
      return mcQ(r, {
        prompt: `Solve ${m(`${a}x ${op} ${a * x}`)}.`,
        correct: ineq(s.op, s.k),
        wrong: [ineq(FLIP[s.op], s.k), ineq(s.op, -x), ineq(s.op, a * x)],
        solution: inequalitySteps(a, 0, a * x, op, FLIP[op]),
      });
    },
  },
]);

export const unit1Questions: QuestionTemplate[] = [...l1, ...l2, ...l3, ...l4];
