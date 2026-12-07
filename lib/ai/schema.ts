import { z } from "zod";
import type { BusinessCategory, PlaceDetails } from "../places/types.ts";
import { TEMPLATE_IDS } from "../templates/ids.ts";

export const BusinessCategorySchema = z.enum([
  "restaurant_cafe",
  "hotel_stay",
  "salon_spa",
  "clinic",
  "gym",
  "home_services",
  "retail",
  "generic",
]);

export const FontPairSchema = z.enum([
  "editorial_serif",
  "classic_serif",
  "modern_sans",
  "bold_condensed",
]);

export const CtaActionSchema = z.enum([
  "call",
  "directions",
  "link",
  "whatsapp",
]);

export const BUILTIN_SECTION_IDS = [
  "hero",
  "about",
  "highlights",
  "services",
  "gallery",
  "reviews",
  "hours",
  "location",
  "contact",
] as const;

export const BuiltinSectionIdSchema = z.enum(BUILTIN_SECTION_IDS);
export type BuiltinSectionId = z.infer<typeof BuiltinSectionIdSchema>;

export type CustomSectionId = `custom:${string}`;
export const CustomSectionIdSchema = z.custom<CustomSectionId>(
  (val) => typeof val === "string" && /^custom:[a-zA-Z0-9_-]{3,40}$/.test(val),
  "Invalid custom section ID."
);

export const SectionIdSchema = z.union([
  BuiltinSectionIdSchema,
  CustomSectionIdSchema,
]);

export type SectionId = BuiltinSectionId | CustomSectionId;

export function isBuiltinSectionId(id: string): id is BuiltinSectionId {
  return (BUILTIN_SECTION_IDS as readonly string[]).includes(id);
}

export function isCustomSectionId(id: string): id is CustomSectionId {
  return /^custom:[a-zA-Z0-9_-]{3,40}$/.test(id);
}

export const CustomSectionLayoutSchema = z.enum([
  "banner",
  "cards",
  "text",
  "faq",
]);
export type CustomSectionLayout = z.infer<typeof CustomSectionLayoutSchema>;

export const CustomSectionItemSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(400).optional(),
});

export const CustomSectionSchema = z.object({
  id: CustomSectionIdSchema,
  layout: CustomSectionLayoutSchema,
  name: z.string().min(1).max(60),
  eyebrow: z.string().max(60).optional(),
  heading: z.string().min(1).max(120),
  body: z.string().max(1200).optional(),
  ctaLabel: z.string().max(48).optional(),
  ctaHref: z.string().max(300).optional(),
  items: z.array(CustomSectionItemSchema).max(12).optional(),
});
export type CustomSection = z.infer<typeof CustomSectionSchema>;

export const DEFAULT_SECTIONS_ORDER: BuiltinSectionId[] = [
  "hero",
  "highlights",
  "about",
  "services",
  "gallery",
  "reviews",
  "hours",
  "location",
  "contact",
];

export const HighlightItemSchema = z.object({
  label: z.string().min(1).max(80),
  description: z.string().max(240).optional(),
  evidence: z.string().min(1).max(160),
});

export const ServiceItemSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(240).optional(),
  photoUrl: z.string().max(300).optional(),
});

export const OwnerPolicyItemSchema = z.object({
  question: z.string().min(1).max(140),
  answer: z.string().min(1).max(500),
});

export const UploadedPhotoSchema = z.object({
  url: z.string().min(1).max(300),
  caption: z.string().max(120).optional(),
  isStarter: z.boolean().optional(),
});

/** Owner-edited text for a section; empty/missing fields fall back to defaults. */
export const SectionCopySchema = z.object({
  eyebrow: z.string().max(60).optional(),
  title: z.string().max(120).optional(),
  body: z.string().max(600).optional(),
  cta: z.string().max(48).optional(),
});

export type SectionCopy = z.infer<typeof SectionCopySchema>;

