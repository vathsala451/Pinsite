import type { SectionId, WebsiteConfig } from "@/lib/ai/schema";
import { resolveSpec, type TemplateSpec } from "@/lib/templates/registry";
import { resolveCopy, type CopyDefaults } from "@/lib/site/copy";
import type { PlaceDetails } from "@/lib/places/types";
import {
  computeOpenNow,
  groupOpeningHours,
  type GroupedHoursRow,
} from "@/lib/site/hours";
import {
  buildDirectionsUrl,
  buildGalleryEntries,
  getContrastText,
  getPhotoUrl,
  getVisibleRestaurantPages,
  type GalleryEntry,
  type RestaurantPage,
} from "../restaurant/types";

export interface ServiceView {
  index: number;
  name: string;
  description?: string;
  photoUrl: string | null;
}

export interface ReviewView {
  idx: number;
  author: string;
  authorUri?: string;
  when?: string;
  rating?: number;
  text: string;
}

export interface TemplateData {
  place: PlaceDetails;
  config: WebsiteConfig;
  spec: TemplateSpec;
  accent: string;
  onAccent: string;
  name: string;
  typeLabel: string;
  /** Small label above the hero headline (owner-editable). */
  heroEyebrow: string;
  /** Owner-edited text for a section merged over the given defaults. */
  t: (id: string, defaults?: CopyDefaults) => CopyDefaults;
  address: string;
  phone: string;
  telHref: string | null;
  directionsUrl: string;
  websiteUri?: string;
  whatsappHref: string | null;
  emailHref: string | null;
  openNow: boolean | null;
  hours: GroupedHoursRow[];
  todayLine: string | null;
  heroUrl: string | null;
  aboutUrl: string | null;
  gallery: GalleryEntry[];
  reviews: ReviewView[];
  services: ServiceView[];
  rating?: number;
  ratingCount?: number;
  pages: RestaurantPage[];
  primaryCta: { label: string; href: string; external: boolean };
  basePath?: string;
  previewQuery?: boolean;
  onNavigatePage?: (page: RestaurantPage) => void;
  onSelectSection?: (id: SectionId) => void;
  onUploadGalleryClick?: () => void;
}

export interface BuildTemplateDataInput {
  place: PlaceDetails;
  config: WebsiteConfig;
  sampleImageUrls?: string[];
  basePath?: string;
  previewQuery?: boolean;
  onNavigatePage?: (page: RestaurantPage) => void;
  onSelectSection?: (id: SectionId) => void;
  onUploadGalleryClick?: () => void;
}

export function buildTemplateData(input: BuildTemplateDataInput): TemplateData {
  const { place, config, sampleImageUrls } = input;
  const spec = resolveSpec(config.template!, config.themeVariant);
  const accent = config.theme.accent || spec.accent;

  const phone =
    place.nationalPhoneNumber || place.internationalPhoneNumber || "";
  const telHref = phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : null;
  const directionsUrl = buildDirectionsUrl(place);
  const owner = config.ownerInputs;
  const waDigits = (owner?.whatsappNumber || "").replace(/[^\d]/g, "");
  const whatsappHref =
    owner?.whatsappEnabled && waDigits ? `https://wa.me/${waDigits}` : null;
  const email = owner?.email?.trim();
  const emailHref = email ? `mailto:${email}` : null;

  const photos = place.photos ?? [];
  const uploaded = owner?.uploadedPhotos ?? [];
  const heroIdx = config.hero.imageIndex ?? 0;
  const googleHero =
    photos.length > 0 ? getPhotoUrl(photos[heroIdx], undefined, heroIdx, 1600) : null;
  const sampleHero = sampleImageUrls?.[heroIdx] ?? sampleImageUrls?.[0] ?? null;
  const heroUrl = owner?.heroPhotoRemoved
    ? null
    : owner?.heroPhotoUrl || googleHero || uploaded[0]?.url || sampleHero || null;

  const gallery = buildGalleryEntries(place, config, sampleImageUrls);
  const aboutUrl = owner?.aboutPhotoRemoved
    ? null
    : owner?.aboutPhotoUrl ||
      gallery.find((g) => g.url !== heroUrl)?.url ||
      heroUrl ||
      null;

  const reviews: ReviewView[] = (place.reviews ?? [])
    .map((r, idx) => ({ r, idx }))
    .filter(({ r, idx }) => {
      const t = r.text?.text || r.originalText?.text || "";
      return Boolean(t.trim()) && config.reviews.includes(idx);
    })
    .map(({ r, idx }) => ({
      idx,
      author: r.authorAttribution?.displayName || "Google user",
      authorUri: r.authorAttribution?.uri,
      when: r.relativePublishTimeDescription,
      rating: r.rating,
      text: (r.text?.text || r.originalText?.text || "").trim(),
    }));

  const services: ServiceView[] = config.services.map((s, index) => ({
    index,
    name: s.name,
    description: s.description,
    photoUrl: s.photoUrl || null,
  }));

  const hours = groupOpeningHours(place.regularOpeningHours);
  const wd = place.regularOpeningHours?.weekdayDescriptions;
  const todayRaw = Array.isArray(wd) ? wd[(new Date().getDay() + 6) % 7] : null;
  const todayLine = todayRaw ? todayRaw.slice(todayRaw.indexOf(":") + 1).trim() : null;

  const action = config.hero.primaryCta.action;
  const primaryCta =
    action === "call" && telHref
      ? { label: config.hero.primaryCta.label, href: telHref, external: false }
      : action === "link" && place.websiteUri
        ? { label: config.hero.primaryCta.label, href: place.websiteUri, external: true }
        : action === "whatsapp" && whatsappHref
          ? { label: config.hero.primaryCta.label, href: whatsappHref, external: true }
          : telHref
            ? { label: "Call now", href: telHref, external: false }
            : { label: "Get directions", href: directionsUrl, external: true };

  return {
    place,
    config,
    spec,
    accent,
    onAccent: getContrastText(accent),
    name: place.displayName?.text || "Your business",
    typeLabel: place.primaryTypeDisplayName?.text || "",
    heroEyebrow:
      resolveCopy(config.copy, "hero", { eyebrow: place.primaryTypeDisplayName?.text || "" }).eyebrow ?? "",
    t: (id, defaults) => resolveCopy(config.copy, id, defaults),
    address: place.formattedAddress || place.shortFormattedAddress || "",
    phone,
    telHref,
    directionsUrl,
    websiteUri: place.websiteUri,
    whatsappHref,
    emailHref,
    openNow: computeOpenNow(place.regularOpeningHours),
    hours,
    todayLine,
    heroUrl,
    aboutUrl,
    gallery,
    reviews,
    services,
    rating: place.rating,
    ratingCount: place.userRatingCount,
    pages: getVisibleRestaurantPages(config, gallery.length, reviews.length),
    primaryCta,
    basePath: input.basePath,
    previewQuery: input.previewQuery,
    onNavigatePage: input.onNavigatePage,
    onSelectSection: input.onSelectSection,
    onUploadGalleryClick: input.onUploadGalleryClick,
  };
}
