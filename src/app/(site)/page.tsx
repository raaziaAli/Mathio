import Link from "next/link";
import { RichText } from "@/components/RichText";
import { courses, questionTemplates } from "@/content";

const features = [
  {
    title: "Problem-first lessons",
    body: "Every lesson opens with a problem students can start right away, then builds to the big idea through group work and discussion. Handouts and teacher notes included.",
  },
  {
    title: "An assessment builder that's actually free",
    body: "Start from a ready-made homework, quiz or unit test, or build your own from the question bank. Add, remove and reorder questions in seconds.",
  },
  {
    title: "A fresh version in one click",
    body: "Questions are generated from templates, so \"New version\" gives every question new numbers with the same skill and difficulty. Great for retakes and makeup tests.",
  },
  {
    title: "Practice that builds real understanding",
    body: "Students practice any lesson on their own with instant feedback and a step-by-step worked solution. Miss a question and the next one practices the same idea with new numbers, until they get five in a row.",
  },
  {
    title: "A different version for every student",
    body: "Turn it on and each student gets the same skills with their own numbers, so copying a neighbor's answers doesn't work. Answer keys follow each student automatically.",
  },
  {
    title: "Auto-graded, with answer keys",
    body: "Share a link or QR code and students answer on any device. Multiple choice and numeric answers grade themselves; you grade show-your-work questions with a rubric.",
  },
];

export default function Home() {
  const lessonCount = courses.reduce((n, c) => n + c.lessons.length, 0);
  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.2fr_1fr] md:py-20">
        <div>
          <p className="pill mb-4 bg-accent-soft text-accent">Free for teachers. No paywall on assessments.</p>
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Lessons students think through. Assessments that grade themselves.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            MathIO gives high school math teachers problem-first lessons and a full assessment platform: a question bank,
            printable tests with answer keys, online quizzes and auto-grading. All of it free.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn-primary px-5 py-3 text-base">
              Create a free account
            </Link>
            <Link href="/courses" className="btn-secondary px-5 py-3 text-base">
              Browse courses
            </Link>
          </div>
          <p className="mt-6 text-sm text-muted">
            {courses.length} {courses.length === 1 ? "course" : "courses"} · {lessonCount} lessons · {questionTemplates.length} question
            templates
          </p>
        </div>
        <div className="card relative self-start overflow-hidden p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Sample question · Unit 1 Quiz</p>
          <p className="mt-3 text-lg">
            <RichText text="Solve \(7x - 4 = 3x + 20\)." />
          </p>
          <div className="mt-4 rounded-lg border border-line bg-paper px-3 py-2 font-mono text-sm">x = 6</div>
          <p className="mt-3 text-sm font-semibold text-good">✓ Correct, 1/1</p>
          <div className="mt-6 border-t border-line pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">After “New version”</p>
            <p className="mt-2 text-lg">
              <RichText text="Solve \(5x + 9 = 2x - 6\)." />
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title}>
              <h2 className="h3">{f.title}</h2>
              <p className="mt-2 text-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="h2">How a lesson works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-5">
          {["Launch", "Explore", "Discuss", "Key ideas", "Exit check"].map((step, i) => (
            <li key={step} className="card p-4">
              <span className="font-display text-2xl text-brand">{i + 1}</span>
              <p className="mt-1 font-semibold">{step}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 max-w-3xl text-muted">
          Students meet a problem before they meet the vocabulary. Once they have explored, the class names and formalizes
          what they found together, and a short exit check shows who has it.
        </p>
      </section>
    </div>
  );
}
