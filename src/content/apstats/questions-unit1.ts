import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { m } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { categorical, counts, normals, quant, studies, variables } from "./contexts";
import {
  fixed,
  invNorm,
  list,
  mean,
  median,
  normalCdf,
  quartiles,
  round,
  sample,
  sd,
  stemplot,
  sum,
  table,
  tx,
} from "./stats";

const pct = (x: number, d = 1) => `${fixed(x * 100, d)}%`;

/** A frequency table for a categorical variable. */
function catTable(cats: string[], col: string, values: Array<string | number>): string {
  return table([[tx("Category"), ...cats.map(tx)], [tx(col), ...values]], `l|${"c".repeat(cats.length)}`);
}

/** Frequencies for 7 consecutive values with a given shape. */
type Shape = "right" | "left" | "symmetric";
function shapedFreqs(r: Rng, shape: Shape): number[] {
  const base = { right: [4, 9, 7, 5, 3, 2, 1], left: [1, 2, 3, 5, 7, 9, 4], symmetric: [1, 3, 6, 9, 6, 3, 1] }[shape];
  const scale = r.int(1, 2);
  if (shape === "symmetric") {
    const half = base.slice(0, 4).map((f) => f * scale + r.int(0, 1));
    return [...half, ...half.slice(0, 3).reverse()];
  }
  return base.map((f) => f * scale + r.int(0, 1));
}
const shapeName = { right: "skewed right", left: "skewed left", symmetric: "roughly symmetric" };

function freqTable(values: number[], freqs: number[], label: string): string {
  return table([[tx(label), ...values], [tx("Frequency"), ...freqs]], `l|${"c".repeat(values.length)}`);
}

function expand(values: number[], freqs: number[]): number[] {
  return values.flatMap((v, i) => Array<number>(freqs[i]).fill(v));
}

function quantData(r: Rng, n: number) {
  const c = r.pick(quant.filter((q) => q.max === undefined));
  const mu = r.int(c.mu[0], c.mu[1]);
  const sigma = r.int(c.sigma[0], c.sigma[1]);
  return { c, data: sample(r, n, mu, sigma, c.min, c.max) };
}

/** Distinct whole-number data, sorted, from a context (for questions that need a clean order). */
function distinctData(r: Rng, n: number, lo: number, hi: number): number[] {
  const s = new Set<number>();
  while (s.size < n) s.add(r.int(lo, hi));
  return [...s].sort((a, b) => a - b);
}

// ───────────── Worked-solution helpers ─────────────
const ordinal = (k: number) => `${k}${k % 10 === 1 && k % 100 !== 11 ? "st" : k % 10 === 2 && k % 100 !== 12 ? "nd" : k % 10 === 3 && k % 100 !== 13 ? "rd" : "th"}`;

/** "There are 9 values, so the median is the 5th value in order: 33." */
function medianStep(sorted: number[]): string {
  const n = sorted.length;
  if (n % 2) return `There are ${n} values, so the median is the ${ordinal((n + 1) / 2)} value in order: ${m(median(sorted))}.`;
  return `There are ${n} values, so the median is the average of the ${ordinal(n / 2)} and ${ordinal(n / 2 + 1)} values in order: ${m(`\\frac{${sorted[n / 2 - 1]} + ${sorted[n / 2]}}{2} = ${median(sorted)}`)}.`;
}

/** The lower and upper halves used for quartiles. */
function halvesStep(sorted: number[]): string {
  const n = sorted.length;
  const h = Math.floor(n / 2);
  return `Lower half: ${m(list(sorted.slice(0, h)))}. Upper half: ${m(list(sorted.slice(n - h)))}${n % 2 ? ". The median is left out of both halves because there is an odd number of values" : ""}.`;
}

/** Running totals for a frequency table, to locate the median. */
function cumulativeStep(values: number[], freqs: number[]): string {
  let run = 0;
  const parts = values.map((v, i) => {
    run += freqs[i];
    return `${v}: ${run}`;
  });
  return `Running totals of the frequencies (value: number of values up to and including it): ${parts.join(", ")}.`;
}

const sortNum = (xs: number[]) => [...xs].sort((a, b) => a - b);

