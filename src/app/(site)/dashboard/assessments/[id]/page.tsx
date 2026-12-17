import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import {
  addTemplate,
  duplicateWithNewNumbers,
  moveItem,
  newVersion,
  removeAssessment,
  removeItem,
  renameAssessment,
  setDelivery,
  setOpen,
  swapItem,
} from "@/app/actions/assessments";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Figure } from "@/components/Figure";
import { QuestionView } from "@/components/QuestionView";
import { RichText } from "@/components/RichText";
import { courses, getTemplate, lessonOfTemplate, templatesForLesson } from "@/content";
import { requireTeacher } from "@/lib/auth";
import { getOwnedAssessment, listClasses } from "@/lib/data";
import { getOrigin } from "@/lib/origin";
import { generateItem } from "@/lib/questions/generate";
import { PAPER_VERSIONS, versionLabel } from "@/lib/questions/personalize";
import { Rng } from "@/lib/questions/rng";

export const metadata: Metadata = { title: "Edit assessment" };

const typeLabel = { mc: "Multiple choice", numeric: "Numeric", written: "Show your work" } as const;

export default async function Builder(props: PageProps<"/dashboard/assessments/[id]">) {
  const teacher = await requireTeacher();
  const { id } = await props.params;
  const sp = await props.searchParams;
  const a = await getOwnedAssessment(teacher.id, id);
  const classes = await listClasses(teacher.id);
  const allLessons = courses.flatMap((c) => c.lessons);
  const lessonFilter = typeof sp.lesson === "string" && allLessons.some((l) => l.slug === sp.lesson) ? sp.lesson : allLessons[0].slug;
  const bank = templatesForLesson(lessonFilter);
  const shareUrl = `${await getOrigin()}/a/${a.shareCode}`;
  const qr = await QRCode.toDataURL(shareUrl, { margin: 1, width: 220, color: { dark: "#1d2a3a", light: "#ffffff" } });
  const total = a.items.reduce((s, item) => s + (generateItem(item)?.points ?? 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/dashboard" className="text-sm text-muted hover:text-ink">
        ← Dashboard
      </Link>
      <form key={a.title} action={renameAssessment.bind(null, a.id)} className="mt-2 flex flex-wrap items-center gap-2">
        <input
          name="title"
          defaultValue={a.title}
          aria-label="Assessment title"
          className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 font-display text-3xl font-semibold hover:border-line focus:border-brand focus:bg-white focus:outline-none"
        />
        <button className="btn-ghost text-sm">Save title</button>
      </form>
      <p className="mt-1 px-2 text-sm text-muted">
        {a.items.length} questions · {total} points
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <form action={newVersion.bind(null, a.id)}>
          <button className="btn-primary" title="Give every question new numbers">
            ↻ New version
          </button>
        </form>
        <form action={duplicateWithNewNumbers.bind(null, a.id)}>
          <button className="btn-secondary" title="Keep this one and make a copy with new numbers">
            Make Version B
          </button>
        </form>
        <Link href={`/dashboard/assessments/${a.id}/print`} className="btn-secondary" target="_blank">
          Print
        </Link>
        <Link href={`/dashboard/assessments/${a.id}/print?key=1`} className="btn-secondary" target="_blank">
          Answer key
        </Link>
        <Link href={`/dashboard/assessments/${a.id}/results`} className="btn-secondary">
          Results
        </Link>
      </div>
      <p className="mt-3 text-sm text-muted">
        Paper versions with different numbers:{" "}
        {Array.from({ length: PAPER_VERSIONS }, (_, v) => (
          <span key={v} className="mr-3 whitespace-nowrap">
            <Link href={`/dashboard/assessments/${a.id}/print?v=${v}`} target="_blank" className="font-semibold text-brand">
              Version {versionLabel(v)}
            </Link>{" "}
            (
            <Link href={`/dashboard/assessments/${a.id}/print?v=${v}&key=1`} target="_blank" className="hover:text-ink">
              key
            </Link>
            )
          </span>
        ))}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <section>
          {a.items.length === 0 && (
            <div className="card p-8 text-center text-muted">No questions yet. Add some from the panel on the right.</div>
          )}
          <ol className="space-y-4">
            {a.items.map((item, i) => {
              const q = generateItem(item);
              const t = getTemplate(item.templateId);
              const where = t && lessonOfTemplate(t);
              return (
                <li key={`${item.templateId}-${i}`} className="card p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {where && <span className="pill bg-brand-soft text-brand">Lesson {where.lesson.number}</span>}
                      <span className="text-muted">{t?.skill ?? "Question no longer available"}</span>
                      {t && <span className="pill bg-line text-muted">{typeLabel[t.type]}</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      <form action={moveItem.bind(null, a.id, i, -1)}>
                        <button className="btn-ghost" disabled={i === 0} aria-label="Move up">
                          ↑
                        </button>
                      </form>
                      <form action={moveItem.bind(null, a.id, i, 1)}>
                        <button className="btn-ghost" disabled={i === a.items.length - 1} aria-label="Move down">
                          ↓
                        </button>
                      </form>
                      <form action={swapItem.bind(null, a.id, i)}>
                        <button className="btn-ghost" title="New numbers for this question">
                          ↻ Swap
                        </button>
                      </form>
                      <form action={removeItem.bind(null, a.id, i)}>
                        <button className="btn-ghost text-bad" aria-label="Remove question">
                          Remove
                        </button>
                      </form>
                    </div>
                  </div>
                  {q ? <QuestionView question={q} number={i + 1} /> : null}
                  {q && (
                    <details className="mt-3 text-sm">
                      <summary className="cursor-pointer text-muted">Show answer</summary>
                      <div className="mt-2">
                        <RichText text={q.answerDisplay} />
                        {q.rubric && <p className="mt-1 text-muted">Rubric: {q.rubric}</p>}
                      </div>
                    </details>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="space-y-6">
          <div className="card p-5">
            <h2 className="h3">Share with students</h2>
            <div className="mt-3 flex items-center justify-between rounded-lg bg-paper p-3">
              <div>
                <p className="text-sm text-muted">Status</p>
                <p className={`font-semibold ${a.isOpen ? "text-good" : "text-muted"}`}>
                  {a.isOpen ? "Open for answers" : "Closed"}
                </p>
              </div>
              <form action={setOpen.bind(null, a.id, !a.isOpen)}>
                <button className={a.isOpen ? "btn-secondary" : "btn-primary"} disabled={a.items.length === 0}>
                  {a.isOpen ? "Close" : "Open"}
                </button>
              </form>
            </div>
            <p className="mt-4 text-sm text-muted">Students go to this link or scan the code:</p>
            <p className="mt-1 break-all font-mono text-sm">{shareUrl}</p>
            <p className="mt-1 text-sm">
              Code: <span className="font-mono text-lg font-semibold tracking-widest">{a.shareCode}</span>
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR code for ${shareUrl}`} width={220} height={220} className="mx-auto mt-3 rounded" />
            <form key={`${a.classId}-${a.showScore}-${a.showAnswers}-${a.uniquePerStudent}-${a.sharedWithDepartment}`} action={setDelivery.bind(null, a.id)} className="mt-4 space-y-3 border-t border-line pt-4">
              <div>
                <label htmlFor="classId" className="label">
                  Class
                </label>
                <select id="classId" name="classId" defaultValue={a.classId ?? ""} className="input">
                  <option value="">No class</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="uniquePerStudent" defaultChecked={a.uniquePerStudent} className="mt-1" />
                <span>
                  <span className="font-semibold">Unique version for each student.</span> Same skills, different numbers, so
                  answers can&apos;t be copied.
                </span>
              </label>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="showScore" defaultChecked={a.showScore} className="mt-1" />
                Show students their score after they submit
              </label>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="showAnswers" defaultChecked={a.showAnswers} className="mt-1" />
                Show correct answers and worked solutions after they submit (best with unique versions on)
              </label>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="sharedWithDepartment" defaultChecked={a.sharedWithDepartment} className="mt-1" />
                Share with my department
              </label>
              <button className="btn-secondary w-full">Save settings</button>
            </form>
          </div>

          <div className="card p-5">
            <h2 className="h3">Add questions</h2>
            <form className="mt-3 flex gap-2" method="get">
              <select name="lesson" defaultValue={lessonFilter} className="input" aria-label="Lesson">
                {courses.map((c) => (
                  <optgroup key={c.slug} label={c.title}>
                    {c.lessons.map((l) => (
                      <option key={l.slug} value={l.slug}>
                        Lesson {l.number}: {l.title}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <button className="btn-secondary">Go</button>
            </form>
            <ul className="mt-3 max-h-[36rem] space-y-2 overflow-y-auto pr-1">
              {bank.map((t) => {
                const sample = t.generate(new Rng(7));
                return (
                  <li key={t.id} className="rounded-lg border border-line p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{t.skill}</p>
                        <p className="text-xs text-muted">
                          {typeLabel[t.type]} · {"●".repeat(t.difficulty)}
                          {"○".repeat(3 - t.difficulty)}
                        </p>
                      </div>
                      <form action={addTemplate.bind(null, a.id, t.id)}>
                        <button className="btn-secondary px-2 py-1 text-xs">+ Add</button>
                      </form>
                    </div>
                    <p className="mt-2 text-sm text-muted">
                      <RichText text={sample.prompt} />
                    </p>
                    <Figure svg={sample.figure} className="max-w-[16rem]" />
                  </li>
                );
              })}
            </ul>
          </div>

          <form action={removeAssessment.bind(null, a.id)} className="text-right">
            <ConfirmButton className="btn-danger" message="Delete this assessment and all student submissions? This can't be undone.">
              Delete assessment
            </ConfirmButton>
          </form>
        </aside>
      </div>
    </div>
  );
}
