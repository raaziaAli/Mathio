import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db";
import { getSession } from "./session";

export interface CurrentTeacher {
  id: string;
  name: string;
  email: string;
}

export async function getCurrentTeacher(): Promise<CurrentTeacher | null> {
  const { teacherId } = await getSession();
  if (!teacherId) return null;
  const db = await getDb();
  const [t] = await db
    .select({ id: schema.teachers.id, name: schema.teachers.name, email: schema.teachers.email })
    .from(schema.teachers)
    .where(eq(schema.teachers.id, teacherId));
  return t ?? null;
}

/** For teacher-only pages and actions: returns the signed-in teacher or redirects to sign in. */
export async function requireTeacher(): Promise<CurrentTeacher> {
  const t = await getCurrentTeacher();
  if (!t) redirect("/login");
  return t;
}
