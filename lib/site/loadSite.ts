import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { db, ensureDbReady } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import { getEnvStatus } from "@/lib/env";
import { PLACE_CACHE_TTL_MS } from "@/lib/places/config";
import { getPlaceDetails } from "@/lib/places/details";
import type { PlaceDetails } from "@/lib/places/types";

export async function loadSiteBySlug(slug: string, allowDraft: boolean) {
  await ensureDbReady();
  const rows = await db
    .select()
    .from(sites)
    .where(eq(sites.slug, slug))
    .limit(1);
  const site = rows[0];
  if (!site) return null;
  if (site.status !== "published" && !allowDraft) return null;

  const placeRows = await db
    .select()
    .from(places)
    .where(eq(places.placeId, site.placeId))
    .limit(1);
  const placeRow = placeRows[0];
  const place = (placeRow?.rawDetails ?? { id: site.placeId }) as PlaceDetails;

  if (placeRow && Date.now() - placeRow.fetchedAt > PLACE_CACHE_TTL_MS) {
    void getPlaceDetails(site.placeId, { forceRefresh: true }).catch(() => {
      // keep last good copy if refresh fails
    });
  }

  return {
    site,
    place,
    config: site.config as WebsiteConfig,
  };
}

export function buildSiteMetadata(
  slug: string,
  place: PlaceDetails,
  config: WebsiteConfig,
  pageSuffix?: string
): Metadata {
  const baseTitle = config.seo.title || place.displayName?.text || slug;
  const title = pageSuffix ? `${pageSuffix} — ${baseTitle}` : baseTitle;
  const description = config.seo.description;
  const env = getEnvStatus();
  const canonical = `${env.appUrl.replace(/\/+$/, "")}/s/${slug}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
  };
}

export function buildLocalBusinessJsonLd(
  slug: string,
  place: PlaceDetails,
  config: WebsiteConfig
): Record<string, unknown> {
  const env = getEnvStatus();
  const url = `${env.appUrl.replace(/\/+$/, "")}/s/${slug}`;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: place.displayName?.text || config.seo.title,
    description: config.seo.description,
    url,
  };

  if (place.formattedAddress) {
    jsonLd.address = place.formattedAddress;
  }
  if (place.nationalPhoneNumber || place.internationalPhoneNumber) {
    jsonLd.telephone =
      place.internationalPhoneNumber || place.nationalPhoneNumber;
  }
  if (place.location) {
    jsonLd.geo = {
      "@type": "GeoCoordinates",
      latitude: place.location.latitude,
      longitude: place.location.longitude,
    };
  }
  if (
    typeof place.rating === "number" &&
    typeof place.userRatingCount === "number"
  ) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: place.rating,
      reviewCount: place.userRatingCount,
    };
  }

  return jsonLd;
}
