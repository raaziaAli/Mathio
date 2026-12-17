"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { endSession, startSession } from "@/lib/session";

export interface AuthState {
  error?: string;
  values?: { name?: string; email?: string };
}

const signupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(8, "Use at least 8 characters for your password.").max(200),
});

export async function signup(_prev: AuthState, form: FormData): Promise<AuthState> {
  const raw = { name: String(form.get("name") ?? ""), email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") };
  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values: { name: raw.name, email: raw.email } };

  const db = await getDb();
  const { name, email, password } = parsed.data;
  const [existing] = await db.select({ id: schema.teachers.id }).from(schema.teachers).where(eq(schema.teachers.email, email));
  if (existing) return { error: "An account with this email already exists. Try signing in.", values: { name, email } };

  const passwordHash = await bcrypt.hash(password, 10);
  const [row] = await db.insert(schema.teachers).values({ name, email, passwordHash }).returning({ id: schema.teachers.id });
  await startSession(row.id);
  redirect("/dashboard");
}

export async function login(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const db = await getDb();
  const [t] = await db.select().from(schema.teachers).where(eq(schema.teachers.email, email));
  if (!t || !(await bcrypt.compare(password, t.passwordHash))) {
    return { error: "That email and password don't match an account.", values: { email } };
  }
  await startSession(t.id);
  redirect("/dashboard");
}

export async function logout() {
  await endSession();
  redirect("/");
}
