import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { m } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import {
  approx,
  distinct,
  fiveNumber,
  list,
  mean,
  meanSteps,
  median,
  medianSteps,
  quartiles,
  quartileSteps,
  round,
  sample,
  sd,
  sdSteps,
  solved,
  sorted,
  sum,
  table,
  tx,
  variance,
} from "./data";

/** Numeric answer rounded to `places`, accepting one unit of rounding difference in the last place. */
function roundedQ(prompt: string, value: number, places = 1, suffix = "") {
  const answer = round(value, places);
  return numQ({
    prompt,
    answer,
    display: suffix ? `${answer}${suffix}` : undefined,
    tolerance: places === 0 ? 0.5 : 10 ** -places + 1e-9,
  });
}

// ───────────── Lesson 1: Data types ─────────────

const QUANT_VARS = [
  "height in centimeters",
  "number of siblings",
  "time to run a mile, in minutes",
  "monthly phone bill, in dollars",
  "number of books read this year",
  "hours of sleep last night",
  "weight of a backpack, in pounds",
  "age in years",
  "number of pets",
  "distance from home to school, in miles",
];
const CAT_VARS = [
  "favorite sport",
  "eye color",
  "zip code",
  "type of phone (brand)",
  "whether the student has a part-time job",
  "month of birth",
  "jersey number",
  "favorite subject",
  "state of birth",
  "blood type",
];

const STAT_Q = [
  "How many hours do students at our school spend on homework each week?",
  "What is the typical price of a used bike in our town?",
  "How long do the batteries of this phone model last?",
  "Which streaming service do students in our grade use most?",
  "How far do students in our class live from school?",
  "How many points do players on our basketball team usually score in a game?",
];
const NONSTAT_Q = [
  "How many hours of homework did I do last night?",
  "What is the price of the blue bike in the shop window?",
  "How tall is the school's flagpole?",
  "What is the capital of Canada?",
  "How many students are in Mr. Okafor's first-period class today?",
  "How far is it from my house to the library?",
  "What time does school start tomorrow?",
];

const SCENARIOS = [
  { text: "A veterinarian records the weight, breed and age of each dog it treats.", who: "the dogs", wrong: ["the weights", "the veterinarian", "the breeds"] },
  { text: "A coach records the height, position and points per game of each player on the team.", who: "the players", wrong: ["the coach", "the positions", "the points per game"] },
  { text: "A car website lists the price, mileage and color of each used car for sale.", who: "the used cars", wrong: ["the prices", "the car website", "the colors"] },
  { text: "A teacher records each student's quiz score, grade level and favorite subject.", who: "the students", wrong: ["the quiz scores", "the teacher", "the grade levels"] },
  { text: "A farmer records the weight, variety and color of each pumpkin harvested.", who: "the pumpkins", wrong: ["the weights", "the farmer", "the varieties"] },
];

const LABELS = ["jersey number", "zip code", "locker number", "telephone area code", "student ID number"];

const l1 = lessonTemplates("st.l1", "stats-data-types", [
  {
    skill: "Identify a quantitative variable",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const cats = r.shuffle(CAT_VARS).slice(0, 3);
      const correct = r.pick(QUANT_VARS);
      return mcQ(r, {
        prompt: "Which of these variables is quantitative?",
        correct,
        wrong: cats,
        solution: [
          "A quantitative variable is a number that is measured or counted, where arithmetic like averaging makes sense.",
          `"${correct}" is measured or counted, so it is quantitative. The others (${cats.join("; ")}) put individuals into groups or use numbers only as labels.`,
        ],
      });
    },
  },
  {
    skill: "Identify a categorical variable",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const qs = r.shuffle(QUANT_VARS).slice(0, 3);
      const correct = r.pick(CAT_VARS);
      return mcQ(r, {
        prompt: "Which of these variables is categorical?",
        correct,
        wrong: qs,
        solution: [
          "A categorical variable places each individual into a group. Numbers used only as labels also count as categorical.",
          `"${correct}" sorts individuals into groups (averaging it makes no sense), so it is categorical. The others are measured or counted.`,
        ],
      });
    },
  },
  {
    skill: "Recognize a statistical question",
    difficulty: 1,
    type: "mc",
    generate: (r) =>
      mcQ(r, {
        prompt: "Which of these is a statistical question?",
        correct: r.pick(STAT_Q),
        wrong: r.shuffle(NONSTAT_Q).slice(0, 3),
        solution: [
          "A statistical question expects answers that vary, so it needs data from many individuals.",
          "The correct choice asks about a whole group (students, players, phones, bikes), where the answer changes from one individual to the next. Each of the other questions has a single answer.",
        ],
      }),
  },
  {
    skill: "Recognize a question that is not statistical",
    difficulty: 1,
    type: "mc",
    generate: (r) =>
      mcQ(r, {
        prompt: "Which of these is NOT a statistical question?",
        correct: r.pick(NONSTAT_Q),
        wrong: r.shuffle(STAT_Q).slice(0, 3),
        solution: [
          "A statistical question expects variability: it needs data from many individuals.",
          "The correct choice has one fixed answer about one person or thing, so it is not statistical. The other questions ask about a group whose answers vary.",
        ],
      }),
  },
  {
    skill: "Identify the individuals in a data set",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const s = r.pick(SCENARIOS);
      return mcQ(r, {
        prompt: `${s.text} Who or what are the individuals in this data set?`,
        correct: s.who,
        wrong: s.wrong,
        solution: [
          "The individuals are the people, animals or things that the data describe: each one gets its own row.",
          `Here each record describes one of ${s.who}, so the individuals are ${s.who}. The other choices are variables recorded about them, or the person collecting the data.`,
        ],
      });
    },
  },
  {
    skill: "Count the quantitative variables in a data set",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const nq = r.int(1, 4);
      const nc = r.int(1, 5 - nq);
      const vars = r.shuffle([...r.shuffle(QUANT_VARS).slice(0, nq), ...r.shuffle(CAT_VARS).slice(0, nc)]);
      return numQ({
        prompt: `A survey records these variables for each student: ${vars.join("; ")}. How many of the variables are quantitative?`,
        answer: nq,
        solution: [
          "Ask of each variable: is it a measured or counted number where averaging makes sense?",
          ...vars.map((v) => `${v}: ${QUANT_VARS.includes(v) ? "quantitative" : "categorical"}`),
          `So ${nq} of the variables ${nq === 1 ? "is" : "are"} quantitative.`,
        ],
      });
    },
  },
  {
    skill: "Count the categorical variables in a data set",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const nc = r.int(1, 4);
      const nq = r.int(1, 5 - nc);
      const vars = r.shuffle([...r.shuffle(QUANT_VARS).slice(0, nq), ...r.shuffle(CAT_VARS).slice(0, nc)]);
      return numQ({
        prompt: `A data set records these variables for each person: ${vars.join("; ")}. How many of the variables are categorical?`,
        answer: nc,
        solution: [
          "Ask of each variable: does it place the person into a group (or use numbers only as labels)?",
          ...vars.map((v) => `${v}: ${QUANT_VARS.includes(v) ? "quantitative" : "categorical"}`),
          `So ${nc} of the variables ${nc === 1 ? "is" : "are"} categorical.`,
        ],
      });
    },
  },
  {
    skill: "Choose a survey question that gives quantitative data",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const quant = [
        "How many minutes did you spend on social media yesterday?",
        "How many concerts have you attended?",
        "How many miles do you live from school?",
        "What was your score on the last math test?",
      ];
      const cat = [
        "Which social media app do you use most?",
        "What kind of music do you like best?",
        "Do you walk, ride the bus, or get driven to school?",
        "Did you pass the last math test?",
        "What is your favorite season?",
      ];
      return mcQ(r, {
        prompt: "Which survey question would produce quantitative data?",
        correct: r.pick(quant),
        wrong: r.shuffle(cat).slice(0, 3),
        solution: [
          "Quantitative data are numbers that are measured or counted.",
          "The correct question is answered with a number (minutes, miles, a count or a score). The others are answered with a category or a yes/no.",
        ],
      });
    },
  },
  {
    skill: "Choose a survey question that gives categorical data",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const quant = [
        "How many hours did you sleep last night?",
        "How many text messages did you send today?",
        "How tall are you, in inches?",
        "How much did you spend on lunch today?",
      ];
      const cat = [
        "What is your favorite pizza topping?",
        "Do you have a library card?",
        "Which language do you speak at home?",
        "What color is your backpack?",
      ];
      return mcQ(r, {
        prompt: "Which survey question would produce categorical data?",
        correct: r.pick(cat),
        wrong: r.shuffle(quant).slice(0, 3),
        solution: [
          "Categorical data place each person into a group.",
          "The correct question is answered with a category or a yes/no. The others are answered with a measured or counted number.",
        ],
      });
    },
  },
  {
    skill: "Classify numbers used as labels",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const v = r.pick(LABELS);
      return mcQ(r, {
        prompt: `A data set records each student's ${v}. What type of variable is "${v}"?`,
        correct: "Categorical, because the numbers are labels and averaging them makes no sense",
        wrong: [
          "Quantitative, because the values are numbers",
          "Quantitative, because you can find the average",
          "Categorical, because the numbers are small",
        ],
        solution: [
          `Test it: would the average ${v} mean anything? No.`,
          `The digits in a ${v} are labels that identify a student, not amounts, so the variable is categorical.`,
        ],
      });
    },
  },
  {
    skill: "Turn a question into a statistical question",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const q = r.pick([
        { q: "How long did it take you to get ready this morning?", s: "How long do students in our class take to get ready on school mornings?", v: "time in minutes, quantitative" },
        { q: "What is your favorite movie genre?", s: "What movie genres do students at our school prefer?", v: "genre, categorical" },
        { q: "How many apps are on your phone?", s: "How many apps do students in our grade have on their phones?", v: "number of apps, quantitative" },
        { q: "Did you eat breakfast today?", s: "What proportion of students at our school eat breakfast on school days?", v: "ate breakfast (yes or no), categorical" },
      ]);
      return writtenQ({
        prompt: `The question "${q.q}" is not a statistical question. Rewrite it as a statistical question. Then name the variable you would record and say whether it is categorical or quantitative.`,
        model: `Sample: "${q.s}" The variable is ${q.v}.`,
        rubric: "1 point: a question that expects variability and needs data from many individuals. 1 point: names the variable and classifies it correctly.",
      });
    },
  },
]);

