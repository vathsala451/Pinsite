import { mapPlaceCategory } from "./category.ts";
import { MAX_RESOLVE_CANDIDATES, PLACE_SEARCH_FIELDS } from "./config.ts";
import type {
  MatchLabel,
  ParsedMapsInput,
  PlaceDetails,
  ResolveCandidate,
} from "./types.ts";

const SHORT_LINK_HOSTS = new Set([
  "maps.app.goo.gl",
  "goo.gl",
  "g.co",
]);

function decodeMapsSegment(segment: string): string {
  try {
    return decodeURIComponent(segment.replace(/\+/g, " ")).trim();
  } catch {
    return segment.replace(/\+/g, " ").trim();
  }
}

function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function isShortMapsHost(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    return SHORT_LINK_HOSTS.has(u.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function isGoogleMapsUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    return (
      SHORT_LINK_HOSTS.has(host) ||
      host === "maps.google.com" ||
      host.endsWith(".google.com") ||
      host.startsWith("google.") ||
      host.includes(".google.")
    );
  } catch {
    return false;
  }
}

export function parseGoogleMapsUrl(urlStr: string): ParsedMapsInput {
  let u: URL;
  try {
    u = new URL(urlStr.trim());
  } catch {
    return { raw: urlStr, kind: "text", textQuery: urlStr.trim() };
  }

  let coords: { latitude: number; longitude: number } | undefined;
  let textQuery: string | undefined;
  let placeId: string | undefined;
  let cid: string | undefined;

  // 1. Direct query params: query_place_id, place_id, cid, q, query, ll
  const qPlaceId =
    u.searchParams.get("query_place_id") ||
    u.searchParams.get("place_id");
  if (qPlaceId && /^ChIJ[A-Za-z0-9_-]+$/.test(qPlaceId)) {
    placeId = qPlaceId;
  }

  const cidParam = u.searchParams.get("cid");
  if (cidParam && /^\d+$/.test(cidParam)) {
    cid = cidParam;
  }

  const qParam =
    u.searchParams.get("q") ||
    u.searchParams.get("query") ||
    u.searchParams.get("destination");
  if (qParam) {
    const trimmedQ = qParam.trim();
    const placeIdPrefix = trimmedQ.match(/^place_id:(ChIJ[A-Za-z0-9_-]+)$/);
    const cidPrefix = trimmedQ.match(/^cid:(\d+)$/);
    if (placeIdPrefix) {
      placeId = placeIdPrefix[1];
    } else if (cidPrefix) {
      cid = cidPrefix[1];
    } else if (!/^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(trimmedQ)) {
      textQuery = decodeMapsSegment(trimmedQ);
    } else {
      const [latS, lngS] = trimmedQ.split(",");
      const lat = Number(latS);
      const lng = Number(lngS);
      if (isValidLatLng(lat, lng)) coords = { latitude: lat, longitude: lng };
    }
  }

  const llParam = u.searchParams.get("ll") || u.searchParams.get("center");
  if (!coords && llParam) {
    const [latS, lngS] = llParam.split(",");
    const lat = Number(latS);
    const lng = Number(lngS);
    if (isValidLatLng(lat, lng)) coords = { latitude: lat, longitude: lng };
  }

  // 2. Path segment /maps/place/<Name>/...
  const placePathMatch = u.pathname.match(/\/maps\/place\/([^/]+)/i);
  if (placePathMatch && placePathMatch[1]) {
    const decoded = decodeMapsSegment(placePathMatch[1]);
    if (decoded && !/^@-?\d/.test(decoded)) {
      textQuery = decoded;
    }
  }

  // 3. Path /maps/search/<Query>/...
  if (!textQuery) {
    const searchPathMatch = u.pathname.match(/\/maps\/search\/([^/]+)/i);
    if (searchPathMatch && searchPathMatch[1]) {
      const decoded = decodeMapsSegment(searchPathMatch[1]);
      if (decoded && !/^@-?\d/.test(decoded)) {
        textQuery = decoded;
      }
    }
  }

  // 4. Precise coordinates !3d<lat>!4d<lng> (preferred) or @<lat>,<lng>
  const preciseCoordMatch = urlStr.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (preciseCoordMatch) {
    const lat = Number(preciseCoordMatch[1]);
    const lng = Number(preciseCoordMatch[2]);
    if (isValidLatLng(lat, lng)) coords = { latitude: lat, longitude: lng };
  }

  if (!coords) {
    const atCoordMatch = urlStr.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (atCoordMatch) {
      const lat = Number(atCoordMatch[1]);
      const lng = Number(atCoordMatch[2]);
      if (isValidLatLng(lat, lng)) coords = { latitude: lat, longitude: lng };
    }
  }

  // 5. Place ID inside data param (!1sChIJ...)
  if (!placeId) {
    const dataPlaceIdMatch = urlStr.match(/!1s(ChIJ[A-Za-z0-9_-]+)/);
    if (dataPlaceIdMatch) {
      placeId = dataPlaceIdMatch[1];
    }
  }

  // 6. ftid param fallback for CID or coords
  const ftidParam = u.searchParams.get("ftid");
  if (!cid && ftidParam) {
    const hexMatch = ftidParam.match(/^0x[0-9a-f]+:0x([0-9a-f]+)$/i);
    if (hexMatch && hexMatch[1]) {
      try {
        cid = BigInt("0x" + hexMatch[1]).toString(10);
      } catch {
        // ignore invalid hex
      }
    }
  }

  return {
    raw: urlStr,
    kind: "url",
    expandedUrl: urlStr,
    textQuery,
    placeId,
    cid,
    coords,
  };
}

