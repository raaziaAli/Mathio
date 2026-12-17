import { m } from "./format";
import type { Rng } from "./rng";
import type { GeneratedQuestion, QuestionTemplate, QuestionType } from "./types";

/** Multiple choice: removes duplicate distractors, keeps up to 3, and shuffles. */
export function mcQ(
  rng: Rng,
  opts: { prompt: string; correct: string; wrong: string[]; points?: number; explain?: string; figure?: string; solution?: string[] },
): GeneratedQuestion {
  const wrong = [...new Set(opts.wrong.filter((w) => w !== opts.correct))].slice(0, 3);
  if (wrong.length < 2) {
    throw new Error(`Not enough distinct distractors for: ${opts.prompt}`);
  }
  return {
    type: "mc",
    prompt: opts.prompt,
    figure: opts.figure,
    choices: rng.shuffle([opts.correct, ...wrong]),
    answer: opts.correct,
    answerDisplay: opts.explain ? `${opts.correct} (${opts.explain})` : opts.correct,
    points: opts.points ?? 1,
    solution: opts.solution,
  };
}

/** Numeric answer. `answer` is plain text like "-3/2" or "4.5"; `display` is rich text for the key. */
export function numQ(opts: {
  prompt: string;
  answer: string | number;
  display?: string;
  points?: number;
  tolerance?: number;
  figure?: string;
  solution?: string[];
}): GeneratedQuestion {
  const answer = String(opts.answer);
  return {
    type: "numeric",
    prompt: opts.prompt,
    figure: opts.figure,
    answer,
    answerDisplay: opts.display ?? m(answer.replace(/^(-?)(\d+)\/(\d+)$/, "$1\\frac{$2}{$3}")),
    points: opts.points ?? 1,
    tolerance: opts.tolerance,
    solution: opts.solution,
  };
}

/** Show-your-work question graded by the teacher. */
export function writtenQ(opts: {
  prompt: string;
  model: string;
  rubric: string;
  points?: number;
  figure?: string;
}): GeneratedQuestion {
  return {
    type: "written",
    prompt: opts.prompt,
    figure: opts.figure,
    answer: "",
    answerDisplay: opts.model,
    rubric: opts.rubric,
    points: opts.points ?? 2,
  };
}

/** Builds templates for one lesson with consistent ids: `${prefix}.${n}`. */
export function lessonTemplates(
  prefix: string,
  lesson: string,
  defs: Array<{
    skill: string;
    difficulty: 1 | 2 | 3;
    type: QuestionType;
    generate: (rng: Rng) => GeneratedQuestion;
  }>,
): QuestionTemplate[] {
  return defs.map((d, i) => ({ id: `${prefix}.${i + 1}`, lesson, ...d }));
}