// ───────────── Lesson 2: Displays ─────────────

const SHAPES = {
  "skewed right": [2, 9, 12, 7, 4, 2, 1],
  "skewed left": [1, 2, 4, 7, 12, 9, 2],
  symmetric: [2, 5, 9, 12, 9, 5, 2],
  uniform: [6, 6, 7, 6, 6, 7, 6],
} as const;
type Shape = keyof typeof SHAPES;

const HIST_CTX = [
  { what: "the number of minutes students spent on homework last night", unit: "minutes", start: 0, width: 10 },
  { what: "the ages of people at a community concert", unit: "years", start: 10, width: 10 },
  { what: "the weights of apples at a farm stand", unit: "grams", start: 120, width: 20 },
  { what: "the scores of players in a video game tournament", unit: "points", start: 100, width: 50 },
];

function binLabels(start: number, width: number, k: number): string[] {
  return Array.from({ length: k }, (_, i) => `${start + i * width}\\text{–}${start + (i + 1) * width - 1}`);
}

/** A frequency table for a histogram with a given shape, with small random jitter. */
function histogram(r: Rng, shape: Shape) {
  const ctx = r.pick(HIST_CTX);
  const counts = SHAPES[shape].map((c) => Math.max(1, c + (shape === "uniform" ? 0 : r.int(-1, 1))));
  const labels = binLabels(ctx.start, ctx.width, counts.length);
  const tex = table([tx(`Bin (${ctx.unit})`), ...labels], [[tx("Frequency"), ...counts]]);
  return { ctx, counts, labels, tex };
}

const CATEGORIES = [
  { q: "how they get to school", cats: ["Walk", "Bus", "Car", "Bike"] },
  { q: "their favorite season", cats: ["Winter", "Spring", "Summer", "Fall"] },
  { q: "their favorite pet", cats: ["Dog", "Cat", "Fish", "Bird"] },
  { q: "their favorite snack", cats: ["Chips", "Fruit", "Popcorn", "Cookies"] },
];

function categoryCounts(r: Rng) {
  const total = r.pick([20, 25, 40, 50]);
  const c = r.pick(CATEGORIES);
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < total; i++) counts[r.int(0, 3)]++;
  // Every category gets at least one response.
  for (let i = 0; i < 4; i++) {
    if (counts[i] === 0) {
      const j = counts.indexOf(Math.max(...counts));
      counts[j]--;
      counts[i]++;
    }
  }
  return { total, ...c, counts };
}

