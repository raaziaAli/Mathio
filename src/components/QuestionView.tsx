import type { GeneratedQuestion } from "@/lib/questions/types";
import { Figure } from "./Figure";
import { RichText } from "./RichText";

const letters = "ABCDEFGH";

/** A question as it appears on screen or on paper, optionally with the answer. */
export function QuestionView({
  question,
  number,
  showAnswer = false,
  forPrint = false,
}: {
  question: GeneratedQuestion;
  number?: number;
  showAnswer?: boolean;
  forPrint?: boolean;
}) {
  return (
    <div className="print-break">
      <div className="flex gap-3">
        {number !== undefined && <span className="font-display font-semibold text-brand">{number}.</span>}
        <div className="min-w-0 flex-1">
          <RichText text={question.prompt} />
          <span className="ml-2 text-xs text-muted">
            ({question.points} {question.points === 1 ? "pt" : "pts"})
          </span>
          <Figure svg={question.figure} />
          {question.choices && (
            <ol className="mt-2 grid gap-1 sm:grid-cols-2">
              {question.choices.map((c, i) => (
                <li
                  key={i}
                  className={`flex gap-2 rounded px-1 ${showAnswer && c === question.answer ? "bg-good/10 font-semibold" : ""}`}
                >
                  <span className="text-muted">{letters[i]})</span>
                  <RichText text={c} />
                </li>
              ))}
            </ol>
          )}
          {forPrint && !showAnswer && question.type === "numeric" && (
            <div className="mt-3 h-12 w-48 border-b border-ink/40" />
          )}
          {forPrint && !showAnswer && question.type === "written" && <div className="mt-3 h-40" />}
          {showAnswer && question.type !== "mc" && (
            <p className="mt-2 rounded bg-good/10 px-2 py-1 text-sm">
              <span className="font-semibold text-good">Answer: </span>
              <RichText text={question.answerDisplay} />
            </p>
          )}
          {showAnswer && question.solution && (
            <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-sm text-muted">
              {question.solution.map((s, i) => (
                <li key={i}>
                  <RichText text={s} />
                </li>
              ))}
            </ol>
          )}
          {showAnswer && question.rubric && (
            <p className="mt-1 text-sm text-muted">
              <span className="font-semibold">Rubric: </span>
              {question.rubric}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
