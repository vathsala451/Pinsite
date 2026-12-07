import {
  CATEGORY_DEFAULT_THEME,
  type WebsiteConfig,
} from "../ai/schema.ts";
import { mapPlaceCategory } from "../places/category.ts";
import type { BusinessCategory } from "../places/types.ts";
import { TEMPLATE_IDS, type TemplateId } from "./ids.ts";
import { EXTRA_THEMES, type HeroStyle, type ThemeVariant } from "./themes.ts";

export type TemplateRadius = "none" | "sm" | "lg" | "pill";

export interface TemplatePalette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  footerBg: string;
  footerText: string;
}

export interface TemplateSpec {
  id: TemplateId;
  name: string;
  category: BusinessCategory;
  tagline: string;
  description: string;
  bestFor: string;
  mode: "light" | "dark";
  accent: string;
  swatches: string[];
  palette: TemplatePalette;
  /** CSS font-family values (next/font CSS variables with fallbacks) */
  fontHeading: string;
  fontBody: string;
  headingClass: string;
  radius: TemplateRadius;
  /** Words the template uses for the offerings page/section */
  offerings: { nav: string; eyebrow: string; heading: string; action: string };
  previewImage: string;
  sampleSlug: string;
  /** Hero layout; "default" uses the template's own hero. */
  heroStyle?: HeroStyle;
  /** Set on a resolved spec: which theme variant is applied. */
  themeId?: string;
  themeName?: string;
}

const BODY = "var(--font-inter), system-ui, sans-serif";

