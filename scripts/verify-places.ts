import fs from "node:fs";
import path from "node:path";

function loadDotEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim();
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function explainHttpError(status: number, bodyText: string): string {
  if (status === 400) {
    return "Bad Request (400): Check field mask syntax or request payload.";
  }
  if (status === 401 || status === 403) {
    if (bodyText.includes("API_KEY_INVALID")) {
      return "Invalid API key: Verify GOOGLE_PLACES_API_KEY in .env.";
    }
    if (bodyText.includes("SERVICE_DISABLED") || bodyText.includes("Places API (New)")) {
      return "Places API (New) is disabled: Enable 'Places API (New)' in Google Cloud Console.";
    }
    if (bodyText.includes("BILLING")) {
      return "Billing not enabled: Attach an active billing account to the GCP project.";
    }
    if (bodyText.includes("referer") || bodyText.includes("IP")) {
      return "Key restriction mismatch: API key restrictions (HTTP referrer or IP) block server-side calls.";
    }
    return "Permission denied (403): Ensure 'Places API (New)' is enabled, billing is active, and key restrictions allow server requests.";
  }
  if (status === 429) {
    return "Quota exceeded (429): Check Google Cloud Places API (New) quota limits.";
  }
  return `HTTP ${status}: Check network connectivity and Google Cloud Console status.`;
}

async function main() {
  loadDotEnv();
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();

  if (!apiKey) {
    console.error(
      "Missing GOOGLE_PLACES_API_KEY in .env. Add GOOGLE_PLACES_API_KEY=... and enable 'Places API (New)' in Google Cloud Console."
    );
    process.exit(1);
  }

  const query = process.argv.slice(2).join(" ").trim() || "Third Wave Coffee Indiranagar Bengaluru";

  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress",
    },
    body: JSON.stringify({
      textQuery: query,
      pageSize: 1,
    }),
  });

  const text = await response.text();
  if (!response.ok) {
    console.error(`HTTP ${response.status} from places:searchText`);
    console.error(`Likely cause: ${explainHttpError(response.status, text)}`);
    console.error(`Response body: ${text}`);
    process.exit(1);
  }

  const data = JSON.parse(text) as {
    places?: Array<{
      id?: string;
      displayName?: { text?: string };
      formattedAddress?: string;
    }>;
  };

  const first = data.places?.[0];
  if (!first) {
    console.error(`places:searchText succeeded (HTTP 200) but returned no results for "${query}".`);
    process.exit(1);
  }

  console.log("Google Places API (New) verified successfully:");
  console.log(
    JSON.stringify(
      {
        placeId: first.id,
        name: first.displayName?.text,
        address: first.formattedAddress,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("Failed to call places:searchText:", err instanceof Error ? err.message : err);
  process.exit(1);
});