export const WebsiteConfigSchema = z.object({
  category: BusinessCategorySchema,
  template: z.enum(TEMPLATE_IDS).optional(),
  /** Theme variant id within the template's category (see lib/templates/themes.ts). */
  themeVariant: z.string().max(40).optional(),
  /** Per-section text overrides keyed by section id (or "footer"). */
  copy: z.record(z.string().max(30), SectionCopySchema).optional(),
  theme: z.object({
    accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    mode: z.enum(["light", "dark"]),
    fontPair: FontPairSchema,
  }),
  seo: z.object({
    title: z.string().min(3).max(120),
    description: z.string().min(10).max(260),
  }),
  hero: z.object({
    headline: z.string().min(3).max(120),
    subheadline: z.string().min(5).max(320),
    primaryCta: z.object({
      label: z.string().min(2).max(48),
      action: CtaActionSchema,
    }),
    imageIndex: z.number().int().min(0).nullable(),
  }),
  about: z.object({
    heading: z.string().min(2).max(120),
    body: z.string().min(10).max(800),
  }),
  highlights: z.array(HighlightItemSchema).max(8),
  services: z.array(ServiceItemSchema).max(12),
  gallery: z.array(z.number().int().min(0)).max(10),
  reviews: z.array(z.number().int().min(0)).max(5),
  sectionsOrder: z.array(SectionIdSchema).min(1),
  hiddenSections: z.array(SectionIdSchema),
  customSections: z.array(CustomSectionSchema).max(12).optional(),
  needsOwnerInput: z.array(z.string().min(2).max(120)).max(10),
  ownerInputs: z
    .object({
      whatsappEnabled: z.boolean().optional(),
      whatsappNumber: z.string().max(40).optional(),
      email: z.string().max(120).optional(),
      notes: z.record(z.string(), z.string()).optional(),
      policies: z.array(OwnerPolicyItemSchema).optional(),
      uploadedPhotos: z.array(UploadedPhotoSchema).max(10).optional(),
      heroPhotoUrl: z.string().max(300).optional(),
      heroPhotoRemoved: z.boolean().optional(),
      aboutPhotoUrl: z.string().max(300).optional(),
      aboutPhotoRemoved: z.boolean().optional(),
    })
    .optional(),
});

export type WebsiteConfig = z.infer<typeof WebsiteConfigSchema>;

export const CATEGORY_DEFAULT_THEME: Record<
  BusinessCategory,
  WebsiteConfig["theme"]
> = {
  restaurant_cafe: {
    accent: "#F28C28",
    mode: "light",
    fontPair: "editorial_serif",
  },
  hotel_stay: {
    accent: "#B08D57",
    mode: "light",
    fontPair: "classic_serif",
  },
  salon_spa: {
    accent: "#B58D63",
    mode: "light",
    fontPair: "editorial_serif",
  },
  clinic: {
    accent: "#0F766E",
    mode: "light",
    fontPair: "modern_sans",
  },
  gym: {
    accent: "#A3E635",
    mode: "dark",
    fontPair: "bold_condensed",
  },
  home_services: {
    accent: "#0F766E",
    mode: "light",
    fontPair: "modern_sans",
  },
  retail: {
    accent: "#0F766E",
    mode: "light",
    fontPair: "modern_sans",
  },
  generic: {
    accent: "#0F766E",
    mode: "light",
    fontPair: "modern_sans",
  },
};

const BANNED_PLACEHOLDERS = ["lorem ipsum", "placeholder", "todo", "tbd"];

function hasValidEvidence(evidence: string, place: PlaceDetails): boolean {
  const trimmed = evidence.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();

  // Accept references to known PlaceDetails keys or true values in the place payload
  const knownKeys = [
    "outdoorseating",
    "servescoffee",
    "servesbreakfast",
    "servesbrunch",
    "serveslunch",
    "servesdinner",
    "dinein",
    "takeout",
    "delivery",
    "reservable",
    "allowsdogs",
    "goodforchildren",
    "goodforgroups",
    "parkingoptions",
    "accessibilityoptions",
    "rating",
    "userratingcount",
    "regularopeninghours",
    "editorialsummary",
    "primarytype",
    "types",
    "formattedaddress",
    "shortformattedaddress",
    "websiteuri",
    "nationalphonenumber",
    "pricelevel",
    "generativesummary",
    "reviewsummary",
  ];

  if (knownKeys.some((k) => lower.includes(k))) {
    return true;
  }

  const placeText = JSON.stringify(place).toLowerCase();
  const tokens = lower.split(/[^a-z0-9]+/).filter((t) => t.length >= 4);
  return tokens.some((t) => placeText.includes(t));
}

