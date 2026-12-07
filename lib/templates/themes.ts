import type { TemplateId } from "./ids.ts";
import type { TemplatePalette, TemplateRadius } from "./registry.ts";

/** How the home page hero is laid out. "default" keeps the template's own hero. */
export type HeroStyle = "default" | "overlay" | "centered" | "split";

export interface ThemeVariant {
  id: string;
  name: string;
  description: string;
  mode: "light" | "dark";
  accent: string;
  palette: TemplatePalette;
  fontHeading: string;
  headingClass: string;
  radius: TemplateRadius;
  heroStyle: HeroStyle;
}

// ---- colour helpers -------------------------------------------------------
function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** Linear blend: t=0 → a, t=1 → b. */
export function mix(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  const c = x.map((v, i) => Math.round(v + ((y[i] ?? v) - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

/** Builds a full palette from three anchor colours so every theme stays coherent. */
export function buildPalette(
  bg: string,
  text: string,
  mode: "light" | "dark",
  footer?: string
): TemplatePalette {
  if (mode === "dark") {
    return {
      bg,
      surface: mix(bg, "#FFFFFF", 0.07),
      surfaceAlt: mix(bg, "#FFFFFF", 0.035),
      text,
      muted: mix(text, bg, 0.42),
      border: mix(bg, "#FFFFFF", 0.14),
      footerBg: footer ?? mix(bg, "#000000", 0.4),
      footerText: text,
    };
  }
  return {
    bg,
    surface: mix(bg, "#FFFFFF", 0.7),
    surfaceAlt: mix(bg, text, 0.06),
    text,
    muted: mix(text, bg, 0.4),
    border: mix(bg, text, 0.15),
    footerBg: footer ?? mix(text, "#000000", 0.25),
    footerText: bg,
  };
}

const F = {
  fraunces: "var(--font-fraunces), Georgia, serif",
  playfair: "var(--font-playfair), Georgia, serif",
  cormorant: "var(--font-cormorant), Georgia, serif",
  baskerville: "var(--font-baskerville), Georgia, serif",
  oswald: "var(--font-oswald), Impact, system-ui, sans-serif",
  jakarta: "var(--font-plus-jakarta), system-ui, sans-serif",
  manrope: "var(--font-manrope), system-ui, sans-serif",
  grotesk: "var(--font-space-grotesk), system-ui, sans-serif",
  inter: "var(--font-inter), system-ui, sans-serif",
} as const;

type FontKey = keyof typeof F;

function theme(
  id: string,
  name: string,
  description: string,
  mode: "light" | "dark",
  c: { bg: string; text: string; accent: string; footer?: string },
  font: FontKey,
  headingClass: string,
  radius: TemplateRadius,
  heroStyle: HeroStyle
): ThemeVariant {
  return {
    id,
    name,
    description,
    mode,
    accent: c.accent,
    palette: buildPalette(c.bg, c.text, mode, c.footer),
    fontHeading: F[font],
    headingClass,
    radius,
    heroStyle,
  };
}

const SEMI = "font-semibold tracking-tight";
const MED = "font-medium tracking-tight";
const BOLD_UP = "font-bold uppercase tracking-wide";

/**
 * Four alternative themes per template. The template's own look is theme
 * "default" (added by the registry), so each category offers five in total.
 */
export const EXTRA_THEMES: Record<TemplateId, ThemeVariant[]> = {
  // ---- Cafes & restaurants ----------------------------------------------
  "modern-cafe": [
    theme("bistro-noir", "Bistro Noir", "Moody, candle-lit dark bistro with a full-bleed photo.", "dark",
      { bg: "#17120F", text: "#F5EBDD", accent: "#E0A458" }, "playfair", SEMI, "sm", "overlay"),
    theme("bakehouse", "Bakehouse", "Soft pink-and-cream bakery with a friendly, rounded feel.", "light",
      { bg: "#FFF4F0", text: "#4A2C2A", accent: "#D9728A" }, "fraunces", MED, "pill", "centered"),
    theme("roastery", "Roastery", "Industrial coffee roaster: concrete greys, copper accent.", "light",
      { bg: "#EEECE8", text: "#1E1E1E", accent: "#B4531C" }, "grotesk", "font-bold uppercase tracking-tight", "none", "split"),
    theme("garden-terrace", "Garden Terrace", "Fresh greens for patio cafes and garden restaurants.", "light",
      { bg: "#F4F7F0", text: "#1F2E22", accent: "#3F7D4E" }, "cormorant", SEMI, "lg", "overlay"),
  ],
  // ---- Hotels & stays ----------------------------------------------------
  "heritage-stay": [
    theme("beach-resort", "Beachfront Resort", "Sea-glass teal and sand for coastal resorts.", "light",
      { bg: "#F2F9FA", text: "#0F3B47", accent: "#1B8A9A" }, "jakarta", SEMI, "lg", "overlay"),
    theme("boutique-noir", "Boutique Noir", "Dark, gold-trimmed luxury for boutique hotels.", "dark",
      { bg: "#121212", text: "#EFE6D2", accent: "#C9A24B" }, "cormorant", "font-medium tracking-wide", "none", "centered"),
    theme("hill-retreat", "Hill Retreat", "Forest greens for hill stations, lodges and homestays.", "light",
      { bg: "#F1F3EC", text: "#26301F", accent: "#5E7D45" }, "baskerville", "font-medium tracking-tight", "sm", "overlay"),
    theme("urban-stay", "Urban Stay", "Crisp, modern city-hotel look with a bold blue accent.", "light",
      { bg: "#F5F6F8", text: "#151A23", accent: "#2F5BEA" }, "grotesk", SEMI, "lg", "split"),
  ],
  // ---- Salons & spas -----------------------------------------------------
  "atelier-beauty": [
    theme("rose-studio", "Rose Studio", "Blush pink and italic serif for beauty studios.", "light",
      { bg: "#FDF1F3", text: "#4B2230", accent: "#C2557A" }, "playfair", "italic font-normal", "pill", "split"),
    theme("barber-club", "Barber Club", "Dark leather-and-brass look for barbers and grooming.", "dark",
      { bg: "#14110F", text: "#EDE4D6", accent: "#C58B3C" }, "oswald", BOLD_UP, "none", "overlay"),
    theme("wellness-spa", "Wellness Spa", "Calm sage tones for spas and wellness centres.", "light",
      { bg: "#F1F5F1", text: "#24342C", accent: "#6A9A83" }, "cormorant", "font-medium tracking-tight", "lg", "centered"),
    theme("glam-bold", "Glam Bold", "Confident violet for makeup, nails and trend-led salons.", "light",
      { bg: "#FAF5FF", text: "#2A1245", accent: "#8B3FD1" }, "jakarta", "font-bold tracking-tight", "lg", "split"),
  ],
  // ---- Clinics -----------------------------------------------------------
  "clearcare-clinic": [
    theme("dental-bright", "Dental Bright", "Fresh, bright blue for dental and skin clinics.", "light",
      { bg: "#F4FAFD", text: "#0B2C3D", accent: "#1190CB" }, "jakarta", SEMI, "pill", "split"),
    theme("family-health", "Family Health", "Warm and welcoming for family doctors and paediatrics.", "light",
      { bg: "#FFF8F1", text: "#3A2A1E", accent: "#E07B39" }, "fraunces", SEMI, "lg", "centered"),
    theme("specialist-navy", "Specialist Navy", "Serious, trustworthy navy for specialists and hospitals.", "light",
      { bg: "#F5F7FA", text: "#10223F", accent: "#1E3A8A" }, "manrope", SEMI, "sm", "overlay"),
    theme("wellness-green", "Wellness Green", "Gentle green for physio, ayurveda and holistic care.", "light",
      { bg: "#F2F8F3", text: "#1B3326", accent: "#2E8B57" }, "playfair", "font-medium tracking-tight", "lg", "split"),
  ],
  // ---- Gyms & fitness ----------------------------------------------------
  "iron-pulse": [
    theme("yoga-flow", "Yoga Flow", "Light, airy and calm for yoga and pilates studios.", "light",
      { bg: "#F6F3EE", text: "#2D2A26", accent: "#A0785A" }, "cormorant", "font-medium tracking-tight", "pill", "centered"),
    theme("crossfit-red", "CrossFit Red", "Aggressive black and red for CrossFit and strength boxes.", "dark",
      { bg: "#0B0B0C", text: "#F4F4F5", accent: "#E5322D" }, "oswald", BOLD_UP, "none", "overlay"),
    theme("boxing-club", "Boxing Club", "Gritty amber on charcoal for boxing and martial arts.", "dark",
      { bg: "#15110E", text: "#F3E9DC", accent: "#D9A441" }, "oswald", BOLD_UP, "sm", "split"),
    theme("studio-fit", "Studio Fit", "Bright, modern violet for boutique fitness studios.", "light",
      { bg: "#F7F7FB", text: "#16162B", accent: "#6C4DF6" }, "grotesk", "font-bold tracking-tight", "lg", "split"),
  ],
  // ---- Home services -----------------------------------------------------
  "fixit-pro": [
    theme("sparky-yellow", "Sparky Yellow", "Safety yellow for electricians and handymen.", "light",
      { bg: "#FFFBEB", text: "#1C1917", accent: "#F5B301" }, "jakarta", "font-bold tracking-tight", "sm", "split"),
    theme("plumb-blue", "Plumb Blue", "Clean water blue for plumbers and AC repair.", "light",
      { bg: "#F0F7FF", text: "#0B2545", accent: "#1D70D8" }, "manrope", SEMI, "lg", "overlay"),
    theme("green-clean", "Green Clean", "Fresh green for cleaning, pest control and gardening.", "light",
      { bg: "#F2FAF4", text: "#123524", accent: "#2FA05A" }, "jakarta", SEMI, "pill", "centered"),
    theme("craft-wood", "Craft Wood", "Warm timber tones for carpenters, painters and interiors.", "light",
      { bg: "#F8F2EA", text: "#2B1D12", accent: "#A5622A" }, "baskerville", SEMI, "sm", "overlay"),
  ],
  // ---- Retail ------------------------------------------------------------
  "curate-store": [
    theme("boutique-bloom", "Boutique Bloom", "Soft rose and serif for fashion and gift boutiques.", "light",
      { bg: "#FFF6F7", text: "#3B2230", accent: "#D1668A" }, "playfair", "font-normal tracking-tight", "lg", "split"),
    theme("street-mono", "Street Mono", "Black-and-white streetwear look with sharp corners.", "light",
      { bg: "#F2F2F2", text: "#0A0A0A", accent: "#111111" }, "grotesk", "font-bold uppercase tracking-tight", "none", "centered"),
    theme("gift-pastel", "Gift Pastel", "Playful mint and coral for gifts, toys and stationery.", "light",
      { bg: "#F1FAF7", text: "#20443B", accent: "#F08A5D" }, "manrope", SEMI, "pill", "split"),
    theme("heritage-craft", "Heritage Craft", "Earthy browns for handloom, crafts and antiques.", "light",
      { bg: "#F6EFE4", text: "#3A2A1A", accent: "#8C4A2F" }, "baskerville", SEMI, "sm", "overlay"),
  ],
  // ---- Professional firms ------------------------------------------------
  "meridian-firm": [
    theme("counsel-burgundy", "Counsel Burgundy", "Formal burgundy for lawyers and notaries.", "light",
      { bg: "#FAF6F4", text: "#2A1218", accent: "#7A1F36" }, "baskerville", SEMI, "none", "centered"),
    theme("studio-slate", "Studio Slate", "Minimal slate grey for architects and design studios.", "light",
      { bg: "#F4F5F6", text: "#1C2127", accent: "#475569" }, "grotesk", MED, "sm", "split"),
    theme("finance-green", "Finance Green", "Steady green for CAs, accountants and advisors.", "light",
      { bg: "#F3F7F4", text: "#11281C", accent: "#1F6B45" }, "manrope", SEMI, "sm", "overlay"),
    theme("advisor-warm", "Advisor Warm", "Warm gold-and-cream for consultants and coaches.", "light",
      { bg: "#FBF7F0", text: "#2D2418", accent: "#B5832D" }, "cormorant", SEMI, "lg", "centered"),
  ],
  // ---- Any other local business -----------------------------------------
  "local-pro": [
    theme("neighbourhood-teal", "Neighbourhood Teal", "Friendly teal for everyday local shops and services.", "light",
      { bg: "#F2FAF9", text: "#123B3A", accent: "#0F9D93" }, "jakarta", SEMI, "pill", "split"),
    theme("bold-orange", "Bold Orange", "High-energy orange that stands out on a phone screen.", "light",
      { bg: "#FFF8F2", text: "#2B1A10", accent: "#EA580C" }, "manrope", "font-bold tracking-tight", "lg", "overlay"),
    theme("classic-ink", "Classic Ink", "Understated ink-blue with a traditional serif.", "light",
      { bg: "#F7F6F2", text: "#1A1A1A", accent: "#1F3A5F" }, "baskerville", SEMI, "sm", "centered"),
    theme("night-market", "Night Market", "Dark violet for late-night food, bars and events.", "dark",
      { bg: "#14121C", text: "#F1ECF9", accent: "#A78BFA" }, "grotesk", SEMI, "lg", "split"),
  ],
};
