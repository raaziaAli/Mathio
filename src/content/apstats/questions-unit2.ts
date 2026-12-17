import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { m, paren } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { bivariate, lurking, twoWay, twoWayYesNo, type Bivariate } from "./contexts";
import { correlation, fixed, lsrl, mean, round, sd, sum, tx } from "./stats";

// ───────────── Helpers ─────────────

/** A two-way table with row and column totals, as display math. */
function twoWayTable(rows: string[], cols: string[], cells: number[][]): string {
  const rowTotals = cells.map((row) => sum(row));
  const colTotals = cols.map((_, j) => sum(cells.map((row) => row[j])));
  const lines = [
    [tx(""), ...cols.map(tx), tx("Total")].join(" & ") + " \\\\ \\hline",
    ...cells.map((row, i) => [tx(rows[i]), ...row, rowTotals[i]].join(" & ") + " \\\\"),
    "\\hline " + [tx("Total"), ...colTotals, sum(rowTotals)].join(" & ") + " \\\\",
  ];
  return `\\[\\begin{array}{l|${"c".repeat(cols.length)}|c} ${lines.join(" ")} \\end{array}\\]`;
}

function twoWayData(r: Rng) {
  const c = r.pick(twoWay);
  const cells = c.rows.map(() => c.cols.map(() => r.int(10, 60)));
  const rowTotals = cells.map((row) => sum(row));
  const colTotals = c.cols.map((_, j) => sum(cells.map((row) => row[j])));
  const n = sum(rowTotals);
  return { c, cells, rowTotals, colTotals, n, shown: twoWayTable(c.rows, c.cols, cells) };
}

const lc = (s: string) => s.toLowerCase();

/** Whole-number noise from the seeded Rng, roughly normal with sd 1. */
function z(r: Rng): number {
  return (r.next() + r.next() + r.next() + r.next() - 2) * Math.sqrt(3);
}

/** Bivariate data with a clear linear pattern (|r| at least 0.8). */
function biData(r: Rng, n: number, ctx?: Bivariate, noiseScale = 1) {
  const c = ctx ?? r.pick(bivariate);
  for (let attempt = 0; ; attempt++) {
    const xs = new Set<number>();
    const [lo, hi] = c.xRange;
    const step = Math.max(1, Math.floor((hi - lo) / (n * 2)));
    while (xs.size < n) xs.add(lo + step * r.int(0, Math.floor((hi - lo) / step)));
    const x = [...xs].sort((a, b) => a - b);
    const y = x.map((v) => clampY(c, c.a + c.b * v + c.noise * noiseScale * z(r)));
    if (Math.abs(correlation(x, y)) >= 0.8 || attempt > 30) return { c, x, y };
  }
}

