"use server";

import { getTemplate, templatesForLesson } from "@/content";
import { gradeResponse } from "@/lib/questions/grade";
import { newSeed, Rng } from "@/lib/questions/rng";
import type { QuestionType } from "@/lib/questions/types";

export interface PracticeQuestion {
  templateId: string;
  seed: number;
  skill: string;
  type: QuestionType;
  prompt: string;
  figure?: string;
  choices?: string[];
}

export interface PracticeResult {
  correct: boolean;
  answerDisplay: string;
  solution?: string[];
}

/**
 * A practice question for a lesson. Pass `templateId` to get the same skill again with new
 * numbers (used right after a wrong answer, so the student practices the idea they missed).
 */
export async function nextPracticeQuestion(lesson: string, templateId?: string, avoid?: string): Promise<PracticeQuestion | null> {
  const pool = templatesForLesson(lesson).filter((t) => t.type !== "written");
  if (pool.length === 0) return null;
  let t = templateId ? pool.find((p) => p.id === templateId) : undefined;
  if (!t) {
    const choices = pool.length > 1 ? pool.filter((p) => p.id !== avoid) : pool;
    t = choices[Math.floor(Math.random() * choices.length)];
  }
  const seed = newSeed();
  const q = t.generate(new Rng(seed));
  return { templateId: t.id, seed, skill: t.skill, type: q.type, prompt: q.prompt, figure: q.figure, choices: q.choices };
}

export async function checkPracticeAnswer(templateId: string, seed: number, response: string): Promise<PracticeResult | null> {
  const t = getTemplate(templateId);
  if (!t || !Number.isInteger(seed)) return null;
  const q = t.generate(new Rng(seed));
  const g = gradeResponse(q, response.slice(0, 500));
  return { correct: g.correct === true, answerDisplay: q.answerDisplay, solution: q.solution };
}
