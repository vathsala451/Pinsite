import test from "node:test";
import assert from "node:assert/strict";
import {
  computeNameSimilarity,
  determineMatchLabel,
  expandMapsRedirect,
  haversineMeters,
  isGoogleMapsUrl,
  isShortMapsHost,
  parseGoogleMapsUrl,
  ResolveError,
  resolvePlaceQuery,
} from "../lib/places/resolve.ts";
import {
  extractAmenityFlags,
  mapPlaceCategory,
} from "../lib/places/category.ts";

test("parseGoogleMapsUrl parses full /maps/place/ URL with @lat,lng and !3d!4d", () => {
  const url =
    "https://www.google.com/maps/place/Third+Wave+Coffee/@12.9718915,77.6411545,17z/data=!4m6!3m5!1s0x3bae16a4:0x1234!8m2!3d12.978451!4d77.640822";
  assert.equal(isGoogleMapsUrl(url), true);
  assert.equal(isShortMapsHost(url), false);

  const parsed = parseGoogleMapsUrl(url);
  assert.equal(parsed.textQuery, "Third Wave Coffee");
  assert.deepEqual(parsed.coords, {
    latitude: 12.978451,
    longitude: 77.640822,
  });
});

test("parseGoogleMapsUrl parses !1sChIJ place ID from data segment", () => {
  const url =
    "https://www.google.com/maps/place/Veranda+Heritage+Stay/@12.3051,76.6551,15z/data=!3m1!4b1!4m6!3m5!1sChIJN1t_tDeuEmsRUsoyG83frY4!8m2!3d12.3051!4d76.6551";
  const parsed = parseGoogleMapsUrl(url);
  assert.equal(parsed.placeId, "ChIJN1t_tDeuEmsRUsoyG83frY4");
  assert.equal(parsed.textQuery, "Veranda Heritage Stay");
});

test("parseGoogleMapsUrl parses ?cid= URL and ftid hex", () => {
  const cidUrl = "https://maps.google.com/?cid=102839485712345";
  const parsed = parseGoogleMapsUrl(cidUrl);
  assert.equal(parsed.cid, "102839485712345");

  const ftidUrl =
    "https://www.google.com/maps?ftid=0x3bae16a400000001:0x10";
  const parsedFtid = parseGoogleMapsUrl(ftidUrl);
  assert.equal(parsedFtid.cid, "16");
});

test("parseGoogleMapsUrl parses query_place_id and place_id params", () => {
  const url1 =
    "https://www.google.com/maps/search/?api=1&query=Third+Wave&query_place_id=ChIJz4XxU64WrjsR-SX874KhQ2Y";
  const p1 = parseGoogleMapsUrl(url1);
  assert.equal(p1.placeId, "ChIJz4XxU64WrjsR-SX874KhQ2Y");
  assert.equal(p1.textQuery, "Third Wave");

  const url2 =
    "https://maps.google.com/?q=place_id:ChIJz4XxU64WrjsR-SX874KhQ2Y";
  const p2 = parseGoogleMapsUrl(url2);
  assert.equal(p2.placeId, "ChIJz4XxU64WrjsR-SX874KhQ2Y");
});

test("short link hosts maps.app.goo.gl and goo.gl/maps follow redirects server-side", async () => {
  const short1 = "https://maps.app.goo.gl/abc123";
  const short2 = "https://goo.gl/maps/xyz789";
  assert.equal(isShortMapsHost(short1), true);
  assert.equal(isShortMapsHost(short2), true);

  const mockFetch: typeof fetch = async (input) => {
    const url = String(input);
    if (url === short1) {
      return new Response(null, {
        status: 302,
        headers: {
          location:
            "https://www.google.com/maps/place/Third+Wave+Coffee/@12.978,77.641,17z",
        },
      });
    }
    return new Response(null, { status: 200 });
  };

  const expanded = await expandMapsRedirect(short1, mockFetch);
  assert.equal(
    expanded,
    "https://www.google.com/maps/place/Third+Wave+Coffee/@12.978,77.641,17z"
  );
});