const l2 = lessonTemplates("st.l2", "stats-displays", [
  {
    skill: "Find a relative frequency from a table of counts",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const d = categoryCounts(r);
      const i = r.int(0, 3);
      return numQ({
        prompt: `${d.total} students were asked ${d.q}. ${table(
          d.cats.map(tx),
          [d.counts],
        )} What percent of the students chose ${d.cats[i].toLowerCase()}?`,
        answer: round((d.counts[i] / d.total) * 100, 1),
        display: `${round((d.counts[i] / d.total) * 100, 1)}%`,
        solution: [
          `Relative frequency = count ÷ total. ${d.cats[i]} has ${d.counts[i]} out of ${d.total} students.`,
          `${m(`\\frac{${d.counts[i]}}{${d.total}} = ${round(d.counts[i] / d.total, 4)}`)}, which is ${round((d.counts[i] / d.total) * 100, 1)}%.`,
        ],
      });
    },
  },
  {
    skill: "Find a count from a percent",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      let n = 0;
      let p = 0;
      do {
        n = r.pick([40, 60, 80, 120, 150, 200, 250, 300]);
        p = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 55, 60, 75]);
      } while ((n * p) % 100 !== 0);
      const c = r.pick(CATEGORIES);
      const cat = r.pick(c.cats).toLowerCase();
      return numQ({
        prompt: `In a survey of ${n} students about ${c.q}, ${p}% chose ${cat}. How many students chose ${cat}?`,
        answer: (n * p) / 100,
        solution: [
          `Write the percent as a decimal: ${p}% = ${p / 100}.`,
          `Multiply by the total: ${m(`${p / 100} \\times ${n} = ${(n * p) / 100}`)} students.`,
        ],
      });
    },
  },
  {
    skill: "Read a histogram's frequency table: values at or above a cutoff",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const h = histogram(r, r.pick(["skewed right", "skewed left", "symmetric"] as Shape[]));
      const k = r.int(2, 5);
      const cut = h.ctx.start + k * h.ctx.width;
      return numQ({
        prompt: `The table shows ${h.ctx.what}. ${h.tex} How many values are at least ${cut} ${h.ctx.unit}?`,
        answer: sum(h.counts.slice(k)),
        solution: [
          `"At least ${cut}" means every bin from ${m(h.labels[k])} upward.`,
          `Add those frequencies: ${m(`${h.counts.slice(k).join(" + ")} = ${sum(h.counts.slice(k))}`)}.`,
        ],
      });
    },
  },
  {
    skill: "Find the percent of values below a cutoff in a histogram",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const h = histogram(r, r.pick(["skewed right", "skewed left", "symmetric"] as Shape[]));
      const k = r.int(2, 5);
      const cut = h.ctx.start + k * h.ctx.width;
      const pct = (sum(h.counts.slice(0, k)) / sum(h.counts)) * 100;
      const below = sum(h.counts.slice(0, k));
      const total = sum(h.counts);
      return solved(
        roundedQ(
          `The table shows ${h.ctx.what}. ${h.tex} What percent of the values are less than ${cut} ${h.ctx.unit}? Round to the nearest tenth of a percent.`,
          pct,
          1,
          "%",
        ),
        [
          `Values less than ${cut} are in the bins below ${cut}: ${m(`${h.counts.slice(0, k).join(" + ")} = ${below}`)}.`,
          `Total number of values: ${m(`${h.counts.join(" + ")} = ${total}`)}.`,
          `${m(`\\frac{${below}}{${total}} ${approx(below / total, 4)}`)}, which is about ${round(pct, 1)}%.`,
        ],
      );
    },
  },
  {
    skill: "Describe the shape of a distribution",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const shape = r.pick(Object.keys(SHAPES) as Shape[]);
      const h = histogram(r, shape);
      return mcQ(r, {
        prompt: `The frequency table shows ${h.ctx.what}. ${h.tex} Which best describes the shape of the distribution?`,
        correct: `${shape[0].toUpperCase()}${shape.slice(1)}`,
        wrong: (Object.keys(SHAPES) as Shape[]).filter((s) => s !== shape).map((s) => `${s[0].toUpperCase()}${s.slice(1)}`),
        solution: [
          "Picture the bars: find where the frequencies pile up and which way any long tail stretches. The skew is named for the tail, not the peak.",
          {
            "skewed right": "The frequencies peak in the low bins and trail off toward larger values, so the long tail is on the right: skewed right.",
            "skewed left": "The frequencies peak in the high bins and trail off toward smaller values, so the long tail is on the left: skewed left.",
            symmetric: "The frequencies rise to a peak in the middle and fall off the same way on both sides: symmetric.",
            uniform: "Every bin has about the same frequency, with no peak: uniform.",
          }[shape],
        ],
      });
    },
  },
  {
    skill: "Count the values shown in a dot plot table",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const lo = r.int(0, 5);
      const vals = Array.from({ length: 6 }, (_, i) => lo + i);
      const counts = vals.map(() => r.int(0, 6));
      if (sum(counts) === 0) counts[2] = 3;
      const k = r.int(1, 3);
      const above = sum(counts.slice(k + 1));
      return numQ({
        prompt: `A dot plot of the number of goals scored by a soccer team in each game is summarized in the table. ${table(
          [tx("Goals"), ...vals],
          [[tx("Number of games"), ...counts]],
        )} In how many games did the team score more than ${vals[k]} ${vals[k] === 1 ? "goal" : "goals"}?`,
        answer: above,
        solution: [
          `"More than ${vals[k]}" means ${vals.slice(k + 1).join(", ")} goals. It does not include ${vals[k]}.`,
          `Add those counts: ${m(`${counts.slice(k + 1).join(" + ")} = ${above}`)} games.`,
        ],
      });
    },
  },
  {
    skill: "Choose an appropriate display",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      if (r.next() < 0.5) {
        const v = r.pick(CAT_VARS.filter((c) => !/number|code/.test(c)));
        return mcQ(r, {
          prompt: `Which display is appropriate for the variable "${v}"?`,
          correct: "Bar chart",
          wrong: ["Histogram", "Dot plot", "Box plot"],
          solution: [
            `"${v}" is categorical: it sorts individuals into groups.`,
            "Histograms, dot plots and box plots need a number line, so they only work for quantitative data. A bar chart shows the count in each category.",
          ],
        });
      }
      const v = r.pick(QUANT_VARS);
      return mcQ(r, {
        prompt: `Which display is NOT appropriate for the variable "${v}"?`,
        correct: "Pie chart",
        wrong: ["Histogram", "Dot plot", "Box plot"],
        solution: [
          `"${v}" is quantitative: it is a measured or counted number.`,
          "Histograms, dot plots and box plots all use a number line, so they fit. A pie chart shows parts of a whole for categories, so it does not.",
        ],
      });
    },
  },
  {
    skill: "Identify a possible outlier in a data list",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const base = sample(r, 9, 20, 35);
      const out = r.next() < 0.5 ? r.int(60, 90) : r.int(1, 5);
      const data = r.shuffle([...base, out]);
      const s = sorted(base);
      return mcQ(r, {
        prompt: `The data show the number of push-ups each student did in one minute: ${list(data)}. Which value is a possible outlier?`,
        correct: `${out}`,
        wrong: [`${s[0]}`, `${s[s.length - 1]}`, `${median(base)}`, `${s[4]}`],
        solution: [
          `Put the data in order: ${list(sorted(data))}.`,
          `Most values are between ${s[0]} and ${s[s.length - 1]}. The value ${out} is far ${out > s[0] ? "above" : "below"} the rest, so it is a possible outlier.`,
        ],
      });
    },
  },
  {
    skill: "Find the bin that contains the median",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const h = histogram(r, r.pick(["skewed right", "skewed left"] as Shape[]));
      const n = sum(h.counts);
      // Bin holding the middle value(s); for even n both middle values must share a bin.
      const pos = Math.ceil(n / 2);
      let acc = 0;
      let bin = 0;
      for (let i = 0; i < h.counts.length; i++) {
        acc += h.counts[i];
        if (acc >= pos) {
          bin = i;
          break;
        }
      }
      if (n % 2 === 0 && acc === pos) h.counts[bin]++; // keep both middle values in the same bin
      const tex = table([tx(`Bin (${h.ctx.unit})`), ...h.labels], [[tx("Frequency"), ...h.counts]]);
      const others = h.labels.filter((_, i) => i !== bin);
      return mcQ(r, {
        prompt: `The table shows ${h.ctx.what}. ${tex} Which bin contains the median?`,
        correct: m(h.labels[bin]),
        wrong: r.shuffle(others).slice(0, 3).map(m),
        solution: [
          `There are ${m(`${h.counts.join(" + ")} = ${sum(h.counts)}`)} values, so the median is the ${
            sum(h.counts) % 2 ? `${(sum(h.counts) + 1) / 2}th value` : `average of the ${sum(h.counts) / 2}th and ${sum(h.counts) / 2 + 1}th values`
          } in order.`,
          `Keep a running total of the frequencies: ${h.counts
            .slice(0, bin + 1)
            .map((_, i) => sum(h.counts.slice(0, i + 1)))
            .join(", ")}. The running total first reaches the middle in the ${m(h.labels[bin])} bin.`,
        ],
      });
    },
  },
  {
    skill: "Relative frequency from a histogram table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const h = histogram(r, r.pick(Object.keys(SHAPES) as Shape[]));
      const i = r.int(0, h.counts.length - 1);
      const total = sum(h.counts);
      return solved(
        roundedQ(
          `The table shows ${h.ctx.what}. ${h.tex} What is the relative frequency of the ${m(h.labels[i])} bin, as a percent? Round to the nearest tenth.`,
          (h.counts[i] / total) * 100,
          1,
          "%",
        ),
        [
          `Total number of values: ${m(`${h.counts.join(" + ")} = ${total}`)}.`,
          `Relative frequency = bin count ÷ total: ${m(`\\frac{${h.counts[i]}}{${total}} ${approx(h.counts[i] / total, 4)}`)}, about ${round((h.counts[i] / total) * 100, 1)}%.`,
        ],
      );
    },
  },
  {
    skill: "Describe a distribution in context",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const shape = r.pick(["skewed right", "skewed left", "symmetric"] as Shape[]);
      const h = histogram(r, shape);
      return writtenQ({
        prompt: `The table shows ${h.ctx.what}. ${h.tex} Describe the distribution. Include its shape, an estimate of its center, its spread, and any unusual features, in context.`,
        model: `The distribution of ${h.ctx.what} is ${shape}. Most values are in the ${m(h.labels[h.counts.indexOf(Math.max(...h.counts))])} bin, so a typical value is near there. Values range from about ${h.ctx.start} to about ${h.ctx.start + h.counts.length * h.ctx.width} ${h.ctx.unit}. There are no clear gaps.`,
        rubric: "1 point: correct shape. 1 point: reasonable center and spread, stated in context with units.",
      });
    },
  },
]);