// ───────────── Lesson 1: Categorical data ─────────────
const l1 = lessonTemplates("aps.l1", "aps-categorical-data", [
  {
    skill: "Classify a variable as categorical or quantitative",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const v = r.pick(variables);
      const cat = "Categorical: its values are labels or groups";
      const qua = "Quantitative: its values are numbers where arithmetic makes sense";
      return mcQ(r, {
        solution: [
          "Ask: would adding or averaging the values give a meaningful number?",
          v.kind === "categorical"
            ? `No. Values of ${v.name} are labels or groups, so the variable is categorical, even when the labels are numbers.`
            : `Yes. Values of ${v.name} are measured or counted amounts, so the variable is quantitative.`,
        ],
        prompt: `A survey records each student's **${v.name}**. Which best describes this variable?`,
        correct: v.kind === "categorical" ? cat : qua,
        wrong: [
          v.kind === "categorical" ? qua : cat,
          "Quantitative: any variable recorded with numbers is quantitative",
          "Categorical: it has only a few possible values",
        ],
      });
    },
  },
  {
    skill: "Pick out the quantitative or categorical variable",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const want = r.pick(["quantitative", "categorical"] as const);
      const right = r.pick(variables.filter((v) => v.kind === want));
      const others = r.shuffle(variables.filter((v) => v.kind !== want)).slice(0, 3);
      return mcQ(r, {
        solution: [
          "A quantitative variable has number values where arithmetic, like averaging, makes sense. A categorical variable places individuals into groups.",
          `Check each choice. Only ${right.name} is ${want}.`,
        ],
        prompt: `A school collects data on its students. Which of these variables is **${want}**?`,
        correct: right.name,
        wrong: others.map((v) => v.name),
      });
    },
  },
  {
    skill: "Find a relative frequency",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(categorical);
      const f = c.cats.map(() => r.int(8, 60));
      const i = r.int(0, 3);
      const n = sum(f);
      return numQ({
        solution: [
          `Find the total: ${m(`${f.join(" + ")} = ${n}`)}.`,
          `Relative frequency is count divided by total: ${m(`\\frac{${f[i]}}{${n}} \\approx ${fixed(f[i] / n, 3)}`)}.`,
        ],
        prompt: `A random sample of ${c.who} was asked about their ${c.variable}. ${catTable(c.cats, "Count", f)}What is the relative frequency of **${c.cats[i]}**? Give a decimal rounded to three places.`,
        answer: fixed(f[i] / n, 3),
        display: `${m(`\\frac{${f[i]}}{${n}} \\approx ${fixed(f[i] / n, 3)}`)}`,
        tolerance: 0.0011,
      });
    },
  },
  {
    skill: "Find a count from a percent",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(categorical);
      const n = r.pick([200, 300, 400, 500, 600, 800]);
      const p = r.int(6, 55);
      const cat = r.pick(c.cats);
      return numQ({
        solution: [
          `Write the percent as a decimal: ${p}% = ${m(p / 100)}.`,
          `Multiply by the number surveyed: ${m(`${p / 100} \\times ${n} = ${(n * p) / 100}`)}.`,
        ],
        prompt: `In a survey of ${n} ${c.who} about their ${c.variable}, ${p}% chose ${cat}. How many ${c.who} chose ${cat}?`,
        answer: (n * p) / 100,
      });
    },
  },
  {
    skill: "Find a missing relative frequency",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(categorical);
      const parts = [r.int(10, 30), r.int(10, 30), r.int(10, 25)];
      const last = 100 - sum(parts);
      const i = r.int(0, 3);
      const rel = [...parts, last];
      [rel[i], rel[3]] = [rel[3], rel[i]];
      const shown = rel.map((p, j) => (j === i ? "?" : fixed(p / 100, 2)));
      return numQ({
        solution: [
          "The relative frequencies of all the categories add to 1.",
          `Subtract the known ones from 1: ${m(`1 - ${parts.map((q) => fixed(q / 100, 2)).join(" - ")} = ${fixed(last / 100, 2)}`)}.`,
        ],
        prompt: `Here is the relative frequency distribution of ${c.variable} for a group of ${c.who}. ${catTable(c.cats, "Relative frequency", shown)}What is the missing relative frequency for **${c.cats[i]}**?`,
        answer: fixed(last / 100, 2),
        display: m(`1 - ${parts.map((p) => fixed(p / 100, 2)).join(" - ")} = ${fixed(last / 100, 2)}`),
        tolerance: 0.001,
      });
    },
  },
  {
    skill: "Combine relative frequencies",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(categorical);
      const f = c.cats.map(() => r.int(8, 60));
      const [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2).sort();
      const n = sum(f);
      const p = (f[i] + f[j]) / n;
      return numQ({
        solution: [
          `Add the counts for the two categories: ${m(`${f[i]} + ${f[j]} = ${f[i] + f[j]}`)}.`,
          `Divide by the total, ${m(n)}: ${m(`\\frac{${f[i] + f[j]}}{${n}} \\approx ${fixed(p, 3)}`)}.`,
        ],
        prompt: `A sample of ${c.who} reported their ${c.variable}. ${catTable(c.cats, "Count", f)}What proportion chose either **${c.cats[i]}** or **${c.cats[j]}**? Give a decimal rounded to three places.`,
        answer: fixed(p, 3),
        display: m(`\\frac{${f[i]} + ${f[j]}}{${n}} \\approx ${fixed(p, 3)}`),
        tolerance: 0.0011,
      });
    },
  },
  {
    skill: "Find the total from a count and percent",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(categorical);
      const n = r.pick([120, 150, 160, 200, 240, 250, 300, 400]);
      const p = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45].filter((q) => (n * q) % 100 === 0));
      const cat = r.pick(c.cats);
      return numQ({
        solution: [
          `The count is ${p}% of the total: ${m(`${(n * p) / 100} = ${p / 100} \\times \\text{total}`)}.`,
          `Divide: ${m(`\\text{total} = \\frac{${(n * p) / 100}}{${p / 100}} = ${n}`)}.`,
        ],
        prompt: `In a survey about ${c.variable}, ${(n * p) / 100} ${c.who} chose ${cat}. This was ${p}% of everyone surveyed. How many ${c.who} were surveyed?`,
        answer: n,
      });
    },
  },
  {
    skill: "Compare groups of different sizes",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(categorical);
      const cat = r.pick(c.cats);
      // Group B has the larger count but the smaller proportion.
      const nA = r.pick([40, 50, 60, 80]);
      const pA = r.pick([0.3, 0.35, 0.4, 0.45, 0.5]);
      const nB = nA * r.pick([3, 4]);
      const pB = pA - r.pick([0.1, 0.15]);
      const a = Math.round(nA * pA);
      const b = Math.round(nB * pB);
      const sa = fixed(a / nA, 2);
      const sb = fixed(b / nB, 2);
      return mcQ(r, {
        solution: [
          "The towns surveyed different numbers of people, so compare proportions, not counts.",
          `Town A: ${m(`\\frac{${a}}{${nA}} = ${sa}`)}. Town B: ${m(`\\frac{${b}}{${nB}} = ${sb}`)}.`,
          `${sa} is greater than ${sb}, so Town A has the greater proportion, even though Town B has the larger count.`,
        ],
        prompt: `At Town A, ${a} of ${nA} ${c.who} chose ${cat} for ${c.variable}. At Town B, ${b} of ${nB} ${c.who} chose ${cat}. Which town has the greater proportion choosing ${cat}?`,
        correct: `Town A, because ${sa} is greater than ${sb}`,
        wrong: [
          `Town B, because ${b} is greater than ${a}`,
          `Town B, because it surveyed more ${c.who}`,
          "They are the same, because both are samples",
        ],
      });
    },
  },
  {
    skill: "Choose an appropriate graph",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const kind = r.pick(["categorical", "quantitative"] as const);
      // Continuous quantitative variables only: a bar graph of a small discrete count would also be acceptable.
      const v = r.pick(variables.filter((x) => x.kind === kind && !x.name.startsWith("number of")));
      const catGraphs = ["Bar graph", "Pie chart"];
      const quantGraphs = ["Histogram", "Dotplot", "Boxplot", "Stemplot"];
      return mcQ(r, {
        solution: [
          `${v.name[0].toUpperCase() + v.name.slice(1)} is ${kind}.`,
          kind === "categorical"
            ? "Categorical data are shown with bar graphs or pie charts. Histograms, dotplots, stemplots and boxplots need a number line."
            : "Quantitative data are shown on a number line: dotplots, stemplots, histograms or boxplots. Bar graphs and pie charts are for categories.",
        ],
        prompt: `Which graph is appropriate for displaying the distribution of the variable **${v.name}** for a class of students?`,
        correct: r.pick(kind === "categorical" ? catGraphs : quantGraphs),
        wrong: kind === "categorical" ? r.shuffle(quantGraphs) : [...catGraphs, "Two-way table"],
      });
    },
  },
  {
    skill: "Spot a misleading bar graph",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(categorical);
      const start = r.pick([20, 40, 50, 80, 100]);
      const k = r.int(2, 6);
      const t = r.int(3, 6);
      const lo = start + k;
      const hi = start + k * t;
      const [x, y] = r.shuffle(c.cats).slice(0, 2);
      return numQ({
        solution: [
          `Each bar's visible height starts at ${start}: ${m(`${hi} - ${start} = ${hi - start}`)} and ${m(`${lo} - ${start} = ${lo - start}`)}.`,
          `Visible ratio: ${m(`\\frac{${hi - start}}{${lo - start}} = ${t}`)}.`,
          `The real ratio is only ${m(`\\frac{${hi}}{${lo}} \\approx ${fixed(hi / lo, 1)}`)}, so starting the axis above 0 exaggerates the difference.`,
        ],
        prompt: `A bar graph of ${c.variable} shows ${hi} ${c.who} chose ${x} and ${lo} chose ${y}. The vertical axis starts at ${start} instead of 0. How many times as tall as the ${y} bar does the ${x} bar look?`,
        answer: t,
        display: `${m(`\\frac{${hi} - ${start}}{${lo} - ${start}} = ${t}`)} times as tall, even though ${x} is only about ${fixed(hi / lo, 1)} times as common.`,
      });
    },
  },
  {
    skill: "Identify the individuals in a data set",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const s = r.pick(studies);
      return mcQ(r, {
        solution: [
          "Individuals are the people, animals or things the data describe. Variables are the characteristics recorded about each one.",
          `The variables here are ${s.vars.toLowerCase()}. They are recorded for each of the individuals: ${s.individuals.toLowerCase()}.`,
        ],
        prompt: `${s.setup} Who or what are the individuals in this data set?`,
        correct: s.individuals,
        wrong: [s.vars, ...s.wrong],
      });
    },
  },
  {
    skill: "Explain why to compare proportions, not counts",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.pick(categorical);
      const cat = r.pick(c.cats);
      const nA = r.pick([50, 60, 80]);
      const nB = nA * 3;
      const a = Math.round(nA * r.pick([0.4, 0.45, 0.5]));
      const b = Math.round(nB * r.pick([0.25, 0.3]));
      return writtenQ({
        prompt: `In Town A, ${a} of ${nA} ${c.who} surveyed chose ${cat} for ${c.variable}. In Town B, ${b} of ${nB} chose ${cat}. A reporter writes, "${cat} is more popular in Town B." Do you agree? Support your answer with calculations.`,
        model: `No. Town B has more ${c.who} choosing ${cat} only because it surveyed more people. The proportions are ${m(`${a}/${nA} \\approx ${fixed(a / nA, 2)}`)} in Town A and ${m(`${b}/${nB} \\approx ${fixed(b / nB, 2)}`)} in Town B, so ${cat} is more popular in Town A.`,
        rubric: "1 point: computes both proportions correctly. 1 point: concludes Town A has the greater proportion and explains that counts mislead because the sample sizes differ.",
      });
    },
  },
  {
    skill: "Classify and justify two variables",
    difficulty: 1,
    type: "written",
    generate: (r) => {
      const c = r.pick(variables.filter((v) => v.kind === "categorical" && /code|number|grade|month/.test(v.name)));
      const q = r.pick(variables.filter((v) => v.kind === "quantitative"));
      return writtenQ({
        prompt: `A data set includes each student's **${c.name}** and **${q.name}**. Classify each variable as categorical or quantitative, and explain your reasoning.`,
        model: `${c.name[0].toUpperCase() + c.name.slice(1)} is categorical: even if its values look like numbers, they are labels, and averaging them would not mean anything. ${q.name[0].toUpperCase() + q.name.slice(1)} is quantitative: its values are measured amounts, and an average is meaningful.`,
        rubric: "1 point: both classified correctly. 1 point: justification uses whether arithmetic (like averaging) makes sense, not just whether the values are numbers.",
      });
    },
  },
]);

