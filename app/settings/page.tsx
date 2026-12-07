import { desc, eq } from "drizzle-orm";
import {
  AccountSettingsClient,
  type AccountProfileData,
  type OwnedSiteLink,
} from "@/components/app/AccountSettingsClient";
import { AppHeader } from "@/components/layout/AppHeader";
import { Footer } from "@/components/layout/Footer";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { requirePageUser } from "@/lib/auth/guards";
import { getUsage } from "@/lib/auth/limits";
import { db } from "@/lib/db";
import { places, sites, users } from "@/lib/db/schema";
import type { PlaceDetails } from "@/lib/places/types";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const user = await requirePageUser("/settings");

  const [userRows, usage, siteRows] = await Promise.all([
    db.select().from(users).where(eq(users.id, user.id)).limit(1),
    getUsage(user.id),
    db
      .select({
        id: sites.id,
        slug: sites.slug,
        status: sites.status,
        config: sites.config,
        placeRaw: places.rawDetails,
      })
      .from(sites)
      .leftJoin(places, eq(sites.placeId, places.placeId))
      .where(eq(sites.userId, user.id))
      .orderBy(desc(sites.updatedAt)),
  ]);

  const row = userRows[0]!;
  const initialProfile: AccountProfileData = {
    id: row.id,
    email: row.email,
    name: row.name,
    picture: row.picture,
    phone: row.phone ?? null,
    company: row.company ?? null,
    role: row.role ?? null,
    location: row.location ?? null,
    websiteUrl: row.websiteUrl ?? null,
    bio: row.bio ?? null,
    billingName: row.billingName ?? null,
    billingEmail: row.billingEmail ?? null,
    billingAddress: row.billingAddress ?? null,
    notificationPrefs: row.notificationPrefs ?? null,
    plan: row.plan,
    billingCycle: row.billingCycle,
    createdAt: row.createdAt,
    lastLoginAt: row.lastLoginAt,
    hasPassword: Boolean(row.passwordHash),
    hasGoogle: Boolean(row.googleSub),
  };

  const ownedSites: OwnedSiteLink[] = siteRows.map((r) => {
    const place = (r.placeRaw ?? null) as PlaceDetails | null;
    const config = r.config as WebsiteConfig;
    return {
      id: r.id,
      slug: r.slug,
      status: r.status,
      name: config.seo?.title || place?.displayName?.text || r.slug,
    };
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />
      <main className="flex-1 pt-16">
        <AccountSettingsClient
          initialProfile={initialProfile}
          initialUsage={usage}
          sites={ownedSites}
          initialTab={tab}
        />
      </main>
      <Footer />
    </div>
  );
}
