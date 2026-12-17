/**
 * Independent answer checks: re-read the data shown to students in each prompt
 * and recompute the answer with separate, deliberately simple code.
 * This catches a prompt that shows different data from what the answer used.
 */
import { describe, expect, it } from "vitest";
import { getTemplate } from "@/content";
import { parseNumber } from "@/lib/questions/grade";
import { Rng } from "@/lib/questions/rng";
import type { GeneratedQuestion } from "@/lib/questions/types";

const SEEDS = 300;

function gen(id: string, seed: number): GeneratedQuestion {
  const t = getTemplate(id);
  if (!t) throw new Error(`Missing template ${id}`);
  return t.generate(new Rng(seed * 2654435761));
}

const nums = (s: string) => s.split(",").map((x) => Number(x.trim()));
const ans = (q: GeneratedQuestion) => parseNumber(q.answer)!;

/** The comma-separated data list right after `marker` in the prompt. */
function listAfter(prompt: string, marker: RegExp): number[] {
  const mm = prompt.match(new RegExp(marker.source + /\s*((?:-?\d+(?:\.\d+)?,\s*)+-?\d+(?:\.\d+)?)/.source));
  if (!mm) throw new Error(`No data list in: ${prompt}`);
  return nums(mm[1]);
}

// Simple reference implementations, written separately from data.ts.
function refMedian(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  if (n % 2 === 1) return s[(n - 1) / 2];
  return (s[n / 2 - 1] + s[n / 2]) / 2;
}
function refQuartiles(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const half = Math.floor(s.length / 2);
  return { q1: refMedian(s.slice(0, half)), q3: refMedian(s.slice(s.length - half)) };
}
function refSd(xs: number[]) {
  let total = 0;
  for (const x of xs) total += x;
  const avg = total / xs.length;
  let ss = 0;
  for (const x of xs) ss += (x - avg) * (x - avg);
  return Math.sqrt(ss / (xs.length - 1));
}
/** Rows of the first LaTeX array in the prompt, split into cells. */
function arrayRows(prompt: string): string[][] {
  const body = prompt.match(/\\begin\{array\}\{[^}]*\}([\s\S]*?)\\end\{array\}/)![1];
  return body
    .replace(/\\hline/g, "")
    .split("\\\\")
    .map((row) => row.split("&").map((c) => c.trim()));
}
function xy(prompt: string) {
  const rows = arrayRows(prompt);
  return { xs: rows[0].slice(1).map(Number), ys: rows[1].slice(1).map(Number) };
}
function refLine(xs: number[], ys: number[]) {
  const n = xs.length;
  let sx = 0, sy = 0, sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i]; sy += ys[i]; sxy += xs[i] * ys[i]; sxx += xs[i] ** 2; syy += ys[i] ** 2;
  }
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const r = (n * sxy - sx * sy) / Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  return { b, a: (sy - b * sx) / n, r };
}
/** \hat{y} = a +/- b x from a prompt. */
function lineIn(prompt: string) {
  const mm = prompt.match(/\\hat\{y\} = (-?[\d.]+) ([+-]) ([\d.]*)x/)!;
  const b = (mm[2] === "-" ? -1 : 1) * (mm[3] === "" ? 1 : Number(mm[3]));
  return { a: Number(mm[1]), b };
}

const close = (got: number, want: number, tol: number, where: string) =>
  expect(Math.abs(got - want), `${where}: got ${got}, want ${want}`).toBeLessThanOrEqual(tol);