// ───────────── Lesson 2: Describing distributions ─────────────
const l2 = lessonTemplates("aps.l2", "aps-describing-distributions", [
  {
    skill: "Identify the shape of a distribution",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const c = r.pick(counts);
      const shape = r.pick(["right", "left", "symmetric"] as const);
      const values = [0, 1, 2, 3, 4, 5, 6].map((v) => v + c.start);
      const f = shapedFreqs(r, shape);
      return mcQ(r, {
        solution: [
          "Look at where most of the values are and which way the frequencies trail off (the tail).",
          shape === "right"
            ? "Most values are at the low end and the frequencies taper off toward larger values. The long tail is on the right: skewed right."
            : shape === "left"
              ? "Most values are at the high end and the frequencies taper off toward smaller values. The long tail is on the left: skewed left."
              : "The frequencies rise to a single peak in the middle and fall off the same way on both sides: roughly symmetric.",
        ],
        prompt: `The table shows the ${c.what} for a sample of ${c.who}. ${freqTable(values, f, "Value")}Which best describes the shape of the distribution?`,
        correct: shapeName[shape][0].toUpperCase() + shapeName[shape].slice(1),
        wrong: ["Skewed right", "Skewed left", "Roughly symmetric", "Uniform"],
      });
    },
  },
  {
    skill: "Find the median from a frequency table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(counts);
      const values = [0, 1, 2, 3, 4, 5, 6].map((v) => v + c.start);
      const f = shapedFreqs(r, r.pick(["right", "left", "symmetric"] as const));
      const data = expand(values, f);
      return numQ({
        solution: [
          cumulativeStep(values, f),
          medianStep(data),
        ],
        prompt: `The table shows the ${c.what} for ${data.length} ${c.who}. ${freqTable(values, f, "Value")}Find the median.`,
        answer: median(data),
      });
    },
  },
  {
    skill: "Find the mean from a frequency table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(counts);
      const values = [0, 1, 2, 3, 4, 5, 6].map((v) => v + c.start);
      const f = shapedFreqs(r, r.pick(["right", "left", "symmetric"] as const));
      const data = expand(values, f);
      const mu = mean(data);
      return numQ({
        solution: [
          `Multiply each value by its frequency and add: ${m(`${values.map((v, i) => `${v} \\cdot ${f[i]}`).join(" + ")} = ${sum(data)}`)}.`,
          `Divide by the number of values, ${m(data.length)}: ${m(`\\frac{${sum(data)}}{${data.length}} \\approx ${fixed(mu, 2)}`)}.`,
        ],
        prompt: `The table shows the ${c.what} for ${data.length} ${c.who}. ${freqTable(values, f, "Value")}Find the mean. Round to two decimal places.`,
        answer: fixed(mu, 2),
        display: m(`\\bar{x} = \\frac{${sum(data)}}{${data.length}} \\approx ${fixed(mu, 2)}`),
        tolerance: 0.011,
      });
    },
  },
  {
    skill: "Relate shape to mean and median",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const shape = r.pick(["right", "left", "symmetric"] as const);
      const c = r.pick(quant);
      const right = "The mean is greater than the median";
      const left = "The mean is less than the median";
      const same = "The mean and median are about equal";
      return mcQ(r, {
        solution: [
          "The median is resistant, but the mean is pulled toward a long tail.",
          shape === "symmetric"
            ? "With no tail on either side, the mean and median are about equal."
            : `A tail toward ${shape === "right" ? "larger" : "smaller"} values pulls the mean ${shape === "right" ? "above" : "below"} the median.`,
        ],
        prompt: `A dotplot of the ${c.what} for a large group of ${c.who} is ${shape === "symmetric" ? "roughly symmetric with no outliers" : `strongly ${shapeName[shape]}`}. How do the mean and median most likely compare?`,
        correct: { right, left, symmetric: same }[shape],
        wrong: [right, left, same, "There is no way to tell without the data"],
      });
    },
  },
  {
    skill: "Count values in a histogram class",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, data } = quantData(r, r.int(14, 18));
      const lo = Math.floor(median(data) / 10) * 10 + r.pick([-10, 0]);
      const k = data.filter((x) => x >= lo && x < lo + 10).length;
      return numQ({
        solution: [
          `Order the data: ${m(list(sortNum(data)))}.`,
          `Values from ${lo} up to but not including ${lo + 10}: ${k === 0 ? "none" : m(list(sortNum(data).filter((x) => x >= lo && x < lo + 10)))}. That is ${k}.`,
        ],
        prompt: `Here are the ${c.what} (in ${c.unit}) for ${data.length} ${c.who}: ${m(list(data))}. A histogram uses classes of width 10. How many values fall in the class from ${lo} up to but not including ${lo + 10}?`,
        answer: k,
      });
    },
  },
  {
    skill: "Find the median from a stemplot",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const n = r.int(13, 19);
      const data = sample(r, n, r.int(40, 70), r.int(8, 14), 10, 99);
      const s = [...data].sort((a, b) => a - b);
      return numQ({
        solution: [
          "A stemplot lists the values in order, so count leaves from the top.",
          medianStep(s),
        ],
        prompt: `The stemplot shows the scores of ${n} students on a project. ${stemplot(data, `${Math.floor(s[0] / 10)} | ${s[0] % 10} means ${s[0]} points`)} Find the median score.`,
        answer: median(data),
      });
    },
  },
  {
    skill: "Read values from a stemplot",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const n = r.int(13, 19);
      const data = sample(r, n, r.int(40, 70), r.int(8, 14), 10, 99);
      const s = [...data].sort((a, b) => a - b);
      const cut = s[Math.floor(n * r.pick([0.6, 0.7, 0.8]))];
      return numQ({
        solution: [
          `Values greater than ${cut}: ${m(list(s.filter((x) => x > cut)))}.`,
          `There are ${data.filter((x) => x > cut).length} of them.`,
        ],
        prompt: `The stemplot shows the number of minutes ${n} runners took to finish a trail race. ${stemplot(data, `${Math.floor(s[0] / 10)} | ${s[0] % 10} means ${s[0]} minutes`)} How many runners took more than ${cut} minutes?`,
        answer: data.filter((x) => x > cut).length,
      });
    },
  },
  {
    skill: "Find the range from a stemplot",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const n = r.int(12, 18);
      const data = sample(r, n, r.int(40, 70), r.int(8, 14), 10, 99);
      const s = [...data].sort((a, b) => a - b);
      return numQ({
        solution: [
          `The smallest value is the first leaf on the first stem: ${s[0]}. The largest is the last leaf on the last stem: ${s[n - 1]}.`,
          `Range = maximum − minimum: ${m(`${s[n - 1]} - ${s[0]} = ${s[n - 1] - s[0]}`)}.`,
        ],
        prompt: `The stemplot shows the ages of ${n} people at a community meeting. ${stemplot(data, `${Math.floor(s[0] / 10)} | ${s[0] % 10} means ${s[0]} years old`)} Find the range of the ages.`,
        answer: s[n - 1] - s[0],
        display: m(`${s[n - 1]} - ${s[0]} = ${s[n - 1] - s[0]}`),
      });
    },
  },
  {
    skill: "Spot an unusual value",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      // Plant one far-away value, and keep only data sets where it is the single value outside the 1.5 IQR fences.
      let c = quant[0];
      let data: number[] = [];
      let odd = 0;
      for (let i = 0; i < 100; i++) {
        ({ c, data } = quantData(r, r.int(10, 13)));
        const s = [...data].sort((a, b) => a - b);
        const spread = Math.max(...s) - Math.min(...s) + 4;
        const high = r.next() < 0.5 || s[0] - spread * 2 < c.min;
        odd = high ? s[s.length - 1] + spread * 2 : s[0] - spread * 2;
        const { q1, q3 } = quartiles([...data, odd]);
        const lo = q1 - 1.5 * (q3 - q1);
        const hi = q3 + 1.5 * (q3 - q1);
        if (data.every((x) => x >= lo && x <= hi)) break;
      }
      const all = r.shuffle([...data, odd]);
      const others = r.shuffle([...new Set(data)]).slice(0, 3);
      const qs = quartiles([...data, odd]);
      const iq = qs.q3 - qs.q1;
      return mcQ(r, {
        solution: [
          `With all ${all.length} values, ${m(`Q_1 = ${qs.q1}`)} and ${m(`Q_3 = ${qs.q3}`)}, so ${m(`IQR = ${iq}`)}.`,
          `Fences: ${m(`${qs.q1} - 1.5(${iq}) = ${round(qs.q1 - 1.5 * iq, 2)}`)} and ${m(`${qs.q3} + 1.5(${iq}) = ${round(qs.q3 + 1.5 * iq, 2)}`)}.`,
          `Only ${odd} is outside the fences, so it is an outlier.`,
        ],
        prompt: `Here are the ${c.what} (in ${c.unit}) for ${all.length} ${c.who}: ${m(list(all))}. Which value is most likely an outlier?`,
        correct: `${odd}`,
        wrong: others.map(String),
      });
    },
  },
  {
    skill: "Find a percent from a frequency table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(counts);
      const values = [0, 1, 2, 3, 4, 5, 6].map((v) => v + c.start);
      const f = shapedFreqs(r, r.pick(["right", "left", "symmetric"] as const));
      const k = values[r.int(2, 5)];
      const n = sum(f);
      const at = sum(f.filter((_, i) => values[i] >= k));
      return numQ({
        solution: [
          `Add the frequencies for values ${k} and above: ${m(`${f.filter((_, i) => values[i] >= k).join(" + ")} = ${at}`)}.`,
          `Divide by the total and convert to a percent: ${m(`\\frac{${at}}{${n}} \\approx ${fixed(at / n, 3)}`)}, about ${pct(at / n)}.`,
        ],
        prompt: `The table shows the ${c.what} for ${n} ${c.who}. ${freqTable(values, f, "Value")}What percent of the ${c.who} had a value of ${k} or more? Enter the percent as a number rounded to one decimal place, without the % sign.`,
        answer: fixed((at / n) * 100, 1),
        display: `${m(`\\frac{${at}}{${n}}`)} ≈ ${pct(at / n)}`,
        tolerance: 0.11,
      });
    },
  },
  {
    skill: "Infer shape from mean and median",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(quant);
      const med = r.int(c.mu[0], c.mu[1]);
      const gap = r.int(4, 10);
      const dir = r.pick(["right", "left"] as const);
      const mu = dir === "right" ? med + gap : med - gap;
      return mcQ(r, {
        solution: [
          "The mean is pulled toward the long tail; the median is not.",
          `The mean (${mu}) is ${dir === "right" ? "greater" : "less"} than the median (${med}), so the tail is most likely toward ${dir === "right" ? "larger" : "smaller"} values: skewed ${dir}.`,
        ],
        prompt: `For a large sample of ${c.who}, the ${c.what} have a mean of ${mu} ${c.unit} and a median of ${med} ${c.unit}. Which shape is most likely?`,
        correct: `Skewed ${dir}`,
        wrong: [`Skewed ${dir === "right" ? "left" : "right"}`, "Roughly symmetric", "Uniform"],
      });
    },
  },
  {
    skill: "Describe a distribution in context",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const n = r.int(15, 19);
      let data: number[] = [];
      let outlier = 0;
      let fence = 0;
      for (let i = 0; i < 100; i++) {
        data = sample(r, n - 1, 50 + r.int(0, 10), 7, 10, 95);
        outlier = Math.min(99, Math.max(...data) + r.int(15, 25));
        const { q1, q3 } = quartiles([...data, outlier]);
        fence = q3 + 1.5 * (q3 - q1);
        const lowFence = q1 - 1.5 * (q3 - q1);
        // The planted value must be the only outlier.
        if (outlier > fence && data.every((x) => x >= lowFence && x <= fence)) break;
      }
      const rest = [...data];
      data.push(outlier);
      const s = [...data].sort((a, b) => a - b);
      // Describe the shape of the other values from mean versus median, relative to their spread.
      const lean = (mean(rest) - median(rest)) / sd(rest);
      const shape = lean > 0.2 ? "skewed right" : lean < -0.2 ? "skewed left" : "roughly symmetric";
      return writtenQ({
        prompt: `The stemplot shows the number of minutes ${n} students spent exercising on Saturday. ${stemplot(data, `${Math.floor(s[0] / 10)} | ${s[0] % 10} means ${s[0]} minutes`)} Describe the distribution.`,
        model: `Shape: apart from one value, the exercise times are ${shape} and single-peaked (answers may differ slightly in describing shape from a small sample). Outliers: ${outlier} minutes is a high outlier; it is above the upper fence of ${m(`Q_3 + 1.5 \\cdot IQR = ${fixed(fence, 1)}`)} minutes. Center: the median is ${median(data)} minutes. Variability: times range from ${s[0]} to ${s[n - 1]} minutes (range ${s[n - 1] - s[0]}), or ${s[0]} to ${s[n - 2]} without the outlier.`,
        rubric: "2 points: correct shape, the outlier, a reasonable center and a measure of variability, all in context (exercise minutes). 1 point: three of the four, or all four without context. 0 points: fewer than three.",
        points: 2,
      });
    },
  },
  {
    skill: "Compare two distributions",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const c = r.pick(counts);
      const values = [0, 1, 2, 3, 4, 5, 6].map((v) => v + c.start);
      const fa = shapedFreqs(r, "right");
      const fb = shapedFreqs(r, "symmetric");
      const a = expand(values, fa);
      const b = expand(values, fb);
      const ra = Math.max(...a) - Math.min(...a);
      const rb = Math.max(...b) - Math.min(...b);
      const qa = quartiles(a);
      const qb = quartiles(b);
      const ia = qa.q3 - qa.q1;
      const ib = qb.q3 - qb.q1;
      return writtenQ({
        prompt: `The ${c.what} were recorded for two samples of ${c.who}. Group A: ${freqTable(values, fa, "Value")}Group B: ${freqTable(values, fb, "Value")}Compare the distributions.`,
        model: `Shape: Group A's distribution is skewed right; Group B's is roughly symmetric. Center: Group A's median (${median(a)}) is ${median(a) < median(b) ? "less than" : median(a) > median(b) ? "greater than" : "equal to"} Group B's median (${median(b)}). Variability: Group A's IQR is ${ia} and Group B's is ${ib} (ranges ${ra} and ${rb}), so Group ${ia < ib ? "A" : ia > ib ? "B" : "A and Group B"} ${ia === ib ? "have similar variability" : "has less variability"}. Neither group has clear outliers.`,
        rubric: "2 points: compares shape, center and variability using comparative language (greater than, less than, similar) and context. 1 point: two of the three compared, or values listed without comparing. 0 points: otherwise.",
        points: 2,
      });
    },
  },
]);