test("resolvePlaceQuery handles plain text, short URLs, and returns top 3 candidates with match labels", async () => {
  const mockFetch: typeof fetch = async (input) => {
    const url = String(input);
    if (url.startsWith("https://maps.app.goo.gl/")) {
      return new Response(null, {
        status: 302,
        headers: {
          location:
            "https://www.google.com/maps/place/Third+Wave+Coffee/@12.978,77.641,17z",
        },
      });
    }
    if (url === "https://places.googleapis.com/v1/places:searchText") {
      return new Response(
        JSON.stringify({
          places: [
            {
              id: "p1",
              displayName: { text: "Third Wave Coffee" },
              shortFormattedAddress: "Indiranagar, Bengaluru",
              location: { latitude: 12.9781, longitude: 77.6411 },
              primaryType: "coffee_shop",
              rating: 4.6,
              userRatingCount: 900,
              photos: [{ name: "places/p1/photos/ph1" }],
            },
            {
              id: "p2",
              displayName: { text: "Third Wave Roastery" },
              shortFormattedAddress: "Koramangala, Bengaluru",
              location: { latitude: 12.935, longitude: 77.624 },
              primaryType: "cafe",
              rating: 4.5,
              userRatingCount: 400,
            },
            {
              id: "p3",
              displayName: { text: "Corner Bakery" },
              shortFormattedAddress: "Domlur, Bengaluru",
              location: { latitude: 12.96, longitude: 77.638 },
              primaryType: "bakery",
            },
            {
              id: "p4",
              displayName: { text: "Fourth Place" },
              shortFormattedAddress: "MG Road",
              location: { latitude: 12.975, longitude: 77.606 },
              primaryType: "cafe",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response(null, { status: 404 });
  };

  const res = await resolvePlaceQuery("https://maps.app.goo.gl/test123", {
    apiKey: "test-key",
    fetchImpl: mockFetch,
  });

  assert.equal(res.candidates.length, 3);
  assert.equal(res.candidates[0]?.placeId, "p1");
  assert.equal(res.candidates[0]?.matchLabel, "Exact match");
  assert.equal(res.candidates[0]?.category, "restaurant_cafe");
  assert.equal(res.candidates[0]?.photoName, "places/p1/photos/ph1");
});

test("resolvePlaceQuery returns clear errors for empty input, missing key, not found, and raw ?cid=", async () => {
  await assert.rejects(
    () => resolvePlaceQuery("   ", { apiKey: "test-key" }),
    (err: unknown) =>
      err instanceof ResolveError && err.code === "INVALID_INPUT"
  );

  await assert.rejects(
    () => resolvePlaceQuery("Third Wave Coffee", { apiKey: "" }),
    (err: unknown) =>
      err instanceof ResolveError && err.code === "MISSING_API_KEY"
  );

  const emptyFetch: typeof fetch = async () =>
    new Response(JSON.stringify({ places: [] }), { status: 200 });

  await assert.rejects(
    () =>
      resolvePlaceQuery("Nonexistent Business XYZ 9999", {
        apiKey: "test-key",
        fetchImpl: emptyFetch,
      }),
    (err: unknown) => err instanceof ResolveError && err.code === "NOT_FOUND"
  );

  await assert.rejects(
    () =>
      resolvePlaceQuery("https://www.google.com/maps?cid=10918611508922332781", {
        apiKey: "test-key",
        fetchImpl: emptyFetch,
      }),
    (err: unknown) =>
      err instanceof ResolveError && err.code === "CID_UNSUPPORTED"
  );

  await assert.rejects(
    () =>
      resolvePlaceQuery("https://maps.app.goo.gl/blocked123", {
        apiKey: "test-key",
        fetchImpl: async () => {
          throw new Error("Connect timeout");
        },
      }),
    (err: unknown) =>
      err instanceof ResolveError &&
      err.code === "UPSTREAM_ERROR" &&
      err.message.includes("Could not expand that short Google Maps link")
  );
});

test("expandMapsRedirect extracts target from 200 HTML meta-refresh on short hosts", async () => {
  const htmlFetch: typeof fetch = async () =>
    new Response(
      '<html><head><meta http-equiv="refresh" content="0;url=https://www.google.com/maps/place/Harsha+The+Fern+Shivamogga/@13.9483898,75.5316392,845m/data=!3m1!1e3"></head></html>',
      { status: 200, headers: { "Content-Type": "text/html" } }
    );

  const expanded = await expandMapsRedirect(
    "https://maps.app.goo.gl/RGviARVFDuyATdti9",
    htmlFetch
  );
  assert.equal(
    expanded,
    "https://www.google.com/maps/place/Harsha+The+Fern+Shivamogga/@13.9483898,75.5316392,845m/data=!3m1!1e3"
  );
});

test("category mapper maps all 8 categories accurately", () => {
  assert.equal(mapPlaceCategory("coffee_shop"), "restaurant_cafe");
  assert.equal(mapPlaceCategory("resort_hotel"), "hotel_stay");
  assert.equal(mapPlaceCategory("beauty_salon"), "salon_spa");
  assert.equal(mapPlaceCategory("dental_clinic"), "clinic");
  assert.equal(mapPlaceCategory("fitness_center"), "gym");
  assert.equal(mapPlaceCategory("plumber"), "home_services");
  assert.equal(mapPlaceCategory("book_store"), "retail");
  assert.equal(mapPlaceCategory("unknown_type", ["point_of_interest"]), "generic");
});

test("extractAmenityFlags returns only true Google Places attributes", () => {
  const flags = extractAmenityFlags({
    id: "p1",
    outdoorSeating: true,
    servesCoffee: true,
    delivery: false,
    parkingOptions: { freeStreetParking: true },
    accessibilityOptions: { wheelchairAccessibleEntrance: true },
  });
  assert.deepEqual(flags, [
    "Outdoor seating",
    "Serves coffee",
    "Free parking",
    "Wheelchair-accessible entrance",
  ]);
});

test("distance and similarity helpers", () => {
  const d = haversineMeters(
    { latitude: 12.9716, longitude: 77.5946 },
    { latitude: 12.9716, longitude: 77.5946 }
  );
  assert.equal(d, 0);
  assert.ok(computeNameSimilarity("Third Wave Coffee", "Third Wave Coffee - CMH") > 0.65);
  assert.equal(determineMatchLabel(0, 0.9, 50), "Exact match");
  assert.equal(determineMatchLabel(1, 0.2, 800), "Nearby");
  assert.equal(determineMatchLabel(2, 0.1, 8000), "Alternative");
});
