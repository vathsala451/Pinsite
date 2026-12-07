import type { WebsiteConfig } from "@/lib/ai/schema";
import type { PlaceDetails, PlacePhoto, PlaceReview } from "@/lib/places/types";

export type RestaurantPage =
  | "home"
  | "menu"
  | "gallery"
  | "reviews"
  | "about"
  | "contact";

export const RESTAURANT_PAGE_LABELS: Record<RestaurantPage, string> = {
  home: "Home",
  menu: "Menu",
  gallery: "Gallery",
  reviews: "Reviews",
  about: "About",
  contact: "Contact",
};

export interface GalleryEntry {
  idx: number;
  url: string;
  caption?: string;
  attribution?: { displayName?: string; uri?: string; photoUri?: string };
}

export interface ReviewEntry {
  idx: number;
  r: PlaceReview;
}

export function getPhotoUrl(
  photo: PlacePhoto | undefined,
  sampleUrls?: string[],
  idx?: number,
  maxWidthPx = 1200
): string | null {
  if (photo?.name) {
    return `/api/photo?name=${encodeURIComponent(photo.name)}&maxWidthPx=${maxWidthPx}`;
  }
  if (sampleUrls && typeof idx === "number" && sampleUrls[idx]) {
    return sampleUrls[idx];
  }
  return null;
}

export function buildDirectionsUrl(place: PlaceDetails): string {
  if (place.googleMapsUri) return place.googleMapsUri;
  if (place.location) {
    return `https://www.google.com/maps/search/?api=1&query=${place.location.latitude},${place.location.longitude}`;
  }
  const q = [place.displayName?.text, place.formattedAddress]
    .filter(Boolean)
    .join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function buildEmbedMapUrl(place: PlaceDetails): string {
  if (place.location) {
    return `https://maps.google.com/maps?q=${place.location.latitude},${place.location.longitude}&z=16&output=embed`;
  }
  const q = [place.displayName?.text, place.formattedAddress]
    .filter(Boolean)
    .join(" ");
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
}

export function getContrastText(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#FFFFFF";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.58 ? "#1E1410" : "#FFFFFF";
}

export function buildGalleryEntries(
  place: PlaceDetails,
  config: WebsiteConfig,
  sampleImageUrls?: string[]
): GalleryEntry[] {
  const photos = place.photos ?? [];
  const uploadedPhotos = config.ownerInputs?.uploadedPhotos ?? [];

  const googleGallery: GalleryEntry[] = config.gallery
    .map((i) => ({
      idx: i,
      url: getPhotoUrl(photos[i], undefined, i, 1200) || "",
      attribution: photos[i]?.authorAttributions?.[0],
    }))
    .filter((g) => Boolean(g.url));

  const uploadedGallery: GalleryEntry[] = uploadedPhotos.map((u, idx) => ({
    idx: 100 + idx,
    url: u.url,
    caption: u.caption,
  }));

  const sampleGallery: GalleryEntry[] =
    photos.length === 0 && uploadedPhotos.length === 0
      ? (sampleImageUrls ?? []).map((url, idx) => ({
          idx,
          url,
        }))
      : [];

  return [...googleGallery, ...uploadedGallery, ...sampleGallery];
}

export function getVisibleRestaurantPages(
  config: WebsiteConfig,
  galleryCount: number,
  reviewsCount: number
): RestaurantPage[] {
  const pages: RestaurantPage[] = ["home"];
  if (config.services.length > 0) pages.push("menu");
  if (galleryCount > 0) pages.push("gallery");
  if (reviewsCount > 0) pages.push("reviews");
  pages.push("about", "contact");
  return pages;
}

export function parseRestaurantPage(raw?: string): RestaurantPage | null {
  if (!raw) return "home";
  const norm = raw.toLowerCase();
  if (norm === "rooms" || norm === "treatments" || norm === "services") {
    return "menu";
  }
  if (
    norm === "home" ||
    norm === "menu" ||
    norm === "gallery" ||
    norm === "reviews" ||
    norm === "about" ||
    norm === "contact"
  ) {
    return norm;
  }
  return null;
}

export function buildPageHref(
  basePath: string | undefined,
  page: RestaurantPage,
  previewQuery?: boolean,
  menuSegment = "menu"
): string {
  if (!basePath) return `#${page}`;
  const cleanBase = basePath.replace(/\/+$/, "");
  const segment = page === "menu" ? menuSegment : page;
  const route = page === "home" ? cleanBase : `${cleanBase}/${segment}`;
  return previewQuery ? `${route}?preview=1` : route;
}