describe("statistics answers match the data in the prompt", () => {
  it("mean, median and mode", () => {
    for (let s = 1; s <= SEEDS; s++) {
      let q = gen("st.l3.1", s);
      let xs = listAfter(q.prompt, /mean of/);
      close(ans(q), xs.reduce((a, b) => a + b) / xs.length, 0.0501, q.prompt);
      for (const id of ["st.l3.2", "st.l3.3"]) {
        q = gen(id, s);
        close(ans(q), refMedian(listAfter(q.prompt, /median of/)), 0, q.prompt);
      }
      q = gen("st.l3.4", s);
      xs = listAfter(q.prompt, /mode of/);
      const counts = new Map<number, number>();
      for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
      const top = Math.max(...counts.values());
      const modes = [...counts].filter(([, c]) => c === top);
      expect(modes.length, q.prompt).toBe(1);
      expect(ans(q)).toBe(modes[0][0]);
    }
  });

  it("target mean and new mean", () => {
    for (let s = 1; s <= SEEDS; s++) {
      let q = gen("st.l3.5", s);
      const xs = listAfter(q.prompt, /scores are/);
      const target = Number(q.prompt.match(/exactly (\d+)/)![1]);
      expect((xs.reduce((a, b) => a + b) + ans(q)) / (xs.length + 1), q.prompt).toBe(target);
      expect(ans(q)).toBeGreaterThanOrEqual(0);
      expect(ans(q)).toBeLessThanOrEqual(100);
      q = gen("st.l3.6", s);
      const [, n, mu, add] = q.prompt.match(/mean of (\d+) values is (\d+)\. A new value of (\d+)/)!.map(Number);
      close(ans(q), (n * mu + add) / (n + 1), 0.0501, q.prompt);
    }
  });

  it("frequency-table mean and median", () => {
    for (let s = 1; s <= SEEDS; s++) {
      for (const id of ["st.l3.9", "st.l3.10"]) {
        const q = gen(id, s);
        const rows = arrayRows(q.prompt);
        const vals = rows[0].slice(1).map(Number);
        const counts = rows[1].slice(1).map(Number);
        const data = vals.flatMap((v, i) => Array(counts[i]).fill(v));
        if (id === "st.l3.9") close(ans(q), data.reduce((a, b) => a + b) / data.length, 0.005, q.prompt);
        else expect(ans(q), q.prompt).toBe(refMedian(data));
      }
    }
  });

  it("quartiles, IQR, range and outliers", () => {
    for (let s = 1; s <= SEEDS; s++) {
      let q = gen("st.l4.1", s);
      expect(ans(q), q.prompt).toBe(refQuartiles(listAfter(q.prompt, /data/)).q1);
      q = gen("st.l4.2", s);
      expect(ans(q), q.prompt).toBe(refQuartiles(listAfter(q.prompt, /data/)).q3);
      q = gen("st.l4.3", s);
      const { q1, q3 } = refQuartiles(listAfter(q.prompt, /range of/));
      expect(ans(q), q.prompt).toBe(q3 - q1);
      q = gen("st.l4.4", s);
      const xs = listAfter(q.prompt, /range of/);
      expect(ans(q), q.prompt).toBe(Math.max(...xs) - Math.min(...xs));
      q = gen("st.l4.11", s);
      const ys = listAfter(q.prompt, /data set/);
      const qq = refQuartiles(ys);
      const iqr = qq.q3 - qq.q1;
      expect(ans(q), q.prompt).toBe(ys.filter((y) => y < qq.q1 - 1.5 * iqr || y > qq.q3 + 1.5 * iqr).length);
    }
  });

  it("outlier choice is the only outlier among the choices, and inside the summary", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const q = gen("st.l4.8", s);
      const get = (re: RegExp) => Number(q.prompt.match(re)![1]);
      const min = get(/minimum (\d+)/);
      const q1 = get(/Q_1\\\) (\d+)/);
      const q3 = get(/Q_3\\\) (\d+)/);
      const max = get(/maximum (\d+)/);
      const iqr = q3 - q1;
      for (const c of q.choices!.map(Number)) {
        expect(c >= min && c <= max, `${q.prompt} choice ${c}`).toBe(true);
        expect(c > q3 + 1.5 * iqr || c < q1 - 1.5 * iqr, `${q.prompt} choice ${c}`).toBe(c === Number(q.answer));
      }
    }
  });

  it("the median bin really contains the median", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const q = gen("st.l2.9", s);
      const rows = arrayRows(q.prompt);
      const labels = rows[0].slice(1);
      const counts = rows[1].slice(1).map(Number);
      const idx = counts.flatMap((c, i) => Array(c).fill(i)); // bin index of each ordered value
      const n = idx.length;
      const mids = n % 2 ? [idx[(n - 1) / 2]] : [idx[n / 2 - 1], idx[n / 2]];
      expect(new Set(mids).size, q.prompt).toBe(1);
      expect(q.answer, q.prompt).toBe(`\\(${labels[mids[0]]}\\)`);
    }
  });

  it("histogram cutoffs and relative frequencies", () => {
    for (let s = 1; s <= SEEDS; s++) {
      let q = gen("st.l2.3", s);
      let rows = arrayRows(q.prompt);
      let starts = rows[0].slice(1).map((l) => Number(l.split("\\text")[0]));
      let counts = rows[1].slice(1).map(Number);
      const cut = Number(q.prompt.match(/at least (\d+)/)![1]);
      expect(ans(q), q.prompt).toBe(counts.filter((_, i) => starts[i] >= cut).reduce((a, b) => a + b, 0));

      q = gen("st.l2.4", s);
      rows = arrayRows(q.prompt);
      starts = rows[0].slice(1).map((l) => Number(l.split("\\text")[0]));
      counts = rows[1].slice(1).map(Number);
      const below = Number(q.prompt.match(/less than (\d+)/)![1]);
      const total = counts.reduce((a, b) => a + b);
      close(ans(q), (100 * counts.filter((_, i) => starts[i] < below).reduce((a, b) => a + b, 0)) / total, 0.0501, q.prompt);
    }
  });

  it("standard deviation, variance and z-scores", () => {
    for (let s = 1; s <= SEEDS; s++) {
      let q = gen("st.l5.2", s);
      close(ans(q), refSd(listAfter(q.prompt, /deviation of/)), 0.0501, q.prompt);
      q = gen("st.l5.3", s);
      close(ans(q), refSd(listAfter(q.prompt, /variance of/)) ** 2, 0.005, q.prompt);
      q = gen("st.l5.5", s);
      const [, mu, sd, x] = q.prompt.match(/mean (\d+) and standard deviation (\d+)\. What is the z-score of the value (-?[\d.]+)/)!.map(Number);
      close(ans(q), (x - mu) / sd, 1e-9, q.prompt);
    }
  });

  it("z-score comparison picks the higher z-score", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const q = gen("st.l5.7", s);
      const mm = [...q.prompt.matchAll(/scored (\d+) on the (\w+) test \(class mean (\d+), standard deviation (\d+)\)|and (\d+) on the (\w+) test \(class mean (\d+), standard deviation (\d+)\)/g)];
      const tests = mm.map((x) => {
        const v = x.slice(1).filter(Boolean);
        return { name: v[1], z: (Number(v[0]) - Number(v[2])) / Number(v[3]) };
      });
      const best = tests[0].z > tests[1].z ? tests[0].name : tests[1].name;
      expect(q.answer, q.prompt).toBe(`The ${best} test, because his z-score is higher`);
    }
  });

  it("two-way tables add up and percents match", () => {
    for (let s = 1; s <= SEEDS; s++) {
      for (const id of ["st.l6.2", "st.l6.3", "st.l6.4", "st.l6.5"]) {
        const q = gen(id, s);
        const rows = arrayRows(q.prompt).slice(1).map((r) => r.slice(1).map(Number));
        // Row totals, column totals and grand total are consistent.
        for (let i = 0; i < 2; i++) expect(rows[i][0] + rows[i][1], q.prompt).toBe(rows[i][2]);
        for (let j = 0; j < 3; j++) expect(rows[0][j] + rows[1][j], q.prompt).toBe(rows[2][j]);
        const pct = ans(q);
        // The answer is one of the table's ratios, as a percent.
        const ratios = rows.flat().flatMap((a) => rows.flat().map((b) => (100 * a) / b));
        expect(ratios.some((r) => Math.abs(r - pct) <= 0.0501), `${id}: ${q.prompt} -> ${pct}`).toBe(true);
      }
    }
  });

  it("association answers agree with the conditional percents", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const q = gen("st.l6.7", s);
      const rows = arrayRows(q.prompt).slice(1, 3).map((r) => r.slice(1).map(Number));
      const p = rows.map((r) => r[0] / r[2]);
      const diff = Math.abs(p[0] - p[1]);
      if (q.answer.startsWith("Yes")) expect(diff, q.prompt).toBeGreaterThanOrEqual(0.15);
      else expect(diff, q.prompt).toBeLessThanOrEqual(0.04);
    }
  });

  it("regression predictions, residuals and technology answers", () => {
    for (let s = 1; s <= SEEDS; s++) {
      let q = gen("st.l8.1", s);
      let ln = lineIn(q.prompt);
      const x = Number(q.prompt.match(/when \\\(x = (\d+)\\\)/)![1]);
      close(ans(q), ln.a + ln.b * x, 0.006, q.prompt);

      q = gen("st.l9.1", s);
      ln = lineIn(q.prompt);
      const [, px, py] = q.prompt.match(/\((\d+), (-?[\d.]+)\)/)!.map(Number);
      close(ans(q), py - (ln.a + ln.b * px), 0.006, q.prompt);

      q = gen("st.l8.8", s);
      ln = lineIn(q.prompt);
      const yhat = Number(q.prompt.match(/\\hat\{y\} = (-?\d+)\\\)\?/)![1]);
      close(ln.a + ln.b * ans(q), yhat, 1e-9, q.prompt);

      q = gen("st.l7.7", s);
      let d = xy(q.prompt);
      close(ans(q), refLine(d.xs, d.ys).r, 0.006, q.prompt);

      q = gen("st.l8.6", s);
      d = xy(q.prompt);
      close(ans(q), refLine(d.xs, d.ys).b, 0.006, q.prompt);

      q = gen("st.l9.10", s);
      d = xy(q.prompt);
      const fit = refLine(d.xs, d.ys);
      const [, rx, ry] = q.prompt.match(/point \\\(\((\d+), (\d+)\)/)!.map(Number);
      close(ans(q), ry - (fit.a + fit.b * rx), 0.051, q.prompt);
    }
  });

  it("predictions in context are always positive (no negative prices, sales or times)", () => {
    for (let s = 1; s <= 5000; s++) {
      const q = gen("st.l8.1", s);
      expect(ans(q), q.prompt).toBeGreaterThan(0);
    }
  });

  it("the direction question matches the sign of r", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const q = gen("st.l7.6", s);
      const d = xy(q.prompt);
      const r = refLine(d.xs, d.ys).r;
      expect(Math.abs(r), q.prompt).toBeGreaterThan(0.8);
      expect(q.answer.startsWith(r > 0 ? "Positive" : "Negative"), q.prompt).toBe(true);
    }
  });

  it("the residual-plot question matches the pattern", () => {
    for (let s = 1; s <= SEEDS; s++) {
      const q = gen("st.l9.4", s);
      const res = xy(q.prompt).ys;
      // A U shape: both ends positive and the middle negative.
      const u = res[0] > 0 && res[res.length - 1] > 0 && res[3] < 0 && res[4] < 0;
      const n = res[0] < 0 && res[res.length - 1] < 0 && res[3] > 0 && res[4] > 0;
      expect(q.answer.startsWith(u || n ? "No" : "Yes"), q.prompt).toBe(true);
      // Residuals around a fitted line balance out.
      if (!u) expect(Math.abs(res.reduce((a, b) => a + b)), q.prompt).toBeLessThan(1e-9);
    }
  });
});
