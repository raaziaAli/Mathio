import { describe, expect, it } from "vitest";
import type { Submission } from "@/db/schema";
import { analyzeItems, resultsCsv } from "./analysis";
import { generateItem } from "./questions/generate";
import { scoreSubmission } from "./scoring";

const items = [
  { templateId: "a1.l2.3", seed: 5 },
  { templateId: "a1.l1.12", seed: 6 },
];
const right = generateItem(items[0])!.answer;

function sub(name: string, responses: string[], its = items): Submission {
  return {
    id: crypto.randomUUID(),
    assessmentId: "a",
    studentName: name,
    items: its,
    responses,
    manualGrades: {},
    submittedAt: new Date("2026-12-01T10:00:00Z"),
  };
}

describe("analyzeItems", () => {
  it("counts correct answers and groups repeated wrong answers", () => {
    const subs = [sub("A", [right, "x"]), sub("B", ["999", ""]), sub("C", ["999", ""]), sub("D", ["7", ""])];
    const stats = analyzeItems(subs, subs.map((s) => scoreSubmission(s.items, s.responses)));
    expect(stats[0]).toMatchObject({ graded: 4, correct: 1, commonWrong: [{ response: "999", count: 2 }] });
    expect(stats[1]).toMatchObject({ graded: 0, pending: 4 });
  });

  it("does not merge wrong answers from different versions", () => {
    const other = [{ ...items[0], seed: 77 }, items[1]];
    const subs = [sub("A", ["999", ""]), sub("B", ["999", ""], other)];
    const stats = analyzeItems(subs, subs.map((s) => scoreSubmission(s.items, s.responses)));
    expect(stats[0].commonWrong).toEqual([]);
  });
});

describe("resultsCsv", () => {
  it("writes one row per student and neutralizes spreadsheet formulas", () => {
    const csv = resultsCsv([sub('=HYPERLINK("x")', [right, ""]), sub("Ana, B", ["1", ""])]);
    const lines = csv.trim().split("\r\n");
    expect(lines[0]).toBe("Student,Submitted,Score,Possible,Percent,Ungraded,Q1,Q2");
    expect(lines[1].startsWith(`"'=HYPERLINK(""x"")"`)).toBe(true);
    expect(lines[1]).toContain(",1,3,33.3,1,1,ungraded");
    expect(lines[2].startsWith('"Ana, B"')).toBe(true);
  });
});
