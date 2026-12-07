import { NextResponse } from "next/server";

const PHOTO_NAME_REGEX = /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/;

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

  const upstreamUrl = `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${maxWidthPx}`;

  const upstreamRes = await fetch(upstreamUrl, {
    headers: {
      "X-Goog-Api-Key": apiKey,
    },
    redirect: "follow",
  });

  if (!upstreamRes.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: "PHOTO_FETCH_FAILED",
        error: `Google Places Photo request failed (${upstreamRes.status}).`,
      },
      { status: upstreamRes.status === 404 ? 404 : 502 }
    );
  }

  const contentType = upstreamRes.headers.get("content-type") || "image/jpeg";
  const arrayBuffer = await upstreamRes.arrayBuffer();

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
