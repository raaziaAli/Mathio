import { describe, expect, it } from "vitest";
import { generateItem } from "./questions/generate";
import { scoreSubmission } from "./scoring";

// One numeric, one multiple choice and one written question from the bank.
const items = [
  { templateId: "a1.l2.3", seed: 101 },
  { templateId: "a1.l1.5", seed: 202 },
  { templateId: "a1.l1.12", seed: 303 },
];
const qs = items.map((i) => generateItem(i)!);

describe("scoreSubmission", () => {
  it("auto-grades correct answers and leaves written ones pending", () => {
    const s = scoreSubmission(items, [qs[0].answer, qs[1].answer, "my work"]);
    expect(s.questions.map((q) => q.correct)).toEqual([true, true, null]);
    expect(s.earned).toBe(2);
    expect(s.possible).toBe(4);
    expect(s.pending).toBe(1);
  });

  it("marks wrong and blank answers", () => {
    const wrongChoice = qs[1].choices!.find((c) => c !== qs[1].answer)!;
    const s = scoreSubmission(items, ["", wrongChoice, ""]);
    expect(s.questions.map((q) => q.correct)).toEqual([false, false, null]);
    expect(s.earned).toBe(0);
  });

  it("applies teacher grades and overrides, clamped to the question's points", () => {
    const s = scoreSubmission(items, ["", qs[1].answer, "work"], { "0": { points: 1 }, "2": { points: 5, comment: "nice" } });
    expect(s.questions[0].points).toBe(1);
    expect(s.questions[2].points).toBe(2);
    expect(s.questions[2].comment).toBe("nice");
    expect(s.earned).toBe(4);
    expect(s.pending).toBe(0);
  });

  it("ignores templates that no longer exist", () => {
    const s = scoreSubmission([{ templateId: "missing", seed: 1 }], ["x"]);
    expect(s.possible).toBe(0);
  });
});
