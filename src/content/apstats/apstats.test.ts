/**
 * Independent answer checks for the AP Statistics bank. Each test reads the numbers
 * back out of the generated question text (what a student sees), recomputes the answer
 * with its own simple implementation, and compares with the answer key. This catches
 * keys that disagree with the prompt, not just questions that fail to render.
 */
import { describe, expect, it } from "vitest";
import { Rng } from "@/lib/questions/rng";
import { parseNumber } from "@/lib/questions/grade";
import type { GeneratedQuestion } from "@/lib/questions/types";
import { apStatisticsQuestions } from ".";

const SEEDS = 300;

function gen(id: string, seed: number): GeneratedQuestion {
  const t = apStatisticsQuestions.find((q) => q.id === id);
  if (!t) throw new Error(`No template ${id}`);
  return t.generate(new Rng(seed * 2654435761));
}

function each(id: string, check: (q: GeneratedQuestion, where: string) => void) {
  it(id, () => {
    for (let s = 1; s <= SEEDS; s++) check(gen(id, s), `${id} seed ${s}`);
  });
}

const ans = (q: GeneratedQuestion) => parseNumber(q.answer)!;

// ───────── Independent statistics (deliberately not shared with the generators) ─────────
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
function med(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const k = s.length;
  return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2;
}
function q1q3(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const h = Math.floor(s.length / 2);
  return [med(s.slice(0, h)), med(s.slice(s.length - h))];
}
function stdev(xs: number[]) {
  const m = avg(xs);
  return Math.sqrt(xs.reduce((t, x) => t + (x - m) ** 2, 0) / (xs.length - 1));
}
function pearson(x: number[], y: number[]) {
  const mx = avg(x);
  const my = avg(y);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  x.forEach((xi, i) => {
    sxy += (xi - mx) * (y[i] - my);
    sxx += (xi - mx) ** 2;
    syy += (y[i] - my) ** 2;
  });
  return { r: sxy / Math.sqrt(sxx * syy), b: sxy / sxx, a: my - (sxy / sxx) * mx };
}
/** Standard normal area to the left of z by Simpson's rule (independent of the erf approximation). */
function phi(z: number) {
  const f = (t: number) => Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI);
  const n = 2000;
  const a = 0;
  const h = (z - a) / n;
  let s = f(a) + f(z);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return 0.5 + (s * h) / 3;
}

// ───────── Reading the question text ─────────
const strip = (s: string) => s.replace(/\\text\{([^}]*)\}/g, "$1").trim();

/** Rows of the n-th LaTeX array in the text, as trimmed cell strings. */
function arrayRows(text: string, n = 0): string[][] {
  const blocks = [...text.matchAll(/\\begin\{array\}\{[^}]*\}([\s\S]*?)\\end\{array\}/g)];
  return blocks[n][1]
    .replace(/\\hline/g, "")
    .split("\\\\")
    .map((row) => row.split("&").map(strip))
    .filter((row) => row.some((c) => c !== ""));
}

/** The first inline list of numbers, like \(12,\ 15,\ 18\). */
function dataList(text: string): number[] {
  const m = text.match(/\\\(((?:-?[\d.]+,\\ )+-?[\d.]+)\\\)/)!;
  return m[1].split(",\\ ").map(Number);
}

function stemplotData(text: string): number[] {
  return arrayRows(text).flatMap(([stem, leaves]) =>
    leaves
      .split("\\;")
      .map((l) => l.trim())
      .filter((l) => l !== "")
      .map((l) => Number(stem) * 10 + Number(l)),
  );
}

function freqData(text: string, n = 0): { values: number[]; freqs: number[]; data: number[] } {
  const [vals, fr] = arrayRows(text, n);
  const values = vals.slice(1).map(Number);
  const freqs = fr.slice(1).map(Number);
  return { values, freqs, data: values.flatMap((v, i) => Array<number>(freqs[i]).fill(v)) };
}

/** Two-way table: labels and counts, without totals. */
function twoWay(text: string) {
  const rows = arrayRows(text);
  const cols = rows[0].slice(1, -1);
  const body = rows.slice(1, -1);
  return {
    cols,
    rows: body.map((r) => r[0]),
    cells: body.map((r) => r.slice(1, -1).map(Number)),
    // Bolded labels in the question, in order.
    bold: [...text.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]),
  };
}

