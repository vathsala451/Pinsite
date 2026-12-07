import test from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeWebsiteConfig,
  WebsiteConfigSchema,
} from "../lib/ai/schema.ts";
import { computeOpenNow, groupOpeningHours } from "../lib/site/hours.ts";
import type { PlaceDetails } from "../lib/places/types.ts";

test("WebsiteConfigSchema validates and sanitizeWebsiteConfig enforces evidence and bounds", () => {
  const place: PlaceDetails = {
    id: "p1",
    displayName: { text: "Kerala Kitchen" },
    servesCoffee: true,
    outdoorSeating: true,
    photos: [],
    reviews: [],
  };

  const raw = {
    category: "restaurant_cafe",
    theme: { accent: "#C8643B", mode: "light", fontPair: "editorial_serif" },
    seo: {
      title: "Kerala Kitchen",
      description: "Authentic dining in Tilak Nagar.",
    },
    hero: {
      headline: "Warm Kerala dining",
      subheadline: "Freshly prepared meals with outdoor seating.",
      primaryCta: { label: "Call now", action: "call" },
      imageIndex: 2,
    },
    about: {
      heading: "About Kerala Kitchen",
      body: "Located at Park extension, 4th Cross Rd, serving guests with outdoor seating.",
    },
    highlights: [
      {
        label: "Outdoor Seating",
        description: "Seating available outdoors.",
        evidence: "outdoorSeating: true",
      },
      {
        label: "100% Organic",
        description: "Lorem ipsum fake claim",
        evidence: "made-up-stat",
      },
    ],
    services: [],
    gallery: [0, 1],
    reviews: [0],
    sectionsOrder: ["hero", "highlights", "about"],
    hiddenSections: [],
    needsOwnerInput: ["Menu highlights"],
  };

  const parsed = WebsiteConfigSchema.parse(raw);
  const sanitized = sanitizeWebsiteConfig(parsed, place);

  // Highlight without evidence dropped
  assert.equal(sanitized.highlights.length, 1);
  assert.equal(sanitized.highlights[0]?.label, "Outdoor Seating");

  // Photo & review arrays clamped to 0 when place has none
  assert.equal(sanitized.hero.imageIndex, null);
  assert.deepEqual(sanitized.gallery, []);
  assert.deepEqual(sanitized.reviews, []);

  // Call CTA falls back to directions when no phone exists
  assert.equal(sanitized.hero.primaryCta.action, "directions");
  assert.ok(sanitized.sectionsOrder.includes("contact"));
});

test("computeOpenNow handles normal hours, overnight, and 24/7", () => {
  const hours24 = {
    periods: [{ open: { day: 0, hour: 0, minute: 0 } }],
  };
  assert.equal(computeOpenNow(hours24, new Date(2026, 0, 5, 3, 0)), true);

  // Monday (day 1) 09:00 to 17:00
  const monHours = {
    periods: [
      {
        open: { day: 1, hour: 9, minute: 0 },
        close: { day: 1, hour: 17, minute: 0 },
      },
    ],
  };
  assert.equal(computeOpenNow(monHours, new Date(2026, 11, 7, 12, 0)), true);
  assert.equal(computeOpenNow(monHours, new Date(2026, 11, 7, 20, 0)), false);

  // Overnight Friday 18:00 -> Saturday 02:00
  const overnight = {
    periods: [
      {
        open: { day: 5, hour: 18, minute: 0 },
        close: { day: 6, hour: 2, minute: 0 },
      },
    ],
  };
  // Saturday (day 6) at 01:00 AM
  assert.equal(computeOpenNow(overnight, new Date(2026, 11, 5, 1, 0)), true);
  // Saturday at 03:00 AM
  assert.equal(computeOpenNow(overnight, new Date(2026, 11, 5, 3, 0)), false);
});

test("groupOpeningHours merges consecutive days with matching hours", () => {
  const grouped = groupOpeningHours({
    weekdayDescriptions: [
      "Monday: 8:00 AM – 10:30 PM",
      "Tuesday: 8:00 AM – 10:30 PM",
      "Wednesday: 8:00 AM – 10:30 PM",
      "Thursday: 8:00 AM – 10:30 PM",
      "Friday: 8:00 AM – 11:30 PM",
      "Saturday: 8:00 AM – 11:30 PM",
      "Sunday: Closed",
    ],
  });

  assert.deepEqual(grouped, [
    { days: "Monday – Thursday", hours: "8:00 AM – 10:30 PM" },
    { days: "Friday – Saturday", hours: "8:00 AM – 11:30 PM" },
    { days: "Sunday", hours: "Closed" },
  ]);
});

test("WebsiteConfigSchema supports owner-uploaded photos and heroPhotoUrl", () => {
  const parsed = WebsiteConfigSchema.parse({
    category: "hotel_stay",
    theme: { accent: "#B08D57", mode: "light", fontPair: "classic_serif" },
    seo: { title: "Heritage Stay", description: "Calm boutique stay." },
    hero: {
      headline: "Heritage Stay",
      subheadline: "Quiet hospitality.",
      primaryCta: { label: "Directions", action: "directions" },
      imageIndex: null,
    },
    about: { heading: "About", body: "Real place data description here." },
    highlights: [],
    services: [],
    gallery: [],
    reviews: [],
    sectionsOrder: ["hero", "about", "gallery", "contact"],
    hiddenSections: [],
    needsOwnerInput: [],
    ownerInputs: {
      uploadedPhotos: [{ url: "/api/uploads/site-1/photo.jpg" }],
      heroPhotoUrl: "/api/uploads/site-1/photo.jpg",
    },
  });

  assert.equal(parsed.ownerInputs?.uploadedPhotos?.length, 1);
  assert.equal(
    parsed.ownerInputs?.heroPhotoUrl,
    "/api/uploads/site-1/photo.jpg"
  );
});
