import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { GeneratingClient } from "@/components/app/GeneratingClient";
import { AppHeader } from "@/components/layout/AppHeader";
import { Footer } from "@/components/layout/Footer";
import { requirePageUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { jobs, places } from "@/lib/db/schema";
import type { PlaceDetails } from "@/lib/places/types";

export const dynamic = "force-dynamic";

export default async function GeneratingJobPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  const user = await requirePageUser(`/generate/${jobId}`);

  const jobRows = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, jobId), eq(jobs.userId, user.id)))
    .limit(1);
  const job = jobRows[0];

  if (!job) {
    notFound();
  }

  const placeRows = await db
    .select()
    .from(places)
    .where(eq(places.placeId, job.placeId))
    .limit(1);

  const place = (placeRows[0]?.rawDetails ?? null) as PlaceDetails | null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader activePath="new" />
      <main className="flex-1 pt-16">
        <GeneratingClient initialJob={job} initialPlace={place} />
      </main>
      <Footer />
    </div>
  );
}
