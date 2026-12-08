import crypto from "node:crypto";
import { and, count, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { sites, usageEvents } from "@/lib/db/schema";

const DAY_MS = 24 * 60 * 60 * 1000;

function envInt(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export function getLimits() {
  return {
    maxSites: envInt("PINSITE_MAX_SITES_PER_USER", 3),
    maxGenerationsPerDay: envInt("PINSITE_MAX_GENERATIONS_PER_DAY", 5),
  };
}

export interface UsageSummary {
  sites: { used: number; limit: number };
  generationsToday: { used: number; limit: number };
}

export async function getUsage(userId: string): Promise<UsageSummary> {
  const limits = getLimits();
  const [siteRow] = await db
    .select({ n: count() })
    .from(sites)
    .where(eq(sites.userId, userId));
  const [genRow] = await db
    .select({ n: count() })
    .from(usageEvents)
    .where(
      and(
        eq(usageEvents.userId, userId),
        eq(usageEvents.kind, "generation"),
        gte(usageEvents.createdAt, Date.now() - DAY_MS)
      )
    );
  return {
    sites: { used: Number(siteRow?.n ?? 0), limit: limits.maxSites },
    generationsToday: {
      used: Number(genRow?.n ?? 0),
      limit: limits.maxGenerationsPerDay,
    },
  };
}

/** Returns an error message when the user is over a limit, otherwise null. */
export async function checkGenerationAllowed(
  userId: string
): Promise<string | null> {
  const usage = await getUsage(userId);
  if (usage.sites.used >= usage.sites.limit) {
    return `You've reached the limit of ${usage.sites.limit} websites on the free plan. Delete a website from My websites to create another.`;
  }
  if (usage.generationsToday.used >= usage.generationsToday.limit) {
    return `You've used all ${usage.generationsToday.limit} generations for today. Try again in 24 hours.`;
  }
  return null;
}

export async function recordGeneration(userId: string): Promise<void> {
  await db.insert(usageEvents).values({
    id: crypto.randomUUID(),
    userId,
    kind: "generation",
    createdAt: Date.now(),
  });
}
