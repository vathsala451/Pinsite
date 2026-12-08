import { eq } from "drizzle-orm";
import { db, ensureDbReady } from "@/lib/db";
import { places } from "@/lib/db/schema";
import { extractAmenityFlags, mapPlaceCategory } from "./category";
import {
  MAX_PLACE_PHOTOS,
  PLACE_CACHE_TTL_MS,
  PLACE_DETAILS_FIELDS,
} from "./config";
import type { BusinessCategory, PlaceDetails } from "./types";

export class PlaceDetailsError extends Error {
  status: number;
  code: string;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export interface PlaceDetailsResult {
  place: PlaceDetails;
  category: BusinessCategory;
  amenityFlags: string[];
  cached: boolean;
  fetchedAt: number;
}

function normalizePlaceDetails(raw: PlaceDetails): PlaceDetails {
  return {
    ...raw,
    photos: Array.isArray(raw.photos)
      ? raw.photos.slice(0, MAX_PLACE_PHOTOS)
      : [],
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
  };
}

export async function getPlaceDetails(
  placeId: string,
  options?: { forceRefresh?: boolean }
): Promise<PlaceDetailsResult> {
  const cleanId = placeId.trim();
  if (!cleanId) {
    throw new PlaceDetailsError("placeId is required.", "INVALID_PLACE_ID", 400);
  }
  await ensureDbReady();

  const now = Date.now();
  const existing = await db
    .select()
    .from(places)
    .where(eq(places.placeId, cleanId))
    .limit(1);

  const row = existing[0];
  if (
    row &&
    !options?.forceRefresh &&
    now - row.fetchedAt < PLACE_CACHE_TTL_MS
  ) {
    const cachedPlace = normalizePlaceDetails(row.rawDetails as PlaceDetails);
    return {
      place: cachedPlace,
      category: mapPlaceCategory(cachedPlace.primaryType, cachedPlace.types),
      amenityFlags: extractAmenityFlags(cachedPlace),
      cached: true,
      fetchedAt: row.fetchedAt,
    };
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!apiKey) {
    throw new PlaceDetailsError(
      "GOOGLE_PLACES_API_KEY is missing. Add it to .env to fetch place details.",
      "MISSING_API_KEY",
      500
    );
  }

  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(cleanId)}`,
    {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": PLACE_DETAILS_FIELDS.join(","),
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    if (res.status === 404) {
      throw new PlaceDetailsError(
        `Place "${cleanId}" was not found on Google Places.`,
        "NOT_FOUND",
        404
      );
    }
    throw new PlaceDetailsError(
      `Google Place Details failed (${res.status}): ${errText.slice(0, 220)}`,
      "UPSTREAM_ERROR",
      502
    );
  }

  const raw = (await res.json()) as PlaceDetails;
  const normalized = normalizePlaceDetails(raw);

  await db
    .insert(places)
    .values({
      placeId: cleanId,
      rawDetails: normalized,
      fetchedAt: now,
    })
    .onConflictDoUpdate({
      target: places.placeId,
      set: {
        rawDetails: normalized,
        fetchedAt: now,
      },
    });

  return {
    place: normalized,
    category: mapPlaceCategory(normalized.primaryType, normalized.types),
    amenityFlags: extractAmenityFlags(normalized),
    cached: false,
    fetchedAt: now,
  };
}
