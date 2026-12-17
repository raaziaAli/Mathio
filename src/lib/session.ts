import "server-only";
import { sealData, unsealData } from "iron-session";
import { cookies } from "next/headers";

const COOKIE = "mathio_session";
const MAX_AGE = 60 * 60 * 24 * 14; // 14 days

interface SessionData {
  teacherId?: string;
}

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set to at least 32 characters in production.");
  }
  return "dev-only-secret-do-not-use-in-production-0123456789";
}

export async function getSession(): Promise<SessionData> {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return {};
  try {
    return await unsealData<SessionData>(value, { password: secret(), ttl: MAX_AGE });
  } catch {
    return {};
  }
}

export async function startSession(teacherId: string): Promise<void> {
  const sealed = await sealData({ teacherId } satisfies SessionData, { password: secret(), ttl: MAX_AGE });
  (await cookies()).set(COOKIE, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
