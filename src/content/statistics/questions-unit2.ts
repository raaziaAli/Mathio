import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { m } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { approx, correlation, lineEq, lsrl, round, solved, sum, table, tx, xyTable } from "./data";

function roundedQ(prompt: string, value: number, places = 1, suffix = "") {
  const answer = round(value, places);
  return numQ({ prompt, answer, display: suffix ? `${answer}${suffix}` : undefined, tolerance: 10 ** -places + 1e-9 });
}

// ───────────── Lesson 6: Two-way tables ─────────────

const TWO_WAY = [
  { rows: ["Juniors", "Seniors"], cols: ["Drive to school", "Do not drive"], who: "students" },
  { rows: ["Adults", "Teens"], cols: ["Prefer cats", "Prefer dogs"], who: "people" },
  { rows: ["Students with a job", "Students without a job"], cols: ["Sleeps 8+ hours", "Sleeps under 8 hours"], who: "students" },
  { rows: ["Athletes", "Non-athletes"], cols: ["Eats breakfast", "Skips breakfast"], who: "students" },
  { rows: ["Online shoppers", "In-store shoppers"], cols: ["Satisfied", "Not satisfied"], who: "customers" },
];

interface TwoWay {
  rows: string[];
  cols: string[];
  who: string;
  cells: number[][];
  rowTot: number[];
  colTot: number[];
  total: number;
  tex: string;
}

function twoWay(r: Rng, opts: { associated?: boolean } = {}): TwoWay {
  const ctx = r.pick(TWO_WAY);
  for (;;) {
    const r1 = r.int(4, 12) * 5;
    const r2 = r.int(4, 12) * 5;
    const p1 = r.int(15, 85) / 100;
    let p2 = r.int(15, 85) / 100;
    if (opts.associated === false) p2 = p1 + r.int(-2, 2) / 100;
    if (opts.associated === true && Math.abs(p1 - p2) < 0.2) continue;
    const a = Math.round(r1 * p1);
    const c = Math.round(r2 * p2);
    const cells = [
      [a, r1 - a],
      [c, r2 - c],
    ];
    if (cells.flat().some((v) => v < 2)) continue;
    // Check the association after rounding to whole counts, so "about the same" and "quite different" stay true.
    const diff = Math.abs(a / r1 - c / r2);
    if (opts.associated === false && diff > 0.04) continue;
    if (opts.associated === true && diff < 0.15) continue;
    const rowTot = [r1, r2];
    const colTot = [a + c, r1 + r2 - a - c];
    const total = r1 + r2;
    const tex = table(
      ["", ...ctx.cols.map(tx), tx("Total")],
      [
        [tx(ctx.rows[0]), ...cells[0], r1],
        [tx(ctx.rows[1]), ...cells[1], r2],
        [tx("Total"), ...colTot, total],
      ],
    );
    return { ...ctx, cells, rowTot, colTot, total, tex };
  }
}

const lc = (s: string) => s.toLowerCase();

/** Steps for a percent: name the part and the whole, divide, convert. */
function pctSteps(part: number, whole: number, partText: string, wholeText: string): string[] {
  return [
    `The part is ${partText}: ${part}. The whole is ${wholeText}: ${whole}.`,
    `${m(`\\frac{${part}}{${whole}} ${approx(part / whole, 4)}`)}, which is about ${round((part / whole) * 100, 1)}%.`,
  ];
}