// ───────────── Lesson 3: Measures of center ─────────────

const l3 = lessonTemplates("st.l3", "stats-center", [
  {
    skill: "Find the mean of a data set",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const xs = sample(r, r.int(5, 8), 10, 60);
      return solved(roundedQ(`Find the mean of ${list(xs)}. Round to the nearest tenth if needed.`, mean(xs)), meanSteps(xs));
    },
  },
  {
    skill: "Find the median of an odd number of values",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const xs = sample(r, r.pick([5, 7, 9]), 1, 40);
      return numQ({ prompt: `Find the median of ${list(xs)}.`, answer: median(xs), solution: medianSteps(xs) });
    },
  },
  {
    skill: "Find the median of an even number of values",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const xs = sample(r, r.pick([6, 8, 10]), 1, 40);
      return numQ({ prompt: `Find the median of ${list(xs)}.`, answer: median(xs), solution: medianSteps(xs) });
    },
  },
  {
    skill: "Find the mode of a data set",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const base = distinct(r, 6, 1, 30);
      const mode = base[0];
      const xs = r.shuffle([...base, mode, mode]);
      return numQ({
        prompt: `Find the mode of ${list(xs)}.`,
        answer: mode,
        solution: [
          `Put the values in order to make repeats easy to see: ${list(sorted(xs))}.`,
          `The mode is the most frequent value. ${mode} appears 3 times and every other value appears once, so the mode is ${mode}.`,
        ],
      });
    },
  },
  {
    skill: "Find the value needed for a target mean",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      for (;;) {
        const n = r.int(3, 5);
        const xs = sample(r, n, 65, 98);
        const target = r.int(75, 90);
        const need = target * (n + 1) - sum(xs);
        if (need >= 50 && need <= 100) {
          return numQ({
            prompt: `Rosa's first ${n} test scores are ${list(xs)}. What score does she need on the next test so that her mean is exactly ${target}?`,
            answer: need,
            solution: [
              `For a mean of ${target} over ${n + 1} tests, the scores must add to ${m(`${target} \\times ${n + 1} = ${target * (n + 1)}`)}.`,
              `Her first ${n} scores add to ${m(`${xs.join(" + ")} = ${sum(xs)}`)}.`,
              `She needs ${m(`${target * (n + 1)} - ${sum(xs)} = ${need}`)}.`,
            ],
          });
        }
      }
    },
  },
  {
    skill: "Find the new mean after adding a value",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const n = r.int(4, 9);
      const mu = r.int(12, 40);
      const add = r.int(1, 90);
      return solved(
        roundedQ(
          `The mean of ${n} values is ${mu}. A new value of ${add} is added. What is the new mean? Round to the nearest tenth if needed.`,
          (n * mu + add) / (n + 1),
        ),
        [
          `The ${n} values add to mean × count: ${m(`${mu} \\times ${n} = ${n * mu}`)}.`,
          `Add the new value: ${m(`${n * mu} + ${add} = ${n * mu + add}`)}, and now there are ${n + 1} values.`,
          `New mean: ${m(`\\frac{${n * mu + add}}{${n + 1}} ${approx((n * mu + add) / (n + 1), 1)}`)}.`,
        ],
      );
    },
  },
  {
    skill: "Effect of an outlier on mean and median",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const xs = sorted(distinct(r, 7, 10, 50));
      const big = xs[6] * r.int(5, 10);
      return mcQ(r, {
        prompt: `In the data set ${list(xs)}, the largest value is changed from ${xs[6]} to ${big}. What happens to the mean and the median?`,
        correct: "The mean increases and the median stays the same.",
        wrong: [
          "The median increases and the mean stays the same.",
          "Both the mean and the median increase.",
          "Neither the mean nor the median changes.",
        ],
        solution: [
          `The median is the middle (4th) value, ${xs[3]}. Changing the largest value does not change which value is in the middle, so the median stays ${xs[3]}.`,
          `The sum goes up by ${m(`${big} - ${xs[6]} = ${big - xs[6]}`)}, so the mean goes up by ${m(`\\frac{${big - xs[6]}}{7} ${approx((big - xs[6]) / 7, 1)}`)}.`,
          "The median is resistant to extreme values; the mean is not.",
        ],
      });
    },
  },
  {
    skill: "Compare mean and median from the shape",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const right = r.next() < 0.5;
      const ctx = right
        ? r.pick(["household incomes in a city", "prices of homes in a county", "the number of followers of student social media accounts"])
        : r.pick(["scores on an easy test", "ages at retirement", "the number of days students attended school this year"]);
      return mcQ(r, {
        prompt: `A distribution of ${ctx} is skewed ${right ? "right" : "left"}. Which is most likely true?`,
        correct: right ? "The mean is greater than the median." : "The mean is less than the median.",
        wrong: [
          right ? "The mean is less than the median." : "The mean is greater than the median.",
          "The mean and the median are equal.",
          "The median is always greater than the mean.",
        ],
        solution: [
          `In a distribution skewed ${right ? "right" : "left"}, a few unusually ${right ? "large" : "small"} values form a long tail on the ${right ? "right" : "left"}.`,
          `The mean is pulled toward the tail, but the median (the middle value) barely moves. So the mean is ${right ? "greater" : "less"} than the median.`,
        ],
      });
    },
  },
  {
    skill: "Find the mean from a frequency table",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const vals = [0, 1, 2, 3, 4];
      const counts = vals.map(() => r.int(1, 9));
      const n = sum(counts);
      const total = sum(vals.map((v, i) => v * counts[i]));
      return solved(
        roundedQ(
          `The table shows how many siblings each student in a class has. ${table(
            [tx("Siblings"), ...vals],
            [[tx("Students"), ...counts]],
          )} Find the mean number of siblings. Round to the nearest hundredth.`,
          total / n,
          2,
        ),
        [
          `Multiply each value by its count and add: ${m(vals.map((v, i) => `${v}(${counts[i]})`).join(" + ") + ` = ${total}`)}. This is the total number of siblings.`,
          `Count the students: ${m(`${counts.join(" + ")} = ${n}`)}.`,
          `Mean: ${m(`\\frac{${total}}{${n}} ${approx(total / n, 2)}`)} siblings.`,
        ],
      );
    },
  },
  {
    skill: "Find the median from a frequency table",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const vals = [1, 2, 3, 4, 5];
      const counts = vals.map(() => r.int(1, 8));
      const data = vals.flatMap((v, i) => Array(counts[i]).fill(v));
      return numQ({
        prompt: `Students rated a cafeteria menu from 1 (poor) to 5 (excellent). ${table(
          [tx("Rating"), ...vals],
          [[tx("Students"), ...counts]],
        )} Find the median rating.`,
        answer: median(data),
        solution: [
          `There are ${m(`${counts.join(" + ")} = ${data.length}`)} ratings. The table already lists them in order.`,
          data.length % 2
            ? `The median is the ${(data.length + 1) / 2}th rating.`
            : `The median is the average of the ${data.length / 2}th and ${data.length / 2 + 1}th ratings.`,
          `Running totals of the counts: ${counts.map((_, i) => `${vals[i]}: ${sum(counts.slice(0, i + 1))}`).join(", ")}. So the median is ${median(data)}.`,
        ],
      });
    },
  },
  {
    skill: "Choose the better measure of center",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const xs = sorted(distinct(r, 6, 15, 30));
      const out = r.int(150, 400);
      return mcQ(r, {
        prompt: `At a small business, six workers earn ${list(xs)} dollars per hour and the owner earns ${out} dollars per hour. Which measure best describes the typical hourly pay of the seven people?`,
        correct: "The median, because it is resistant to the extreme value",
        wrong: [
          "The mean, because it uses every value",
          "The mean, because the data are skewed",
          "The mode, because it is always the most typical",
        ],
        solution: [
          `Mean: ${m(`\\frac{${sum(xs) + out}}{7} ${approx((sum(xs) + out) / 7, 1)}`)} dollars per hour, which is more than every worker earns. Median: ${median([...xs, out])} dollars per hour.`,
          `The owner's ${out} dollars per hour is an extreme value that pulls the mean up. The median is resistant, so it better describes typical pay.`,
        ],
      });
    },
  },
  {
    skill: "Justify a choice of mean or median",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const xs = sorted(distinct(r, 7, 180, 320)).map((x) => x * 1000);
      const big = r.int(12, 25) * 100000;
      const data = [...xs, big];
      const fmt = (v: number) => `$${v.toLocaleString("en-US")}`;
      return writtenQ({
        prompt: `Eight homes sold in a neighborhood last month for ${data.map(fmt).join(", ")}. A real-estate agent wants to advertise the typical sale price. Find the mean and the median, then explain which one the agent should report.`,
        model: `Mean ${fmt(Math.round(mean(data)))}; median ${fmt(median(data))}. The agent should report the median, because the ${fmt(big)} sale is an outlier that pulls the mean above what most homes sold for.`,
        rubric: "1 point: correct mean and median. 1 point: chooses the median and explains that the outlier or skew inflates the mean.",
      });
    },
  },
]);

