import { describe, expect, it } from "vitest";
import { Rng } from "@/lib/questions/rng";
import { correlation, fiveNumber, lineEq, lsrl, mean, median, quartiles, round, sd, variance } from "./data";
import { statistics, statisticsQuestions } from ".";

describe("statistics helpers", () => {
  it("finds mean and median", () => {
    expect(mean([12, 13, 13, 14, 15])).toBeCloseTo(13.4);
    expect(median([7, 3, 9, 3, 8])).toBe(7);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it("finds quartiles by excluding the median when n is odd", () => {
    expect(quartiles([4, 9, 12, 15, 18, 20, 23, 27, 31, 38, 95])).toEqual({ q1: 12, q3: 31 });
    expect(fiveNumber([2, 5, 6, 8, 10, 13, 15])).toEqual({ min: 2, q1: 5, med: 8, q3: 13, max: 15 });
    expect(quartiles([1, 2, 3, 4, 5, 6, 7, 8])).toEqual({ q1: 2.5, q3: 6.5 });
  });

  it("uses the sample standard deviation", () => {
    expect(variance([2, 4, 6, 8, 10])).toBe(10);
    expect(sd([7, 8, 8, 9, 8])).toBeCloseTo(Math.sqrt(0.5));
    expect(sd([5, 10, 6, 10, 9])).toBeCloseTo(Math.sqrt(5.5));
  });

  it("finds correlation and the least-squares line", () => {
    const xs = [1, 2, 3, 4, 5];
    expect(correlation(xs, [3, 5, 7, 9, 11])).toBeCloseTo(1);
    expect(correlation(xs, [11, 9, 7, 5, 3])).toBeCloseTo(-1);
    const { a, b } = lsrl([1, 2, 4, 5, 7], [23, 21, 17.5, 15.5, 12]);
    expect(round(b, 2)).toBe(-1.83);
    expect(round(a, 2)).toBe(24.75);
  });

  it("writes regression equations with tidy signs", () => {
    expect(lineEq(24.7, -1.8)).toBe("\\hat{y} = 24.7 - 1.8x");
    expect(lineEq(8, 1)).toBe("\\hat{y} = 8 + x");
  });
});

describe("statistics course", () => {
  it("has two units of lessons with unique, prefixed slugs", () => {
    const slugs = statistics.lessons.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s.startsWith("stats-")).toBe(true);
    expect(statistics.units.length).toBe(2);
  });

  it("has about 100 templates, all attached to a statistics lesson", () => {
    const slugs = new Set(statistics.lessons.map((l) => l.slug));
    expect(statisticsQuestions.length).toBeGreaterThanOrEqual(95);
    for (const t of statisticsQuestions) {
      expect(slugs.has(t.lesson), t.id).toBe(true);
      expect(t.id.startsWith("st.")).toBe(true);
    }
  });

  it("gives every lesson answers for each explore task and exit check", () => {
    for (const l of statistics.lessons) {
      expect(l.teacher.answers.length, l.slug).toBe(l.explore.length + l.exitCheck.length);
    }
  });

  it("multiple choice answers stay distinct across seeds", () => {
    for (const t of statisticsQuestions.filter((q) => q.type === "mc")) {
      for (let seed = 1; seed <= 50; seed++) {
        const q = t.generate(new Rng(seed));
        expect(new Set(q.choices).size, t.id).toBe(q.choices!.length);
      }
    }
  });
});
