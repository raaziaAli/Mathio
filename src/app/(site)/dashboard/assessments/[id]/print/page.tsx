import type { Metadata } from "next";
import { PrintButton } from "@/components/PrintButton";
import { QuestionView } from "@/components/QuestionView";
import { requireTeacher } from "@/lib/auth";
import { getOwnedAssessment } from "@/lib/data";
import { generateItem } from "@/lib/questions/generate";
import { PAPER_VERSIONS, personalize, versionLabel } from "@/lib/questions/personalize";

export const metadata: Metadata = { title: "Print" };

export default async function PrintPage(props: PageProps<"/dashboard/assessments/[id]/print">) {
  const teacher = await requireTeacher();
  const { id } = await props.params;
  const sp = await props.searchParams;
  const showKey = sp.key === "1";
  const v = Math.max(0, Math.min(PAPER_VERSIONS - 1, Number(sp.v) || 0));
  const a = await getOwnedAssessment(teacher.id, id);
  const questions = personalize(a.items, v).map(generateItem);
  const total = questions.reduce((s, q) => s + (q?.points ?? 0), 0);
  return (
    <div className="mx-auto max-w-3xl bg-white px-6 py-8 print:max-w-none print:p-0">
      <div className="no-print mb-6 flex items-center justify-between rounded-lg bg-paper p-3 text-sm">
        <span className="text-muted">Tip: in the print dialog, choose “Save as PDF” to download.</span>
        <PrintButton label={showKey ? "Print answer key" : "Print"} />
      </div>
      <header className="border-b-2 border-ink pb-3">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-display text-2xl font-semibold">
            {a.title}
            {v > 0 && <span className="ml-2 text-muted">Version {versionLabel(v)}</span>}
            {showKey && <span className="ml-2 text-bad">ANSWER KEY</span>}
          </h1>
          <span className="text-sm">{total} points</span>
        </div>
        {!showKey && (
          <div className="mt-4 grid grid-cols-[2fr_1fr_1fr] gap-4 text-sm">
            <span>Name ______________________</span>
            <span>Date __________</span>
            <span>Period ______</span>
          </div>
        )}
      </header>
      <ol className="mt-6 space-y-7">
        {questions.map((q, i) =>
          q ? (
            <li key={i}>
              <QuestionView question={q} number={i + 1} showAnswer={showKey} forPrint />
            </li>
          ) : null,
        )}
      </ol>
      <p className="mt-10 text-center text-xs text-muted">Made with MathIO</p>
    </div>
  );
}