export const TEMPLATES: Record<TemplateId, TemplateSpec> = {
  "modern-cafe": {
    id: "modern-cafe",
    name: "Modern Cafe",
    category: "restaurant_cafe",
    tagline: "Warm, photo-led and easy to order from",
    description:
      "A sunlit editorial layout with a big photo hero, a menu board and a today's-hours strip.",
    bestFor: "Cafes, bakeries, restaurants",
    mode: "light",
    accent: "#C8643B",
    swatches: ["#C8643B", "#8A5A2B", "#3F6B4F", "#B8860B", "#231A14"],
    palette: {
      bg: "#FBF6EF",
      surface: "#FFFFFF",
      surfaceAlt: "#F3E9DC",
      text: "#231A14",
      muted: "#6B5A4E",
      border: "#E6D8C6",
      footerBg: "#231A14",
      footerText: "#FBF6EF",
    },
    fontHeading: "var(--font-fraunces), Georgia, serif",
    fontBody: BODY,
    headingClass: "font-semibold tracking-tight",
    radius: "lg",
    offerings: {
      nav: "Menu",
      eyebrow: "From the kitchen",
      heading: "The menu",
      action: "Call to order",
    },
    previewImage: "/examples/cafe-hero.jpg",
    sampleSlug: "modern-cafe",
  },
  "heritage-stay": {
    id: "heritage-stay",
    name: "Heritage Stay",
    category: "hotel_stay",
    tagline: "Quiet, classical and made for slow travel",
    description:
      "A calm, serif-led layout with a full-bleed hero, room cards and a plain enquiry panel.",
    bestFor: "Hotels, homestays, guesthouses, resorts",
    mode: "light",
    accent: "#8A6B3A",
    swatches: ["#8A6B3A", "#2F5D50", "#7A3E3E", "#3D4F66", "#243B33"],
    palette: {
      bg: "#F7F2E9",
      surface: "#FFFDF8",
      surfaceAlt: "#EDE4D3",
      text: "#2A2A22",
      muted: "#5E5A4C",
      border: "#D9CFB9",
      footerBg: "#243B33",
      footerText: "#F7F2E9",
    },
    fontHeading: "var(--font-cormorant), Georgia, serif",
    fontBody: BODY,
    headingClass: "font-medium",
    radius: "sm",
    offerings: {
      nav: "Rooms",
      eyebrow: "Accommodation",
      heading: "Rooms & stays",
      action: "Enquire to book",
    },
    previewImage: "/examples/hotel-hero.jpg",
    sampleSlug: "heritage-stay",
  },
  "atelier-beauty": {
    id: "atelier-beauty",
    name: "Atelier Beauty",
    category: "salon_spa",
    tagline: "Soft, editorial and quietly luxurious",
    description:
      "Arched imagery, italic serif headlines and a treatment list that reads like a menu card.",
    bestFor: "Salons, spas, barbers, beauty studios",
    mode: "light",
    accent: "#A8626E",
    swatches: ["#A8626E", "#B58D63", "#6F7F6A", "#7A5C7A", "#2B2224"],
    palette: {
      bg: "#FAF5F2",
      surface: "#FFFFFF",
      surfaceAlt: "#F1E4DF",
      text: "#2B2224",
      muted: "#6E5E60",
      border: "#E7D6D0",
      footerBg: "#2B2224",
      footerText: "#FAF5F2",
    },
    fontHeading: "var(--font-playfair), Georgia, serif",
    fontBody: BODY,
    headingClass: "font-normal italic",
    radius: "pill",
    offerings: {
      nav: "Treatments",
      eyebrow: "Treatment menu",
      heading: "Signature treatments",
      action: "Book by phone",
    },
    previewImage: "/examples/salon-hero.jpg",
    sampleSlug: "atelier-beauty",
  },
  "clearcare-clinic": {
    id: "clearcare-clinic",
    name: "ClearCare Clinic",
    category: "clinic",
    tagline: "Clean, calm and clear about how to reach you",
    description:
      "A bright, trustworthy layout with a prominent call panel, services grid and visiting hours.",
    bestFor: "Clinics, dentists, physios, diagnostics",
    mode: "light",
    accent: "#0E7C86",
    swatches: ["#0E7C86", "#2563A8", "#3D7A5A", "#5B4B9A", "#0B2B33"],
    palette: {
      bg: "#F5FAFB",
      surface: "#FFFFFF",
      surfaceAlt: "#E6F3F5",
      text: "#0B2B33",
      muted: "#46646C",
      border: "#D3E6EA",
      footerBg: "#0B2B33",
      footerText: "#F5FAFB",
    },
    fontHeading: "var(--font-plus-jakarta), system-ui, sans-serif",
    fontBody: BODY,
    headingClass: "font-bold tracking-tight",
    radius: "lg",
    offerings: {
      nav: "Services",
      eyebrow: "Care we provide",
      heading: "Our services",
      action: "Call the clinic",
    },
    previewImage: "/examples/clinic-hero.jpg",
    sampleSlug: "clearcare-clinic",
  },
  "iron-pulse": {
    id: "iron-pulse",
    name: "Iron Pulse",
    category: "gym",
    tagline: "Dark, loud and built for energy",
    description:
      "Condensed uppercase type, an electric accent and a live status strip using real hours and ratings.",
    bestFor: "Gyms, studios, martial arts, yoga",
    mode: "dark",
    accent: "#C6F432",
    swatches: ["#C6F432", "#FF6B2C", "#22D3EE", "#FF3B6B", "#FACC15"],
    palette: {
      bg: "#0B0D10",
      surface: "#14181D",
      surfaceAlt: "#1C2128",
      text: "#F5F7FA",
      muted: "#9AA4B2",
      border: "#29303A",
      footerBg: "#07080A",
      footerText: "#F5F7FA",
    },
    fontHeading: "var(--font-oswald), Impact, sans-serif",
    fontBody: BODY,
    headingClass: "font-bold uppercase tracking-wide",
    radius: "none",
    offerings: {
      nav: "Programs",
      eyebrow: "Train here",
      heading: "Programs & classes",
      action: "Call to join",
    },
    previewImage: "/examples/gym-hero.jpg",
    sampleSlug: "iron-pulse",
  },
  "fixit-pro": {
    id: "fixit-pro",
    name: "FixIt Pro",
    category: "home_services",
    tagline: "Direct, practical and built to get the call",
    description:
      "A call-first layout with a sticky phone bar, service checklist and work gallery.",
    bestFor: "Plumbers, electricians, repair, cleaning, movers",
    mode: "light",
    accent: "#F59E0B",
    swatches: ["#F59E0B", "#E4572E", "#2F855A", "#2B6CB0", "#14213D"],
    palette: {
      bg: "#F4F5F7",
      surface: "#FFFFFF",
      surfaceAlt: "#FFF4DC",
      text: "#14213D",
      muted: "#4A5568",
      border: "#D9DEE6",
      footerBg: "#14213D",
      footerText: "#F4F5F7",
    },
    fontHeading: "var(--font-manrope), system-ui, sans-serif",
    fontBody: BODY,
    headingClass: "font-extrabold tracking-tight",
    radius: "sm",
    offerings: {
      nav: "Services",
      eyebrow: "What we fix",
      heading: "Services",
      action: "Call for a quote",
    },
    previewImage: "/examples/home-services-hero.jpg",
    sampleSlug: "fixit-pro",
  },
  "curate-store": {
    id: "curate-store",
    name: "Curate Store",
    category: "retail",
    tagline: "Gallery-style and product-first",
    description:
      "A monochrome grid with oversized product imagery, a collection index and store-visit details.",
    bestFor: "Boutiques, gift shops, bookstores, lifestyle stores",
    mode: "light",
    accent: "#2F4F3E",
    swatches: ["#2F4F3E", "#8C3B2E", "#1F2A44", "#7A6A3A", "#161616"],
    palette: {
      bg: "#F6F4F0",
      surface: "#FFFFFF",
      surfaceAlt: "#ECE8E1",
      text: "#161616",
      muted: "#5C5A55",
      border: "#DDD8CF",
      footerBg: "#161616",
      footerText: "#F6F4F0",
    },
    fontHeading: "var(--font-space-grotesk), system-ui, sans-serif",
    fontBody: BODY,
    headingClass: "font-medium tracking-tight",
    radius: "none",
    offerings: {
      nav: "Collection",
      eyebrow: "In store",
      heading: "The collection",
      action: "Call the store",
    },
    previewImage: "/examples/restaurant-coffee.jpg",
    sampleSlug: "curate-store",
  },
  "meridian-firm": {
    id: "meridian-firm",
    name: "Meridian Firm",
    category: "generic",
    tagline: "Formal, measured and credible",
    description:
      "A navy-and-serif professional layout with a practice-areas index and a clear contact column.",
    bestFor: "Law, accounting, consulting, architecture, agencies",
    mode: "light",
    accent: "#1F3A5F",
    swatches: ["#1F3A5F", "#7A5C1E", "#2F5D50", "#5A2E4E", "#0E1A2B"],
    palette: {
      bg: "#F8F9FB",
      surface: "#FFFFFF",
      surfaceAlt: "#EBEFF5",
      text: "#0E1A2B",
      muted: "#4B5870",
      border: "#D5DCE6",
      footerBg: "#0E1A2B",
      footerText: "#F8F9FB",
    },
    fontHeading: "var(--font-baskerville), Georgia, serif",
    fontBody: BODY,
    headingClass: "font-normal",
    radius: "sm",
    offerings: {
      nav: "Practice",
      eyebrow: "Areas of work",
      heading: "What we do",
      action: "Call the office",
    },
    previewImage: "/examples/hotel-arcade.jpg",
    sampleSlug: "meridian-firm",
  },
  "local-pro": {
    id: "local-pro",
    name: "Local Pro",
    category: "generic",
    tagline: "Friendly, flexible and works for any business",
    description:
      "A versatile rounded layout with a hero card, highlight chips and simple sections that fit any local business.",
    bestFor: "Any local business",
    mode: "light",
    accent: "#E4572E",
    swatches: ["#E4572E", "#0F766E", "#6D4AFF", "#B45309", "#1B1B1F"],
    palette: {
      bg: "#FFFBF7",
      surface: "#FFFFFF",
      surfaceAlt: "#FFF0E6",
      text: "#1B1B1F",
      muted: "#5E5A66",
      border: "#F0E2D6",
      footerBg: "#1B1B1F",
      footerText: "#FFFBF7",
    },
    fontHeading: "var(--font-plus-jakarta), system-ui, sans-serif",
    fontBody: BODY,
    headingClass: "font-bold tracking-tight",
    radius: "lg",
    offerings: {
      nav: "Services",
      eyebrow: "What we offer",
      heading: "What we offer",
      action: "Get in touch",
    },
    previewImage: "/examples/restaurant-hero.jpg",
    sampleSlug: "local-pro",
  },
};

