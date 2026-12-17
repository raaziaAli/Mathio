import type { ManualGrade } from "@/db/schema";
import { generateItem } from "./questions/generate";
import { gradeResponse } from "./questions/grade";
import type { AssessmentItem, GeneratedQuestion } from "./questions/types";

export interface ScoredQuestion {
  index: number;
  item: AssessmentItem;
  question: GeneratedQuestion | undefined;
  response: string;
  /** true/false once graded; null while a written answer waits for the teacher. */
  correct: boolean | null;
  points: number | null;
  max: number;
  comment?: string;
}

export interface ScoreSummary {
  questions: ScoredQuestion[];
  earned: number;
  possible: number;
  /** Written questions not yet graded by the teacher. */
  pending: number;
}

export function scoreSubmission(
  items: AssessmentItem[],
  responses: string[],
  manualGrades: Record<string, ManualGrade> = {},
): ScoreSummary {
  const questions = items.map((item, index): ScoredQuestion => {
    const question = generateItem(item);
    const response = responses[index] ?? "";
    if (!question) return { index, item, question, response, correct: false, points: 0, max: 0 };
    const max = question.points;
    const manual = manualGrades[String(index)];
    if (question.type === "written") {
      if (manual) {
        const pts = Math.max(0, Math.min(max, manual.points));
        return { index, item, question, response, correct: pts === max, points: pts, max, comment: manual.comment };
      }
      return { index, item, question, response, correct: null, points: null, max };
    }
    const g = gradeResponse(question, response);
    // A teacher can override an auto-graded question too.
    if (manual) {
      const pts = Math.max(0, Math.min(max, manual.points));
      return { index, item, question, response, correct: pts === max, points: pts, max, comment: manual.comment };
    }
    return { index, item, question, response, correct: g.correct, points: g.points, max };
  });
  return {
    questions,
    earned: questions.reduce((s, q) => s + (q.points ?? 0), 0),
    possible: questions.reduce((s, q) => s + q.max, 0),
    pending: questions.filter((q) => q.correct === null).length,
  };
}