function dataTable(c: Bivariate, x: number[], y: number[]): string {
  return `\\[\\begin{array}{l|${"c".repeat(x.length)}} ${tx(cap(c.x))} & ${x.join(" & ")} \\\\ \\hline ${tx(cap(c.y))} & ${y.map((v) => fixed(v, c.dp)).join(" & ")} \\end{array}\\]`;
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Unit for a quantity of exactly 1: "minutes" -> "minute", "inches" -> "inch". */
const one = (unit: string) => (unit.startsWith("thousand") ? unit : unit.replace(/inches$/, "inch").replace(/s$/, ""));

/** Keep a generated response realistic: never negative, never above the context's cap. */
function clampY(c: Bivariate, v: number): number {
  return round(Math.min(c.yMax ?? Infinity, Math.max(0, v)), c.dp);
}

/** Least-squares residuals: remove the mean and any linear trend in x, as a real fit would. */
function lsResiduals(xs: number[], raw: number[]): number[] {
  const { a, b } = lsrl(xs, raw);
  return raw.map((v, i) => v - (a + b * xs[i]));
}

/** A regression line near the context's true line, with tidy coefficients. */
function lineFor(r: Rng, c: Bivariate) {
  const rawB = c.b * (1 + r.int(-15, 15) / 100);
  const bDp = Math.abs(rawB) >= 10 ? 1 : Math.abs(rawB) >= 1 ? 2 : 3;
  const aDp = Math.abs(c.a) >= 100 ? 0 : c.dp === 2 ? 2 : 1;
  const b = round(rawB, bDp);
  const a = round(c.a + (c.noise * r.int(-10, 10)) / 10, aDp);
  return { a, b, aDp, bDp };
}

/** "\hat{y} = 30.2 - 1.75x" */
function eq(a: number, b: number): string {
  return `\\hat{y} = ${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}x`;
}

function lineIntro(c: Bivariate, a: number, b: number): string {
  return `For a sample of ${c.who}, the regression line ${m(eq(a, b))} predicts ${c.y} (${m("\\hat{y}")}, in ${c.yUnit}) from ${c.x} (${m("x")}, in ${c.xUnit}s).`;
}

function strengthWord(r: number): string {
  const a = Math.abs(r);
  return a >= 0.8 ? "strong" : a >= 0.5 ? "moderate" : "weak";
}

/** "30.2 - 1.75(6)" for substituting x into a line. */
const sub = (a: number, b: number, x: number | string) => `${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}(${x})`;

// ───────────── Lesson 5: Two-way tables ─────────────
const l5 = lessonTemplates("aps.l5", "aps-two-way-tables", [
  {
    skill: "Find a marginal relative frequency",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, colTotals, n, shown } = twoWayData(r);
      const j = r.int(0, c.cols.length - 1);
      return numQ({
        solution: [
          `A marginal relative frequency uses a total from the margin of the table: the ${c.cols[j]} column total, ${colTotals[j]}.`,
          `Divide by the table total: ${m(`\\frac{${colTotals[j]}}{${n}} \\approx ${fixed(colTotals[j] / n, 3)}`)}.`,
        ],
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. ${shown}What proportion of all ${c.who} surveyed are in the **${c.cols[j]}** category? Give a decimal rounded to three places.`,
        answer: fixed(colTotals[j] / n, 3),
        display: m(`\\frac{${colTotals[j]}}{${n}} \\approx ${fixed(colTotals[j] / n, 3)}`),
        tolerance: 0.0011,
      });
    },
  },
  {
    skill: "Find a joint relative frequency",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, cells, n, shown } = twoWayData(r);
      const i = r.int(0, 1);
      const j = r.int(0, c.cols.length - 1);
      return numQ({
        solution: [
          `"${c.rows[i]} and ${c.cols[j]}" is one cell of the table: ${cells[i][j]}.`,
          `A joint relative frequency divides a cell by the table total: ${m(`\\frac{${cells[i][j]}}{${n}} \\approx ${fixed(cells[i][j] / n, 3)}`)}.`,
        ],
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. ${shown}What proportion of all ${c.who} surveyed are **${c.rows[i]}** and **${c.cols[j]}**? Give a decimal rounded to three places.`,
        answer: fixed(cells[i][j] / n, 3),
        display: m(`\\frac{${cells[i][j]}}{${n}} \\approx ${fixed(cells[i][j] / n, 3)}`),
        tolerance: 0.0011,
      });
    },
  },
  {
    skill: "Find a conditional relative frequency (given a row)",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, cells, rowTotals, shown } = twoWayData(r);
      const i = r.int(0, 1);
      const j = r.int(0, c.cols.length - 1);
      return numQ({
        solution: [
          `"Among the ${c.rows[i]}" means look only at that row. Its total is ${rowTotals[i]}.`,
          `Of those, ${cells[i][j]} are ${c.cols[j]}: ${m(`\\frac{${cells[i][j]}}{${rowTotals[i]}} \\approx ${fixed(cells[i][j] / rowTotals[i], 3)}`)}.`,
        ],
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. ${shown}Among the **${c.rows[i]}**, what proportion are in the **${c.cols[j]}** category? Give a decimal rounded to three places.`,
        answer: fixed(cells[i][j] / rowTotals[i], 3),
        display: m(`\\frac{${cells[i][j]}}{${rowTotals[i]}} \\approx ${fixed(cells[i][j] / rowTotals[i], 3)}`),
        tolerance: 0.0011,
      });
    },
  },
  {
    skill: "Find a conditional relative frequency (given a column)",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, cells, colTotals, shown } = twoWayData(r);
      const i = r.int(0, 1);
      const j = r.int(0, c.cols.length - 1);
      return numQ({
        solution: [
          `"Of the ${c.who} in the ${c.cols[j]} category" means look only at that column. Its total is ${colTotals[j]}.`,
          `Of those, ${cells[i][j]} are ${c.rows[i]}: ${m(`\\frac{${cells[i][j]}}{${colTotals[j]}} \\approx ${fixed(cells[i][j] / colTotals[j], 3)}`)}.`,
        ],
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. ${shown}Of the ${c.who} in the **${c.cols[j]}** category, what proportion are **${c.rows[i]}**? Give a decimal rounded to three places.`,
        answer: fixed(cells[i][j] / colTotals[j], 3),
        display: m(`\\frac{${cells[i][j]}}{${colTotals[j]}} \\approx ${fixed(cells[i][j] / colTotals[j], 3)}`),
        tolerance: 0.0011,
      });
    },
  },
  {
    skill: "Find a missing count in a two-way table",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, cells } = twoWayData(r);
      const i = r.int(0, 1);
      const j = r.int(0, c.cols.length - 1);
      const full = twoWayTable(c.rows, c.cols, cells);
      // Replace exactly that cell's number with a question mark.
      const rowLine = [tx(c.rows[i]), ...cells[i], sum(cells[i])].join(" & ");
      const hidden = [tx(c.rows[i]), ...cells[i].map((v, k) => (k === j ? "?" : v)), sum(cells[i])].join(" & ");
      return numQ({
        solution: [
          `The cells in the ${c.rows[i]} row add to the row total, ${sum(cells[i])}.`,
          `Subtract the known cells: ${m(`${sum(cells[i])} - ${cells[i].filter((_, k) => k !== j).join(" - ")} = ${cells[i][j]}`)}.`,
        ],
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. One count is missing. ${full.replace(rowLine, hidden)}What is the missing count?`,
        answer: cells[i][j],
      });
    },
  },
  {
    skill: "Decide whether variables are associated",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(twoWayYesNo);
      const n1 = r.pick([40, 60, 80, 100, 120]);
      const n2 = r.pick([40, 60, 80, 100, 120]);
      const p1 = r.int(6, 15) * 0.05;
      const assoc = r.next() < 0.5;
      const p2 = assoc ? p1 + (p1 > 0.5 ? -0.2 : 0.2) : p1;
      const cells = [
        [Math.round(n1 * p1), n1 - Math.round(n1 * p1)],
        [Math.round(n2 * p2), n2 - Math.round(n2 * p2)],
      ];
      const yes = "Yes, because the proportion in the first column differs between the two groups";
      const no = "No, because the proportion in the first column is the same for both groups";
      return mcQ(r, {
        solution: [
          "Compare the proportion with each outcome within each group (conditional relative frequencies), not the counts.",
          `${c.rows[0]}: ${m(`\\frac{${cells[0][0]}}{${n1}} = ${fixed(cells[0][0] / n1, 2)}`)}. ${c.rows[1]}: ${m(`\\frac{${cells[1][0]}}{${n2}} = ${fixed(cells[1][0] / n2, 2)}`)}.`,
          assoc
            ? "The proportions differ, so knowing the group helps predict the outcome: there is an association."
            : "The proportions are equal, so knowing the group does not help predict the outcome: there is no association.",
        ],
        prompt: `A study of ${c.who} produced this table. ${twoWayTable(c.rows, [c.yes, c.no], cells)}Is there an association between group and outcome?`,
        correct: assoc ? yes : no,
        wrong: [assoc ? no : yes, "Yes, because the two groups have different counts in each cell", "No, because an association would require one variable to cause the other"],
      });
    },
  },
  {
    skill: "Choose the right denominator",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const { c, cells, rowTotals, colTotals, n, shown } = twoWayData(r);
      const i = r.int(0, 1);
      const j = r.int(0, c.cols.length - 1);
      const f = (a: number, b: number) => m(`\\frac{${a}}{${b}}`);
      return mcQ(r, {
        solution: [
          `"Of the ${c.rows[i]}" sets the group you divide by: the ${c.rows[i]} row total, ${rowTotals[i]}.`,
          `The numerator is the ${c.rows[i]} who are ${c.cols[j]}: ${cells[i][j]}. So the proportion is ${m(`\\frac{${cells[i][j]}}{${rowTotals[i]}}`)}.`,
        ],
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. ${shown}Which calculation gives the proportion of **${c.rows[i]}** who are in the **${c.cols[j]}** category?`,
        correct: f(cells[i][j], rowTotals[i]),
        wrong: [f(cells[i][j], colTotals[j]), f(cells[i][j], n), f(rowTotals[i], n)],
      });
    },
  },
  {
    skill: "Read a segmented bar graph percent",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, cells, rowTotals, shown } = twoWayData(r);
      const i = r.int(0, 1);
      const j = r.int(0, c.cols.length - 1);
      const p = (cells[i][j] / rowTotals[i]) * 100;
      return numQ({
        solution: [
          `Each bar of a segmented bar graph is one group and adds to 100%. The ${c.rows[i]} bar uses the row total, ${rowTotals[i]}.`,
          `The ${c.cols[j]} segment: ${m(`\\frac{${cells[i][j]}}{${rowTotals[i]}} \\approx ${fixed(p / 100, 3)}`)}, about ${fixed(p, 1)}%.`,
        ],
        prompt: `A segmented bar graph shows the distribution of ${c.colVar} for each group of ${c.who}, using this table. ${shown}What percent of the **${c.rows[i]}** bar is the **${c.cols[j]}** segment? Enter a number rounded to one decimal place, without the % sign.`,
        answer: fixed(p, 1),
        display: `${m(`\\frac{${cells[i][j]}}{${rowTotals[i]}}`)} ≈ ${fixed(p, 1)}%`,
        tolerance: 0.11,
      });
    },
  },
  {
    skill: "Compare conditional proportions",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, cells, rowTotals, shown } = twoWayData(r);
      const j = r.int(0, c.cols.length - 1);
      const p0 = cells[0][j] / rowTotals[0];
      const p1 = cells[1][j] / rowTotals[1];
      return numQ({
        solution: [
          `${c.rows[0]}: ${m(`\\frac{${cells[0][j]}}{${rowTotals[0]}} \\approx ${fixed(p0, 3)}`)}. ${c.rows[1]}: ${m(`\\frac{${cells[1][j]}}{${rowTotals[1]}} \\approx ${fixed(p1, 3)}`)}.`,
          `Difference: ${m(`${fixed(p0, 3)} - ${fixed(p1, 3)} = ${fixed(round(p0, 3) - round(p1, 3), 3)}`)}.`,
        ],
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. ${shown}Find the proportion of ${lc(c.rows[0])} in the **${c.cols[j]}** category minus the proportion of ${lc(c.rows[1])} in the **${c.cols[j]}** category. Round to three decimal places.`,
        answer: fixed(round(p0, 3) - round(p1, 3), 3),
        display: m(`${fixed(p0, 3)} - ${fixed(p1, 3)} = ${fixed(round(p0, 3) - round(p1, 3), 3)}`),
        tolerance: 0.0021,
      });
    },
  },
  {
    skill: "Find the expected count with no association",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const { c, rowTotals, colTotals, n, shown } = twoWayData(r);
      const i = r.int(0, 1);
      const j = r.int(0, c.cols.length - 1);
      const e = (rowTotals[i] * colTotals[j]) / n;
      return numQ({
        solution: [
          `With no association, every row would have the same proportion in ${c.cols[j]} as the whole table: ${m(`\\frac{${colTotals[j]}}{${n}}`)}.`,
          `Apply that to the ${rowTotals[i]} ${c.rows[i]}: ${m(`${rowTotals[i]} \\cdot \\frac{${colTotals[j]}}{${n}} \\approx ${fixed(e, 1)}`)}.`,
        ],
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. ${shown}If there were no association between ${c.rowVar} and ${c.colVar}, how many **${c.rows[i]}** would you expect in the **${c.cols[j]}** category, keeping the same totals? Round to one decimal place.`,
        answer: fixed(e, 1),
        display: m(`\\frac{${rowTotals[i]} \\cdot ${colTotals[j]}}{${n}} \\approx ${fixed(e, 1)}`),
        tolerance: 0.11,
      });
    },
  },
  {
    skill: "Justify an association with conditional proportions",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.pick(twoWayYesNo);
      const n1 = r.pick([50, 80, 100, 120, 150]);
      const n2 = r.pick([50, 80, 100, 120, 150]);
      const a = Math.round(n1 * r.int(40, 80) / 100);
      const b = Math.round(n2 * r.int(30, 70) / 100);
      const cells = [
        [a, n1 - a],
        [b, n2 - b],
      ];
      const pa = a / n1;
      const pb = b / n2;
      const close = Math.abs(pa - pb) < 0.05;
      return writtenQ({
        prompt: `A study of ${c.who} produced this table. ${twoWayTable(c.rows, [c.yes, c.no], cells)}Is there an association between group and outcome? Support your answer with appropriate calculations.`,
        model: `Among ${lc(c.rows[0])}: ${m(`${a}/${n1} \\approx ${fixed(pa, 3)}`)} ${lc(c.yes)}. Among ${lc(c.rows[1])}: ${m(`${b}/${n2} \\approx ${fixed(pb, 3)}`)} ${lc(c.yes)}. ${close ? "These proportions are very close, so there is little or no association in this sample." : `These proportions differ by about ${fixed(Math.abs(pa - pb), 2)}, so there is an association: knowing the group helps predict the outcome.`}`,
        rubric: "1 point: computes conditional proportions within each group (not counts or joint proportions). 1 point: conclusion that follows from comparing them, in context.",
      });
    },
  },
  {
    skill: "Explain the order of a conditional proportion",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const { c, cells, rowTotals, colTotals, shown } = twoWayData(r);
      const i = r.int(0, 1);
      const j = r.int(0, c.cols.length - 1);
      return writtenQ({
        prompt: `A survey of ${c.who} recorded ${c.rowVar} and ${c.colVar}. ${shown}Sam says the proportion of ${lc(c.rows[i])} who are in the ${c.cols[j]} category is the same as the proportion of the ${c.cols[j]} category who are ${lc(c.rows[i])}. Is Sam right? Calculate both and explain.`,
        model: `No. Among ${lc(c.rows[i])}: ${m(`${cells[i][j]}/${rowTotals[i]} \\approx ${fixed(cells[i][j] / rowTotals[i], 3)}`)}. Among the ${c.cols[j]} category: ${m(`${cells[i][j]}/${colTotals[j]} \\approx ${fixed(cells[i][j] / colTotals[j], 3)}`)}. Both use the same count, but they are out of different groups (different denominators), so they answer different questions.`,
        rubric: "1 point: both proportions correct. 1 point: explains that the denominators (the groups being described) differ.",
      });
    },
  },
]);

