import type { QuestionTemplate } from "@/lib/questions/types";
import { algebra1, algebra1Questions } from "./algebra1";
import { apStatistics, apStatisticsQuestions } from "./apstats";
import type { Course, Lesson } from "./types";

export const courses: Course[] = [algebra1, apStatistics];

export const questionTemplates: QuestionTemplate[] = [...algebra1Questions, ...apStatisticsQuestions];

const templateById = new Map(questionTemplates.map((t) => [t.id, t]));

export function getCourse(slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug);
}

export function getLesson(courseSlug: string, lessonSlug: string): Lesson | undefined {
  return getCourse(courseSlug)?.lessons.find((l) => l.slug === lessonSlug);
}

export function getTemplate(id: string): QuestionTemplate | undefined {
  return templateById.get(id);
}

export function templatesForLesson(lessonSlug: string): QuestionTemplate[] {
  return questionTemplates.filter((t) => t.lesson === lessonSlug);
}

/** Which course and lesson a template belongs to. */
export function lessonOfTemplate(t: QuestionTemplate): { course: Course; lesson: Lesson } | undefined {
  for (const course of courses) {
    const lesson = course.lessons.find((l) => l.slug === t.lesson);
    if (lesson) return { course, lesson };
  }
  return undefined;
}