const l6 = lessonTemplates("st.l6", "stats-two-way-tables", [
  {
    skill: "Find a marginal total",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const t = twoWay(r);
      // Show the table without totals.
      const bare = table(
        ["", ...t.cols.map(tx)],
        t.cells.map((row, i) => [tx(t.rows[i]), ...row]),
      );
      const j = r.int(0, 1);
      return numQ({
        prompt: `The table shows survey results for a group of ${t.who}. ${bare} How many ${t.who} in all are in the "${t.cols[j]}" column?`,
        answer: t.colTot[j],
        solution: [
          `A column total adds the counts down the column.`,
          `${m(`${t.cells[0][j]} + ${t.cells[1][j]} = ${t.colTot[j]}`)} ${t.who}.`,
        ],
      });
    },
  },
  {
    skill: "Find a joint relative frequency",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const t = twoWay(r);
      const i = r.int(0, 1);
      const j = r.int(0, 1);
      return solved(
        roundedQ(
          `${t.tex} What percent of all ${t.who} are in the "${t.rows[i]}" row and the "${t.cols[j]}" column? Round to the nearest tenth of a percent.`,
          (t.cells[i][j] / t.total) * 100,
          1,
          "%",
        ),
        [
          "A joint relative frequency compares one cell to the grand total.",
          ...pctSteps(t.cells[i][j], t.total, `the "${t.rows[i]}" and "${t.cols[j]}" cell`, `all ${t.who}`),
        ],
      );
    },
  },
  {
    skill: "Find a marginal relative frequency",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const t = twoWay(r);
      const i = r.int(0, 1);
      return solved(
        roundedQ(
          `${t.tex} What percent of all ${t.who} are in the "${t.rows[i]}" group? Round to the nearest tenth of a percent.`,
          (t.rowTot[i] / t.total) * 100,
          1,
          "%",
        ),
        [
          "A marginal relative frequency compares a row (or column) total to the grand total.",
          ...pctSteps(t.rowTot[i], t.total, `the "${t.rows[i]}" row total`, `all ${t.who}`),
        ],
      );
    },
  },
  {
    skill: "Find a conditional relative frequency within a row",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const t = twoWay(r);
      const i = r.int(0, 1);
      const j = r.int(0, 1);
      return solved(
        roundedQ(
          `${t.tex} Of the ${t.who} in the "${t.rows[i]}" group, what percent are in the "${t.cols[j]}" column? Round to the nearest tenth of a percent.`,
          (t.cells[i][j] / t.rowTot[i]) * 100,
          1,
          "%",
        ),
        [
          `Only the "${t.rows[i]}" row counts here, so divide by the row total, not the grand total.`,
          ...pctSteps(t.cells[i][j], t.rowTot[i], `the "${t.cols[j]}" cell in that row`, `the row total`),
        ],
      );
    },
  },
  {
    skill: "Find a conditional relative frequency within a column",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const t = twoWay(r);
      const i = r.int(0, 1);
      const j = r.int(0, 1);
      return solved(
        roundedQ(
          `${t.tex} Of the ${t.who} in the "${t.cols[j]}" column, what percent are in the "${t.rows[i]}" group? Round to the nearest tenth of a percent.`,
          (t.cells[i][j] / t.colTot[j]) * 100,
          1,
          "%",
        ),
        [
          `Only the "${t.cols[j]}" column counts here, so divide by the column total, not the grand total.`,
          ...pctSteps(t.cells[i][j], t.colTot[j], `the "${t.rows[i]}" cell in that column`, `the column total`),
        ],
      );
    },
  },
  {
    skill: "Find a missing cell from totals",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const t = twoWay(r);
      const i = r.int(0, 1);
      const j = r.int(0, 1);
      const shown = t.cells.map((row, a) => row.map((v, b) => (a === i && b === j ? "?" : v)));
      const tex = table(
        ["", ...t.cols.map(tx), tx("Total")],
        [
          [tx(t.rows[0]), ...shown[0], t.rowTot[0]],
          [tx(t.rows[1]), ...shown[1], t.rowTot[1]],
          [tx("Total"), ...t.colTot, t.total],
        ],
      );
      return numQ({
        prompt: `Find the missing count in the two-way table. ${tex}`,
        answer: t.cells[i][j],
        solution: [
          `The two cells in the "${t.rows[i]}" row add to the row total, ${t.rowTot[i]}.`,
          `${m(`${t.rowTot[i]} - ${t.cells[i][1 - j]} = ${t.cells[i][j]}`)}. Check with the column: ${m(`${t.cells[i][j]} + ${t.cells[1 - i][j]} = ${t.colTot[j]}`)}.`,
        ],
      });
    },
  },
  {
    skill: "Decide whether two categorical variables are associated",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const assoc = r.next() < 0.5;
      const t = twoWay(r, { associated: assoc });
      const p = t.cells.map((row, i) => round((row[0] / t.rowTot[i]) * 100, 1));
      return mcQ(r, {
        prompt: `${t.tex} Is there an association between the row variable and the column variable?`,
        correct: assoc
          ? `Yes, because ${p[0]}% of ${lc(t.rows[0])} and ${p[1]}% of ${lc(t.rows[1])} are in the "${t.cols[0]}" column, which is quite different.`
          : `No, because ${p[0]}% of ${lc(t.rows[0])} and ${p[1]}% of ${lc(t.rows[1])} are in the "${t.cols[0]}" column, which is about the same.`,
        wrong: [
          assoc
            ? `No, because ${p[0]}% of ${lc(t.rows[0])} and ${p[1]}% of ${lc(t.rows[1])} are in the "${t.cols[0]}" column, which is about the same.`
            : `Yes, because ${p[0]}% of ${lc(t.rows[0])} and ${p[1]}% of ${lc(t.rows[1])} are in the "${t.cols[0]}" column, which is quite different.`,
          `Yes, because the two row totals are different (${t.rowTot[0]} and ${t.rowTot[1]}).`,
          `No, because you can only find an association with quantitative variables.`,
        ],
        solution: [
          "Compare conditional percents, not counts: the groups can be different sizes.",
          `${t.rows[0]}: ${m(`\\frac{${t.cells[0][0]}}{${t.rowTot[0]}}`)} ≈ ${p[0]}% are in the "${t.cols[0]}" column. ${t.rows[1]}: ${m(
            `\\frac{${t.cells[1][0]}}{${t.rowTot[1]}}`,
          )} ≈ ${p[1]}%.`,
          assoc
            ? "The percents differ a lot, so knowing the row tells you something about the column: the variables are associated."
            : "The percents are about the same, so knowing the row tells you little about the column: there is little or no association.",
        ],
      });
    },
  },
  {
    skill: "Choose the right fraction for a conditional question",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      for (;;) {
        const t = twoWay(r);
        const i = r.int(0, 1);
        const j = r.int(0, 1);
        const v = t.cells[i][j];
        const cands = [t.rowTot[i], t.colTot[j], t.total];
        if (new Set(cands).size < 3) continue;
        return mcQ(r, {
          prompt: `${t.tex} Which fraction gives the proportion of ${lc(t.rows[i])} who are in the "${t.cols[j]}" column?`,
          correct: m(`\\frac{${v}}{${t.rowTot[i]}}`),
          wrong: [m(`\\frac{${v}}{${t.colTot[j]}}`), m(`\\frac{${v}}{${t.total}}`), m(`\\frac{${t.rowTot[i]}}{${t.total}}`)],
          solution: [
            `"Of ${lc(t.rows[i])}" means the whole is everyone in the "${t.rows[i]}" row: ${t.rowTot[i]}.`,
            `The part is the ${lc(t.rows[i])} in the "${t.cols[j]}" column: ${v}. So the proportion is ${m(`\\frac{${v}}{${t.rowTot[i]}}`)}.`,
          ],
        });
      }
    },
  },
  {
    skill: "Conditional relative frequency in a 2 × 3 table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const grades = ["9th grade", "12th grade"];
      const opts = r.pick([
        ["Pizza", "Salad", "Tacos"],
        ["Basketball", "Soccer", "Tennis"],
        ["Phone", "Laptop", "Tablet"],
      ]);
      const cells = grades.map(() => opts.map(() => r.int(5, 40)));
      const rowTot = cells.map(sum);
      const i = r.int(0, 1);
      const j = r.int(0, 2);
      const tex = table(
        ["", ...opts.map(tx), tx("Total")],
        cells.map((row, a) => [tx(grades[a]), ...row, rowTot[a]]),
      );
      return solved(
        roundedQ(
          `Students chose a favorite. ${tex} What percent of ${grades[i]} students chose ${lc(opts[j])}? Round to the nearest tenth of a percent.`,
          (cells[i][j] / rowTot[i]) * 100,
          1,
          "%",
        ),
        [
          `We only look at ${grades[i]} students, so divide by that row's total.`,
          ...pctSteps(cells[i][j], rowTot[i], `${grades[i]} students who chose ${lc(opts[j])}`, `all ${grades[i]} students`),
        ],
      );
    },
  },
  {
    skill: "Justify an association with conditional percents",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const t = twoWay(r, { associated: r.next() < 0.5 });
      const p = t.cells.map((row, i) => round((row[0] / t.rowTot[i]) * 100, 1));
      const assoc = Math.abs(p[0] - p[1]) >= 15;
      return writtenQ({
        prompt: `${t.tex} Is there an association between the two variables? Support your answer with conditional relative frequencies.`,
        model: `${p[0]}% of ${lc(t.rows[0])} and ${p[1]}% of ${lc(t.rows[1])} are in the "${t.cols[0]}" column. ${
          assoc ? "These percents are quite different, so there is an association." : "These percents are close, so there is little or no association."
        }`,
        rubric: "1 point: computes conditional percents for both groups (by row or by column). 1 point: a conclusion consistent with the percents.",
      });
    },
  },
]);