// ───────────── Lesson 4: Quartiles and box plots ─────────────

/** Odd-length data so quartiles are whole numbers or halves. */
function boxData(r: Rng) {
  const n = r.pick([7, 9, 11, 13]);
  return distinct(r, n, 2, 60);
}

function summaryText(s: { min: number; q1: number; med: number; q3: number; max: number }) {
  return `minimum ${s.min}, ${m("Q_1")} ${s.q1}, median ${s.med}, ${m("Q_3")} ${s.q3}, maximum ${s.max}`;
}

const l4 = lessonTemplates("st.l4", "stats-box-plots", [
  {
    skill: "Find the first quartile",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const xs = boxData(r);
      return numQ({ prompt: `Find ${m("Q_1")} for the data ${list(xs)}.`, answer: quartiles(xs).q1, solution: quartileSteps(xs).slice(0, 3) });
    },
  },
  {
    skill: "Find the third quartile",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const xs = boxData(r);
      return numQ({
        prompt: `Find ${m("Q_3")} for the data ${list(xs)}.`,
        answer: quartiles(xs).q3,
        solution: [...quartileSteps(xs).slice(0, 2), quartileSteps(xs)[3]],
      });
    },
  },
  {
    skill: "Find the interquartile range",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const xs = r.next() < 0.5 ? boxData(r) : distinct(r, r.pick([8, 10, 12]), 2, 60);
      const { q1, q3 } = quartiles(xs);
      return numQ({
        prompt: `Find the interquartile range of ${list(xs)}.`,
        answer: q3 - q1,
        solution: [...quartileSteps(xs), `${m(`IQR = Q_3 - Q_1 = ${q3} - ${q1} = ${q3 - q1}`)}.`],
      });
    },
  },
  {
    skill: "Find the range",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const xs = sample(r, r.int(6, 10), 1, 99);
      const hi = Math.max(...xs);
      const lo = Math.min(...xs);
      return numQ({
        prompt: `Find the range of ${list(xs)}.`,
        answer: hi - lo,
        solution: [`The largest value is ${hi} and the smallest is ${lo}.`, `Range = maximum − minimum: ${m(`${hi} - ${lo} = ${hi - lo}`)}.`],
      });
    },
  },
  {
    skill: "Find the IQR from a five-number summary",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const s = fiveNumber(boxData(r));
      return numQ({
        prompt: `A box plot of the minutes students spent reading has five-number summary: ${summaryText(s)}. What is the IQR?`,
        answer: s.q3 - s.q1,
        solution: [`The IQR is the length of the box: ${m(`Q_3 - Q_1`)}.`, `${m(`${s.q3} - ${s.q1} = ${s.q3 - s.q1}`)}.`],
      });
    },
  },
  {
    skill: "Find the upper fence for outliers",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const q1 = r.int(10, 50);
      const q3 = q1 + 2 * r.int(2, 15);
      return numQ({
        prompt: `A data set has ${m(`Q_1 = ${q1}`)} and ${m(`Q_3 = ${q3}`)}. Using the ${m("1.5 \\cdot IQR")} rule, any value above what number is an outlier?`,
        answer: q3 + 1.5 * (q3 - q1),
        solution: [
          `${m(`IQR = ${q3} - ${q1} = ${q3 - q1}`)}.`,
          `${m(`1.5 \\cdot ${q3 - q1} = ${1.5 * (q3 - q1)}`)}.`,
          `Upper fence: ${m(`Q_3 + 1.5 \\cdot IQR = ${q3} + ${1.5 * (q3 - q1)} = ${q3 + 1.5 * (q3 - q1)}`)}. Any value above it is an outlier.`,
        ],
      });
    },
  },
  {
    skill: "Find the lower fence for outliers",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const q1 = r.int(30, 70);
      const q3 = q1 + 2 * r.int(2, 10);
      return numQ({
        prompt: `A data set has ${m(`Q_1 = ${q1}`)} and ${m(`Q_3 = ${q3}`)}. Using the ${m("1.5 \\cdot IQR")} rule, any value below what number is an outlier?`,
        answer: q1 - 1.5 * (q3 - q1),
        solution: [
          `${m(`IQR = ${q3} - ${q1} = ${q3 - q1}`)}.`,
          `${m(`1.5 \\cdot ${q3 - q1} = ${1.5 * (q3 - q1)}`)}.`,
          `Lower fence: ${m(`Q_1 - 1.5 \\cdot IQR = ${q1} - ${1.5 * (q3 - q1)} = ${q1 - 1.5 * (q3 - q1)}`)}. Any value below it is an outlier.`,
        ],
      });
    },
  },
  {
    skill: "Identify an outlier from a five-number summary",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const q1 = r.int(20, 40);
      const iqr = 2 * r.int(4, 10);
      const q3 = q1 + iqr;
      const med = q1 + r.int(2, iqr - 2);
      const upper = q3 + 1.5 * iqr;
      const max = Math.ceil(upper) + r.int(3, 20);
      const inside = [q3 + r.int(1, Math.floor(1.5 * iqr) - 1), q1 - r.int(1, iqr - 1), med + 1];
      return mcQ(r, {
        prompt: `A data set has five-number summary ${summaryText({ min: q1 - iqr, q1, med, q3, max })}. Which of these data values is an outlier by the ${m("1.5 \\cdot IQR")} rule?`,
        correct: `${max}`,
        wrong: inside.map(String),
        solution: [
          `${m(`IQR = ${q3} - ${q1} = ${iqr}`)}, so ${m(`1.5 \\cdot IQR = ${1.5 * iqr}`)}.`,
          `Fences: ${m(`${q1} - ${1.5 * iqr} = ${q1 - 1.5 * iqr}`)} and ${m(`${q3} + ${1.5 * iqr} = ${upper}`)}.`,
          `Only ${max} is outside the fences (above ${upper}), so it is the outlier.`,
        ],
      });
    },
  },
  {
    skill: "Percent of data in parts of a box plot",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const s = fiveNumber(boxData(r));
      const ask = r.pick([
        { text: `greater than ${s.q1}`, pct: 75 },
        { text: `less than ${s.q1}`, pct: 25 },
        { text: `between ${s.q1} and ${s.q3}`, pct: 50 },
        { text: `greater than ${s.med}`, pct: 50 },
        { text: `less than ${s.q3}`, pct: 75 },
        { text: `greater than ${s.q3}`, pct: 25 },
      ]);
      return numQ({
        prompt: `A box plot has five-number summary ${summaryText(s)}. About what percent of the data values are ${ask.text}?`,
        answer: ask.pct,
        display: `About ${ask.pct}%`,
        solution: [
          "The quartiles and median split the data into four parts with about 25% of the values in each: minimum to Q1, Q1 to median, median to Q3, Q3 to maximum.",
          `Count the quarters that are ${ask.text}: ${ask.pct / 25} quarter${ask.pct === 25 ? "" : "s"}, so about ${ask.pct}%.`,
        ],
      });
    },
  },
  {
    skill: "Compare spread using IQR, not range",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      // Class A: wide range, narrow box. Class B: narrow range, wide box.
      const a = { min: r.int(5, 15), q1: r.int(40, 45), med: r.int(48, 52), q3: r.int(55, 60), max: r.int(90, 99) };
      const b = { min: r.int(25, 30), q1: r.int(32, 36), med: r.int(48, 52), q3: r.int(64, 70), max: r.int(74, 80) };
      const swap = r.next() < 0.5;
      const [x, y] = swap ? [b, a] : [a, b];
      const wider = swap ? "Class X" : "Class Y";
      return mcQ(r, {
        prompt: `Two classes took the same test. Class X: ${summaryText(x)}. Class Y: ${summaryText(y)}. Which class's scores have the greater spread in the middle 50%?`,
        correct: `${wider}, because its IQR is larger`,
        wrong: [
          `${wider === "Class X" ? "Class Y" : "Class X"}, because its range is larger`,
          `${wider === "Class X" ? "Class Y" : "Class X"}, because its IQR is larger`,
          "Neither, because the medians are about the same",
        ],
        solution: [
          `The middle 50% is measured by the IQR. Class X: ${m(`${x.q3} - ${x.q1} = ${x.q3 - x.q1}`)}. Class Y: ${m(`${y.q3} - ${y.q1} = ${y.q3 - y.q1}`)}.`,
          `${wider} has the larger IQR. The other class has the larger range (${Math.max(x.max - x.min, y.max - y.min)}), but that comes from its extreme values, not its middle half.`,
        ],
      });
    },
  },
  {
    skill: "Count the outliers in a data set",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const core = distinct(r, 9, 20, 40);
      const k = r.pick([0, 1, 1, 2, 2]);
      const extra = Array.from({ length: k }, () => (r.next() < 0.5 ? r.int(70, 99) : r.int(0, 3)));
      const xs = r.shuffle([...core, ...extra]);
      const { q1, q3 } = quartiles(xs);
      const iqr = q3 - q1;
      const count = xs.filter((x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr).length;
      return numQ({
        prompt: `How many outliers does the data set ${list(xs)} have, using the ${m("1.5 \\cdot IQR")} rule?`,
        answer: count,
        solution: [
          ...quartileSteps(xs),
          `${m(`IQR = ${q3} - ${q1} = ${iqr}`)}. Fences: ${m(`${q1} - ${1.5 * iqr} = ${q1 - 1.5 * iqr}`)} and ${m(`${q3} + ${1.5 * iqr} = ${q3 + 1.5 * iqr}`)}.`,
          count === 0
            ? "Every value is between the fences, so there are no outliers."
            : `Values outside the fences: ${list(xs.filter((x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr))}. That is ${count} outlier${count === 1 ? "" : "s"}.`,
        ],
      });
    },
  },
  {
    skill: "Compare two distributions with box plots",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const a = fiveNumber(distinct(r, 11, 10, 50));
      const b = fiveNumber(distinct(r, 11, 25, 70));
      return writtenQ({
        prompt: `Minutes of exercise per day for two groups of students. Group A: ${summaryText(a)}. Group B: ${summaryText(b)}. Compare the two groups using a measure of center and a measure of spread, in context.`,
        model: `${
          a.med === b.med
            ? `Both groups have the same median, ${a.med} minutes, so a typical student in each group exercises about the same amount.`
            : `Group ${b.med > a.med ? "B" : "A"} exercises more on a typical day (median ${Math.max(a.med, b.med)} vs ${Math.min(a.med, b.med)} minutes).`
        } Group A has IQR ${a.q3 - a.q1} minutes and group B has IQR ${b.q3 - b.q1} minutes, so ${
          a.q3 - a.q1 === b.q3 - b.q1
            ? "the middle halves are equally spread out"
            : `group ${b.q3 - b.q1 > a.q3 - a.q1 ? "B" : "A"}'s middle half is more spread out`
        }.`,
        rubric: "1 point: compares medians correctly in context. 1 point: compares IQRs (or ranges) correctly in context.",
      });
    },
  },
]);

// ───────────── Lesson 5: Standard deviation and z-scores ─────────────

/** Five integers with an integer mean. */
function intMeanSet(r: Rng, lo: number, hi: number): number[] {
  for (;;) {
    const xs = sample(r, 5, lo, hi);
    if (sum(xs) % 5 === 0 && new Set(xs).size > 1) return xs;
  }
}

const l5 = lessonTemplates("st.l5", "stats-standard-deviation", [
  {
    skill: "Find a deviation from the mean",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const xs = intMeanSet(r, 2, 20);
      const x = r.pick(xs);
      return numQ({
        prompt: `The data set ${list(xs)} has mean ${mean(xs)}. What is the deviation of the value ${x} from the mean?`,
        answer: x - mean(xs),
        solution: [`Deviation = value − mean.`, `${m(`${x} - ${mean(xs)} = ${x - mean(xs)}`)}. ${x - mean(xs) < 0 ? "It is negative because the value is below the mean." : x === mean(xs) ? "The value equals the mean." : "It is positive because the value is above the mean."}`],
      });
    },
  },
  {
    skill: "Compute a standard deviation",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const xs = intMeanSet(r, 2, 20);
      return solved(roundedQ(`Find the sample standard deviation of ${list(xs)}. Round to the nearest tenth.`, sd(xs)), sdSteps(xs));
    },
  },
  {
    skill: "Compute a variance",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const xs = intMeanSet(r, 1, 15);
      return solved(
        roundedQ(`Find the sample variance of ${list(xs)}. Round to the nearest hundredth if needed.`, variance(xs), 2),
        sdSteps(xs, "variance"),
      );
    },
  },
  {
    skill: "Compare standard deviations by inspection",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const c = r.int(20, 50);
      const sets = [
        [c - 1, c, c, c, c + 1],
        [c - 3, c - 1, c, c + 1, c + 3],
        [c - 6, c - 3, c, c + 3, c + 6],
        [c - 12, c - 6, c, c + 6, c + 12],
      ];
      const largest = r.next() < 0.5;
      const ans = largest ? sets[3] : sets[0];
      return mcQ(r, {
        prompt: `Each data set below has mean ${c}. Which data set has the ${largest ? "largest" : "smallest"} standard deviation?`,
        correct: list(ans),
        wrong: sets.filter((s) => s !== ans).map(list),
        solution: [
          `Standard deviation measures how far values typically are from the mean, ${c}.`,
          `In ${list(ans)} the values are ${largest ? "farthest from" : "closest to"} ${c} (at most ${largest ? 12 : 1} away), so this set has the ${largest ? "largest" : "smallest"} standard deviation.`,
        ],
      });
    },
  },
  {
    skill: "Compute a z-score",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const mu = r.int(40, 90);
      const s = r.int(2, 12);
      const z = r.pick([-2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, 3]);
      const x = mu + z * s;
      return numQ({
        prompt: `A distribution has mean ${mu} and standard deviation ${s}. What is the z-score of the value ${x}?`,
        answer: z,
        tolerance: 0.01,
        solution: [
          `${m(`z = \\frac{x - \\bar{x}}{s}`)}.`,
          `${m(`z = \\frac{${x} - ${mu}}{${s}} = \\frac{${x - mu}}{${s}} = ${z}`)}. The value is ${Math.abs(z)} standard deviations ${z > 0 ? "above" : "below"} the mean.`,
        ],
      });
    },
  },
  {
    skill: "Find a value from a z-score",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const mu = r.int(50, 200);
      const s = r.int(3, 25);
      const z = r.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5]);
      return numQ({
        prompt: `Heights of a plant species have mean ${mu} mm and standard deviation ${s} mm. What height has a z-score of ${m(z)}?`,
        answer: mu + z * s,
        solution: [
          `A z-score of ${m(z)} means ${Math.abs(z)} standard deviations ${z > 0 ? "above" : "below"} the mean.`,
          `${m(`x = \\bar{x} + z \\cdot s = ${mu} + (${z})(${s}) = ${mu} ${z > 0 ? "+" : "-"} ${Math.abs(z * s)} = ${mu + z * s}`)} mm.`,
        ],
      });
    },
  },
  {
    skill: "Compare performances with z-scores",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      for (;;) {
        const m1 = r.int(60, 80);
        const s1 = r.int(3, 10);
        const m2 = r.int(60, 80);
        const s2 = r.int(3, 10);
        const x1 = m1 + r.int(2, 15);
        const x2 = m2 + r.int(2, 15);
        const z1 = (x1 - m1) / s1;
        const z2 = (x2 - m2) / s2;
        if (Math.abs(z1 - z2) < 0.2) continue;
        const subj = r.shuffle(["biology", "English", "Spanish", "history"]).slice(0, 2);
        const better = z1 > z2 ? subj[0] : subj[1];
        const worse = better === subj[0] ? subj[1] : subj[0];
        return mcQ(r, {
          prompt: `Leo scored ${x1} on the ${subj[0]} test (class mean ${m1}, standard deviation ${s1}) and ${x2} on the ${subj[1]} test (class mean ${m2}, standard deviation ${s2}). On which test did he do better relative to his class?`,
          correct: `The ${better} test, because his z-score is higher`,
          wrong: [`The ${worse} test, because his z-score is higher`, `The ${x1 >= x2 ? subj[0] : subj[1]} test, because his score is higher`, "Both equally, because both scores are above the mean"],
          solution: [
            "Raw scores from different tests can't be compared directly. Compare z-scores: how many standard deviations above the class mean.",
            `${subj[0]}: ${m(`z = \\frac{${x1} - ${m1}}{${s1}} ${approx(z1, 2)}`)}. ${subj[1]}: ${m(`z = \\frac{${x2} - ${m2}}{${s2}} ${approx(z2, 2)}`)}.`,
            `The ${better} z-score is higher, so he did better on the ${better} test relative to his class.`,
          ],
        });
      }
    },
  },
  {
    skill: "Effect of adding a constant on mean and SD",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const mu = r.int(60, 80);
      const s = r.int(4, 12);
      const c = r.int(3, 10);
      return mcQ(r, {
        prompt: `Test scores have mean ${mu} and standard deviation ${s}. The teacher adds ${c} points to every score. What are the new mean and standard deviation?`,
        correct: `Mean ${mu + c}, standard deviation ${s}`,
        wrong: [`Mean ${mu + c}, standard deviation ${s + c}`, `Mean ${mu}, standard deviation ${s + c}`, `Mean ${mu}, standard deviation ${s}`],
        solution: [
          `Adding ${c} to every score shifts the whole distribution up by ${c}, so the mean becomes ${m(`${mu} + ${c} = ${mu + c}`)}.`,
          `Every score moves by the same amount, so the distances between scores (and from the mean) do not change. The standard deviation stays ${s}.`,
        ],
      });
    },
  },
  {
    skill: "Effect of multiplying by a constant on SD",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const s = r.int(2, 9);
      const k = r.pick([2, 3, 4, 10]);
      const ctx = r.pick([
        { what: "Lengths of songs on a playlist", unit: "minutes", conv: "seconds", k: 60 },
        { what: "Daily rainfall amounts", unit: "centimeters", conv: "millimeters", k: 10 },
        { what: "Prices of snacks", unit: "dollars", conv: "cents", k: 100 },
        { what: "Distances walked", unit: "kilometers", conv: "meters", k: 1000 },
      ]);
      const useCtx = r.next() < 0.5;
      if (useCtx) {
        return numQ({
          prompt: `${ctx.what} have a standard deviation of ${s} ${ctx.unit}. If every value is converted to ${ctx.conv}, what is the new standard deviation, in ${ctx.conv}?`,
          answer: s * ctx.k,
          solution: [
            `Converting ${ctx.unit} to ${ctx.conv} multiplies every value by ${ctx.k}.`,
            `Multiplying every value by ${ctx.k} multiplies the standard deviation by ${ctx.k}: ${m(`${s} \\times ${ctx.k} = ${s * ctx.k}`)} ${ctx.conv}.`,
          ],
        });
      }
      return numQ({
        prompt: `A data set has standard deviation ${s}. Every value is multiplied by ${k}. What is the new standard deviation?`,
        answer: s * k,
        solution: [
          `Multiplying every value by ${k} stretches every distance from the mean by a factor of ${k}.`,
          `So the standard deviation is multiplied by ${k}: ${m(`${s} \\times ${k} = ${s * k}`)}.`,
        ],
      });
    },
  },
  {
    skill: "Interpret a standard deviation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const mu = r.int(20, 40);
      const s = r.int(3, 9);
      return mcQ(r, {
        prompt: `The number of minutes students in a class spent on a puzzle has mean ${mu} and standard deviation ${s}. Which statement best interprets the standard deviation?`,
        correct: `The times typically differ from the mean of ${mu} minutes by about ${s} minutes.`,
        wrong: [
          `Every student's time is within ${s} minutes of ${mu} minutes.`,
          `The times range from ${mu - s} to ${mu + s} minutes.`,
          `About ${s}% of students took longer than ${mu} minutes.`,
        ],
        solution: [
          "The standard deviation is a typical distance between the values and the mean. It is not a percent, and it does not set the smallest and largest values.",
          `So the times typically differ from ${mu} minutes by about ${s} minutes. Some times can be farther than ${s} minutes from the mean.`,
        ],
      });
    },
  },
  {
    skill: "Use standard deviation to judge consistency",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const a = intMeanSet(r, 14, 20);
      let b = intMeanSet(r, 5, 30);
      while (Math.abs(sd(b) - sd(a)) < 1) b = intMeanSet(r, 5, 30);
      const [sa, sb] = [round(sd(a), 2), round(sd(b), 2)];
      const more = sa < sb ? "Player A" : "Player B";
      return writtenQ({
        prompt: `Points scored by two basketball players in their last five games. Player A: ${list(a)}. Player B: ${list(b)}. Find the mean and standard deviation for each player. Which player is more consistent? Explain.`,
        model: `Player A: mean ${mean(a)}, ${m("s")} ≈ ${sa}. Player B: mean ${mean(b)}, ${m("s")} ≈ ${sb}. ${more} is more consistent, because the smaller standard deviation means the scores typically stay closer to the mean.`,
        rubric: "1 point: correct means and standard deviations. 1 point: picks the player with the smaller standard deviation and explains what that means.",
      });
    },
  },
]);

export const unit1Questions: QuestionTemplate[] = [...l1, ...l2, ...l3, ...l4, ...l5];
