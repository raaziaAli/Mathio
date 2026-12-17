import { getCurrentTeacher } from "@/lib/auth";
import { resultsCsv } from "@/lib/analysis";
import { getOwnedAssessment, listSubmissions } from "@/lib/data";

export async function GET(_req: Request, ctx: RouteContext<"/dashboard/assessments/[id]/results/export">) {
  const teacher = await getCurrentTeacher();
  if (!teacher) return new Response("Sign in required", { status: 401 });
  const { id } = await ctx.params;
  const a = await getOwnedAssessment(teacher.id, id);
  const subs = await listSubmissions(teacher.id, id);
  const name = a.title.replace(/[^\w -]+/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "results";
  return new Response(resultsCsv(subs), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-results.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
