"use server";

import { redirect } from "next/navigation";
import { createSubmission, getAssessmentByCode } from "@/lib/data";
import { personalize } from "@/lib/questions/personalize";

export interface SubmitState {
  error?: string;
}

export async function submitAnswers(
  code: string,
  version: number,
  variant: number,
  _prev: SubmitState,
  form: FormData,
): Promise<SubmitState> {
  const a = await getAssessmentByCode(code);
  if (!a || !a.isOpen) return { error: "This assessment is closed. Ask your teacher to open it." };
  if (a.version !== version) {
    return { error: "Your teacher just changed this assessment. Copy your answers somewhere, then reload the page." };
  }
  const studentName = String(form.get("studentName") ?? "").trim().slice(0, 100);
  if (!studentName) return { error: "Enter your name before submitting." };
  // The student's own version, if the teacher turned on unique versions.
  const items = a.uniquePerStudent && Number.isInteger(variant) && variant > 0 ? personalize(a.items, variant) : a.items;
  const responses = items.map((_, i) => String(form.get(`r${i}`) ?? "").slice(0, 5000));
  const id = await createSubmission({ assessmentId: a.id, studentName, items, responses });
  redirect(`/a/${a.shareCode}/done?s=${id}`);
}
