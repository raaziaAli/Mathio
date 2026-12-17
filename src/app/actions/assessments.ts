"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getTemplate } from "@/content";
import { getPremade } from "@/content/premade";
import { requireTeacher } from "@/lib/auth";
import {
  copyAssessment,
  createAssessment,
  createDepartment,
  joinDepartment,
  leaveDepartment,
  createClass,
  deleteAssessment,
  deleteClass,
  getOwnedAssessment,
  setManualGrade,
  updateAssessment,
} from "@/lib/data";
import { newSeed } from "@/lib/questions/rng";

const builder = (id: string) => `/dashboard/assessments/${id}`;

async function editItems(id: string, fn: (items: { templateId: string; seed: number }[]) => void) {
  const t = await requireTeacher();
  const a = await getOwnedAssessment(t.id, id);
  const items = a.items.map((i) => ({ ...i }));
  fn(items);
  await updateAssessment(t.id, id, { items });
  revalidatePath(builder(id));
}

export async function createFromPremade(premadeId: string) {
  const t = await requireTeacher();
  const p = getPremade(premadeId);
  if (!p) throw new Error("Unknown premade assessment");
  const id = await createAssessment(t.id, { title: p.title, kind: p.kind, templateIds: p.templateIds });
  // Reviews are for learning: give each student their own numbers and show worked solutions afterwards.
  if (p.kind === "review") await updateAssessment(t.id, id, { uniquePerStudent: true, showAnswers: true });
  redirect(builder(id));
}

export async function createBlank(form: FormData) {
  const t = await requireTeacher();
  const title = String(form.get("title") ?? "").trim() || "Untitled assessment";
  const id = await createAssessment(t.id, { title: title.slice(0, 200), kind: "custom", templateIds: [] });
  redirect(builder(id));
}

/** A copy with fresh numbers in every question: a second version for another class period or a retake. */
export async function duplicateWithNewNumbers(id: string) {
  const t = await requireTeacher();
  const a = await getOwnedAssessment(t.id, id);
  const newId = await createAssessment(t.id, {
    title: `${a.title} (Version B)`.slice(0, 200),
    kind: a.kind,
    templateIds: a.items.map((i) => i.templateId),
  });
  redirect(builder(newId));
}

export async function renameAssessment(id: string, form: FormData) {
  const t = await requireTeacher();
  const title = String(form.get("title") ?? "").trim();
  if (title) await updateAssessment(t.id, id, { title: title.slice(0, 200) });
  revalidatePath(builder(id));
}

export async function moveItem(id: string, index: number, delta: -1 | 1) {
  await editItems(id, (items) => {
    const j = index + delta;
    if (index < 0 || j < 0 || index >= items.length || j >= items.length) return;
    [items[index], items[j]] = [items[j], items[index]];
  });
}

export async function removeItem(id: string, index: number) {
  await editItems(id, (items) => {
    if (index >= 0 && index < items.length) items.splice(index, 1);
  });
}

export async function swapItem(id: string, index: number) {
  await editItems(id, (items) => {
    if (items[index]) items[index].seed = newSeed();
  });
}

export async function newVersion(id: string) {
  await editItems(id, (items) => {
    for (const item of items) item.seed = newSeed();
  });
}

export async function addTemplate(id: string, templateId: string) {
  if (!getTemplate(templateId)) throw new Error("Unknown question template");
  await editItems(id, (items) => {
    if (items.length < 60) items.push({ templateId, seed: newSeed() });
  });
}

export async function setDelivery(id: string, form: FormData) {
  const t = await requireTeacher();
  const classId = String(form.get("classId") ?? "");
  await updateAssessment(t.id, id, {
    classId: classId || null,
    showScore: form.get("showScore") === "on",
    showAnswers: form.get("showAnswers") === "on",
    uniquePerStudent: form.get("uniquePerStudent") === "on",
    sharedWithDepartment: form.get("sharedWithDepartment") === "on",
  });
  revalidatePath(builder(id));
}

export async function setOpen(id: string, isOpen: boolean) {
  const t = await requireTeacher();
  await updateAssessment(t.id, id, { isOpen });
  revalidatePath(builder(id));
}

export async function removeAssessment(id: string) {
  const t = await requireTeacher();
  await deleteAssessment(t.id, id);
  redirect("/dashboard");
}

export async function addClass(form: FormData) {
  const t = await requireTeacher();
  const name = String(form.get("name") ?? "").trim();
  if (name) await createClass(t.id, name.slice(0, 100));
  revalidatePath("/dashboard");
}

export async function removeClass(id: string) {
  const t = await requireTeacher();
  await deleteClass(t.id, id);
  revalidatePath("/dashboard");
}

export async function gradeQuestion(assessmentId: string, submissionId: string, index: number, form: FormData) {
  const t = await requireTeacher();
  const raw = String(form.get("points") ?? "").trim();
  const comment = String(form.get("comment") ?? "").trim().slice(0, 1000);
  const points = Number(raw);
  await setManualGrade(
    t.id,
    assessmentId,
    submissionId,
    index,
    raw === "" || !Number.isFinite(points) ? null : { points, comment: comment || undefined },
  );
  revalidatePath(`/dashboard/assessments/${assessmentId}/results`);
}

export async function copyToMine(sourceId: string) {
  const t = await requireTeacher();
  const id = await copyAssessment(t.id, sourceId);
  redirect(builder(id));
}

export interface DepartmentState {
  error?: string;
}

export async function startDepartment(_prev: DepartmentState, form: FormData): Promise<DepartmentState> {
  const t = await requireTeacher();
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  if (!name) return { error: "Enter a department name." };
  await createDepartment(t.id, name);
  revalidatePath("/dashboard");
  return {};
}

export async function enterDepartment(_prev: DepartmentState, form: FormData): Promise<DepartmentState> {
  const t = await requireTeacher();
  const ok = await joinDepartment(t.id, String(form.get("code") ?? ""));
  if (!ok) return { error: "That code doesn't match a department. Check it with your colleague." };
  revalidatePath("/dashboard");
  return {};
}

export async function exitDepartment() {
  const t = await requireTeacher();
  await leaveDepartment(t.id);
  revalidatePath("/dashboard");
}