// ───────────── Lesson 3: Summary statistics ─────────────
const l3 = lessonTemplates("aps.l3", "aps-summary-statistics", [
  {
    skill: "Find the mean",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, data } = quantData(r, r.int(7, 10));
      const mu = mean(data);
      return numQ({
        solution: [
          `Add the values: ${m(`${data.join(" + ")} = ${sum(data)}`)}.`,
          `Divide by the number of values: ${m(`\\bar{x} = \\frac{${sum(data)}}{${data.length}} \\approx ${fixed(mu, 2)}`)}.`,
        ],
        prompt: `Find the mean of these ${c.what} (in ${c.unit}): ${m(list(data))}. Round to two decimal places.`,
        answer: fixed(mu, 2),
        display: m(`\\bar{x} = \\frac{${sum(data)}}{${data.length}} \\approx ${fixed(mu, 2)}`),
        tolerance: 0.011,
      });
    },
  },
  {
    skill: "Find the median",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, data } = quantData(r, r.int(8, 13));
      return numQ({
        solution: [
          `Order the data: ${m(list(sortNum(data)))}.`,
          medianStep(sortNum(data)),
        ],
        prompt: `Find the median of these ${c.what} (in ${c.unit}): ${m(list(data))}.`,
        answer: median(data),
      });
    },
  },
  {
    skill: "Find a quartile",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, data } = quantData(r, r.int(9, 14));
      const which = r.pick(["first", "third"] as const);
      const q = quartiles(data);
      return numQ({
        solution: [
          `Order the data: ${m(list(sortNum(data)))}.`,
          halvesStep(sortNum(data)),
          `${m(which === "first" ? "Q_1" : "Q_3")} is the median of the ${which === "first" ? "lower" : "upper"} half: ${m(which === "first" ? q.q1 : q.q3)}.`,
        ],
        prompt: `Find the ${which} quartile ${m(which === "first" ? "Q_1" : "Q_3")} of these ${c.what} (in ${c.unit}): ${m(list(data))}.`,
        answer: which === "first" ? q.q1 : q.q3,
      });
    },
  },
  {
    skill: "Find the interquartile range",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, data } = quantData(r, r.int(9, 14));
      const q = quartiles(data);
      return numQ({
        solution: [
          `Order the data: ${m(list(sortNum(data)))}.`,
          halvesStep(sortNum(data)),
          `${m(`Q_1 = ${q.q1}`)} and ${m(`Q_3 = ${q.q3}`)} (the medians of the halves).`,
          `${m(`IQR = Q_3 - Q_1 = ${q.q3} - ${q.q1} = ${q.q3 - q.q1}`)}.`,
        ],
        prompt: `Find the interquartile range of these ${c.what} (in ${c.unit}): ${m(list(data))}.`,
        answer: q.q3 - q.q1,
        display: m(`IQR = ${q.q3} - ${q.q1} = ${q.q3 - q.q1}`),
      });
    },
  },
  {
    skill: "Calculate a standard deviation",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const n = r.int(5, 6);
      const data = sample(r, n, r.int(10, 30), r.int(3, 6), 1);
      const s = sd(data);
      const xbar = mean(data);
      const sq = data.map((x) => (x - xbar) ** 2);
      return numQ({
        solution: [
          `Find the mean: ${m(`\\bar{x} = \\frac{${sum(data)}}{${n}} = ${fixed(xbar, 2)}`)}.`,
          `Square each deviation from the mean: ${m(data.map((x, i) => `(${x} - ${fixed(xbar, 2)})^2 \\approx ${fixed(sq[i], 2)}`).join(",\\ "))}.`,
          `Add them: ${m(`\\sum (x - \\bar{x})^2 \\approx ${fixed(sum(sq), 2)}`)}.`,
          `Divide by ${m(`n - 1 = ${n - 1}`)} and take the square root: ${m(`s_x = \\sqrt{\\frac{${fixed(sum(sq), 2)}}{${n - 1}}} \\approx ${fixed(s, 2)}`)}.`,
        ],
        prompt: `The numbers of customers who visited a food stand during ${n} randomly chosen hours were ${m(list(data))}. Find the standard deviation of these values. Round to two decimal places.`,
        answer: fixed(s, 2),
        display: m(`s_x \\approx ${fixed(s, 2)}`),
        tolerance: 0.011,
      });
    },
  },
  {
    skill: "Find an outlier fence",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const q1 = r.int(10, 60);
      const iqr = r.int(2, 15) * 2;
      const upper = r.next() < 0.5;
      const fence = upper ? q1 + iqr + 1.5 * iqr : q1 - 1.5 * iqr;
      return numQ({
        solution: [
          `${m(`IQR = ${q1 + iqr} - ${q1} = ${iqr}`)}, and ${m(`1.5 \\times ${iqr} = ${1.5 * iqr}`)}.`,
          upper ? `Upper fence: ${m(`Q_3 + 1.5 \\cdot IQR = ${q1 + iqr} + ${1.5 * iqr} = ${fence}`)}.` : `Lower fence: ${m(`Q_1 - 1.5 \\cdot IQR = ${q1} - ${1.5 * iqr} = ${fence}`)}.`,
        ],
        prompt: `A data set has ${m(`Q_1 = ${q1}`)} and ${m(`Q_3 = ${q1 + iqr}`)}. Using the ${m("1.5 \\times IQR")} rule, what is the ${upper ? "upper" : "lower"} fence for outliers?`,
        answer: fence,
        display: upper ? m(`${q1 + iqr} + 1.5(${iqr}) = ${fence}`) : m(`${q1} - 1.5(${iqr}) = ${fence}`),
      });
    },
  },
  {
    skill: "Decide whether a value is an outlier",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(quant);
      const q1 = r.int(c.mu[0] - 8, c.mu[0]);
      const iqr = r.int(4, 10);
      const q3 = q1 + iqr;
      const fence = q3 + 1.5 * iqr;
      const isOut = r.next() < 0.5;
      const max = isOut ? Math.ceil(fence) + r.int(1, 6) : Math.floor(fence) - r.int(1, 4);
      const min = q1 - r.int(1, Math.floor(iqr * 1.4));
      const med = q1 + r.int(1, iqr - 1);
      return mcQ(r, {
        solution: [
          `${m(`IQR = ${q3} - ${q1} = ${iqr}`)}.`,
          `Upper fence: ${m(`${q3} + 1.5(${iqr}) = ${fence}`)}.`,
          isOut ? `The maximum, ${max}, is above ${fence}, so it is an outlier.` : `The maximum, ${max}, is below ${fence}, so it is not an outlier.`,
        ],
        prompt: `The five-number summary of the ${c.what} (in ${c.unit}) for a group of ${c.who} is: minimum ${min}, ${m("Q_1")} ${q1}, median ${med}, ${m("Q_3")} ${q3}, maximum ${max}. Is the maximum an outlier?`,
        correct: isOut ? `Yes, because ${max} is above the upper fence of ${fence}` : `No, because ${max} is below the upper fence of ${fence}`,
        wrong: [
          isOut ? `No, because ${max} is below the upper fence of ${fence}` : `Yes, because ${max} is above the upper fence of ${fence}`,
          "Yes, because the maximum is always an outlier",
          "No, because only values more than 3 IQRs from the median are outliers",
        ],
      });
    },
  },
  {
    skill: "Add a constant to every value",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.pick(quant);
      const mu = r.int(c.mu[0], c.mu[1]);
      const s = r.int(c.sigma[0], c.sigma[1]);
      const k = r.int(2, 10);
      const ask = r.pick(["mean", "standard deviation"] as const);
      return numQ({
        solution: [
          ask === "mean"
            ? `Adding ${k} to every value shifts the whole distribution up by ${k}, so the mean becomes ${m(`${mu} + ${k} = ${mu + k}`)}.`
            : `Adding ${k} to every value moves them all together; the distances between values do not change, so the standard deviation stays ${s}.`,
        ],
        prompt: `The ${c.what} for a group of ${c.who} have a mean of ${mu} ${c.unit} and a standard deviation of ${s} ${c.unit}. If ${k} is added to every value, what is the new ${ask}?`,
        answer: ask === "mean" ? mu + k : s,
      });
    },
  },
  {
    skill: "Change units with a linear transformation",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const muC = r.int(15, 30);
      const sC = r.int(2, 8);
      const ask = r.pick(["mean", "standard deviation", "IQR"] as const);
      const iqrC = sC + r.int(1, 4);
      const ans = ask === "mean" ? 1.8 * muC + 32 : ask === "standard deviation" ? 1.8 * sC : 1.8 * iqrC;
      return numQ({
        solution: [
          `${m("F = 1.8C + 32")} multiplies every value by 1.8, then adds 32.`,
          ask === "mean"
            ? `A measure of center is affected by both steps: ${m(`1.8(${muC}) + 32 = ${round(ans, 2)}`)}.`
            : `A measure of variability is multiplied by 1.8 but not changed by adding 32: ${m(`1.8(${ask === "IQR" ? iqrC : sC}) = ${round(ans, 2)}`)}.`,
        ],
        prompt: `Daily high temperatures in a city for one month have a mean of ${muC}°C, a standard deviation of ${sC}°C and an IQR of ${iqrC}°C. Each temperature is converted to Fahrenheit using ${m("F = 1.8C + 32")}. What is the ${ask} in °F?`,
        answer: round(ans, 2),
        display: ask === "mean" ? m(`1.8(${muC}) + 32 = ${round(ans, 2)}`) : m(`1.8(${ask === "IQR" ? iqrC : sC}) = ${round(ans, 2)}`),
      });
    },
  },
  {
    skill: "Identify resistant measures",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const c = r.pick(quant);
      return mcQ(r, {
        solution: [
          "The mean and standard deviation use the size of every value, so one extreme value pulls them a lot.",
          "The median and IQR depend only on the middle of the ordered data, so they are resistant.",
        ],
        prompt: `The ${c.what} for a group of ${c.who} include one extremely large value. Which pair of measures is least affected by this value?`,
        correct: "The median and the IQR",
        wrong: ["The mean and the standard deviation", "The mean and the IQR", "The median and the standard deviation"],
      });
    },
  },
  {
    skill: "Find a missing value from the mean",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, data } = quantData(r, r.int(5, 7));
      const missing = data[data.length - 1];
      const shown = data.slice(0, -1);
      const total = sum(data);
      if (total % data.length !== 0) {
        // Adjust the missing value so the mean is a whole number.
        const fix = data.length - (total % data.length);
        data[data.length - 1] = missing + fix;
      }
      const mu = mean(data);
      return numQ({
        solution: [
          `The total of all ${data.length} values is ${m(`${data.length} \\times ${mu} = ${data.length * mu}`)}.`,
          `The known values add to ${m(sum(shown))}, so the missing value is ${m(`${data.length * mu} - ${sum(shown)} = ${data[data.length - 1]}`)}.`,
        ],
        prompt: `The ${c.what} for ${data.length} ${c.who} have a mean of ${mu} ${c.unit}. ${data.length - 1} of the values are ${m(list(shown))}. What is the missing value?`,
        answer: data[data.length - 1],
        display: m(`${data.length}(${mu}) - ${sum(shown)} = ${data[data.length - 1]}`),
      });
    },
  },
  {
    skill: "Choose measures of center and variability",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.pick(quant);
      const skewed = r.next() < 0.5;
      const good = skewed ? "Median and IQR" : "Mean and standard deviation";
      return mcQ(r, {
        solution: [
          skewed
            ? "Skewness and outliers pull the mean and standard deviation, so use resistant measures: the median and IQR."
            : "With a symmetric shape and no outliers, the mean and standard deviation describe the data well and use every value.",
        ],
        prompt: `A histogram of the ${c.what} for a large group of ${c.who} is ${skewed ? "strongly skewed with several high outliers" : "roughly symmetric with no outliers"}. Which measures of center and variability are most appropriate?`,
        correct: good,
        wrong: [skewed ? "Mean and standard deviation" : "Median and IQR", "Mean and range", "Median and standard deviation"].filter((w) => w !== good),
      });
    },
  },
  {
    skill: "Interpret a standard deviation",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.pick(quant);
      const mu = r.int(c.mu[0], c.mu[1]);
      const s = round(r.int(c.sigma[0] * 10, c.sigma[1] * 10) / 10, 1);
      return writtenQ({
        prompt: `The ${c.what} for a sample of ${c.who} have a mean of ${mu} ${c.unit} and a standard deviation of ${s} ${c.unit}. Interpret the standard deviation in context.`,
        model: `The ${c.what} typically vary by about ${s} ${c.unit} from the mean of ${mu} ${c.unit}.`,
        rubric: "1 point: says values typically vary by about the standard deviation from the mean. 1 point: in context with units.",
      });
    },
  },
  {
    skill: "Explain the effect of an outlier",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const n = r.int(7, 9);
      const data = distinctData(r, n - 1, 20, 40);
      const big = r.int(90, 130);
      const all = [...data, big];
      const before = { mean: mean(all), med: median(all), sd: sd(all) };
      const after = { mean: mean(data), med: median(data), sd: sd(data) };
      return writtenQ({
        prompt: `The amounts (in dollars) that ${n} friends spent on concert merchandise were ${m(list(all))}. Explain how removing the ${big} would affect the mean, the median and the standard deviation. Then check your answer by calculating.`,
        model: `The mean drops a lot (from ${fixed(before.mean, 2)} to ${fixed(after.mean, 2)} dollars) and the standard deviation drops a lot (from ${fixed(before.sd, 2)} to ${fixed(after.sd, 2)} dollars), because both use every value and ${big} is far from the rest. The median barely changes (from ${before.med} to ${after.med} dollars) because it is resistant: it depends only on the middle of the ordered data.`,
        rubric: "1 point: correct direction and size of change for mean and standard deviation, with a reason. 1 point: median changes little, explained by resistance. Calculations should match the model.",
      });
    },
  },
]);

