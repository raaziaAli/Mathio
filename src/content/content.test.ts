import { describe, expect, it } from "vitest";
import { courses, questionTemplates } from ".";

describe("content registry", () => {
  it("has unique course and lesson slugs across all courses", () => {
    const courseSlugs = courses.map((c) => c.slug);
    expect(new Set(courseSlugs).size).toBe(courseSlugs.length);
    // Templates find their lesson by slug, so a lesson slug must be unique across every course.
    const lessonSlugs = courses.flatMap((c) => c.lessons.map((l) => l.slug));
    expect(lessonSlugs.filter((s, i) => lessonSlugs.indexOf(s) !== i)).toEqual([]);
  });

  it("gives every template a lesson that exists", () => {
    const lessonSlugs = new Set(courses.flatMap((c) => c.lessons.map((l) => l.slug)));
    expect(questionTemplates.filter((t) => !lessonSlugs.has(t.lesson)).map((t) => t.id)).toEqual([]);
  });

  it("numbers lessons within each unit that exists", () => {
    for (const c of courses) {
      const units = new Set(c.units.map((u) => u.number));
      for (const l of c.lessons) expect(units.has(l.unit), `${c.slug}/${l.slug}`).toBe(true);
    }
  });
});