// ───────────── Lesson 7: Scatterplots and correlation ─────────────

const DESCRIBE = (r: number) => {
  const a = Math.abs(r);
  const strength = a >= 0.8 ? "strong" : a >= 0.5 ? "moderate" : "weak";
  return `A ${strength} ${r > 0 ? "positive" : "negative"} linear association`;
};

const PAIRS = [
  { x: "hours spent studying", y: "test score" },
  { x: "outdoor temperature", y: "number of cold drinks sold" },
  { x: "age of a car", y: "its resale price" },
  { x: "height of a person", y: "their shoe size" },
  { x: "number of hours of daylight", y: "electricity used for lighting" },
  { x: "minutes of practice", y: "free throws made" },
];

/** Points with a roughly linear trend and a given slope sign. */
function trendPoints(r: Rng, n: number, slope: number, noise: number) {
  const xs = Array.from({ length: n }, (_, i) => i + 1 + r.int(0, 1) + i);
  const b0 = r.int(20, 60);
  const ys = xs.map((x) => b0 + slope * x + r.int(-noise, noise));
  return { xs, ys };
}

/** "a + b(x)" with tidy signs, for substitution steps. */
const subst = (a: number, b: number, x: number) => `${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}(${x})`;

/** Wrap a negative number in parentheses: p(-3) -> "(-3)". */
const p = (n: number) => (n < 0 ? `(${n})` : `${n}`);

/** Steps for a technology regression question, with the by-hand quantities to check against. */
function regressionTechSteps(xs: number[], ys: number[], want: "r" | "b"): string[] {
  const n = xs.length;
  const mx = sum(xs) / n;
  const my = sum(ys) / n;
  const sx = Math.sqrt(sum(xs.map((x) => (x - mx) ** 2)) / (n - 1));
  const sy = Math.sqrt(sum(ys.map((y) => (y - my) ** 2)) / (n - 1));
  const rv = correlation(xs, ys);
  const { a, b } = lsrl(xs, ys);
  const steps = [
    "Enter the x-values in one list and the y-values in another, then run linear regression (LinReg) on a calculator or spreadsheet.",
    `To check: ${m(`\\bar{x} ${approx(mx, 2)}`)}, ${m(`\\bar{y} ${approx(my, 2)}`)}, ${m(`s_x ${approx(sx, 2)}`)}, ${m(`s_y ${approx(sy, 2)}`)}.`,
  ];
  if (want === "r") {
    steps.push(`The calculator gives ${m(`r ${approx(rv, 2)}`)}. It is ${rv > 0 ? "positive" : "negative"} and close to ${rv > 0 ? "1" : "−1"}, matching the ${rv > 0 ? "upward" : "downward"} pattern in the table.`);
  } else {
    steps.push(
      `The correlation is ${m(`r ${approx(rv, 4)}`)}, so the slope is ${m(`b = r \\frac{s_y}{s_x} ${approx(b, 2)}`)}.`,
      `The line is ${m(lineEq(round(a, 2), round(b, 2)))}.`,
    );
  }
  return steps;
}

