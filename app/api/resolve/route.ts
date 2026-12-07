import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { places } from "@/lib/db/schema";
import { ResolveError, resolvePlaceQuery } from "@/lib/places/resolve";
import type { PlaceDetails } from "@/lib/places/types";

async function lookupCachedPlaceByCid(
  cid: string
): Promise<PlaceDetails | null> {
  const rows = await db.select().from(places);
  const needle = `cid=${cid}`;
  for (const row of rows) {
    const details = row.rawDetails as PlaceDetails;
    if (details.googleMapsUri?.includes(needle)) {
      return details;
    }
  }
  return null;
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  try {
    const body = (await request.json().catch(() => null)) as {
      query?: unknown;
    } | null;

    const query = typeof body?.query === "string" ? body.query : "";
    const result = await resolvePlaceQuery(query, {
      lookupByCid: lookupCachedPlaceByCid,
    });

    return NextResponse.json({
      ok: true,
      parsed: result.parsed,
      candidates: result.candidates,
    });
  } catch (err) {
    if (err instanceof ResolveError) {
      return NextResponse.json(
        {
          ok: false,
          code: err.code,
          error: err.message,
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        code: "UPSTREAM_ERROR",
        error:
          err instanceof Error
            ? err.message
            : "Unexpected error resolving Google Maps query.",
      },
      { status: 500 }
    );
  }
}