function bivariateTable(text: string) {
  const [xr, yr] = arrayRows(text);
  return { x: xr.slice(1).map(Number), y: yr.slice(1).map(Number) };
}

/** Coefficients of \hat{y} = a ± bx in the text. */
function line(text: string) {
  const m = text.match(/\\hat\{y\} = (-?[\d.]+) ([+-]) ([\d.]+)x/)!;
  return { a: Number(m[1]), b: (m[2] === "-" ? -1 : 1) * Number(m[3]) };
}

const close = (got: number, want: number, tol: number, where: string) =>
  expect(Math.abs(got - want), `${where}: key ${got}, recomputed ${want}`).toBeLessThanOrEqual(tol);

// ───────── Checks ─────────
describe("AP Statistics answer keys match the question text", () => {
  // Lesson 2
  each("aps.l2.1", (q, w) => {
    const { data } = freqData(q.prompt);
    const d = avg(data) - med(data);
    if (q.answer === "Skewed right") expect(d, w).toBeGreaterThan(0);
    else if (q.answer === "Skewed left") expect(d, w).toBeLessThan(0);
    else expect(Math.abs(d), w).toBeLessThan(0.35);
  });
  each("aps.l2.2", (q, w) => close(ans(q), med(freqData(q.prompt).data), 1e-9, w));
  each("aps.l2.3", (q, w) => close(ans(q), avg(freqData(q.prompt).data), 0.005, w));
  each("aps.l2.5", (q, w) => {
    const xs = dataList(q.prompt);
    const [, lo, hi] = q.prompt.match(/from (\d+) up to but not including (\d+)/)!.map(Number);
    close(ans(q), xs.filter((x) => x >= lo && x < hi).length, 0, w);
  });
  each("aps.l2.6", (q, w) => close(ans(q), med(stemplotData(q.prompt)), 1e-9, w));
  each("aps.l2.7", (q, w) => {
    const cut = Number(q.prompt.match(/more than (\d+) minutes\?/)![1]);
    close(ans(q), stemplotData(q.prompt).filter((x) => x > cut).length, 0, w);
  });
  each("aps.l2.8", (q, w) => {
    const xs = stemplotData(q.prompt);
    close(ans(q), Math.max(...xs) - Math.min(...xs), 0, w);
  });
  each("aps.l2.9", (q, w) => {
    // The keyed value must be the only one outside the 1.5 IQR fences.
    const xs = dataList(q.prompt);
    const [a, b] = q1q3(xs);
    const out = xs.filter((x) => x < a - 1.5 * (b - a) || x > b + 1.5 * (b - a));
    expect(out, w).toEqual([Number(q.answer)]);
  });
  each("aps.l2.10", (q, w) => {
    const { data } = freqData(q.prompt);
    const k = Number(q.prompt.match(/value of (\d+) or more/)![1]);
    close(ans(q), (100 * data.filter((x) => x >= k).length) / data.length, 0.05, w);
  });

  // Lesson 3
  each("aps.l3.1", (q, w) => close(ans(q), avg(dataList(q.prompt)), 0.0051, w));
  each("aps.l3.2", (q, w) => close(ans(q), med(dataList(q.prompt)), 1e-9, w));
  each("aps.l3.3", (q, w) => {
    const [a, b] = q1q3(dataList(q.prompt));
    close(ans(q), q.prompt.includes("first quartile") ? a : b, 1e-9, w);
  });
  each("aps.l3.4", (q, w) => {
    const [a, b] = q1q3(dataList(q.prompt));
    close(ans(q), b - a, 1e-9, w);
  });
  each("aps.l3.5", (q, w) => close(ans(q), stdev(dataList(q.prompt)), 0.005, w));
  each("aps.l3.7", (q, w) => {
    const [q1, q3, max] = [/Q_1\\\) (\d+)/, /Q_3\\\) (\d+)/, /maximum (\d+)/].map((re) => Number(q.prompt.match(re)![1]));
    expect(q.answer.startsWith("Yes") === max > q3 + 1.5 * (q3 - q1), w).toBe(true);
  });
  each("aps.l3.11", (q, w) => {
    const n = Number(q.prompt.match(/for (\d+) /)![1]);
    const mu = Number(q.prompt.match(/mean of (\d+)/)![1]);
    const shown = dataList(q.prompt);
    close(avg([...shown, ans(q)]), mu, 1e-9, w);
    expect(shown.length + 1, w).toBe(n);
  });

  // Lesson 4
  const nParams = (t: string) => {
    const m = t.match(/N\((-?[\d.]+), ([\d.]+)\)/) ?? t.match(/mean (-?[\d.]+) [a-z ]+ and standard deviation ([\d.]+)/)!;
    return { mu: Number(m[1]), sigma: Number(m[2]) };
  };
  each("aps.l4.1", (q, w) => {
    const { mu, sigma } = nParams(q.prompt);
    const x = Number(q.prompt.match(/z-score of (-?[\d.]+)/)![1]);
    close(ans(q), (x - mu) / sigma, 0.005, w);
  });
  each("aps.l4.4", (q, w) => {
    const { mu, sigma } = nParams(q.prompt);
    const x = Number(q.prompt.match(/less than (-?[\d.]+)/)![1]);
    close(ans(q), phi((x - mu) / sigma), 0.0001, w);
  });
  each("aps.l4.5", (q, w) => {
    const { mu, sigma } = nParams(q.prompt);
    const x = Number(q.prompt.match(/greater than (-?[\d.]+)/)![1]);
    close(ans(q), 1 - phi((x - mu) / sigma), 0.0001, w);
  });
  each("aps.l4.6", (q, w) => {
    const { mu, sigma } = nParams(q.prompt);
    const [, lo, hi] = q.prompt.match(/between (-?[\d.]+) and (-?[\d.]+)/)!.map(Number);
    expect(lo, w).toBeLessThan(hi);
    close(ans(q), phi((hi - mu) / sigma) - phi((lo - mu) / sigma), 0.0001, w);
  });
  each("aps.l4.7", (q, w) => {
    const { mu, sigma } = nParams(q.prompt);
    const top = q.prompt.match(/top (\d+)%/);
    const p = top ? 1 - Number(top[1]) / 100 : Number(q.prompt.match(/the (\d+)th percentile/)![1]) / 100;
    // The key is rounded, so allow for the rounding.
    close(phi((ans(q) - mu) / sigma), p, 0.005, w);
  });

  // Lesson 5
  const cell = (t: ReturnType<typeof twoWay>, row: string, col: string) => t.cells[t.rows.indexOf(row)][t.cols.indexOf(col)];
  const rowSum = (t: ReturnType<typeof twoWay>, row: string) => t.cells[t.rows.indexOf(row)].reduce((a, b) => a + b, 0);
  const colSum = (t: ReturnType<typeof twoWay>, col: string) => t.cells.reduce((a, r) => a + r[t.cols.indexOf(col)], 0);
  const total = (t: ReturnType<typeof twoWay>) => t.cells.flat().reduce((a, b) => a + b, 0);

  each("aps.l5.1", (q, w) => {
    const t = twoWay(q.prompt);
    close(ans(q), colSum(t, t.bold[0]) / total(t), 0.0006, w);
  });
  each("aps.l5.2", (q, w) => {
    const t = twoWay(q.prompt);
    close(ans(q), cell(t, t.bold[0], t.bold[1]) / total(t), 0.0006, w);
  });
  each("aps.l5.3", (q, w) => {
    const t = twoWay(q.prompt);
    close(ans(q), cell(t, t.bold[0], t.bold[1]) / rowSum(t, t.bold[0]), 0.0006, w);
  });
  each("aps.l5.4", (q, w) => {
    const t = twoWay(q.prompt);
    close(ans(q), cell(t, t.bold[1], t.bold[0]) / colSum(t, t.bold[0]), 0.0006, w);
  });
  each("aps.l5.6", (q, w) => {
    const t = twoWay(q.prompt);
    const p = t.cells.map((r) => r[0] / (r[0] + r[1]));
    expect(q.answer.startsWith("Yes"), w).toBe(Math.abs(p[0] - p[1]) > 1e-9);
  });
  each("aps.l5.8", (q, w) => {
    const t = twoWay(q.prompt);
    close(ans(q), (100 * cell(t, t.bold[0], t.bold[1])) / rowSum(t, t.bold[0]), 0.05, w);
  });
  each("aps.l5.10", (q, w) => {
    const t = twoWay(q.prompt);
    close(ans(q), (rowSum(t, t.bold[0]) * colSum(t, t.bold[1])) / total(t), 0.051, w);
  });

  // Lesson 6
  each("aps.l6.2", (q, w) => {
    const { x, y } = bivariateTable(q.prompt);
    expect(q.answer, w).toBe(pearson(x, y).r > 0 ? "Positive" : "Negative");
    expect(Math.abs(pearson(x, y).r), `${w}: pattern too weak to call`).toBeGreaterThan(0.6);
  });
  each("aps.l6.3", (q, w) => {
    const { x, y } = bivariateTable(q.prompt);
    close(ans(q), pearson(x, y).r, 0.0005, w);
  });
  each("aps.l6.11", (q, w) => {
    const { x, y } = bivariateTable(q.prompt);
    const r = Number(q.prompt.match(/r = (-?[\d.]+)/)![1]);
    close(r, pearson(x, y).r, 0.005, w);
  });

  // Lesson 7
  each("aps.l7.1", (q, w) => {
    const { a, b } = line(q.prompt);
    const x = Number(q.prompt.match(/is (-?[\d.]+) [a-z ]+s\.$/)![1]);
    close(ans(q), a + b * x, 0.001, w);
  });
  each("aps.l7.2", (q, w) => {
    const { a, b } = line(q.prompt);
    const [, x, y] = q.prompt.match(/ (-?[\d.]+) and actual [a-z ()0-9]+ (-?[\d.]+)\. Find/)!.map(Number);
    close(ans(q), y - (a + b * x), 0.001, w);
    expect(ans(q), `${w}: residual should not be 0`).not.toBe(0);
  });
  each("aps.l7.8", (q, w) => {
    const { x, y } = bivariateTable(q.prompt);
    close(ans(q), pearson(x, y).b, 0.0005 * Math.max(1, Math.abs(pearson(x, y).b)), w);
  });

  // Lesson 8
  each("aps.l8.5", (q, w) => {
    // Residuals from a least-squares line add to about 0 and have no linear trend.
    const [xr, rr] = arrayRows(q.prompt);
    const x = xr.slice(1).map(Number);
    const res = rr.slice(1).map(Number);
    close(res.reduce((a, b) => a + b, 0), 0, 0.4, w);
    close(pearson(x, res).b, 0, 0.05, w);
  });
  each("aps.l8.7", (q, w) => {
    const { x, y } = bivariateTable(q.prompt);
    const { a, b } = line(q.prompt);
    const [, px, py] = q.prompt.match(/added with [a-z ]+ (-?[\d.]+) and [a-z ()0-9]+ (-?[\d.]+)\./)!.map(Number);
    expect(py, `${w}: impossible value`).toBeGreaterThanOrEqual(0);
    const res = y.map((v, i) => Math.abs(v - (a + b * x[i])));
    const isOutlier = Math.abs(py - (a + b * px)) > 1.5 * Math.max(...res);
    const span = Math.max(...x) - Math.min(...x);
    const isLeverage = px > Math.max(...x) + 0.4 * span;
    const want = isOutlier && isLeverage ? "Both" : isOutlier ? "An outlier" : isLeverage ? "A high-leverage" : "Neither";
    expect(q.answer.startsWith(want), `${w}: ${q.answer}`).toBe(true);
  });
  each("aps.l8.9", (q, w) => {
    const { x, y } = bivariateTable(q.prompt);
    const { a, b } = line(q.prompt);
    const res = y.map((v, i) => Math.abs(v - (a + b * x[i])));
    const sorted = [...res].sort((p, r) => r - p);
    const top = res.indexOf(sorted[0]);
    expect(q.answer.endsWith(` ${x[top]}`), w).toBe(true);
    expect(sorted[0] - sorted[1], `${w}: no clear largest residual`).toBeGreaterThan(0.1 * sorted[0]);
  });
});

describe("AP Statistics data are realistic", () => {
  // No negative counts, prices or times in any generated table or list.
  for (const t of apStatisticsQuestions) {
    it(`${t.id} has no negative data`, () => {
      for (let s = 1; s <= 100; s++) {
        const q = t.generate(new Rng(s * 7));
        for (const block of q.prompt.matchAll(/\\begin\{array\}[\s\S]*?\\end\{array\}/g)) {
          if (block[0].includes("Residual")) continue;
          expect(block[0], `${t.id} seed ${s * 7}`).not.toMatch(/& -\d/);
        }
      }
    });
  }
});

describe("AP Statistics worked solutions", () => {
  it("every auto-graded template has a worked solution", () => {
    const missing = apStatisticsQuestions.filter((t) => t.type !== "written" && !t.generate(new Rng(1)).solution?.length);
    expect(missing.map((t) => t.id)).toEqual([]);
  });
});