const l7 = lessonTemplates("st.l7", "stats-scatterplots", [
  {
    skill: "Describe an association from r",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const rv = r.sign() * r.pick([0.15, 0.25, 0.55, 0.65, 0.85, 0.92, 0.97]);
      const correct = DESCRIBE(rv);
      const all = ["strong", "moderate", "weak"].flatMap((s) => ["positive", "negative"].map((d) => `A ${s} ${d} linear association`));
      return mcQ(r, {
        prompt: `The correlation between two variables is ${m(`r = ${rv}`)}. Which best describes the association?`,
        correct,
        wrong: r.shuffle(all.filter((d) => d !== correct)),
        solution: [
          `The sign gives the direction: ${m(`r = ${rv}`)} is ${rv > 0 ? "positive" : "negative"}.`,
          `The size of ${m(`|r| = ${Math.abs(rv)}`)} gives the strength. Values near 1 are strong, values near 0 are weak; ${Math.abs(rv)} is ${DESCRIBE(rv).split(" ")[1]}.`,
        ],
      });
    },
  },
  {
    skill: "Match a description to a value of r",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const opts = [
        { d: "a strong negative linear association", v: -0.91 },
        { d: "a weak positive linear association", v: 0.28 },
        { d: "a strong positive linear association", v: 0.94 },
        { d: "a weak negative linear association", v: -0.24 },
        { d: "almost no linear association", v: 0.02 },
      ];
      const pick = r.pick(opts);
      return mcQ(r, {
        prompt: `A scatterplot shows ${pick.d}. Which value of ${m("r")} is most likely?`,
        correct: m(`r = ${pick.v}`),
        wrong: r.shuffle(opts.filter((o) => o !== pick)).map((o) => m(`r = ${o.v}`)),
        solution: [
          "Positive associations have positive r and negative associations have negative r. The closer r is to 1 or −1, the stronger the association; r near 0 means almost no linear association.",
          `${pick.d[0].toUpperCase()}${pick.d.slice(1)} matches ${m(`r = ${pick.v}`)}.`,
        ],
      });
    },
  },
  {
    skill: "Pick the strongest correlation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const strongest = -r.int(88, 97) / 100;
      const others = [r.int(60, 85) / 100, -r.int(30, 60) / 100, r.int(5, 40) / 100];
      return mcQ(r, {
        prompt: "Which correlation shows the strongest linear association?",
        correct: m(`r = ${strongest}`),
        wrong: others.map((v) => m(`r = ${v}`)),
        solution: [
          "Strength depends on how close r is to 1 or −1, so compare absolute values. The sign only gives direction.",
          `${[strongest, ...others].map((v) => m(`|${v}| = ${Math.abs(v)}`)).join(", ")}. The largest is ${Math.abs(strongest)}, so ${m(`r = ${strongest}`)} is strongest.`,
        ],
      });
    },
  },
  {
    skill: "Identify the explanatory variable",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const p = r.pick(PAIRS);
      return mcQ(r, {
        prompt: `A researcher wants to see whether ${p.x} helps predict ${p.y}. Which is the explanatory variable?`,
        correct: p.x[0].toUpperCase() + p.x.slice(1),
        wrong: [p.y[0].toUpperCase() + p.y.slice(1), "Both are response variables", "The correlation coefficient"],
        solution: [
          "The explanatory variable is the one used to explain or predict; the response variable is the outcome.",
          `We use ${p.x} to predict ${p.y}, so ${p.x} is explanatory (it goes on the x-axis).`,
        ],
      });
    },
  },
  {
    skill: "Recognize a lurking variable",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick([
        { s: "Cities with more libraries have more crimes.", l: "The population of the city", w: ["The number of library books", "The number of crimes", "The color of library cards"] },
        { s: "Days with more ice cream sales have more drownings.", l: "Hot weather", w: ["The flavor of ice cream", "The price of ice cream", "The number of lifeguard chairs"] },
        { s: "Children with larger shoe sizes have higher reading scores.", l: "The child's age", w: ["The brand of shoes", "The color of the book", "The number of shoelaces"] },
        { s: "Homes with more TVs have more people with college degrees.", l: "Household income", w: ["The size of each TV", "The TV channel watched most", "The number of remote controls"] },
      ]);
      return mcQ(r, {
        prompt: `${c.s} There is a strong positive correlation. Which lurking variable best explains the association?`,
        correct: c.l,
        wrong: c.w,
        solution: [
          "A lurking variable is a third variable that affects both variables, creating an association without one causing the other.",
          `${c.l} increases both quantities, which explains the correlation. Neither variable causes the other.`,
        ],
      });
    },
  },
  {
    skill: "Describe direction from a data table",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const pos = r.next() < 0.5;
      const { xs, ys } = trendPoints(r, 6, pos ? r.int(3, 6) : -r.int(3, 6), 2);
      return mcQ(r, {
        prompt: `Describe the direction of the association in the data. ${xyTable("x", "y", xs, ys)}`,
        correct: pos ? "Positive: as x increases, y tends to increase." : "Negative: as x increases, y tends to decrease.",
        wrong: [
          pos ? "Negative: as x increases, y tends to decrease." : "Positive: as x increases, y tends to increase.",
          "There is no association.",
          "Curved: y increases, then decreases.",
        ],
        solution: [
          `Read the table from left to right: as x goes from ${xs[0]} to ${xs[xs.length - 1]}, y goes from ${ys[0]} to ${ys[ys.length - 1]}.`,
          `y ${pos ? "increases" : "decreases"} as x increases, so the association is ${pos ? "positive" : "negative"}.`,
        ],
      });
    },
  },
  {
    skill: "Compute a correlation with technology",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const { xs, ys } = trendPoints(r, 6, r.sign() * r.int(2, 6), 6);
      return solved(
        roundedQ(
          `Use technology to find the correlation ${m("r")} for the data. Round to the nearest hundredth. ${xyTable("x", "y", xs, ys)}`,
          correlation(xs, ys),
          2,
        ),
        regressionTechSteps(xs, ys, "r"),
      );
    },
  },
  {
    skill: "Effect of changing units on r",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const rv = r.sign() * r.int(40, 95) / 100;
      const c = r.pick([
        { a: "inches", b: "centimeters" },
        { a: "pounds", b: "kilograms" },
        { a: "degrees Fahrenheit", b: "degrees Celsius" },
        { a: "miles", b: "kilometers" },
      ]);
      return mcQ(r, {
        prompt: `The correlation between two variables is ${m(`r = ${rv}`)}. One variable is converted from ${c.a} to ${c.b}. What is the new correlation?`,
        correct: m(`r = ${rv}`),
        wrong: [m(`r = ${-rv}`), m(`r = ${round(rv / 2, 3)}`), m("r = 0")],
        solution: [
          `Converting ${c.a} to ${c.b} changes the numbers on one axis, but not the pattern of the points: they keep the same direction and spread around a line.`,
          `The correlation has no units, so it stays ${m(`r = ${rv}`)}.`,
        ],
      });
    },
  },
  {
    skill: "Know the properties of r",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const truths = [
        "The correlation is always between −1 and 1.",
        "The correlation has no units.",
        "Switching the x and y variables does not change the correlation.",
        "The correlation measures the strength of a linear association only.",
      ];
      const lies = [
        "A correlation of −0.9 is weaker than a correlation of 0.5.",
        "A correlation near 1 proves that x causes y.",
        "A correlation of 0 means there is no relationship of any kind.",
        "The correlation changes when the units of measurement change.",
        "The correlation can be greater than 1 for very strong associations.",
      ];
      return mcQ(r, {
        prompt: "Which statement about the correlation coefficient is true?",
        correct: r.pick(truths),
        wrong: r.shuffle(lies),
        solution: [
          "Facts about r: it is between −1 and 1, it has no units, it does not change if you switch x and y or change units, and it only measures linear association.",
          "The false choices confuse strength with sign, treat correlation as proof of cause, or forget that r = 0 can still have a curved relationship.",
        ],
      });
    },
  },
  {
    skill: "Recognize impossible values of r",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const bad = r.pick([1.2, -1.5, 2, 1.05, -1.1]);
      const ok = r.shuffle([0.99, -0.99, 0, -0.5, 0.73, -0.08]).slice(0, 3);
      return mcQ(r, {
        prompt: "Which value cannot be a correlation coefficient?",
        correct: m(bad),
        wrong: ok.map((v) => m(v)),
        solution: [`The correlation is always between −1 and 1.`, `${m(bad)} is outside that range, so it cannot be a correlation.`],
      });
    },
  },
  {
    skill: "Describe a scatterplot in context",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const pos = r.next() < 0.5;
      const xs = [1, 2, 3, 4, 5, 6, 7, 8];
      const b0 = pos ? r.int(40, 55) : r.int(80, 95);
      const ys = xs.map((x) => b0 + (pos ? 5 : -5) * x + r.int(-3, 3));
      const rv = round(correlation(xs, ys), 2);
      return writtenQ({
        prompt: `A coach recorded the number of weeks each swimmer has trained and their ${pos ? "score on a fitness test" : "time to swim a lap (seconds)"}. ${xyTable(
          "Weeks",
          pos ? "Score" : "Seconds",
          xs,
          ys,
        )} Describe the association (direction, form and strength) in context. Use technology to find ${m("r")}.`,
        model: `There is a strong, ${pos ? "positive" : "negative"}, linear association: swimmers who have trained more weeks tend to have ${
          pos ? "higher fitness scores" : "faster (lower) lap times"
        }. ${m(`r \\approx ${rv}`)}.`,
        rubric: "1 point: correct direction, form and strength. 1 point: stated in context, with r computed correctly.",
      });
    },
  },
]);

