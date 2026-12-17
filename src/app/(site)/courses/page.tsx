import type { Metadata } from "next";
import Link from "next/link";
import { courses, templatesForLesson } from "@/content";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="h1">Courses</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">
        Every course comes with problem-first lessons, a question bank, ready-made homework, quizzes, unit tests and review
        sets, and a practice mode students can use on their own.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => {
          const templates = c.lessons.reduce((n, l) => n + templatesForLesson(l.slug).length, 0);
          return (
            <Link key={c.slug} href={`/courses/${c.slug}`} className="card group flex flex-col p-5 transition-shadow hover:shadow-md">
              <h2 className="h3 group-hover:text-brand">{c.title}</h2>
              <p className="mt-1 flex-1 text-sm text-muted">{c.summary}</p>
              <p className="mt-4 text-xs font-semibold text-muted">
                {c.units.length} units · {c.lessons.length} lessons · {templates} question templates
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
