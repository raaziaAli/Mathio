"use server";

import { redirect } from "next/navigation";
import { createSubmission, getAssessmentByCode } from "@/lib/data";

export interface SubmitState {
  error?: string;
}

export async function submitAnswers(code: string, version: number, _prev: SubmitState, form: FormData): Promise<SubmitState> {
  const a = await getAssessmentByCode(code);
  if (!a || !a.isOpen) return { error: "This assessment is closed. Ask your teacher to open it." };
  if (a.version !== version) {
    return { error: "Your teacher just changed this assessment. Copy your answers somewhere, then reload the page." };
  }
  const studentName = String(form.get("studentName") ?? "").trim().slice(0, 100);
  if (!studentName) return { error: "Enter your name before submitting." };
  const responses = a.items.map((_, i) => String(form.get(`r${i}`) ?? "").slice(0, 5000));
  const id = await createSubmission({ assessmentId: a.id, studentName, items: a.items, responses });
  redirect(`/a/${a.shareCode}/done?s=${id}`);
}