export const TEMPLATE_LIST: TemplateSpec[] = TEMPLATE_IDS.map(
  (id) => TEMPLATES[id]
);

export function getTemplate(id: string | undefined | null): TemplateSpec | null {
  if (!id) return null;
  return (TEMPLATES as Record<string, TemplateSpec>)[id] ?? null;
}

/** Applies a template (and optionally one of its themes) to a config. */
export function applyTemplate(
  config: WebsiteConfig,
  id: TemplateId,
  themeId?: string | null
): WebsiteConfig {
  const spec = resolveSpec(id, themeId);
  const { themeVariant: _old, ...rest } = config;
  void _old;
  return {
    ...rest,
    template: id,
    ...(spec.themeId && spec.themeId !== DEFAULT_THEME_ID ? { themeVariant: spec.themeId } : {}),
    category: spec.category,
    theme: {
      ...config.theme,
      accent: spec.accent,
      mode: spec.mode,
    },
  };
}

/**
 * Goes back to the classic category layout. Templates overwrite the category,
 * so it is re-detected from the Google place types when a place is given.
 */
export function clearTemplate(
  config: WebsiteConfig,
  place?: { primaryType?: string; types?: string[] } | null
): WebsiteConfig {
  const { template: _template, themeVariant: _tv, ...rest } = config;
  void _template;
  void _tv;
  const hasTypes = Boolean(place?.primaryType) || Boolean(place?.types?.length);
  const category: BusinessCategory =
    _template && hasTypes
      ? mapPlaceCategory(place?.primaryType, place?.types)
      : config.category;
  return { ...rest, category, theme: { ...CATEGORY_DEFAULT_THEME[category] } };
}