// ───────────── Lesson 6: Scatterplots and correlation ─────────────
const l6 = lessonTemplates("aps.l6", "aps-scatterplots-correlation", [
  {
    skill: "Identify the explanatory variable",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const ask = r.pick(["explanatory", "response"] as const);
      return mcQ(r, {
        solution: [
          "The explanatory variable is used to predict or explain; the response variable is the outcome being predicted.",
          `Here ${c.x} is used to predict ${c.y}, so ${c.x} is explanatory and ${c.y} is the response.`,
        ],
        prompt: `A researcher studies whether ${c.x} helps predict ${c.y} for ${c.who}. Which is the **${ask}** variable?`,
        correct: cap(ask === "explanatory" ? c.x : c.y),
        wrong: [cap(ask === "explanatory" ? c.y : c.x), "Either one; it does not matter", `The number of ${c.who}`],
      });
    },
  },
  {
    skill: "Identify the direction of an association",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const { c, x, y } = biData(r, 7);
      return mcQ(r, {
        solution: [
          `As ${c.x} goes from ${x[0]} to ${x[x.length - 1]}, ${c.y} tends to go from about ${fixed(y[0], c.dp)} to about ${fixed(y[y.length - 1], c.dp)}.`,
          c.b > 0
            ? "Larger values of one variable go with larger values of the other: a positive association."
            : "Larger values of one variable go with smaller values of the other: a negative association.",
        ],
        prompt: `The table shows data for ${x.length} ${c.who}. ${dataTable(c, x, y)}Which best describes the association between ${c.x} and ${c.y}?`,
        correct: c.b > 0 ? "Positive" : "Negative",
        wrong: [c.b > 0 ? "Negative" : "Positive", "No association", "Positive for small values, then negative"],
      });
    },
  },
  {
    skill: "Calculate the correlation",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, x, y } = biData(r, r.int(5, 6));
      const rr = correlation(x, y);
      return numQ({
        solution: [
          "Enter the explanatory values in one list and the response values in another, then run linear regression (with diagnostics on) or a correlation command.",
          `${m(`r \\approx ${fixed(rr, 3)}`)}: a ${strengthWord(rr)}, ${rr > 0 ? "positive" : "negative"} linear association.`,
        ],
        prompt: `Use technology to find the correlation between ${c.x} and ${c.y} for these ${c.who}. ${dataTable(c, x, y)}Round to three decimal places.`,
        answer: fixed(rr, 3),
        display: m(`r \\approx ${fixed(rr, 3)}`),
        tolerance: 0.0021,
      });
    },
  },
  {
    skill: "Describe a correlation in words",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const sign = r.sign();
      const band = r.pick([
        [10, 40],
        [55, 75],
        [85, 98],
      ]);
      const rv = (sign * r.int(band[0], band[1])) / 100;
      const dir = rv > 0 ? "positive" : "negative";
      const other = rv > 0 ? "negative" : "positive";
      const s = strengthWord(rv);
      const words = ["strong", "moderate", "weak"].filter((w) => w !== s);
      return mcQ(r, {
        solution: [
          `The sign of ${m("r")} gives the direction: ${dir}.`,
          `The size of ${m("|r|")} gives the strength: ${m(`|r| = ${fixed(Math.abs(rv), 2)}`)} is ${s} (roughly: above 0.8 strong, 0.5 to 0.8 moderate, below 0.5 weak).`,
        ],
        prompt: `A scatterplot shows a linear pattern with correlation ${m(`r = ${fixed(rv, 2)}`)}. Which description fits best?`,
        correct: `${cap(s)}, ${dir} linear association`,
        wrong: [`${cap(s)}, ${other} linear association`, `${cap(words[0])}, ${dir} linear association`, `${cap(words[1])}, ${other} linear association`],
      });
    },
  },
  {
    skill: "Effect of changing units on r",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const flip = r.next() < 0.4;
      // Signs follow real life: more training goes with lower race times; thicker trunks go with taller trees.
      const rv = ((flip ? -1 : 1) * r.int(30, 97)) / 100;
      return numQ({
        solution: [
          flip
            ? `${m("60 - \\text{time}")} reverses the order of the race times: faster runners now have larger values. That flips the direction, so ${m("r")} changes sign: ${m(fixed(-rv, 2))}.`
            : `Changing units multiplies every value by a positive constant. The points keep the same pattern, so ${m("r")} does not change: ${m(fixed(rv, 2))}.`,
        ],
        prompt: flip
          ? `For a group of runners, the correlation between training miles per week and race time (in minutes) is ${m(`r = ${fixed(rv, 2)}`)}. Race times are rewritten as "minutes under 60," computed as ${m("60 - \\text{time}")}. What is the correlation between training miles and minutes under 60?`
          : `For a group of trees, the correlation between trunk diameter (in inches) and height (in feet) is ${m(`r = ${fixed(rv, 2)}`)}. Diameters are converted to centimeters and heights to meters. What is the new correlation?`,
        answer: fixed(flip ? -rv : rv, 2),
        tolerance: 0.001,
      });
    },
  },
  {
    skill: "Pick the strongest correlation",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const mags = r.shuffle([15, 25, 35, 45, 55, 65, 75, 85]).slice(0, 3);
      const top = r.int(88, 97);
      const vals = [top, ...mags].map((v) => (r.sign() * v) / 100);
      return mcQ(r, {
        solution: [
          "Strength depends on how close r is to -1 or 1, so compare absolute values. The sign only gives direction.",
          `The largest absolute value is ${m(`|${fixed(vals[0], 2)}| = ${fixed(Math.abs(vals[0]), 2)}`)}.`,
        ],
        prompt: "Which correlation shows the strongest linear relationship?",
        correct: m(`r = ${fixed(vals[0], 2)}`),
        wrong: vals.slice(1).map((v) => m(`r = ${fixed(v, 2)}`)),
      });
    },
  },
  {
    skill: "Correlation and causation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const l = r.pick(lurking);
      return mcQ(r, {
        solution: [
          "These are observational data, so they show an association, not cause and effect. Only a well-designed experiment can show causation.",
          `A lurking variable could explain the pattern: ${l.lurk}.`,
        ],
        prompt: `A study finds a strong positive correlation: "${l.claim}" Does this show that one variable causes the other?`,
        correct: `No. A lurking variable could explain it: ${l.lurk}.`,
        wrong: [
          "Yes. A strong correlation shows that one variable causes the other.",
          "Yes, as long as the correlation is greater than 0.8.",
          "No, because the correlation is positive. Only negative correlations show causation.",
        ],
      });
    },
  },
  {
    skill: "Switch the variables",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const rv = (Math.sign(c.b) * r.int(40, 97)) / 100;
      return numQ({
        solution: [
          `The formula for ${m("r")} treats ${m("x")} and ${m("y")} the same way, so switching the axes does not change it: ${m(fixed(rv, 2))}.`,
        ],
        prompt: `For a sample of ${c.who}, the correlation between ${c.x} (as ${m("x")}) and ${c.y} (as ${m("y")}) is ${m(`r = ${fixed(rv, 2)}`)}. If you make a new scatterplot with ${c.y} on the horizontal axis and ${c.x} on the vertical axis, what is the correlation?`,
        answer: fixed(rv, 2),
        tolerance: 0.001,
      });
    },
  },
  {
    skill: "Know the properties of r",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const truths = [
        "The correlation has no units.",
        "The correlation is always between -1 and 1.",
        "Switching the explanatory and response variables does not change the correlation.",
        "The correlation can be strongly affected by a single outlier.",
        "A correlation near 0 can occur even when there is a strong curved relationship.",
      ];
      const lies = [
        "A correlation of -0.9 shows a weaker relationship than a correlation of 0.5.",
        "A correlation near 1 proves that the relationship is linear.",
        "Changing the units of measurement changes the correlation.",
        "The correlation is measured in the units of the response variable.",
        "A strong correlation shows that one variable causes the other.",
        "The correlation is not affected by outliers.",
      ];
      return mcQ(r, {
        solution: [
          "Key facts: r has no units, is always between -1 and 1, does not change when you switch x and y or change units, is strongly affected by outliers, and measures only linear association. Correlation alone never shows causation.",
          "Check each choice against these facts; only one agrees with all of them.",
        ],
        prompt: "Which statement about the correlation coefficient is true?",
        correct: r.pick(truths),
        wrong: r.shuffle(lies).slice(0, 3),
      });
    },
  },
  {
    skill: "Effect of an outlier on r",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const rv = (Math.sign(c.b) * r.int(80, 95)) / 100;
      return mcQ(r, {
        solution: [
          "The correlation measures how tightly the points follow a line.",
          "A point far from the linear pattern adds scatter around the line, so the association looks weaker and r moves closer to 0.",
        ],
        prompt: `For a sample of ${c.who}, the correlation between ${c.x} and ${c.y} is ${m(`r = ${fixed(rv, 2)}`)}. One more point is added. Its ${c.x} is near the middle of the data, but its ${c.y} is far from the linear pattern of the other points. What happens to the correlation?`,
        correct: "It moves closer to 0",
        wrong: ["It moves closer to -1 or 1", "It stays exactly the same", "It changes sign"],
      });
    },
  },
  {
    skill: "Describe a scatterplot in context",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const { c, x, y } = biData(r, 8);
      const rv = correlation(x, y);
      return writtenQ({
        prompt: `The table shows ${c.x} and ${c.y} for ${x.length} ${c.who}. The correlation is ${m(`r = ${fixed(rv, 2)}`)}. ${dataTable(c, x, y)}Make a scatterplot and describe the relationship.`,
        model: `There is a ${strengthWord(rv)}, ${rv > 0 ? "positive" : "negative"}, linear relationship between ${c.x} and ${c.y}: ${c.who} with greater ${c.x} tend to have ${rv > 0 ? "higher" : "lower"} ${c.y}. There are no obvious outliers (answers may note any point that falls off the pattern).`,
        rubric: "2 points: direction, form, strength and unusual features, in context. 1 point: three of the four, or all four without context. 0 points: otherwise.",
        points: 2,
      });
    },
  },
  {
    skill: "Explain why correlation is not causation",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const l = r.pick(lurking);
      return writtenQ({
        prompt: `A news headline reads: "${l.claim}" The reporter concludes that changing one variable would change the other. Explain why this conclusion is not justified, and name a possible lurking variable.`,
        model: `The data show an association, not causation; they come from an observational study, not an experiment. A lurking variable could explain the pattern: ${l.lurk}.`,
        rubric: "1 point: says association or correlation does not show causation (or that this is not an experiment). 1 point: names a plausible lurking variable and explains how it affects both variables.",
      });
    },
  },
]);

