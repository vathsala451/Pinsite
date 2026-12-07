import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../lib/auth/password.ts";
import {
  sanitizeWebsiteConfig,
  WebsiteConfigSchema,
} from "../lib/ai/schema.ts";
import type { PlaceDetails } from "../lib/places/types.ts";

test("hashPassword and verifyPassword validate scrypt hashes safely", () => {
  const hash = hashPassword("super-secret-123");
  assert.ok(hash.startsWith("scrypt:"));
  assert.equal(verifyPassword("super-secret-123", hash), true);
  assert.equal(verifyPassword("wrong-password", hash), false);
  assert.equal(verifyPassword("super-secret-123", "invalid"), false);
});

test("WebsiteConfigSchema and sanitizeWebsiteConfig support custom sections safely", () => {
  const place: PlaceDetails = {
    id: "p-custom",
    displayName: { text: "Studio Botanica" },
    photos: [],
    reviews: [],
  };

  const parsed = WebsiteConfigSchema.parse({
    category: "salon_spa",
    theme: { accent: "#A8626E", mode: "light", fontPair: "editorial_serif" },
    seo: { title: "Studio Botanica", description: "Calm botanical spa." },
    hero: {
      headline: "Calm care",
      subheadline: "Restorative studio treatments.",
      primaryCta: { label: "Directions", action: "directions" },
      imageIndex: null,
    },
    about: { heading: "About", body: "Welcome to our quiet studio." },
    highlights: [],
    services: [],
    gallery: [],
    reviews: [],
    sectionsOrder: ["hero", "custom:promo1", "custom:orphan", "about", "contact"],
    hiddenSections: ["custom:promo1", "custom:orphan"],
    customSections: [
      {
        id: "custom:promo1",
        layout: "banner",
        name: "Seasonal Offer",
        eyebrow: "New",
        heading: "Winter spa ritual",
        body: "Book directly by phone.",
        ctaLabel: "Call",
        ctaHref: "javascript:alert(1)",
      },
      {
        id: "custom:faq1",
        layout: "faq",
        name: "Visitor FAQ",
        heading: "Questions",
        items: [{ title: "Parking?", description: "Street parking outside." }],
      },
    ],
    needsOwnerInput: [],
  });

  const sanitized = sanitizeWebsiteConfig(parsed, place);
  assert.ok(sanitized.sectionsOrder.includes("custom:promo1"));
  assert.ok(sanitized.sectionsOrder.includes("custom:faq1"));
  assert.equal(sanitized.sectionsOrder.includes("custom:orphan"), false);
  assert.deepEqual(sanitized.hiddenSections, ["custom:promo1"]);
  assert.equal(sanitized.customSections?.[0]?.ctaHref, undefined);
});
