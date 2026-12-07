import type { WebsiteConfig } from "@/lib/ai/schema";
import type { BusinessCategory } from "@/lib/places/types";

export interface CategoryThemeSpec {
  id: BusinessCategory;
  label: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  defaultAccent: string;
  mode: "light" | "dark";
  footerBg: string;
  footerText: string;
  swatches: string[];
}

export const CATEGORY_THEMES: Record<BusinessCategory, CategoryThemeSpec> = {
  restaurant_cafe: {
    id: "restaurant_cafe",
    label: "Cafe & Restaurant",
    bg: "#F8F1E7",
    surface: "#FFFFFF",
    surfaceAlt: "#F2EAE0",
    text: "#1D1B1B",
    textMuted: "#4E4541",
    border: "#E8DDD0",
    defaultAccent: "#F28C28",
    mode: "light",
    footerBg: "#1E1410",
    footerText: "#F8F1E7",
    swatches: ["#F28C28", "#C8643B", "#914D00", "#0F766E", "#241915"],
  },
  hotel_stay: {
    id: "hotel_stay",
    label: "Hotel & Stay",
    bg: "#FAF7F2",
    surface: "#FFFFFF",
    surfaceAlt: "#F1ECE2",
    text: "#1F3D36",
    textMuted: "#475569",
    border: "#DFD7C8",
    defaultAccent: "#B08D57",
    mode: "light",
    footerBg: "#1F3D36",
    footerText: "#FAF7F2",
    swatches: ["#B08D57", "#1F3D36", "#0F766E", "#7C5E3C", "#2C3E50"],
  },
  salon_spa: {
    id: "salon_spa",
    label: "Salon & Spa",
    bg: "#FBF7F5",
    surface: "#FFFFFF",
    surfaceAlt: "#F4EBE6",
    text: "#262322",
    textMuted: "#5D534F",
    border: "#E8DDD6",
    defaultAccent: "#B58D63",
    mode: "light",
    footerBg: "#262322",
    footerText: "#FBF7F5",
    swatches: ["#B58D63", "#9D5C63", "#0F766E", "#5F6F65", "#262322"],
  },
  clinic: {
    id: "clinic",
    label: "Clinic & Healthcare",
    bg: "#F7F9FB",
    surface: "#FFFFFF",
    surfaceAlt: "#F0FDFA",
    text: "#0F172A",
    textMuted: "#475569",
    border: "#E2E8F0",
    defaultAccent: "#0F766E",
    mode: "light",
    footerBg: "#0F172A",
    footerText: "#F8FAFC",
    swatches: ["#0F766E", "#0369A1", "#1E3A8A", "#0D9488", "#0F172A"],
  },
  gym: {
    id: "gym",
    label: "Gym & Fitness",
    bg: "#0F1115",
    surface: "#181C22",
    surfaceAlt: "#222730",
    text: "#F8FAFC",
    textMuted: "#94A3B8",
    border: "#2D333F",
    defaultAccent: "#A3E635",
    mode: "dark",
    footerBg: "#090B0E",
    footerText: "#F8FAFC",
    swatches: ["#A3E635", "#F97316", "#22D3EE", "#E11D48", "#FACC15"],
  },
  home_services: {
    id: "home_services",
    label: "Home Services",
    bg: "#F7F9FB",
    surface: "#FFFFFF",
    surfaceAlt: "#F2F4F6",
    text: "#0F172A",
    textMuted: "#475569",
    border: "#E2E8F0",
    defaultAccent: "#0F766E",
    mode: "light",
    footerBg: "#0F172A",
    footerText: "#F8FAFC",
    swatches: ["#0F766E", "#B45309", "#1D4ED8", "#334155", "#0F172A"],
  },
  retail: {
    id: "retail",
    label: "Retail & Store",
    bg: "#F7F9FB",
    surface: "#FFFFFF",
    surfaceAlt: "#F2F4F6",
    text: "#0F172A",
    textMuted: "#475569",
    border: "#E2E8F0",
    defaultAccent: "#0F766E",
    mode: "light",
    footerBg: "#0F172A",
    footerText: "#F8FAFC",
    swatches: ["#0F766E", "#9A3412", "#4338CA", "#334155", "#0F172A"],
  },
  generic: {
    id: "generic",
    label: "Local Business",
    bg: "#F7F9FB",
    surface: "#FFFFFF",
    surfaceAlt: "#F2F4F6",
    text: "#0F172A",
    textMuted: "#475569",
    border: "#E2E8F0",
    defaultAccent: "#0F766E",
    mode: "light",
    footerBg: "#0F172A",
    footerText: "#F8FAFC",
    swatches: ["#0F766E", "#B08D57", "#C8643B", "#334155", "#0F172A"],
  },
};

export function getFontPairClass(fontPair: WebsiteConfig["theme"]["fontPair"]): {
  heading: string;
  body: string;
} {
  switch (fontPair) {
    case "editorial_serif":
      return {
        heading: "font-[family-name:var(--font-fraunces)]",
        body: "font-[family-name:var(--font-inter)]",
      };
    case "classic_serif":
      return {
        heading: "font-[family-name:var(--font-cormorant)]",
        body: "font-[family-name:var(--font-inter)]",
      };
    case "bold_condensed":
      return {
        heading: "font-[family-name:var(--font-oswald)] uppercase tracking-wide",
        body: "font-[family-name:var(--font-inter)]",
      };
    case "modern_sans":
    default:
      return {
        heading: "font-[family-name:var(--font-plus-jakarta)]",
        body: "font-[family-name:var(--font-inter)]",
      };
  }
}