// ───────────── Lesson 8: Regression lines ─────────────

const REG = [
  { x: "age of a used car (years)", y: "price (thousands of dollars)", sx: "year of age", sy: "thousand dollars", aRange: [20, 30], b: [-25, -8], xr: [1, 7] },
  { x: "hours of practice", y: "typing speed (words per minute)", sx: "hour of practice", sy: "words per minute", aRange: [20, 40], b: [8, 30], xr: [2, 12] },
  { x: "distance from school (miles)", y: "commute time (minutes)", sx: "mile", sy: "minutes", aRange: [3, 10], b: [15, 40], xr: [1, 9] },
  { x: "outdoor temperature (°F)", y: "hot chocolate sales (cups)", sx: "degree", sy: "cups", aRange: [150, 220], b: [-30, -12], xr: [20, 45] },
  { x: "number of weeks of training", y: "mile time (minutes)", sx: "week", sy: "minutes", aRange: [9, 12], b: [-3, -1], xr: [1, 10] },
];

function regModel(r: Rng) {
  const c = r.pick(REG);
  const a = r.int(c.aRange[0], c.aRange[1]);
  const b = r.int(c.b[0], c.b[1]) / 10;
  return { ...c, a, b };
}

const l8 = lessonTemplates("st.l8", "stats-regression", [
  {
    skill: "Predict with a regression line",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const md = regModel(r);
      const x = r.int(md.xr[0], md.xr[1]);
      return numQ({
        prompt: `The regression line ${m(lineEq(md.a, md.b))} predicts ${md.y} from ${md.x}. Predict ${md.y} when ${m(`x = ${x}`)}.`,
        answer: round(md.a + md.b * x, 2),
        tolerance: 0.011,
        solution: [
          `Substitute ${m(`x = ${x}`)} into the line: ${m(`\\hat{y} = ${subst(md.a, md.b, x)}`)}.`,
          `Multiply first: ${m(`${md.b} \\times ${x} = ${round(md.b * x, 2)}`)}, so ${m(`\\hat{y} = ${round(md.a + md.b * x, 2)}`)}. This is a predicted value, not a guarantee.`,
        ],
      });
    },
  },
  {
    skill: "Interpret the slope",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const md = regModel(r);
      const dir = md.b > 0 ? "increases" : "decreases";
      const abs = Math.abs(md.b);
      return mcQ(r, {
        prompt: `The regression line ${m(lineEq(md.a, md.b))} predicts ${md.y} from ${md.x}. Which statement interprets the slope?`,
        correct: `For each additional ${md.sx}, the predicted ${md.y.replace(/ \(.*\)/, "")} ${dir} by ${abs} ${md.sy}.`,
        wrong: [
          `For each additional ${md.sx}, the ${md.y.replace(/ \(.*\)/, "")} always ${dir} by exactly ${abs} ${md.sy}.`,
          `When the ${md.x.replace(/ \(.*\)/, "")} is 0, the predicted ${md.y.replace(/ \(.*\)/, "")} is ${abs} ${md.sy}.`,
          `For each additional ${md.sx}, the predicted ${md.y.replace(/ \(.*\)/, "")} ${dir} by ${md.a} ${md.sy}.`,
        ],
        solution: [
          `The slope is the number multiplied by ${m("x")}: ${m(`b = ${md.b}`)}. The intercept, ${md.a}, is a different part of the line.`,
          `Slope means: for each 1-unit increase in x, the predicted y changes by ${md.b}. Say "predicted", because real data points scatter around the line.`,
        ],
      });
    },
  },
  {
    skill: "Interpret the y-intercept",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const md = regModel(r);
      const xName = md.x.replace(/ \(.*\)/, "");
      const yName = md.y.replace(/ \(.*\)/, "");
      return mcQ(r, {
        prompt: `The regression line ${m(lineEq(md.a, md.b))} predicts ${md.y} from ${md.x}. Which statement interprets the ${m("y")}-intercept?`,
        correct: `When the ${xName} is 0, the predicted ${yName} is ${md.a} ${md.sy}.`,
        wrong: [
          `When the ${xName} is 0, the predicted ${yName} is ${Math.abs(md.b)} ${md.sy}.`,
          `For each additional ${md.sx}, the predicted ${yName} changes by ${md.a} ${md.sy}.`,
          `The ${yName} is never more than ${md.a} ${md.sy}.`,
        ],
        solution: [
          `The ${m("y")}-intercept is the value of ${m("\\hat{y}")} when ${m("x = 0")}: substitute 0 and the slope term disappears, leaving ${md.a}.`,
          `So when the ${xName} is 0, the predicted ${yName} is ${md.a} ${md.sy}.`,
        ],
      });
    },
  },
  {
    skill: "Find the slope from summary statistics",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const rv = r.sign() * r.int(30, 95) / 100;
      const sx = r.int(2, 12);
      const sy = r.int(2, 30);
      return solved(
        roundedQ(
          `For a set of data, ${m(`r = ${rv}`)}, ${m(`s_x = ${sx}`)} and ${m(`s_y = ${sy}`)}. Find the slope of the least-squares regression line. Round to the nearest hundredth.`,
          (rv * sy) / sx,
          2,
        ),
        [
          `Use ${m(`b = r \\frac{s_y}{s_x}`)}.`,
          `${m(`b = ${rv} \\cdot \\frac{${sy}}{${sx}} ${approx((rv * sy) / sx, 2)}`)}. The slope has the same sign as ${m("r")}.`,
        ],
      );
    },
  },
  {
    skill: "Find the intercept from the slope and means",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const b = r.sign() * r.int(5, 40) / 10;
      const mx = r.int(5, 30);
      const my = r.int(40, 120);
      return numQ({
        prompt: `A least-squares regression line has slope ${m(b)}. The data have ${m(`\\bar{x} = ${mx}`)} and ${m(`\\bar{y} = ${my}`)}. Find the ${m("y")}-intercept of the line.`,
        answer: round(my - b * mx, 2),
        tolerance: 0.011,
        solution: [
          `The least-squares line always passes through ${m("(\\bar{x}, \\bar{y})")}, so ${m("a = \\bar{y} - b\\bar{x}")}.`,
          `${m(`a = ${my} - (${b})(${mx}) = ${my} ${b < 0 ? "+" : "-"} ${round(Math.abs(b * mx), 2)} = ${round(my - b * mx, 2)}`)}.`,
        ],
      });
    },
  },
  {
    skill: "Find the least-squares slope with technology",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const { xs, ys } = trendPoints(r, 6, r.sign() * r.int(2, 6), 5);
      return solved(
        roundedQ(
          `Use technology to find the slope of the least-squares regression line for the data. Round to the nearest hundredth. ${xyTable("x", "y", xs, ys)}`,
          lsrl(xs, ys).b,
          2,
        ),
        regressionTechSteps(xs, ys, "b"),
      );
    },
  },
  {
    skill: "Recognize extrapolation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const lo = r.int(2, 10);
      const hi = lo + r.int(10, 30);
      const far = hi + r.int(20, 50);
      const inside = r.shuffle([lo + 1, Math.round((lo + hi) / 2), hi - 1]);
      return mcQ(r, {
        prompt: `A regression line was fit to data with ${m("x")}-values from ${lo} to ${hi}. Which prediction is least reliable?`,
        correct: `The prediction at ${m(`x = ${far}`)}`,
        wrong: inside.map((v) => `The prediction at ${m(`x = ${v}`)}`),
        solution: [
          `Predictions inside the data's x-range (${lo} to ${hi}) are interpolation and are usually reasonable.`,
          `${m(`x = ${far}`)} is far outside that range. Predicting there is extrapolation: the linear pattern may not continue, so it is least reliable.`,
        ],
      });
    },
  },
  {
    skill: "Find x for a predicted value",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(5, 40);
      const b = r.nonzero(-6, 9, [0]);
      const x = r.int(2, 15);
      const y = a + b * x;
      return numQ({
        prompt: `For the regression line ${m(lineEq(a, b))}, what value of ${m("x")} gives a predicted value of ${m(`\\hat{y} = ${y}`)}?`,
        answer: x,
        solution: [
          `Set the line equal to ${y}: ${m(`${a} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}x = ${y}`)}.`,
          `${a > 0 ? "Subtract" : "Add"} ${Math.abs(a)} from both sides: ${m(`${b === 1 ? "" : b === -1 ? "-" : b}x = ${y - a}`)}.`,
          `Divide by ${m(b)}: ${m(`x = ${x}`)}.`,
        ],
      });
    },
  },
  {
    skill: "Change in prediction for a change in x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const md = regModel(r);
      const k = r.int(2, 6);
      return numQ({
        prompt: `The regression line ${m(lineEq(md.a, md.b))} predicts ${md.y} from ${md.x}. By how much does the predicted ${md.y.replace(/ \(.*\)/, "")} change when ${md.x.replace(/ \(.*\)/, "")} increases by ${k}? (Use a negative number for a decrease.)`,
        answer: round(md.b * k, 2),
        tolerance: 0.011,
        solution: [
          `The slope, ${m(md.b)}, is the predicted change for each 1-unit increase in x.`,
          `For an increase of ${k}: ${m(`${md.b} \\times ${k} = ${round(md.b * k, 2)}`)}.`,
        ],
      });
    },
  },
  {
    skill: "The line passes through the means",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const mx = r.int(3, 20);
      const my = r.int(30, 90);
      return mcQ(r, {
        prompt: `A data set has ${m(`\\bar{x} = ${mx}`)} and ${m(`\\bar{y} = ${my}`)}. Which point must lie on the least-squares regression line?`,
        correct: m(`(${mx}, ${my})`),
        wrong: [m(`(${my}, ${mx})`), m(`(0, ${my})`), m(`(${mx}, 0)`)],
        solution: [
          `Every least-squares line passes through the point of means ${m("(\\bar{x}, \\bar{y})")}, because ${m("a = \\bar{y} - b\\bar{x}")}.`,
          `So ${m(`(${mx}, ${my})`)} must be on the line. Order matters: x comes first.`,
        ],
      });
    },
  },
  {
    skill: "Interpret slope and intercept and judge the intercept",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const c = r.pick([
        {
          s: "predicts a household's weekly grocery bill (dollars) from the number of people in the household",
          a: r.int(30, 60),
          b: r.int(35, 70),
          slope: "each additional person in a household adds about $B to the predicted weekly grocery bill",
          ic: "a household of 0 people is predicted to spend $A, which has no real meaning because a household must have at least one person",
        },
        {
          s: "predicts the height of a sunflower (cm) from the number of days since planting",
          a: r.int(2, 9),
          b: r.int(2, 5),
          slope: "each additional day after planting adds about B cm to the predicted height",
          ic: "on the day of planting (day 0) the predicted height is A cm. This is a bit odd since a seed has almost no height, but it is close to the start of the data, so it is roughly reasonable",
        },
      ]);
      return writtenQ({
        prompt: `The line ${m(lineEq(c.a, c.b))} ${c.s}. Interpret the slope and the ${m("y")}-intercept in context. Does the intercept make sense?`,
        model: `Slope: ${c.slope.replace("B", String(c.b))}. Intercept: ${c.ic.replace("A", String(c.a))}.`,
        rubric: "1 point: slope interpreted as a predicted change per unit, in context. 1 point: intercept interpreted in context with a reasonable judgment about whether it makes sense.",
      });
    },
  },
]);

