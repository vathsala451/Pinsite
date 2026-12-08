import { NextResponse } from "next/server";

const PHOTO_NAME_REGEX = /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_CACHE_ENTRIES = 60;

interface CachedPhoto {
  bytes: ArrayBuffer;
  contentType: string;
  cachedAt: number;
}

const photoCache = new Map<string, CachedPhoto>();
const inflightRequests = new Map<string, Promise<CachedPhoto | { status: number }>>();

function setCachedPhoto(key: string, value: CachedPhoto) {
  if (photoCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = photoCache.keys().next().value;
    if (oldestKey) photoCache.delete(oldestKey);
  }
  photoCache.set(key, value);
}

async function fetchPlacePhoto(
  upstreamUrl: string,
  apiKey: string
): Promise<CachedPhoto | { status: number }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const upstreamRes = await fetch(upstreamUrl, {
      headers: {
        "X-Goog-Api-Key": apiKey,
      },
      redirect: "follow",
    });

    if (upstreamRes.ok) {
      const contentType =
        upstreamRes.headers.get("content-type") || "image/jpeg";
      const bytes = await upstreamRes.arrayBuffer();
      return { bytes, contentType, cachedAt: Date.now() };
    }

    if (upstreamRes.status === 429 && attempt === 0) {
      await new Promise((r) => setTimeout(r, 400));
      continue;
    }

    return { status: upstreamRes.status };
  }
  return { status: 502 };
}

export async function GET(request: Request) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        code: "MISSING_API_KEY",
        error: "GOOGLE_PLACES_API_KEY is missing.",
      },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name")?.trim() ?? "";
  const rawWidth = Number(searchParams.get("maxWidthPx") ?? "1200");
  const maxWidthPx = Number.isFinite(rawWidth)
    ? Math.min(1600, Math.max(100, Math.round(rawWidth)))
    : 1200;

  if (!PHOTO_NAME_REGEX.test(name)) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_PHOTO_NAME",
        error: "Invalid Google Places photo resource name.",
      },
      { status: 400 }
    );
  }

  const cacheKey = `${name}:${maxWidthPx}`;
  const cached = photoCache.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return new NextResponse(cached.bytes, {
      status: 200,
      headers: {
        "Content-Type": cached.contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    });
  }

  const upstreamUrl = `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${maxWidthPx}`;

  let pending = inflightRequests.get(cacheKey);
  if (!pending) {
    pending = fetchPlacePhoto(upstreamUrl, apiKey).finally(() => {
      inflightRequests.delete(cacheKey);
    });
    inflightRequests.set(cacheKey, pending);
  }

  const result = await pending;
  if ("status" in result) {
    return NextResponse.json(
      {
        ok: false,
        code: "PHOTO_FETCH_FAILED",
        error: `Google Places Photo request failed (${result.status}).`,
      },
      { status: result.status === 404 ? 404 : 502 }
    );
  }

  setCachedPhoto(cacheKey, result);

  return new NextResponse(result.bytes, {
    status: 200,
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
