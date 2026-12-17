import type { Metadata } from "next";
import Link from "next/link";
import { courses, templatesForLesson } from "@/content";

export const metadata: Metadata = { title: "Practice" };

export default function PracticeHub() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="h1">Practice</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">
        Pick a lesson and keep going until you get five in a row. Every question comes with a worked solution. No account
        needed.
      </p>
      {courses.map((c) => (
        <section key={c.slug} className="mt-10">
          <h2 className="h2">{c.title}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {c.lessons
              .filter((l) => templatesForLesson(l.slug).some((t) => t.type !== "written"))
              .map((l) => (
                <Link key={l.slug} href={`/practice/${l.slug}`} className="card flex items-center justify-between gap-3 p-4 hover:shadow-md">
                  <span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                      Unit {l.unit} · Lesson {l.number}
                    </span>
                    <span className="block font-semibold">{l.title}</span>
                  </span>
                  <span className="text-brand">→</span>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