export const DEFAULT_THEME_ID = "default";

/** The five themes of a template: its own look first, then four alternatives. */
export function getThemes(id: TemplateId): ThemeVariant[] {
  const base = TEMPLATES[id];
  const own: ThemeVariant = {
    id: DEFAULT_THEME_ID,
    name: base.name,
    description: base.tagline,
    mode: base.mode,
    accent: base.accent,
    palette: base.palette,
    fontHeading: base.fontHeading,
    headingClass: base.headingClass,
    radius: base.radius,
    heroStyle: "default",
  };
  return [own, ...EXTRA_THEMES[id]];
}

/** The template spec with a theme variant merged in (unknown ids fall back to default). */
export function resolveSpec(id: TemplateId, themeId?: string | null): TemplateSpec {
  const base = TEMPLATES[id];
  const t = themeId ? EXTRA_THEMES[id].find((x) => x.id === themeId) : undefined;
  if (!t) return { ...base, heroStyle: "default", themeId: DEFAULT_THEME_ID, themeName: base.name };
  return {
    ...base,
    mode: t.mode,
    accent: t.accent,
    palette: t.palette,
    fontHeading: t.fontHeading,
    headingClass: t.headingClass,
    radius: t.radius,
    heroStyle: t.heroStyle,
    swatches: [t.accent, t.palette.text, t.palette.surfaceAlt, t.palette.bg, t.palette.footerBg],
    themeId: t.id,
    themeName: t.name,
  };
}

/** Every theme of every template, flattened (used for the 45-theme catalogue). */
export function allThemes(): Array<{ templateId: TemplateId; category: BusinessCategory; theme: ThemeVariant }> {
  return TEMPLATE_IDS.flatMap((tid) =>
    getThemes(tid).map((theme) => ({ templateId: tid, category: TEMPLATES[tid].category, theme }))
  );
}

/** The template that belongs to a business category (Local Pro for the rest). */
export function templateForCategory(category: BusinessCategory): TemplateId {
  return TEMPLATE_IDS.find((id) => TEMPLATES[id].category === category) ?? "local-pro";
}
