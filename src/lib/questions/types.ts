import type { Rng } from "./rng";

/**
 * mc: multiple choice, auto-graded.
 * numeric: a number (integer, decimal or fraction), auto-graded.
 * written: show-your-work or explain, graded by the teacher with a rubric.
 */
export type QuestionType = "mc" | "numeric" | "written";

/**
 * A question produced from a template and a seed. Text fields are "rich text":
 * plain text with \( inline \) and \[ display \] LaTeX.
 */
export interface GeneratedQuestion {
  type: QuestionType;
  prompt: string;
  /** Optional diagram shown under the prompt: a self-contained SVG string built by our own code (see lib/figures). */
  figure?: string;
  /** Multiple choice options (rich text), already shuffled. */
  choices?: string[];
  /**
   * The correct answer used for grading.
   * mc: the exact text of the correct choice. numeric: a number like "-3/2" or "4.5".
   * written: empty.
   */
  answer: string;
  /** Answer shown on the answer key (rich text). For written questions, a model answer. */
  answerDisplay: string;
  /** Rubric for written questions. */
  rubric?: string;
  /** Worked solution, one step per entry (rich text). Shown in practice mode, answer keys and student review. */
  solution?: string[];
  points: number;
  /** Allowed absolute error for numeric answers (default 1e-6). */
  tolerance?: number;
}

export interface QuestionTemplate {
  /** Stable id, never renamed once used: saved assessments refer to it. */
  id: string;
  /** Lesson slug this question practices. */
  lesson: string;
  /** Short skill label shown in the question bank and reports. */
  skill: string;
  difficulty: 1 | 2 | 3;
  type: QuestionType;
  generate(rng: Rng): GeneratedQuestion;
}

/** One question on an assessment: a template plus the seed that fixes its numbers. */
export interface AssessmentItem {
  templateId: string;
  seed: number;
}
