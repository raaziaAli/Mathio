import type { QuestionTemplate } from "@/lib/questions/types";
import { courses, templatesForLesson } from ".";

export type PremadeKind = "homework" | "quiz" | "test" | "review";

export interface Premade {
  id: string;
  courseSlug: string;
  kind: PremadeKind;
  title: string;
  description: string;
  templateIds: string[];
}

const auto = (ts: QuestionTemplate[]) => ts.filter((t) => t.type !== "written");
const written = (ts: QuestionTemplate[]) => ts.filter((t) => t.type === "written");

/** Ready-made homework, quizzes and unit tests built from the question bank. */
export function premadeAssessments(): Premade[] {
  const out: Premade[] = [];
  for (const course of courses) {
    for (const unit of course.units) {
      const unitLessons = course.lessons.filter((l) => l.unit === unit.number);

      for (const lesson of unitLessons) {
        const ts = templatesForLesson(lesson.slug);
        out.push({
          id: `${course.slug}.hw.${lesson.slug}`,
          courseSlug: course.slug,
          kind: "homework",
          title: `Lesson ${lesson.number} Homework: ${lesson.title}`,
          description: lesson.summary,
          templateIds: [...auto(ts).slice(0, 6), ...written(ts).slice(0, 1)].map((t) => t.id),
        });
      }

      // One quiz for every two lessons.
      for (let i = 0; i < unitLessons.length; i += 2) {
        const group = unitLessons.slice(i, i + 2);
        const ids = group.flatMap((l) => {
          const ts = templatesForLesson(l.slug);
          return [...auto(ts).filter((_, j) => j % 2 === 0).slice(0, 4), ...written(ts).slice(0, 1)];
        });
        out.push({
          id: `${course.slug}.quiz.u${unit.number}.${i / 2 + 1}`,
          courseSlug: course.slug,
          kind: "quiz",
          title: `Unit ${unit.number} Quiz: Lessons ${group.map((l) => l.number).join(" and ")}`,
          description: group.map((l) => l.title).join(", "),
          templateIds: ids.map((t) => t.id),
        });
      }

      // Review set for the days before the unit test: the harder skills from every lesson.
      const reviewIds = unitLessons.flatMap((l) => {
        const ts = auto(templatesForLesson(l.slug));
        const pick = [...ts.filter((t) => t.difficulty >= 2), ...ts].filter((t, i, arr) => arr.indexOf(t) === i);
        return pick.slice(0, 3);
      });
      out.push({
        id: `${course.slug}.review.u${unit.number}`,
        courseSlug: course.slug,
        kind: "review",
        title: `Unit ${unit.number} Review: ${unit.title}`,
        description: "Practice before the unit test, with answers and worked solutions shown after submitting",
        templateIds: reviewIds.map((t) => t.id),
      });

      const testIds = unitLessons.flatMap((l) => {
        const ts = auto(templatesForLesson(l.slug));
        return ts.filter((_, j) => j % 3 === 1).slice(0, 4);
      });
      const testWritten = unitLessons.flatMap((l) => written(templatesForLesson(l.slug))).slice(-2);
      out.push({
        id: `${course.slug}.test.u${unit.number}`,
        courseSlug: course.slug,
        kind: "test",
        title: `Unit ${unit.number} Test: ${unit.title}`,
        description: unit.summary,
        templateIds: [...testIds, ...testWritten].map((t) => t.id),
      });
    }
  }
  return out;
}

export function getPremade(id: string): Premade | undefined {
  return premadeAssessments().find((p) => p.id === id);
}
