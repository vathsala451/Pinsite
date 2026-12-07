import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { getPlaceDetails, PlaceDetailsError } from "@/lib/places/details";

export async function GET(
  request: Request,
  context: { params: Promise<{ placeId: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  try {
    const { placeId } = await context.params;
    const url = new URL(request.url);
    const forceRefresh = url.searchParams.get("refresh") === "1";

    const result = await getPlaceDetails(placeId, { forceRefresh });
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    if (err instanceof PlaceDetailsError) {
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
            : "Unexpected error fetching place details.",
      },
      { status: 500 }
    );
  }
}