// ───────────── Lesson 7: Least-squares regression ─────────────
const l7 = lessonTemplates("aps.l7", "aps-least-squares-regression", [
  {
    skill: "Make a prediction",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const x = r.int(c.xRange[0], c.xRange[1]);
      const yhat = round(a + b * x, 4);
      return numQ({
        solution: [
          `Substitute ${m(`x = ${x}`)} into the line: ${m(`\\hat{y} = ${sub(a, b, x)} = ${yhat}`)}.`,
        ],
        prompt: `${lineIntro(c, a, b)} Predict the ${c.y} when ${c.x} is ${x} ${c.xUnit}s.`,
        answer: yhat,
        display: m(`${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}(${x}) = ${yhat}`),
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Calculate a residual",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const x = r.int(c.xRange[0], c.xRange[1]);
      const yhat = a + b * x;
      let y = clampY(c, yhat + c.noise * z(r));
      if (Math.abs(y - yhat) < 1e-9) y = clampY(c, y + c.noise);
      const res = round(y - yhat, 4);
      return numQ({
        solution: [
          `Predicted value: ${m(`\\hat{y} = ${sub(a, b, x)} = ${round(yhat, 4)}`)}.`,
          `Residual = actual − predicted: ${m(`${fixed(y, c.dp)} - ${paren(round(yhat, 4))} = ${res}`)}.`,
        ],
        prompt: `${lineIntro(c, a, b)} One of the ${c.who} has ${c.x} ${x} and actual ${c.y} ${fixed(y, c.dp)}. Find the residual.`,
        answer: res,
        display: m(`${fixed(y, c.dp)} - ${round(yhat, 4)} = ${res}`),
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Interpret the slope",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const dir = b > 0 ? "increases" : "decreases";
      const B = Math.abs(b);
      return mcQ(r, {
        solution: [
          `The slope ${m(`b = ${b}`)} is the change in predicted ${c.y} for each 1-${c.xUnit} increase in ${c.x}.`,
          `Say "predicted," because actual values vary around the line. Since ${m("b")} is ${b > 0 ? "positive" : "negative"}, the prediction ${dir}.`,
        ],
        prompt: `${lineIntro(c, a, b)} Which is the correct interpretation of the slope?`,
        correct: `For each additional ${c.xUnit} of ${c.x}, the predicted ${c.y} ${dir} by about ${B} ${c.yUnit}.`,
        wrong: [
          `For each additional ${c.xUnit} of ${c.x}, the actual ${c.y} ${dir} by exactly ${B} ${c.yUnit}.`,
          `For each additional ${B} ${c.xUnit}s of ${c.x}, the predicted ${c.y} ${dir} by 1 ${one(c.yUnit)}.`,
          `When ${c.x} is 0, the predicted ${c.y} is ${B} ${c.yUnit}.`,
        ],
      });
    },
  },
  {
    skill: "Interpret the y-intercept",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      return mcQ(r, {
        solution: [
          `The y-intercept ${m(`a = ${a}`)} is the predicted ${c.y} when ${m("x = 0")}.`,
          `Here ${m("x = 0")} means ${c.zeroMeaning}.${c.zeroMakesSense ? "" : " That is outside the data, so the intercept has no practical meaning even though it is correctly interpreted."}`,
        ],
        prompt: `${lineIntro(c, a, b)} Which is the correct interpretation of the y-intercept?`,
        correct: `The predicted ${c.y} for ${c.zeroMeaning} is ${a} ${c.yUnit}.`,
        wrong: [
          `For each additional ${c.xUnit} of ${c.x}, the predicted ${c.y} changes by ${a} ${c.yUnit}.`,
          `Every one of the ${c.who} has a ${c.y} of at least ${a} ${c.yUnit}.`,
          `The predicted ${c.x} when ${c.y} is 0 is ${a} ${c.xUnit}s.`,
        ],
      });
    },
  },
  {
    skill: "Find the slope from summary statistics",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const rv = (Math.sign(c.b) * r.int(60, 97)) / 100;
      const sx = round(((c.xRange[1] - c.xRange[0]) / 4) * (1 + r.int(-20, 20) / 100), 1);
      const sy = round((Math.abs(c.b) * sx) / Math.abs(rv), c.dp === 2 ? 2 : 1);
      const b = (rv * sy) / sx;
      return numQ({
        solution: [
          `${m("b = r \\frac{s_y}{s_x}")}.`,
          `${m(`b = ${fixed(rv, 2)} \\cdot \\frac{${sy}}{${sx}} \\approx ${fixed(b, 3)}`)}.`,
        ],
        prompt: `For a sample of ${c.who}, ${c.x} has standard deviation ${m(`s_x = ${sx}`)}, ${c.y} has standard deviation ${m(`s_y = ${sy}`)}, and the correlation is ${m(`r = ${fixed(rv, 2)}`)}. Find the slope of the least-squares regression line for predicting ${c.y} from ${c.x}. Round to three decimal places.`,
        answer: fixed(b, 3),
        display: m(`b = ${fixed(rv, 2)} \\cdot \\frac{${sy}}{${sx}} \\approx ${fixed(b, 3)}`),
        tolerance: 0.006,
      });
    },
  },
  {
    skill: "Find the intercept from the means",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { b } = lineFor(r, c);
      const xbar = round((c.xRange[0] + c.xRange[1]) / 2 + r.int(-2, 2), 1);
      const ybar = round(c.a + c.b * xbar + c.noise * z(r) * 0.3, c.dp === 2 ? 2 : 1);
      const a = round(ybar - b * xbar, 4);
      return numQ({
        solution: [
          `The least-squares line passes through ${m("(\\bar{x}, \\bar{y})")}, so ${m("a = \\bar{y} - b\\bar{x}")}.`,
          `${m(`a = ${ybar} - (${b})(${xbar}) = ${a}`)}.`,
        ],
        prompt: `For a sample of ${c.who}, the mean ${c.x} is ${m(`\\bar{x} = ${xbar}`)} and the mean ${c.y} is ${m(`\\bar{y} = ${ybar}`)}. The least-squares line for predicting ${c.y} from ${c.x} has slope ${m(`b = ${b}`)}. Find the y-intercept.`,
        answer: a,
        display: m(`a = ${ybar} - (${b})(${xbar}) = ${a}`),
        tolerance: 0.02,
      });
    },
  },
  {
    skill: "Use the point of averages",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const xbar = round((c.xRange[0] + c.xRange[1]) / 2 + r.int(-2, 2), 1);
      const ybar = round(a + b * xbar, 4);
      return numQ({
        solution: [
          `The least-squares line always passes through ${m("(\\bar{x}, \\bar{y})")}.`,
          `So ${m(`\\bar{y} = ${sub(a, b, xbar)} = ${ybar}`)}.`,
        ],
        prompt: `${lineIntro(c, a, b)} It is the least-squares line, and the mean ${c.x} is ${m(`\\bar{x} = ${xbar}`)}. What is the mean ${c.y}, ${m("\\bar{y}")}?`,
        answer: ybar,
        display: `The least-squares line passes through ${m("(\\bar{x}, \\bar{y})")}, so ${m(`\\bar{y} = ${ybar}`)}.`,
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Calculate the least-squares slope from data",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const { c, x, y } = biData(r, r.int(5, 6));
      const { b } = lsrl(x, y);
      return numQ({
        solution: [
          "Enter the data in two lists and run linear regression (a + bx).",
          `By formula: ${m(`r \\approx ${fixed(correlation(x, y), 3)}`)}, ${m(`s_x \\approx ${fixed(sd(x), 3)}`)}, ${m(`s_y \\approx ${fixed(sd(y), 3)}`)}, so ${m(`b = r\\frac{s_y}{s_x} \\approx ${fixed(b, 3)}`)}.`,
        ],
        prompt: `Use technology to find the least-squares regression line for predicting ${c.y} from ${c.x}. ${dataTable(c, x, y)}What is the slope? Round to three decimal places.`,
        answer: fixed(b, 3),
        display: m(`b \\approx ${fixed(b, 3)}`),
        tolerance: 0.006,
      });
    },
  },
  {
    skill: "Recognize extrapolation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const [lo, hi] = c.xRange;
      const inside = r.shuffle([0.2, 0.4, 0.6, 0.8].map((t) => Math.round(lo + t * (hi - lo)))).slice(0, 3);
      const outside = hi + (hi - lo);
      return mcQ(r, {
        solution: [
          `The line was fit to ${c.x} values from ${lo} to ${hi}. Predictions inside that range are interpolation.`,
          `${outside} is far outside the data. Predicting there is extrapolation: the pattern may not continue.`,
        ],
        prompt: `${lineIntro(c, a, b)} The data had ${c.x} values from ${lo} to ${hi} ${c.xUnit}s. For which ${c.x} is a prediction least reliable?`,
        correct: `${outside} ${c.xUnit}s`,
        wrong: [...new Set(inside)].map((v) => `${v} ${c.xUnit}s`),
      });
    },
  },
  {
    skill: "Find a change in prediction",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const k = r.int(2, 10);
      const d = round(b * k, 4);
      return numQ({
        solution: [
          `Each 1-${c.xUnit} increase changes the prediction by the slope, ${m(b)}.`,
          `For ${k}: ${m(`${k}(${b}) = ${d}`)}.`,
        ],
        prompt: `${lineIntro(c, a, b)} By how much does the predicted ${c.y} change when ${c.x} increases by ${k} ${c.xUnit}s? (Use a negative number for a decrease.)`,
        answer: d,
        display: m(`${k}(${b}) = ${d}`),
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Interpret the sign of a residual",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const pos = r.next() < 0.5;
      const e = round((pos ? 1 : -1) * c.noise * r.int(5, 20) / 10, c.dp === 2 ? 2 : 1);
      return mcQ(r, {
        solution: [
          "Residual = actual − predicted.",
          pos
            ? `A positive residual means actual is greater than predicted: the point is above the line by ${Math.abs(e)} ${c.yUnit}.`
            : `A negative residual means actual is less than predicted: the point is below the line by ${Math.abs(e)} ${c.yUnit}.`,
        ],
        prompt: `A regression line predicts ${c.y} from ${c.x} for a sample of ${c.who}. One of them has a residual of ${m(e)} ${c.yUnit}. What does this mean?`,
        correct: pos
          ? `The actual ${c.y} is ${Math.abs(e)} ${c.yUnit} more than predicted (the line underpredicted).`
          : `The actual ${c.y} is ${Math.abs(e)} ${c.yUnit} less than predicted (the line overpredicted).`,
        wrong: [
          pos
            ? `The actual ${c.y} is ${Math.abs(e)} ${c.yUnit} less than predicted (the line overpredicted).`
            : `The actual ${c.y} is ${Math.abs(e)} ${c.yUnit} more than predicted (the line underpredicted).`,
          `The slope of the line is ${e}.`,
          `The point is ${Math.abs(e)} ${c.xUnit}s to the ${pos ? "right" : "left"} of the line.`,
        ],
      });
    },
  },
  {
    skill: "Interpret slope and intercept in context",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      return writtenQ({
        prompt: `${lineIntro(c, a, b)} Interpret the slope and the y-intercept in context. Does the y-intercept have a reasonable meaning here?`,
        model: `Slope: for each additional ${c.xUnit} of ${c.x}, the predicted ${c.y} ${b > 0 ? "increases" : "decreases"} by about ${Math.abs(b)} ${c.yUnit}. Intercept: the predicted ${c.y} for ${c.zeroMeaning} is ${a} ${c.yUnit}. ${c.zeroMakesSense ? "This is a reasonable value to talk about, although it may be outside the range of the data." : "This is not meaningful: an x-value of 0 is impossible or far outside the data, so the intercept only anchors the line."}`,
        rubric: "1 point: slope interpreted with \"predicted,\" the correct direction and amount, and context. 1 point: intercept interpreted in context with a sensible judgment about whether it is meaningful.",
      });
    },
  },
  {
    skill: "Calculate and interpret a residual",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const x = r.int(c.xRange[0], c.xRange[1]);
      const yhat = round(a + b * x, 4);
      const y = clampY(c, yhat + c.noise * (r.int(8, 20) / 10) * r.sign());
      const res = round(y - yhat, 4);
      return writtenQ({
        prompt: `${lineIntro(c, a, b)} One of the ${c.who} has ${c.x} ${x} and actual ${c.y} ${fixed(y, c.dp)}. Calculate the residual and interpret it in context.`,
        model: `Predicted: ${m(`\\hat{y} = ${yhat}`)}. Residual: ${m(`${fixed(y, c.dp)} - ${yhat} = ${res}`)}. The actual ${c.y} is ${Math.abs(res)} ${c.yUnit} ${res > 0 ? "more" : "less"} than the line predicts for ${c.x} ${x}.`,
        rubric: "1 point: correct predicted value and residual (actual minus predicted). 1 point: interpretation states the direction (above or below the prediction), size and context.",
      });
    },
  },
]);

