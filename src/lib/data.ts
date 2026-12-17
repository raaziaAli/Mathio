import "server-only";
import { and, count, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb, schema } from "@/db";
import type { AssessmentKind, ManualGrade } from "@/db/schema";
import { newSeed } from "./questions/rng";
import type { AssessmentItem } from "./questions/types";
import { newShareCode } from "./share-code";

const { assessments, classes, submissions } = schema;

// ── Classes ──

export async function listClasses(teacherId: string) {
  const db = await getDb();
  return db.select().from(classes).where(eq(classes.teacherId, teacherId)).orderBy(classes.name);
}

export async function createClass(teacherId: string, name: string) {
  const db = await getDb();
  await db.insert(classes).values({ teacherId, name });
}

export async function deleteClass(teacherId: string, id: string) {
  const db = await getDb();
  await db.delete(classes).where(and(eq(classes.id, id), eq(classes.teacherId, teacherId)));
}

// ── Assessments ──

export async function listAssessments(teacherId: string) {
  const db = await getDb();
  const rows = await db
    .select({
      id: assessments.id,
      title: assessments.title,
      kind: assessments.kind,
      items: assessments.items,
      isOpen: assessments.isOpen,
      shareCode: assessments.shareCode,
      updatedAt: assessments.updatedAt,
      className: classes.name,
    })
    .from(assessments)
    .leftJoin(classes, eq(classes.id, assessments.classId))
    .where(eq(assessments.teacherId, teacherId))
    .orderBy(desc(assessments.updatedAt));
  const counts = await db
    .select({ assessmentId: submissions.assessmentId, n: count() })
    .from(submissions)
    .innerJoin(assessments, eq(assessments.id, submissions.assessmentId))
    .where(eq(assessments.teacherId, teacherId))
    .groupBy(submissions.assessmentId);
  const byId = new Map(counts.map((c) => [c.assessmentId, c.n]));
  return rows.map((r) => ({ ...r, submissionCount: byId.get(r.id) ?? 0 }));
}

export async function createAssessment(
  teacherId: string,
  opts: { title: string; kind: AssessmentKind; templateIds: string[] },
) {
  const db = await getDb();
  const items: AssessmentItem[] = opts.templateIds.map((templateId) => ({ templateId, seed: newSeed() }));
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [row] = await db
        .insert(assessments)
        .values({ teacherId, title: opts.title, kind: opts.kind, items, shareCode: newShareCode() })
        .returning({ id: assessments.id });
      return row.id;
    } catch (e) {
      if (attempt === 4) throw e; // share code collision is the only expected failure
    }
  }
  throw new Error("unreachable");
}

/** Loads an assessment owned by the teacher, or shows 404. */
export async function getOwnedAssessment(teacherId: string, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const [row] = await db
    .select()
    .from(assessments)
    .where(and(eq(assessments.id, id), eq(assessments.teacherId, teacherId)));
  if (!row) notFound();
  return row;
}

export async function updateAssessment(
  teacherId: string,
  id: string,
  patch: Partial<{
    title: string;
    items: AssessmentItem[];
    classId: string | null;
    isOpen: boolean;
    showScore: boolean;
  }>,
) {
  const db = await getDb();
  const current = await getOwnedAssessment(teacherId, id);
  if (patch.classId) {
    const [c] = await db
      .select({ id: classes.id })
      .from(classes)
      .where(and(eq(classes.id, patch.classId), eq(classes.teacherId, teacherId)));
    if (!c) throw new Error("Class not found");
  }
  await db
    .update(assessments)
    .set({
      ...patch,
      version: patch.items ? current.version + 1 : current.version,
      updatedAt: new Date(),
    })
    .where(and(eq(assessments.id, id), eq(assessments.teacherId, teacherId)));
}

export async function deleteAssessment(teacherId: string, id: string) {
  const db = await getDb();
  await db.delete(assessments).where(and(eq(assessments.id, id), eq(assessments.teacherId, teacherId)));
}

// ── Student delivery ──

export async function getAssessmentByCode(code: string) {
  const db = await getDb();
  const [row] = await db.select().from(assessments).where(eq(assessments.shareCode, code.toUpperCase()));
  return row ?? null;
}

export async function createSubmission(opts: {
  assessmentId: string;
  studentName: string;
  items: AssessmentItem[];
  responses: string[];
}) {
  const db = await getDb();
  const [row] = await db.insert(submissions).values(opts).returning({ id: submissions.id });
  return row.id;
}

export async function getSubmissionForStudent(assessmentId: string, submissionId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(submissionId)) return null;
  const db = await getDb();
  const [row] = await db
    .select()
    .from(submissions)
    .where(and(eq(submissions.id, submissionId), eq(submissions.assessmentId, assessmentId)));
  return row ?? null;
}

// ── Results ──

export async function listSubmissions(teacherId: string, assessmentId: string) {
  await getOwnedAssessment(teacherId, assessmentId);
  const db = await getDb();
  return db
    .select()
    .from(submissions)
    .where(eq(submissions.assessmentId, assessmentId))
    .orderBy(submissions.studentName);
}

export async function getOwnedSubmission(teacherId: string, assessmentId: string, submissionId: string) {
  await getOwnedAssessment(teacherId, assessmentId);
  const row = await getSubmissionForStudent(assessmentId, submissionId);
  if (!row) notFound();
  return row;
}

export async function setManualGrade(
  teacherId: string,
  assessmentId: string,
  submissionId: string,
  index: number,
  grade: ManualGrade | null,
) {
  const sub = await getOwnedSubmission(teacherId, assessmentId, submissionId);
  const manualGrades = { ...sub.manualGrades };
  if (grade) manualGrades[String(index)] = grade;
  else delete manualGrades[String(index)];
  const db = await getDb();
  await db.update(submissions).set({ manualGrades }).where(eq(submissions.id, submissionId));
}