function sanitizeCustomHref(raw?: string): string | undefined {
  const val = raw?.trim();
  if (!val) return undefined;
  if (
    val.startsWith("https://") ||
    val.startsWith("http://") ||
    val.startsWith("tel:") ||
    val.startsWith("mailto:") ||
    val.startsWith("/") ||
    val.startsWith("#")
  ) {
    return val;
  }
  return undefined;
}

export function sanitizeWebsiteConfig(
  config: WebsiteConfig,
  place: PlaceDetails,
  categoryOverride?: BusinessCategory
): WebsiteConfig {
  const photoCount = place.photos?.length ?? 0;
  const reviewCount = place.reviews?.length ?? 0;
  const hasPhone = Boolean(
    place.nationalPhoneNumber || place.internationalPhoneNumber
  );
  const hasWebsite = Boolean(place.websiteUri);

  // Drop highlights without valid evidence or containing placeholder text
  const validHighlights = config.highlights.filter((h) => {
    const combined = `${h.label} ${h.description ?? ""}`.toLowerCase();
    if (BANNED_PLACEHOLDERS.some((b) => combined.includes(b))) return false;
    return hasValidEvidence(h.evidence, place);
  });

  // Clamp photo & review indices strictly to real bounds
  const heroImageIndex =
    photoCount === 0
      ? null
      : config.hero.imageIndex !== null &&
          config.hero.imageIndex >= 0 &&
          config.hero.imageIndex < photoCount
        ? config.hero.imageIndex
        : 0;

  const gallery =
    photoCount === 0
      ? []
      : Array.from(
          new Set(
            config.gallery.filter((idx) => idx >= 0 && idx < photoCount)
          )
        );
  if (photoCount > 0 && gallery.length === 0) {
    for (let i = 0; i < Math.min(photoCount, 6); i++) {
      gallery.push(i);
    }
  }

  const reviews =
    reviewCount === 0
      ? []
      : Array.from(
          new Set(
            config.reviews.filter((idx) => idx >= 0 && idx < reviewCount)
          )
        );
  if (reviewCount > 0 && reviews.length === 0) {
    for (let i = 0; i < Math.min(reviewCount, 3); i++) {
      reviews.push(i);
    }
  }

  // Validate primary CTA action against real place data
  let action = config.hero.primaryCta.action;
  let label = config.hero.primaryCta.label;
  if (action === "call" && !hasPhone) {
    action = hasWebsite ? "link" : "directions";
    label = hasWebsite ? "Visit website" : "Get directions";
  } else if (action === "link" && !hasWebsite) {
    action = hasPhone ? "call" : "directions";
    label = hasPhone ? "Call now" : "Get directions";
  } else if (action === "whatsapp" && !config.ownerInputs?.whatsappEnabled) {
    action = hasPhone ? "call" : "directions";
    label = hasPhone ? "Call now" : "Get directions";
  }

  // Normalize custom sections and keep only custom IDs that belong to them
  const seenCustom = new Set<string>();
  const customSections: CustomSection[] = [];
  for (const cs of config.customSections ?? []) {
    if (seenCustom.has(cs.id)) continue;
    seenCustom.add(cs.id);
    customSections.push({
      ...cs,
      ctaHref: sanitizeCustomHref(cs.ctaHref),
    });
  }

  // Ensure all known sections and custom sections exist in sectionsOrder once
  const seen = new Set<SectionId>();
  const sectionsOrder: SectionId[] = [];
  for (const s of config.sectionsOrder) {
    if (seen.has(s)) continue;
    if (isBuiltinSectionId(s) || seenCustom.has(s)) {
      seen.add(s);
      sectionsOrder.push(s);
    }
  }
  for (const s of DEFAULT_SECTIONS_ORDER) {
    if (!seen.has(s)) {
      seen.add(s);
      sectionsOrder.push(s);
    }
  }
  for (const cs of customSections) {
    if (!seen.has(cs.id)) {
      seen.add(cs.id);
      sectionsOrder.push(cs.id);
    }
  }

  const hiddenSections = config.hiddenSections.filter(
    (s) => isBuiltinSectionId(s) || seenCustom.has(s)
  );

  const category = categoryOverride ?? config.category;

  return {
    ...config,
    category,
    hero: {
      ...config.hero,
      primaryCta: { label, action },
      imageIndex: heroImageIndex,
    },
    highlights: validHighlights,
    gallery,
    reviews,
    sectionsOrder,
    hiddenSections,
    ...(customSections.length > 0 ? { customSections } : { customSections: undefined }),
  };
}