// ───────────── Lesson 4: Normal distributions ─────────────
function normalCtx(r: Rng, maxSigma = Infinity) {
  const c = r.pick(normals.filter((n) => Math.max(...n.sigma) <= maxSigma));
  return { c, mu: r.pick(c.mu), sigma: r.pick(c.sigma) };
}
/** A value whose z-score is a multiple of 0.01 (so table and technology agree). */
function normalValue(r: Rng, mu: number, sigma: number, zmin: number, zmax: number) {
  const z = r.int(Math.round(zmin * 20), Math.round(zmax * 20)) / 20; // steps of 0.05
  const x = round(mu + z * sigma, 2);
  return { x, z: (x - mu) / sigma };
}
const nm = (mu: number, sigma: number) => m(`N(${mu}, ${sigma})`);

const l4 = lessonTemplates("aps.l4", "aps-normal-distributions", [
  {
    skill: "Calculate a z-score",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, mu, sigma } = normalCtx(r);
      const { x, z } = normalValue(r, mu, sigma, -2.8, 2.8);
      return numQ({
        solution: [
          `${m("z = \\frac{x - \\mu}{\\sigma}")}: ${m(`\\frac{${x} - ${mu}}{${sigma}} = ${fixed(z, 2)}`)}.`,
          `${x} ${c.unit} is ${fixed(Math.abs(z), 2)} standard deviations ${z >= 0 ? "above" : "below"} the mean.`,
        ],
        prompt: `The ${c.what} have mean ${mu} ${c.unit} and standard deviation ${sigma} ${c.unit}. Find the z-score of ${x} ${c.unit}.`,
        answer: fixed(z, 2),
        display: m(`z = \\frac{${x} - ${mu}}{${sigma}} = ${fixed(z, 2)}`),
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Find a value from a z-score",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, mu, sigma } = normalCtx(r);
      const z = r.nonzero(-12, 12) / 4;
      const x = round(mu + z * sigma, 3);
      return numQ({
        solution: [
          `A z-score of ${m(z)} means ${Math.abs(z)} standard deviation${Math.abs(z) === 1 ? "" : "s"} ${z > 0 ? "above" : "below"} the mean.`,
          `${m("x = \\mu + z\\sigma")}: ${m(`${mu} + (${z})(${sigma}) = ${x}`)}.`,
        ],
        prompt: `The ${c.what} have mean ${mu} ${c.unit} and standard deviation ${sigma} ${c.unit}. What value has a z-score of ${m(z)}?`,
        answer: x,
        display: m(`${mu} + (${z})(${sigma}) = ${x}`),
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Use the empirical rule",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const { c, mu, sigma } = normalCtx(r);
      const regions = [0.15, 2.35, 13.5, 34, 34, 13.5, 2.35, 0.15];
      const a = r.int(-3, 2);
      const b = r.int(a + 1, 3);
      const p = round(sum(regions.slice(a + 4, b + 4)), 2);
      const v = (k: number) => round(mu + k * sigma, 2);
      return numQ({
        solution: [
          `${v(a)} is ${m(a)} and ${v(b)} is ${m(b)} standard deviations from the mean.`,
          `Add the empirical-rule areas between them (34%, 13.5%, 2.35% and 0.15% for the bands moving out from the mean): ${b - a === 1 ? `${p}%` : `${regions.slice(a + 4, b + 4).join("% + ")}% = ${p}%`}.`,
        ],
        prompt: `The ${c.what} are approximately normal with mean ${mu} ${c.unit} and standard deviation ${sigma} ${c.unit}. Use the 68–95–99.7 rule: about what percent of values fall between ${v(a)} and ${v(b)} ${c.unit}? Enter the percent as a number, without the % sign.`,
        answer: p,
        display: `${p}%`,
        tolerance: 0.05,
      });
    },
  },
  {
    skill: "Find a proportion below a value",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, mu, sigma } = normalCtx(r);
      const { x, z } = normalValue(r, mu, sigma, -2.5, 2.5);
      const p = normalCdf(z);
      return numQ({
        solution: [
          `Standardize: ${m(`z = \\frac{${x} - ${mu}}{${sigma}} = ${fixed(z, 2)}`)}.`,
          `Area to the left of ${m(`z = ${fixed(z, 2)}`)} from the table, or ${m(`\\text{normalcdf}(-1000, ${x}, ${mu}, ${sigma})`)}: about ${fixed(p, 4)}.`,
        ],
        prompt: `The ${c.what} are approximately normal, ${nm(mu, sigma)} ${c.unit}. What proportion are less than ${x} ${c.unit}? Give a decimal rounded to four places.`,
        answer: fixed(p, 4),
        display: `${m(`z = ${fixed(z, 2)}`)}, area to the left ≈ ${fixed(p, 4)}`,
        tolerance: 0.0025,
      });
    },
  },
  {
    skill: "Find a proportion above a value",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, mu, sigma } = normalCtx(r);
      const { x, z } = normalValue(r, mu, sigma, -2.5, 2.5);
      const p = 1 - normalCdf(z);
      return numQ({
        solution: [
          `Standardize: ${m(`z = \\frac{${x} - ${mu}}{${sigma}} = ${fixed(z, 2)}`)}.`,
          `The table gives area to the left: ${fixed(1 - p, 4)}. Area to the right is ${m(`1 - ${fixed(1 - p, 4)} = ${fixed(p, 4)}`)} (or ${m(`\\text{normalcdf}(${x}, 1000, ${mu}, ${sigma})`)}).`,
        ],
        prompt: `The ${c.what} are approximately normal, ${nm(mu, sigma)} ${c.unit}. What proportion are greater than ${x} ${c.unit}? Give a decimal rounded to four places.`,
        answer: fixed(p, 4),
        display: `${m(`z = ${fixed(z, 2)}`)}, area to the right ≈ ${fixed(p, 4)}`,
        tolerance: 0.0025,
      });
    },
  },
  {
    skill: "Find a proportion between two values",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const { c, mu, sigma } = normalCtx(r);
      const lo = normalValue(r, mu, sigma, -2.5, 0.5);
      const hi = normalValue(r, mu, sigma, lo.z + 0.3, 2.6);
      const p = normalCdf(hi.z) - normalCdf(lo.z);
      return numQ({
        solution: [
          `Standardize both values: ${m(`z = ${fixed(lo.z, 2)}`)} and ${m(`z = ${fixed(hi.z, 2)}`)}.`,
          `Subtract the areas to the left: ${m(`${fixed(normalCdf(hi.z), 4)} - ${fixed(normalCdf(lo.z), 4)} = ${fixed(p, 4)}`)} (or ${m(`\\text{normalcdf}(${lo.x}, ${hi.x}, ${mu}, ${sigma})`)}).`,
        ],
        prompt: `The ${c.what} are approximately normal, ${nm(mu, sigma)} ${c.unit}. What proportion are between ${lo.x} and ${hi.x} ${c.unit}? Give a decimal rounded to four places.`,
        answer: fixed(p, 4),
        display: `${m(`z = ${fixed(lo.z, 2)}`)} to ${m(`z = ${fixed(hi.z, 2)}`)}, area ≈ ${fixed(p, 4)}`,
        tolerance: 0.004,
      });
    },
  },
  {
    skill: "Find the value at a percentile",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      // Small spreads only: table and technology answers then agree to within 0.1.
      const { c, mu, sigma } = normalCtx(r, 15);
      const pctl = r.pick([5, 10, 15, 20, 25, 30, 70, 75, 80, 85, 90, 95, 99]);
      const top = r.next() < 0.5 && pctl >= 70;
      const z = invNorm(pctl / 100);
      const x = mu + z * sigma;
      const d = sigma < 1 ? 3 : 1;
      return numQ({
        solution: [
          top ? `The top ${100 - pctl}% means ${pctl}% of values are below this point.` : `The ${pctl}th percentile has ${pctl}% of values below it.`,
          `Find the z-score with area ${pctl / 100} to its left (table or ${m(`\\text{invNorm}(${pctl / 100})`)}): ${m(`z \\approx ${fixed(z, 3)}`)}.`,
          `Un-standardize: ${m(`x = ${mu} + (${fixed(z, 3)})(${sigma}) \\approx ${fixed(x, d)}`)}.`,
        ],
        prompt: top
          ? `The ${c.what} are approximately normal, ${nm(mu, sigma)} ${c.unit}. What value separates the top ${100 - pctl}% from the rest? Round to ${d === 3 ? "three decimal places" : "one decimal place"}.`
          : `The ${c.what} are approximately normal, ${nm(mu, sigma)} ${c.unit}. Find the ${pctl}th percentile. Round to ${d === 3 ? "three decimal places" : "one decimal place"}.`,
        answer: fixed(x, d),
        display: m(`z \\approx ${fixed(z, 3)},\\ x = ${mu} + (${fixed(z, 3)})(${sigma}) \\approx ${fixed(x, d)}`),
        tolerance: Math.max(0.006 * sigma, sigma < 1 ? 0.002 : 0.1),
      });
    },
  },
  {
    skill: "Compare performances with z-scores",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      // Ana has the higher raw score but the lower z-score half the time.
      const muA = r.int(60, 80);
      const sA = r.int(5, 12);
      const zA = r.int(4, 24) / 10;
      const muB = r.int(60, 80);
      const sB = r.int(5, 12);
      let zB = r.int(4, 24) / 10;
      if (Math.abs(zA - zB) < 0.3) zB = zA + 0.5;
      const xA = round(muA + zA * sA, 1);
      const xB = round(muB + zB * sB, 1);
      const better = zA > zB ? "Ana" : "Ben";
      const worse = better === "Ana" ? "Ben" : "Ana";
      const zs = { Ana: fixed(zA, 2), Ben: fixed(zB, 2) };
      const xs = { Ana: xA, Ben: xB };
      return mcQ(r, {
        solution: [
          "Different tests have different means and spreads, so compare z-scores, not raw scores.",
          `Ana: ${m(`z = \\frac{${xA} - ${muA}}{${sA}} = ${zs.Ana}`)}. Ben: ${m(`z = \\frac{${xB} - ${muB}}{${sB}} = ${zs.Ben}`)}.`,
          `${better}'s score is more standard deviations above the mean, so ${better} did better relative to the class.`,
        ],
        prompt: `Ana scored ${xA} on a chemistry test where the mean was ${muA} and the standard deviation was ${sA}. Ben scored ${xB} on a physics test where the mean was ${muB} and the standard deviation was ${sB}. Who did better relative to their class?`,
        correct: `${better}, because ${better}'s z-score (${zs[better]}) is greater than ${worse}'s (${zs[worse]})`,
        wrong: [
          `${worse}, because ${worse}'s z-score (${zs[worse]}) is greater than ${better}'s (${zs[better]})`,
          xs.Ana > xs.Ben ? "Ana, because Ana's raw score is higher" : "Ben, because Ben's raw score is higher",
          "They did equally well, because both scored above their class mean",
        ],
      });
    },
  },
  {
    skill: "Find a percentile in a data set",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const data = distinctData(r, 20, 50, 99);
      const k = r.int(3, 18);
      const val = data[k - 1];
      return numQ({
        solution: [
          `Count the values less than or equal to ${val}: it is the ${ordinal(k)} value in order, so ${k} values.`,
          `${m(`\\frac{${k}}{20} = ${k * 5 / 100}`)}, so ${val} is at the ${k * 5}th percentile.`,
        ],
        prompt: `The scores of 20 students on a test, in order, are ${m(list(data))}. Using "percent of values less than or equal to," what percentile is a score of ${val}? Enter a number without the % sign.`,
        answer: k * 5,
        display: `${m(`\\frac{${k}}{20}`)} = ${k * 5}th percentile`,
      });
    },
  },
  {
    skill: "Know the distribution of z-scores",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const { c, mu, sigma } = normalCtx(r);
      return mcQ(r, {
        solution: [
          `Subtracting the mean (${mu}) from every value shifts the center to 0.`,
          `Dividing every value by the standard deviation (${sigma}) makes the new standard deviation 1.`,
        ],
        prompt: `The ${c.what} have mean ${mu} ${c.unit} and standard deviation ${sigma} ${c.unit}. Every value is converted to a z-score. What are the mean and standard deviation of the z-scores?`,
        correct: "Mean 0, standard deviation 1",
        wrong: [`Mean ${mu}, standard deviation ${sigma}`, `Mean 0, standard deviation ${sigma}`, "Mean 1, standard deviation 0"],
      });
    },
  },
  {
    skill: "Find the mean from a proportion",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const { c, mu: mu0, sigma } = normalCtx(r, 15);
      const p = r.pick([0.05, 0.1, 0.2, 0.25, 0.75, 0.8, 0.9, 0.95]);
      const z = invNorm(p);
      const x = round(mu0 + round(z, 2) * sigma, 1);
      const mu = x - z * sigma;
      const d = sigma < 1 ? 3 : 1;
      return numQ({
        solution: [
          `Find the z-score with area ${p} to its left: ${m(`z \\approx ${fixed(z, 3)}`)}.`,
          `${m("x = \\mu + z\\sigma")}, so ${m("\\mu = x - z\\sigma")}: ${m(`${x} - (${fixed(z, 3)})(${sigma}) \\approx ${fixed(mu, d)}`)}.`,
        ],
        prompt: `The ${c.what} are approximately normal with standard deviation ${sigma} ${c.unit}. ${Math.round(p * 100)}% of values are less than ${x} ${c.unit}. What is the mean? Round to ${d === 3 ? "three decimal places" : "one decimal place"}.`,
        answer: fixed(mu, d),
        display: m(`\\mu = ${x} - (${fixed(z, 3)})(${sigma}) \\approx ${fixed(mu, d)}`),
        tolerance: Math.max(0.006 * sigma, sigma < 1 ? 0.002 : 0.1),
      });
    },
  },
  {
    skill: "Find the standard deviation from a proportion",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const mu = r.pick([50, 60, 80, 100, 120]);
      const sigma = r.int(4, 15);
      const p = r.pick([0.8, 0.85, 0.9, 0.95, 0.975]);
      const z = invNorm(p);
      const x = round(mu + z * sigma, 0);
      const s = (x - mu) / z;
      return numQ({
        solution: [
          `${Math.round((1 - p) * 1000) / 10}% above ${x} means ${Math.round(p * 1000) / 10}% below it.`,
          `Find the z-score with area ${p} to its left: ${m(`z \\approx ${fixed(z, 3)}`)}.`,
          `${m("z = \\frac{x - \\mu}{\\sigma}")}, so ${m(`\\sigma = \\frac{${x} - ${mu}}{${fixed(z, 3)}} \\approx ${fixed(s, 2)}`)}.`,
        ],
        prompt: `A machine fills bottles with a mean of ${mu} milliliters, and the fill amounts are approximately normal. ${Math.round((1 - p) * 1000) / 10}% of bottles contain more than ${x} milliliters. What is the standard deviation of the fill amounts? Round to two decimal places.`,
        answer: fixed(s, 2),
        display: m(`\\sigma = \\frac{${x} - ${mu}}{${fixed(z, 3)}} \\approx ${fixed(s, 2)}`),
        tolerance: 0.06,
      });
    },
  },
  {
    skill: "Justify a comparison with z-scores",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const muA = r.int(15, 22);
      const sA = r.int(2, 5);
      const muB = r.int(55, 75);
      const sB = r.int(6, 12);
      const zA = r.int(5, 25) / 10;
      let zB = r.int(5, 25) / 10;
      if (Math.abs(zA - zB) < 0.3) zB = round(zA + 0.6, 1);
      const xA = round(muA + zA * sA, 1);
      const xB = round(muB + zB * sB, 1);
      const winner = zA > zB ? "Mia" : "Leo";
      return writtenQ({
        prompt: `Mia long-jumped ${xA} feet at a track meet where the mean jump was ${muA} feet and the standard deviation was ${sA} feet. Leo had a vertical jump of ${xB} centimeters in a fitness test where the class mean was ${muB} centimeters and the standard deviation was ${sB} centimeters. Who performed better relative to their group? Justify your answer.`,
        model: `Mia: ${m(`z = \\frac{${xA} - ${muA}}{${sA}} = ${fixed(zA, 2)}`)}. Leo: ${m(`z = \\frac{${xB} - ${muB}}{${sB}} = ${fixed(zB, 2)}`)}. ${winner} performed better relative to their group, because ${winner}'s result is more standard deviations above the mean.`,
        rubric: "1 point: both z-scores computed correctly. 1 point: correct conclusion based on comparing z-scores, in context.",
      });
    },
  },
  {
    skill: "Carry out a normal calculation",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const { c, mu, sigma } = normalCtx(r);
      const { x, z } = normalValue(r, mu, sigma, -2, 2);
      const above = r.next() < 0.5;
      const p = above ? 1 - normalCdf(z) : normalCdf(z);
      return writtenQ({
        prompt: `The ${c.what} are approximately normal with mean ${mu} ${c.unit} and standard deviation ${sigma} ${c.unit}. What percent are ${above ? "more" : "less"} than ${x} ${c.unit}? Show your work, including a sketch, and answer in context.`,
        model: `Distribution: ${nm(mu, sigma)}. Sketch a normal curve centered at ${mu}, mark ${x}, and shade to the ${above ? "right" : "left"}. ${m(`z = \\frac{${x} - ${mu}}{${sigma}} = ${fixed(z, 2)}`)}. Area to the ${above ? "right" : "left"} ≈ ${fixed(p, 4)}. About ${pct(p)} of the ${c.what} are ${above ? "more" : "less"} than ${x} ${c.unit}.`,
        rubric: "1 point: correct distribution, boundary and direction (sketch or notation) and correct z-score or technology input. 1 point: correct area with a conclusion in context.",
      });
    },
  },
]);

export const unit1Questions: QuestionTemplate[] = [...l1, ...l2, ...l3, ...l4];
