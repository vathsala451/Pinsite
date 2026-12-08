import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { after, NextResponse } from "next/server";

export const maxDuration = 60;
import { generateWebsiteConfig } from "@/lib/ai/generate";
import { requireApiUser } from "@/lib/auth/guards";
import { checkGenerationAllowed, recordGeneration } from "@/lib/auth/limits";
import { applyTemplate } from "@/lib/templates/registry";
import { isTemplateId } from "@/lib/templates/ids";
import { db } from "@/lib/db";
import { jobs, sites } from "@/lib/db/schema";
import { getPlaceDetails } from "@/lib/places/details";
import { generateUniqueSlug } from "@/lib/site/slug";

async function runGenerationJob(
  jobId: string,
  placeId: string,
  userId: string,
  template: string | null
) {
  try {
    await db
      .update(jobs)
      .set({ status: "running", step: "found", error: null })
      .where(eq(jobs.id, jobId));

    await db
      .update(jobs)
      .set({ step: "details" })
      .where(eq(jobs.id, jobId));

    const details = await getPlaceDetails(placeId);

    await db
      .update(jobs)
      .set({ step: "photos" })
      .where(eq(jobs.id, jobId));

    await db
      .update(jobs)
      .set({ step: "writing" })
      .where(eq(jobs.id, jobId));

    let config = await generateWebsiteConfig({
      place: details.place,
      category: details.category,
      amenityFlags: details.amenityFlags,
    });
    if (template && isTemplateId(template)) {
      config = applyTemplate(config, template);
    }

    await db
      .update(jobs)
      .set({ step: "building" })
      .where(eq(jobs.id, jobId));

    const siteId = crypto.randomUUID();
    const slug = await generateUniqueSlug(
      details.place.displayName?.text || "business-site"
    );
    const now = Date.now();

    await db.insert(sites).values({
      id: siteId,
      userId,
      slug,
      placeId: details.place.id,
      category: config.category,
      config,
      status: "draft",
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    });

    await db
      .update(jobs)
      .set({
        status: "completed",
        step: "building",
        siteId,
        error: null,
      })
      .where(eq(jobs.id, jobId));
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate website.";
    await db
      .update(jobs)
      .set({
        status: "failed",
        error: message,
      })
      .where(eq(jobs.id, jobId));
  }
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const user = auth.user;

  const body = (await request.json().catch(() => null)) as {
    placeId?: unknown;
    jobId?: unknown;
    template?: unknown;
  } | null;

  if (typeof body?.jobId === "string" && body.jobId.trim()) {
    const existingRows = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.id, body.jobId.trim()), eq(jobs.userId, user.id)))
      .limit(1);
    const job = existingRows[0];
    if (!job) {
      return NextResponse.json(
        { ok: false, error: "Generation job not found." },
        { status: 404 }
      );
    }
    after(() => runGenerationJob(job.id, job.placeId, user.id, job.template));
    return NextResponse.json({ ok: true, jobId: job.id });
  }

  const placeId = typeof body?.placeId === "string" ? body.placeId.trim() : "";
  if (!placeId) {
    return NextResponse.json(
      { ok: false, error: "placeId is required." },
      { status: 400 }
    );
  }

  const blocked = await checkGenerationAllowed(user.id);
  if (blocked) {
    return NextResponse.json(
      { ok: false, code: "LIMIT_REACHED", error: blocked },
      { status: 429 }
    );
  }

  const template =
    typeof body?.template === "string" && isTemplateId(body.template)
      ? body.template
      : null;

  await recordGeneration(user.id);

  const jobId = crypto.randomUUID();
  await db.insert(jobs).values({
    id: jobId,
    userId: user.id,
    template,
    placeId,
    siteId: null,
    status: "pending",
    step: "found",
    error: null,
    createdAt: Date.now(),
  });

  after(() => runGenerationJob(jobId, placeId, user.id, template));

  return NextResponse.json({ ok: true, jobId });
}
