import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { jobs } from "@/lib/db/schema";

export async function GET(
  _request: Request,
  context: { params: Promise<{ jobId: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const { jobId } = await context.params;
  const rows = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, jobId), eq(jobs.userId, auth.user.id)))
    .limit(1);

  const job = rows[0];
  if (!job) {
    return NextResponse.json(
      { ok: false, error: "Job not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ok: true,
    job,
  });
}
