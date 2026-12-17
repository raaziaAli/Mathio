"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, useTransition } from "react";
import { checkPracticeAnswer, nextPracticeQuestion, type PracticeQuestion, type PracticeResult } from "@/app/actions/practice";
import { Figure } from "./Figure";
import { RichText } from "./RichText";

const GOAL = 5;

interface Progress {
  best: number;
  mastered: boolean;
}

const EVENT = "mathio-progress";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function parseProgress(raw: string): Progress {
  try {
    return JSON.parse(raw) as Progress;
  } catch {
    return { best: 0, mastered: false };
  }
}

export function Practice({ lesson, lessonUrl, first }: { lesson: string; lessonUrl: string; first: PracticeQuestion }) {
  const [q, setQ] = useState(first);
  const [response, setResponse] = useState("");
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [streak, setStreak] = useState(0);
  const [stats, setStats] = useState({ right: 0, total: 0 });
  const key = `mathio-practice:${lesson}`;
  // Progress lives in this browser only: no student account needed.
  const progress = parseProgress(
    useSyncExternalStore(
      subscribe,
      () => localStorage.getItem(key) ?? "",
      () => "",
    ),
  );
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  function save(p: Progress) {
    localStorage.setItem(key, JSON.stringify(p));
    window.dispatchEvent(new Event(EVENT));
  }

  function check() {
    if (!response.trim() || result) return;
    start(async () => {
      const r = await checkPracticeAnswer(q.templateId, q.seed, response);
      if (!r) return;
      setResult(r);
      const s = r.correct ? streak + 1 : 0;
      setStreak(s);
      setStats((x) => ({ right: x.right + (r.correct ? 1 : 0), total: x.total + 1 }));
      if (s > progress.best || (s >= GOAL && !progress.mastered)) save({ best: Math.max(s, progress.best), mastered: progress.mastered || s >= GOAL });
    });
  }

  function next() {
    const missed = result && !result.correct;
    start(async () => {
      // After a miss, practice the same skill again with new numbers.
      const n = await nextPracticeQuestion(lesson, missed ? q.templateId : undefined, q.templateId);
      if (!n) return;
      setQ(n);
      setResponse("");
      setResult(null);
      setTimeout(() => input.current?.focus(), 0);
    });
  }

  return (
    <div>
      <div className="card flex flex-wrap items-center justify-between gap-4 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Streak</p>
          <div className="mt-1 flex gap-1" aria-label={`${streak} of ${GOAL} in a row`}>
            {Array.from({ length: GOAL }, (_, i) => (
              <span key={i} className={`h-3 w-8 rounded-full ${i < streak ? "bg-good" : "bg-line"}`} />
            ))}
          </div>
        </div>
        <div className="text-right text-sm">
          {progress.mastered ? (
            <p className="pill bg-good/10 text-good">★ Mastered</p>
          ) : (
            <p className="text-muted">Get {GOAL} right in a row to master this lesson.</p>
          )}
          <p className="mt-1 text-muted">
            This session: {stats.right} / {stats.total} correct
          </p>
        </div>
      </div>

      <div className="card mt-4 p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">{q.skill}</p>
        <div className="mt-2 text-lg">
          <RichText text={q.prompt} />
          <Figure svg={q.figure} />
        </div>
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (result) next();
            else check();
          }}
        >
          {q.type === "mc" ? (
            <div className="space-y-2">
              {q.choices!.map((c, i) => (
                <label
                  key={i}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 ${
                    result && response === c ? (result.correct ? "border-good bg-good/10" : "border-bad bg-bad/10") : "border-line hover:bg-paper has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                  }`}
                >
                  <input type="radio" name="choice" value={c} checked={response === c} disabled={!!result} onChange={() => setResponse(c)} className="accent-brand" />
                  <RichText text={c} />
                </label>
              ))}
            </div>
          ) : (
            <div>
              <input
                ref={input}
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                disabled={!!result}
                className="input max-w-xs font-mono"
                aria-label="Your answer"
                autoComplete="off"
                autoFocus
              />
              <p className="mt-1 text-xs text-muted">Fractions like 3/4 and decimals are fine.</p>
            </div>
          )}

          {result && (
            <div className={`mt-5 rounded-xl border p-4 ${result.correct ? "border-good/30 bg-good/5" : "border-bad/30 bg-bad/5"}`} role="status">
              <p className={`font-semibold ${result.correct ? "text-good" : "text-bad"}`}>
                {result.correct ? (streak >= GOAL ? "Correct, and lesson mastered! ★" : "Correct!") : "Not quite."}
              </p>
              <p className="mt-1">
                <span className="text-muted">Answer: </span>
                <RichText text={result.answerDisplay} />
              </p>
              {result.solution && (
                <details className="mt-3" open={!result.correct}>
                  <summary className="cursor-pointer text-sm font-semibold">Worked solution</summary>
                  <ol className="mt-2 list-decimal space-y-1 pl-6 text-sm">
                    {result.solution.map((s, i) => (
                      <li key={i}>
                        <RichText text={s} />
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              {!result.correct && (
                <p className="mt-3 text-sm text-muted">
                  Next you&apos;ll get the same kind of question with new numbers. Stuck? Review the{" "}
                  <Link href={`${lessonUrl}#key-ideas`} className="font-semibold text-brand">
                    key ideas
                  </Link>
                  .
                </p>
              )}
            </div>
          )}

          <div className="mt-5 flex gap-2">
            {result ? (
              <button className="btn-primary" disabled={pending}>
                {result.correct ? "Next question →" : "Try a similar one →"}
              </button>
            ) : (
              <button className="btn-primary" disabled={pending || !response.trim()}>
                {pending ? "Checking…" : "Check answer"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