// ───────────── Lesson 9: Residuals and r² ─────────────

/**
 * Residuals with no pattern. Hand-picked so that no shuffle accidentally looks like a U,
 * an upside-down U or a trend; then flipped and scaled.
 */
function randomResiduals(r: Rng): number[] {
  const base = r.pick([
    [-1.5, 2, -0.5, 1, -2.5, 1.5, 0.5, -0.5],
    [1, -2, 0.5, 2.5, -1, -1.5, 2, -1.5],
    [0.5, 1.5, -2, -1, 2, -0.5, -1.5, 1],
    [-2, 1, 1.5, -1.5, 0.5, 2, -1, -0.5],
  ]);
  const k = r.sign() * r.pick([1, 1.5, 2]);
  return base.map((v) => v * k);
}

const l9 = lessonTemplates("st.l9", "stats-residuals", [
  {
    skill: "Compute a residual",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(5, 50);
      const b = r.nonzero(-5, 8, [0]) / 2;
      const x = r.int(2, 20);
      const pred = a + b * x;
      const y = pred + r.nonzero(-9, 9);
      return numQ({
        prompt: `The regression line is ${m(lineEq(a, b))}. One data point is ${m(`(${x}, ${y})`)}. Find the residual for this point.`,
        answer: round(y - pred, 2),
        tolerance: 0.011,
        solution: [
          `Predicted value at ${m(`x = ${x}`)}: ${m(`\\hat{y} = ${subst(a, b, x)} = ${pred}`)}.`,
          `Residual = actual − predicted: ${m(`${y} - ${p(pred)} = ${round(y - pred, 2)}`)}. The point is ${y > pred ? "above" : "below"} the line.`,
        ],
      });
    },
  },
  {
    skill: "Find the actual value from a residual",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(5, 50);
      const b = r.nonzero(-5, 8, [0]);
      const x = r.int(2, 15);
      const res = r.nonzero(-8, 8);
      return numQ({
        prompt: `The regression line is ${m(lineEq(a, b))}. A data point with ${m(`x = ${x}`)} has a residual of ${m(res)}. What is the actual ${m("y")}-value of the point?`,
        answer: a + b * x + res,
        solution: [
          `Predicted value: ${m(`\\hat{y} = ${subst(a, b, x)} = ${a + b * x}`)}.`,
          `Residual = actual − predicted, so actual = predicted + residual: ${m(`${a + b * x} ${res < 0 ? "-" : "+"} ${Math.abs(res)} = ${a + b * x + res}`)}.`,
        ],
      });
    },
  },
  {
    skill: "Interpret the sign of a residual",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const pos = r.next() < 0.5;
      const res = (pos ? 1 : -1) * r.int(2, 12);
      const ctx = r.pick([
        { who: "A student", y: "test score", u: "points" },
        { who: "A house", y: "price", u: "thousand dollars" },
        { who: "A tree", y: "height", u: "feet" },
      ]);
      return mcQ(r, {
        prompt: `${ctx.who} has a residual of ${m(res)} ${ctx.u} for the regression line predicting ${ctx.y}. What does this mean?`,
        correct: `The actual ${ctx.y} is ${Math.abs(res)} ${ctx.u} ${pos ? "above" : "below"} the predicted value.`,
        wrong: [
          `The actual ${ctx.y} is ${Math.abs(res)} ${ctx.u} ${pos ? "below" : "above"} the predicted value.`,
          `The predicted ${ctx.y} is ${Math.abs(res)} ${ctx.u}.`,
          `The line is a poor fit for all of the data.`,
        ],
        solution: [
          "Residual = actual − predicted.",
          `A ${pos ? "positive" : "negative"} residual means actual ${pos ? ">" : "<"} predicted: the actual ${ctx.y} is ${Math.abs(res)} ${ctx.u} ${pos ? "above" : "below"} what the line predicted.`,
        ],
      });
    },
  },
  {
    skill: "Read a residual plot pattern",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const curved = r.next() < 0.5;
      const xs = [1, 2, 3, 4, 5, 6, 7, 8];
      const res = curved
        ? xs.map((x) => round(((x - 4.5) ** 2 - 5.25) * r.int(8, 12) / 10, 1))
        : randomResiduals(r);
      return mcQ(r, {
        prompt: `The residuals from a linear model, in order of ${m("x")}, are shown. ${xyTable("x", "Residual", xs, res)} Is a linear model appropriate?`,
        correct: curved
          ? "No, the residuals show a curved pattern, so a curved model would fit better."
          : "Yes, the residuals are scattered randomly around 0 with no pattern.",
        wrong: [
          curved
            ? "Yes, the residuals are scattered randomly around 0 with no pattern."
            : "No, the residuals show a curved pattern, so a curved model would fit better.",
          "No, because some residuals are negative.",
          "Yes, because the residuals are all small numbers.",
        ],
        solution: [
          "A linear model is appropriate when the residuals scatter randomly around 0 with no pattern. Negative residuals are normal: points below the line.",
          curved
            ? `Here the residuals start positive (${res[0]}), become negative in the middle (${res[3]}, ${res[4]}), and end positive (${res[7]}): a U shape. The data curve, so a line is not the right model.`
            : `Here the signs jump back and forth with no trend or curve, so a linear model is appropriate.`,
        ],
      });
    },
  },
  {
    skill: "Compute r² from r",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const rv = r.sign() * r.int(30, 98) / 100;
      return solved(
        roundedQ(
          `The correlation between two variables is ${m(`r = ${rv}`)}. What percent of the variation in ${m("y")} is accounted for by the linear model? Round to the nearest tenth of a percent.`,
          rv * rv * 100,
          1,
          "%",
        ),
        [
          `The fraction of variation accounted for is ${m("r^2")}.`,
          `${m(`r^2 = (${rv})^2 = ${round(rv * rv, 4)}`)}, which is about ${round(rv * rv * 100, 1)}%. ${rv < 0 ? "Squaring makes it positive." : ""}`.trim(),
        ],
      );
    },
  },
  {
    skill: "Interpret r² in context",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const r2 = r.int(40, 95);
      const c = r.pick([
        { x: "hours of sleep", y: "reaction time" },
        { x: "square footage", y: "home price" },
        { x: "engine size", y: "fuel efficiency" },
      ]);
      return mcQ(r, {
        prompt: `A linear model predicting ${c.y} from ${c.x} has ${m(`r^2 = ${r2 / 100}`)}. Which is the correct interpretation?`,
        correct: `About ${r2}% of the variation in ${c.y} is accounted for by the linear model with ${c.x}.`,
        wrong: [
          `About ${r2}% of the variation in ${c.x} is accounted for by the linear model with ${c.y}.`,
          `The model's predictions are correct about ${r2}% of the time.`,
          `About ${r2}% of the data points lie on the regression line.`,
        ],
        solution: [
          `${m("r^2")} is the fraction of the variation in the response variable (${c.y}) that the linear model with the explanatory variable (${c.x}) accounts for.`,
          `${m(`r^2 = ${r2 / 100}`)} means about ${r2}%. It does not describe how often predictions are exactly right.`,
        ],
      });
    },
  },
  {
    skill: "Find r from r² and the slope",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const rv = r.sign() * r.int(30, 98) / 100;
      const r2 = round(rv * rv, 4);
      const b = (rv > 0 ? 1 : -1) * r.int(5, 40) / 10;
      return solved(
        roundedQ(
          `A least-squares regression line has slope ${m(b)} and ${m(`r^2 = ${r2}`)}. What is the correlation ${m("r")}? Round to the nearest hundredth.`,
          (rv > 0 ? 1 : -1) * Math.sqrt(r2),
          2,
        ),
        [
          `${m(`\\sqrt{${r2}} ${approx(Math.sqrt(r2), 2)}`)}, so ${m("r")} is ${round(Math.sqrt(r2), 2)} or ${-round(Math.sqrt(r2), 2)}.`,
          `${m("r")} has the same sign as the slope. The slope is ${rv > 0 ? "positive" : "negative"}, so ${m(`r ${approx(rv > 0 ? Math.sqrt(r2) : -Math.sqrt(r2), 2)}`)}.`,
        ],
      );
    },
  },
  {
    skill: "Find the point with the largest residual",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.int(10, 30);
      const b = r.int(2, 6);
      const xs = [2, 4, 6, 8];
      const offs = r.shuffle([1, -2, 3, -7]);
      const ys = xs.map((x, i) => a + b * x + offs[i]);
      const worst = offs.findIndex((o) => Math.abs(o) === 7);
      return mcQ(r, {
        prompt: `The regression line is ${m(lineEq(a, b))}. Which data point has the residual with the largest absolute value?`,
        correct: m(`(${xs[worst]}, ${ys[worst]})`),
        wrong: xs.filter((_, i) => i !== worst).map((x) => m(`(${x}, ${ys[xs.indexOf(x)]})`)),
        solution: [
          "For each point, residual = actual − predicted.",
          xs.map((x, i) => `${m(`(${x}, ${ys[i]})`)}: ${m(`${ys[i]} - ${a + b * x} = ${offs[i]}`)}`).join("; ") + ".",
          `The largest in absolute value is ${m(offs[worst])}, at ${m(`(${xs[worst]}, ${ys[worst]})`)}.`,
        ],
      });
    },
  },
  {
    skill: "Overestimate or underestimate",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(20, 60);
      const b = r.int(2, 9);
      const x = r.int(3, 12);
      const off = r.nonzero(-10, 10);
      const y = a + b * x + off;
      return mcQ(r, {
        prompt: `The line ${m(lineEq(a, b))} predicts a plant's height (cm) from its age (weeks). A ${x}-week-old plant is ${y} cm tall. Did the line overestimate or underestimate its height?`,
        correct: off > 0 ? `Underestimate, by ${Math.abs(off)} cm` : `Overestimate, by ${Math.abs(off)} cm`,
        wrong: [
          off > 0 ? `Overestimate, by ${Math.abs(off)} cm` : `Underestimate, by ${Math.abs(off)} cm`,
          `Underestimate, by ${a + b * x} cm`,
          `Overestimate, by ${y} cm`,
        ],
        solution: [
          `Predicted height: ${m(`\\hat{y} = ${subst(a, b, x)} = ${a + b * x}`)} cm.`,
          `Residual: ${m(`${y} - ${a + b * x} = ${off}`)}. ${off > 0 ? "The actual height is more than predicted, so the line underestimated" : "The actual height is less than predicted, so the line overestimated"} by ${Math.abs(off)} cm.`,
        ],
      });
    },
  },
  {
    skill: "Residual from a fitted line with technology",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const { xs, ys } = trendPoints(r, 6, r.int(2, 6), 5);
      const { a, b } = lsrl(xs, ys);
      const i = r.int(0, 5);
      const pred = a + b * xs[i];
      return solved(
        roundedQ(
          `Use technology to find the least-squares regression line for the data, then find the residual for the point ${m(`(${xs[i]}, ${ys[i]})`)}. Round to the nearest tenth. ${xyTable("x", "y", xs, ys)}`,
          ys[i] - pred,
        ),
        [
          ...regressionTechSteps(xs, ys, "b").slice(0, 1),
          `The line is ${m(lineEq(round(a, 3), round(b, 3)))}.`,
          `Predicted value at ${m(`x = ${xs[i]}`)}: ${m(`\\hat{y} ${approx(pred, 2)}`)}.`,
          `Residual: ${m(`${ys[i]} - ${round(pred, 2)} ${approx(ys[i] - pred, 1)}`)}.`,
        ],
      );
    },
  },
  {
    skill: "Judge whether a linear model is appropriate",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const xs = [1, 2, 3, 4, 5, 6, 7];
      const k = r.int(2, 4);
      const ys = xs.map((x) => k * x * x + r.int(0, 3));
      const { a, b } = lsrl(xs, ys);
      const res = xs.map((x, i) => round(ys[i] - (a + b * x), 1));
      return writtenQ({
        prompt: `The table shows the area (square inches) covered by a mold patch after ${m("x")} days. ${xyTable("Day", "Area", xs, ys)} The least-squares line is ${m(
          lineEq(round(a, 2), round(b, 2)),
        )}. Find the residuals and use them to decide whether a linear model is appropriate.`,
        model: `Residuals: ${res.join(", ")}. They go from positive to negative and back to positive, a U-shaped pattern, so a linear model is not appropriate; the growth is curved.`,
        rubric: "1 point: residuals computed correctly (actual minus predicted). 1 point: identifies the curved pattern and concludes a linear model is not appropriate.",
      });
    },
  },
]);

export const unit2Questions: QuestionTemplate[] = [...l6, ...l7, ...l8, ...l9];