const REDIRECT_BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};

function unwrapConsentUrl(urlStr: string): string {
  try {
    const parsed = new URL(urlStr);
    if (parsed.hostname === "consent.google.com") {
      const cont = parsed.searchParams.get("continue");
      if (cont) return cont;
    }
  } catch {
    // ignore URL parse failure
  }
  return urlStr;
}

function extractMapsTargetFromHtml(html: string, baseUrl: string): string | null {
  const candidates = [
    html.match(/<meta[^>]+http-equiv=["']?refresh["']?[^>]+content=["'][^"']*url=([^"'\s>]+)/i)?.[1],
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i)?.[1],
    html.match(/https:\/\/(?:www|maps)\.google\.[a-z.]+\/maps\/[^\s"'<>]+/i)?.[0],
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    const unescaped = raw.replace(/&amp;/g, "&").trim();
    try {
      const resolved = unwrapConsentUrl(new URL(unescaped, baseUrl).toString());
      if (isGoogleMapsUrl(resolved) && !isShortMapsHost(resolved)) {
        return resolved;
      }
    } catch {
      // ignore invalid URL
    }
  }
  return null;
}

async function fetchHopViaPublicDns(urlStr: string): Promise<{
  status: number;
  location: string | null;
  body: string;
} | null> {
  const target = new URL(urlStr);
  if (target.protocol !== "https:") return null;

  const [{ Resolver }, https] = await Promise.all([
    import("node:dns/promises"),
    import("node:https"),
  ]);

  const resolver = new Resolver();
  resolver.setServers(["8.8.8.8", "1.1.1.1"]);
  const ips = await resolver.resolve4(target.hostname).catch(() => []);
  if (ips.length === 0) return null;

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: ips[0],
        port: target.port ? Number(target.port) : 443,
        path: `${target.pathname}${target.search}`,
        method: "GET",
        servername: target.hostname,
        headers: {
          ...REDIRECT_BROWSER_HEADERS,
          Host: target.host,
        },
        timeout: 4500,
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const locHeader = res.headers.location;
        const location = Array.isArray(locHeader) ? locHeader[0] ?? null : locHeader ?? null;
        if (status >= 300 && status < 400) {
          res.resume();
          resolve({ status, location, body: "" });
          return;
        }
        const chunks: Buffer[] = [];
        let total = 0;
        res.on("data", (chunk: Buffer) => {
          if (total < 32768) {
            chunks.push(chunk);
            total += chunk.length;
          }
        });
        res.on("end", () => {
          resolve({
            status,
            location,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error("Public DNS redirect lookup timed out.")));
    req.on("error", reject);
    req.end();
  });
}

async function readRedirectHop(
  current: string,
  fetchImpl: typeof fetch
): Promise<{ status: number; location: string | null; body: string }> {
  const controller = fetchImpl === fetch ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
  try {
    const res = await fetchImpl(current, {
      method: "GET",
      redirect: "manual",
      headers: REDIRECT_BROWSER_HEADERS,
      ...(controller ? { signal: controller.signal } : {}),
    });
    const location = res.headers.get("location");
    const body =
      res.status >= 200 && res.status < 300 && isShortMapsHost(current)
        ? await res.text().catch(() => "")
        : "";
    return { status: res.status, location, body };
  } catch (err) {
    if (fetchImpl !== fetch) throw err;
    const fallback = await fetchHopViaPublicDns(current).catch(() => null);
    if (fallback) return fallback;
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function expandMapsRedirect(
  urlStr: string,
  fetchImpl: typeof fetch = fetch
): Promise<string> {
  let current = urlStr.trim();
  for (let hop = 0; hop < 8; hop++) {
    if (hop > 0 && !isShortMapsHost(current)) {
      const unwrapped = unwrapConsentUrl(current);
      if (!isShortMapsHost(unwrapped)) {
        try {
          if (new URL(unwrapped).hostname !== "consent.google.com") {
            return unwrapped;
          }
        } catch {
          return unwrapped;
        }
      }
    }

    const { status, location, body } = await readRedirectHop(current, fetchImpl);
    if (status >= 300 && status < 400 && location) {
      current = unwrapConsentUrl(new URL(location, current).toString());
      continue;
    }

    if (isShortMapsHost(current) && body) {
      const embeddedTarget = extractMapsTargetFromHtml(body, current);
      if (embeddedTarget) {
        current = embeddedTarget;
        continue;
      }
    }

    return current;
  }
  return current;
}

export function haversineMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      sinLng *
      sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function computeNameSimilarity(query: string, candidateName: string): number {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
  const qTokens = normalize(query);
  const cTokens = normalize(candidateName);
  if (qTokens.length === 0 || cTokens.length === 0) return 0;

  const qJoined = qTokens.join(" ");
  const cJoined = cTokens.join(" ");
  if (qJoined === cJoined) return 1;
  if (cJoined.includes(qJoined) || qJoined.includes(cJoined)) return 0.9;

  const cSet = new Set(cTokens);
  let overlap = 0;
  for (const t of qTokens) {
    if (cSet.has(t)) overlap++;
  }
  return overlap / Math.max(qTokens.length, cTokens.length);
}

export function determineMatchLabel(
  index: number,
  nameSimilarity: number,
  distanceMeters?: number
): MatchLabel {
  if (
    index === 0 &&
    (nameSimilarity >= 0.65 ||
      (typeof distanceMeters === "number" && distanceMeters <= 200))
  ) {
    return "Exact match";
  }
  if (typeof distanceMeters === "number" && distanceMeters <= 2500) {
    return "Nearby";
  }
  if (nameSimilarity >= 0.5) {
    return index === 0 ? "Exact match" : "Nearby";
  }
  return index === 0 ? "Nearby" : "Alternative";
}

export interface ResolveResult {
  parsed: ParsedMapsInput;
  candidates: ResolveCandidate[];
}

export class ResolveError extends Error {
  code:
    | "MISSING_API_KEY"
    | "INVALID_INPUT"
    | "NOT_FOUND"
    | "CID_UNSUPPORTED"
    | "UPSTREAM_ERROR";
  status: number;

  constructor(
    message: string,
    code: ResolveError["code"],
    status: number
  ) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function resolvePlaceQuery(
  rawInput: string,
  options?: {
    apiKey?: string;
    fetchImpl?: typeof fetch;
    lookupByCid?: (cid: string) => Promise<PlaceDetails | null>;
  }
): Promise<ResolveResult> {
  const input = rawInput.trim();
  if (!input) {
    throw new ResolveError(
      "Enter a Google Maps link or business name.",
      "INVALID_INPUT",
      400
    );
  }

  const apiKey = options?.apiKey ?? process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!apiKey) {
    throw new ResolveError(
      "GOOGLE_PLACES_API_KEY is missing. Add it to .env to look up businesses.",
      "MISSING_API_KEY",
      500
    );
  }

  const fetchImpl = options?.fetchImpl ?? fetch;

  let parsed: ParsedMapsInput;
  if (isGoogleMapsUrl(input)) {
    let workingUrl = input;
    let expandErrorMessage: string | null = null;
    if (
      isShortMapsHost(input) ||
      (/[?&]cid=\d+/.test(input) && !/\/maps\/place\//.test(input))
    ) {
      try {
        workingUrl = await expandMapsRedirect(input, fetchImpl);
      } catch (err) {
        workingUrl = input;
        expandErrorMessage = err instanceof Error ? err.message : "Failed to expand short link.";
      }
    }
    if (isShortMapsHost(workingUrl)) {
      throw new ResolveError(
        `Could not expand that short Google Maps link (${expandErrorMessage || "short link redirect blocked or unavailable"}). Open the link in your browser, copy the full google.com/maps/place/... URL from the address bar, or search by business name and city.`,
        "UPSTREAM_ERROR",
        502
      );
    }
    parsed = parseGoogleMapsUrl(workingUrl);
    parsed.raw = input;
    parsed.expandedUrl = workingUrl;
  } else if (/^ChIJ[A-Za-z0-9_-]+$/.test(input)) {
    parsed = { raw: input, kind: "text", placeId: input };
  } else {
    parsed = { raw: input, kind: "text", textQuery: input };
  }

  // Direct placeId lookup via Place Details (New)
  if (parsed.placeId) {
    const res = await fetchImpl(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(parsed.placeId)}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "id,displayName,formattedAddress,shortFormattedAddress,location,rating,userRatingCount,primaryType,primaryTypeDisplayName,types,photos",
        },
      }
    );

    if (res.ok) {
      const p = (await res.json()) as PlaceDetails;
      const name = p.displayName?.text || parsed.textQuery || "Matched business";
      return {
        parsed,
        candidates: [
          {
            placeId: p.id || parsed.placeId,
            name,
            address: p.shortFormattedAddress || p.formattedAddress || "",
            primaryTypeLabel:
              p.primaryTypeDisplayName?.text ||
              (p.primaryType ? p.primaryType.replace(/_/g, " ") : "Business"),
            category: mapPlaceCategory(p.primaryType, p.types),
            rating: p.rating,
            userRatingCount: p.userRatingCount,
            photoName: p.photos?.[0]?.name,
            distanceMeters:
              parsed.coords && p.location
                ? Math.round(haversineMeters(parsed.coords, p.location))
                : undefined,
            matchLabel: "Exact match",
          },
        ],
      };
    }
  }

  if (parsed.cid && !parsed.textQuery && !parsed.coords && options?.lookupByCid) {
    const cachedPlace = await options.lookupByCid(parsed.cid);
    if (cachedPlace) {
      return {
        parsed,
        candidates: [
          {
            placeId: cachedPlace.id,
            name: cachedPlace.displayName?.text || "Matched business",
            address:
              cachedPlace.shortFormattedAddress ||
              cachedPlace.formattedAddress ||
              "",
            primaryTypeLabel:
              cachedPlace.primaryTypeDisplayName?.text ||
              (cachedPlace.primaryType
                ? cachedPlace.primaryType.replace(/_/g, " ")
                : "Business"),
            category: mapPlaceCategory(
              cachedPlace.primaryType,
              cachedPlace.types
            ),
            rating: cachedPlace.rating,
            userRatingCount: cachedPlace.userRatingCount,
            photoName: cachedPlace.photos?.[0]?.name,
            matchLabel: "Exact match",
          },
        ],
      };
    }
  }

  if (parsed.cid && !parsed.textQuery && !parsed.coords) {
    throw new ResolveError(
      `This URL only contains a numeric Google CID (cid=${parsed.cid}). Official Google Places API (New) does not support looking up businesses by CID alone, and Pinsite never scrapes Google Maps. Please paste the full /maps/place/... URL, a maps.app.goo.gl share link, or enter the business name and city.`,
      "CID_UNSUPPORTED",
      422
    );
  }

  const searchQuery =
    parsed.textQuery ||
    (parsed.coords
      ? `${parsed.coords.latitude},${parsed.coords.longitude}`
      : "");

  if (!searchQuery) {
    throw new ResolveError(
      "Could not extract a business name or place ID from that Google Maps link. Try pasting the full Maps link or typing the business name and city.",
      "NOT_FOUND",
      404
    );
  }

  const body: Record<string, unknown> = {
    textQuery: searchQuery,
    pageSize: 5,
  };

  if (parsed.coords) {
    body.locationBias = {
      circle: {
        center: parsed.coords,
        radius: 500,
      },
    };
  }

  const searchRes = await fetchImpl(
    "https://places.googleapis.com/v1/places:searchText",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": PLACE_SEARCH_FIELDS.join(","),
      },
      body: JSON.stringify(body),
    }
  );

  if (!searchRes.ok) {
    const errBody = await searchRes.text();
    throw new ResolveError(
      `Google Places search failed (${searchRes.status}): ${errBody.slice(0, 220)}`,
      "UPSTREAM_ERROR",
      502
    );
  }

  const data = (await searchRes.json()) as { places?: PlaceDetails[] };
  const rawPlaces = data.places ?? [];
  if (rawPlaces.length === 0) {
    throw new ResolveError(
      `No matching business found for "${parsed.textQuery || parsed.raw}". Try including the city or neighborhood name.`,
      "NOT_FOUND",
      404
    );
  }

  const compareTarget = parsed.textQuery || input;
  const scored = rawPlaces.map((p) => {
    const name = p.displayName?.text || "Unnamed business";
    const sim = computeNameSimilarity(compareTarget, name);
    const dist =
      parsed.coords && p.location
        ? Math.round(haversineMeters(parsed.coords, p.location))
        : undefined;
    const score =
      sim * 100 - (typeof dist === "number" ? Math.min(dist, 5000) / 100 : 0);
    return { p, name, sim, dist, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const candidates: ResolveCandidate[] = scored
    .slice(0, MAX_RESOLVE_CANDIDATES)
    .map((item, idx) => ({
      placeId: item.p.id,
      name: item.name,
      address:
        item.p.shortFormattedAddress || item.p.formattedAddress || "",
      primaryTypeLabel:
        item.p.primaryTypeDisplayName?.text ||
        (item.p.primaryType
          ? item.p.primaryType.replace(/_/g, " ")
          : "Local business"),
      category: mapPlaceCategory(item.p.primaryType, item.p.types),
      rating: item.p.rating,
      userRatingCount: item.p.userRatingCount,
      photoName: item.p.photos?.[0]?.name,
      distanceMeters: item.dist,
      matchLabel: determineMatchLabel(idx, item.sim, item.dist),
    }));

  return { parsed, candidates };
}