// ───────────── Lesson 8: Residuals and fit ─────────────
const l8 = lessonTemplates("aps.l8", "aps-residuals-fit", [
  {
    skill: "Find r-squared from r",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const rv = (r.sign() * r.int(30, 98)) / 100;
      return numQ({
        solution: [
          `${m(`r^2 = (${fixed(rv, 2)})^2 = ${fixed(rv * rv, 4)}`)}. Squaring removes the sign.`,
        ],
        prompt: `The correlation between two variables is ${m(`r = ${fixed(rv, 2)}`)}. Find the coefficient of determination ${m("r^2")}. Round to four decimal places.`,
        answer: fixed(rv * rv, 4),
        tolerance: 0.0006,
      });
    },
  },
  {
    skill: "Find r from r-squared and the slope",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const r2 = r.int(40, 96) / 100;
      const rv = Math.sign(b) * Math.sqrt(r2);
      return numQ({
        solution: [
          `${m("r = \\pm\\sqrt{r^2}")}: ${m(`\\sqrt{${fixed(r2, 2)}} \\approx ${fixed(Math.sqrt(r2), 3)}`)}.`,
          `${m("r")} has the same sign as the slope. The slope is ${b < 0 ? "negative" : "positive"}, so ${m(`r \\approx ${fixed(rv, 3)}`)}.`,
        ],
        prompt: `${lineIntro(c, a, b)} The coefficient of determination is ${m(`r^2 = ${fixed(r2, 2)}`)}. What is the correlation ${m("r")}? Round to three decimal places.`,
        answer: fixed(rv, 3),
        display: m(`r = ${b < 0 ? "-" : ""}\\sqrt{${fixed(r2, 2)}} \\approx ${fixed(rv, 3)}`),
        tolerance: 0.0015,
      });
    },
  },
  {
    skill: "Interpret r-squared",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const p = r.int(40, 95);
      return mcQ(r, {
        solution: [
          `${m("r^2")} is the fraction of the variation in the response that is explained by the linear model with the explanatory variable.`,
          `Here the response is ${c.y} and the explanatory variable is ${c.x}, so ${p}% of the variation in ${c.y} is explained.`,
        ],
        prompt: `A least-squares line predicting ${c.y} from ${c.x} for ${c.who} has ${m(`r^2 = ${fixed(p / 100, 2)}`)}. Which is the correct interpretation?`,
        correct: `About ${p}% of the variation in ${c.y} is explained by the linear model with ${c.x}.`,
        wrong: [
          `About ${p}% of the variation in ${c.x} is caused by ${c.y}.`,
          `About ${p}% of the points lie on the regression line.`,
          `Predictions from the line are correct about ${p}% of the time.`,
        ],
      });
    },
  },
  {
    skill: "Interpret the standard deviation of the residuals",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const s = round(c.noise * r.int(8, 15) / 10, c.dp === 2 ? 2 : 1);
      return mcQ(r, {
        solution: [
          `${m("s")} is the typical size of a residual: how far actual values usually are from the line's predictions, in the units of the response.`,
        ],
        prompt: `A least-squares line predicting ${c.y} from ${c.x} for ${c.who} has ${m(`s = ${s}`)}. Which is the correct interpretation?`,
        correct: `The actual ${c.y} values typically differ from the predicted values by about ${s} ${c.yUnit}.`,
        wrong: [
          `The ${c.y} values typically differ from their mean by about ${s} ${c.yUnit}.`,
          `For each additional ${c.xUnit} of ${c.x}, the predicted ${c.y} changes by about ${s} ${c.yUnit}.`,
          `About ${s}% of the variation in ${c.y} is not explained by the line.`,
        ],
      });
    },
  },
  {
    skill: "Judge a linear model from residuals",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const n = 8;
      const xs = Array.from({ length: n }, (_, i) => 2 * (i + 1));
      const curved = r.next() < 0.5;
      const k = r.int(2, 5) / 10;
      const raw = xs.map((x) => (curved ? k * (x - 9) ** 2 : 0) + z(r) * (curved ? 0.3 : 2));
      const res = lsResiduals(xs, raw).map((v) => fixed(v, 1));
      const table = `\\[\\begin{array}{l|${"c".repeat(n)}} x & ${xs.join(" & ")} \\\\ \\hline \\text{Residual} & ${res.join(" & ")} \\end{array}\\]`;
      const yes = "Yes, because the residuals show no pattern; they are scattered randomly around 0";
      const no = "No, because the residuals show a curved pattern";
      return mcQ(r, {
        solution: [
          "Judge a residual plot by its pattern, not by the size of r or the signs of the residuals.",
          curved
            ? "The residuals are positive at both ends and negative in the middle: a curved pattern. A curved model would fit better."
            : "The positive and negative residuals are mixed with no trend or curve, so a line is appropriate.",
        ],
        prompt: `The residuals from a least-squares line are listed in order of ${m("x")}. The correlation is ${m(`r = ${fixed(r.int(85, 97) / 100, 2)}`)}. ${table}Is a linear model appropriate?`,
        correct: curved ? no : yes,
        wrong: [curved ? yes : no, "Yes, because the correlation is close to 1", "No, because some of the residuals are negative"],
      });
    },
  },
  {
    skill: "Find an actual value from a residual",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const x = r.int(c.xRange[0], c.xRange[1]);
      const yhat = round(a + b * x, 4);
      const e0 = round(c.noise * z(r), c.dp === 2 ? 2 : 1) || round(c.noise / 2, 1);
      // Flip the residual if it would make the actual value impossible (negative or over a cap).
      const e = yhat + e0 < 0 || yhat + e0 > (c.yMax ?? Infinity) ? -e0 : e0;
      const y = round(yhat + e, 4);
      return numQ({
        solution: [
          `Predicted value: ${m(`\\hat{y} = ${sub(a, b, x)} = ${yhat}`)}.`,
          `Residual = actual − predicted, so actual = predicted + residual: ${m(`${yhat} + (${e}) = ${y}`)}.`,
        ],
        prompt: `${lineIntro(c, a, b)} One of the ${c.who} has ${c.x} ${x} and a residual of ${m(e)}. What is its actual ${c.y}?`,
        answer: y,
        display: m(`\\hat{y} + \\text{residual} = ${yhat} + (${e}) = ${y}`),
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Classify an unusual point",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      // Increasing contexts only, so a point far to the right still has a realistic (positive) y-value.
      const { c, x, y } = biData(r, 7, r.pick(bivariate.filter((v) => v.b > 0 && v.yMax === undefined)));
      const { a, b } = lsrl(x, y);
      const [lo, hi] = c.xRange;
      const kind = r.pick(["leverage", "outlier", "both"] as const);
      const px = kind === "outlier" ? Math.round(mean(x)) : Math.round(hi + 0.75 * (hi - lo));
      const onLine = a + b * px;
      // Off the line by 6 noise units, downward only when that keeps the value positive.
      const off = 6 * c.noise * (r.next() < 0.5 && onLine - 6 * c.noise > 0 ? -1 : 1);
      const py = round(kind === "leverage" ? onLine : onLine + off, c.dp);
      const choices = {
        leverage: "A high-leverage point, but not an outlier",
        outlier: "An outlier, but not a high-leverage point",
        both: "Both an outlier and a high-leverage point",
      };
      return mcQ(r, {
        solution: [
          `High leverage: is ${c.x} far from the others? The data run from ${Math.min(...x)} to ${Math.max(...x)}; the new value is ${px}, ${kind === "outlier" ? "near the middle" : "far beyond them"}.`,
          `Outlier: is ${c.y} far from the line's prediction? ${m(`\\hat{y} = ${sub(round(a, 2), round(b, 3), px)} \\approx ${fixed(onLine, 2)}`)}, and the actual value is ${fixed(py, c.dp)}${kind === "leverage" ? ", right on the line" : `, a residual of about ${fixed(py - onLine, 2)}, much larger than any other point's`}.`,
        ],
        prompt: `Here are data for ${x.length} ${c.who}. ${dataTable(c, x, y)}A new point is added with ${c.x} ${px} and ${c.y} ${fixed(py, c.dp)}. The original least-squares line is ${m(eq(round(a, 2), round(b, 3)))}. How would you classify the new point?`,
        correct: choices[kind],
        wrong: [...Object.values(choices).filter((v) => v !== choices[kind]), "Neither an outlier nor a high-leverage point"],
      });
    },
  },
  {
    skill: "Use the fact that residuals sum to zero",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const res = Array.from({ length: 5 }, () => round(r.int(-40, 40) / 10, 1));
      const last = round(-sum(res), 1);
      return numQ({
        solution: [
          "The residuals from a least-squares line always add to 0.",
          `The five residuals add to ${m(fixed(sum(res), 1))}, so the sixth is ${m(fixed(last, 1))}.`,
        ],
        prompt: `A least-squares line is fit to 6 points. Five of the residuals are ${m(res.join(",\\ "))}. What is the sixth residual?`,
        answer: last,
        display: `Least-squares residuals sum to 0, so the sixth residual is ${m(last)}.`,
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Find the point with the largest residual",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(bivariate);
      const { a, b } = lineFor(r, c);
      const n = 6;
      const { x } = biData(r, n, c);
      const y = x.map((v) => clampY(c, a + b * v + c.noise * 0.5 * z(r)));
      const big = r.int(0, n - 1);
      // Push one point well off the line, in whichever direction keeps it realistic.
      const up = y[big] + 4 * c.noise;
      const down = y[big] - 4 * c.noise;
      y[big] = clampY(c, r.next() < 0.5 && down >= 0 ? down : up <= (c.yMax ?? Infinity) ? up : down);
      const abs = x.map((v, i) => Math.abs(y[i] - (a + b * v)));
      const top = abs.indexOf(Math.max(...abs));
      const label = (i: number) => `The point with ${c.x} ${x[i]}`;
      return mcQ(r, {
        solution: [
          `Residual = actual − predicted for each point: ${m(x.map((v, i) => fixed(y[i] - (a + b * v), 2)).join(",\\ "))}.`,
          `The largest in absolute value is ${m(fixed(y[top] - (a + b * x[top]), 2))}, at ${c.x} ${x[top]}.`,
        ],
        prompt: `${lineIntro(c, a, b)} ${dataTable(c, x, y)}Which point has the residual with the largest absolute value?`,
        correct: label(top),
        wrong: r.shuffle(x.map((_, i) => i).filter((i) => i !== top)).slice(0, 3).map(label),
      });
    },
  },
  {
    skill: "Find r-squared from sums of squares",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const sst = r.int(20, 90) * 100;
      const frac = r.int(5, 50) / 100;
      const sse = Math.round(sst * frac);
      const r2 = 1 - sse / sst;
      return numQ({
        solution: [
          `${m("\\frac{SSE}{SST}")} is the fraction of the variation in ${m("y")} left unexplained by the line: ${m(`\\frac{${sse}}{${sst}} \\approx ${fixed(sse / sst, 3)}`)}.`,
          `${m(`r^2 = 1 - ${fixed(sse / sst, 3)} = ${fixed(r2, 3)}`)}.`,
        ],
        prompt: `For a data set, the total sum of squared deviations of ${m("y")} from ${m("\\bar{y}")} is ${sst}. The sum of squared residuals from the least-squares line is ${sse}. Find ${m("r^2")}. Round to three decimal places.`,
        answer: fixed(r2, 3),
        display: m(`r^2 = 1 - \\frac{${sse}}{${sst}} \\approx ${fixed(r2, 3)}`),
        tolerance: 0.0011,
      });
    },
  },
  {
    skill: "Find the unexplained variation",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(bivariate);
      const rv = (Math.sign(c.b) * r.int(50, 95)) / 100;
      const u = round((1 - rv * rv) * 100, 2);
      return numQ({
        solution: [
          `${m(`r^2 = (${fixed(rv, 2)})^2 = ${fixed(rv * rv, 4)}`)}: that fraction of the variation is explained.`,
          `Unexplained: ${m(`1 - ${fixed(rv * rv, 4)} = ${fixed(1 - rv * rv, 4)}`)}, which is ${u}%.`,
        ],
        prompt: `For ${c.who}, the correlation between ${c.x} and ${c.y} is ${m(`r = ${fixed(rv, 2)}`)}. What percent of the variation in ${c.y} is **not** explained by the linear model? Enter a number without the % sign.`,
        answer: u,
        display: m(`(1 - (${fixed(rv, 2)})^2) \\cdot 100 = ${u}`),
        tolerance: 0.011,
      });
    },
  },
  {
    skill: "Assess a linear model",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const xs = [1, 2, 3, 4, 5, 6, 7, 8];
      const k = r.int(3, 8) / 10;
      const raw = xs.map((x) => k * (x - 4.5) ** 2);
      const avg = mean(raw);
      const res = raw.map((v) => fixed(v - avg, 1));
      const rv = r.int(90, 98) / 100;
      return writtenQ({
        prompt: `A scientist fits a least-squares line to the growth of a bacteria culture (hours ${m("x")} versus population ${m("y")}) and gets ${m(`r = ${fixed(rv, 2)}`)}. The residuals, in order of ${m("x")}, are ${m(res.join(",\\ "))}. The scientist says, "With \\(r\\) this high, a line is a great model." Do you agree? Explain.`,
        model: `No. Even though ${m(`r = ${fixed(rv, 2)}`)} is high, the residuals go from positive to negative and back to positive: a clear curved (U-shaped) pattern. A linear model is not appropriate; a curved model (for example, exponential) would fit better.`,
        rubric: "1 point: disagrees because of the curved pattern in the residuals. 1 point: explains that a high r does not guarantee a linear form, or suggests a curved model.",
      });
    },
  },
  {
    skill: "Interpret r-squared and s in context",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.pick(bivariate);
      const p = r.int(50, 95);
      const s = round(c.noise * r.int(8, 15) / 10, c.dp === 2 ? 2 : 1);
      return writtenQ({
        prompt: `A least-squares line predicting ${c.y} from ${c.x} for ${c.who} has ${m(`r^2 = ${fixed(p / 100, 2)}`)} and ${m(`s = ${s}`)}. Interpret each value in context.`,
        model: `${m("r^2")}: about ${p}% of the variation in ${c.y} is explained by the linear model with ${c.x}. ${m("s")}: the actual ${c.y} values typically differ from the values predicted by the line by about ${s} ${c.yUnit}.`,
        rubric: "1 point: r-squared as the percent of variation in the response explained by the linear model, in context. 1 point: s as the typical prediction error, with units and context.",
      });
    },
  },
]);

export const unit2Questions: QuestionTemplate[] = [...l5, ...l6, ...l7, ...l8];
