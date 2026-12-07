"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  ImagePlus,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  Star,
  Utensils,
  X,
} from "lucide-react";
import type { SectionId, WebsiteConfig } from "@/lib/ai/schema";
import type { GroupedHoursRow } from "@/lib/site/hours";
import type { PlaceDetails } from "@/lib/places/types";
import {
  buildEmbedMapUrl,
  buildPageHref,
  type GalleryEntry,
  type RestaurantPage,
  type ReviewEntry,
} from "./types";

interface CommonSubPageProps {
  place: PlaceDetails;
  config: WebsiteConfig;
  businessName: string;
  address: string;
  phone: string;
  telHref: string | null;
  directionsUrl: string;
  whatsappEnabled: boolean;
  whatsappDigits: string;
  ownerEmail: string;
  websiteUri?: string;
  groupedHours: GroupedHoursRow[];
  heroPhotoUrl: string | null;
  aboutPhotoUrl: string | null;
  galleryItems: GalleryEntry[];
  realReviews: ReviewEntry[];
  accent: string;
  accentText: string;
  labelAccent: string;
  fontHeading: string;
  basePath?: string;
  previewQuery?: boolean;
  onNavigatePage?: (page: RestaurantPage) => void;
  onSelectSection?: (sectionId: SectionId) => void;
  onUploadGalleryClick?: () => void;
}

/* -------------------------------- MENU PAGE ------------------------------- */
export function RestaurantMenuPage({
  config,
  businessName,
  telHref,
  directionsUrl,
  accent,
  accentText,
  labelAccent,
  fontHeading,
  basePath,
  previewQuery,
  onNavigatePage,
  onSelectSection,
}: CommonSubPageProps) {
  const [query, setQuery] = React.useState("");
  const services = config.services;
  const policies = config.ownerInputs?.policies ?? [];

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description ?? "").toLowerCase().includes(q)
    );
  }, [services, query]);

  return (
    <div
      onClick={() => onSelectSection?.("services")}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-10"
    >
      {/* Top Split Header (03-menu) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <span
            className="text-xs font-semibold uppercase tracking-widest block"
            style={{ color: labelAccent }}
          >
            Artisanal Offerings
          </span>
          <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
            Our Menu
          </h1>
        </div>
        <p className="text-sm sm:text-base text-[#4E4541] max-w-md leading-relaxed">
          Handpicked dishes and house specialties shared by {config.seo.title.split("—")[0]?.trim() || businessName}.
        </p>
      </div>

      {/* Filter / Search Bar */}
      {services.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E8DDD0]">
          <div className="inline-flex items-center gap-2">
            <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#1E1410] text-white">
              All ({services.length})
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#807571] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder="Search dishes..."
              className="w-full pl-9 pr-3 py-2 bg-[#EFE9E4] border border-[#E8DDD0] rounded-lg text-sm text-[#1D1B1B] placeholder:text-[#807571] focus:outline-none focus:border-[#914D00]"
            />
          </div>
        </div>
      )}

      {services.length === 0 ? (
        <div className="bg-white border border-[#E8DDD0] rounded-xl p-10 text-center space-y-4">
          <p className="text-sm text-[#4E4541]">
            No menu items have been added yet.
          </p>
          {onNavigatePage || !basePath ? (
            <button
              type="button"
              onClick={() => onNavigatePage?.("home")}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold"
              style={{ backgroundColor: accent, color: accentText }}
            >
              Back to Home
            </button>
          ) : (
            <Link
              href={buildPageHref(basePath, "home", previewQuery)}
              className="inline-block px-5 py-2.5 rounded-lg text-sm font-semibold"
              style={{ backgroundColor: accent, color: accentText }}
            >
              Back to Home
            </Link>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E8DDD0] rounded-xl p-8 text-center text-sm text-[#4E4541]">
          No dishes match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((srv, idx) => {
            const dishPhoto = srv.photoUrl || undefined;
            return (
              <div
                key={`${srv.name}-${idx}`}
                className="bg-white rounded-xl border border-[#E8DDD0] overflow-hidden shadow-sm flex flex-col justify-between"
              >
                {dishPhoto && (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={dishPhoto}
                      alt={srv.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                  <div className="space-y-2">
                    <h2 className={`${fontHeading} text-xl font-medium text-[#1D1B1B]`}>
                      {srv.name}
                    </h2>
                    {srv.description && (
                      <p className="text-sm text-[#4E4541] leading-relaxed">
                        {srv.description}
                      </p>
                    )}
                  </div>
                  {telHref ? (
                    <a
                      href={telHref}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                      style={{ backgroundColor: "#914D00", color: "#FFFFFF" }}
                    >
                      <Phone className="w-4 h-4" strokeWidth={1.5} />
                      <span>Call to order</span>
                    </a>
                  ) : (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold border border-[#E8DDD0] text-[#1D1B1B] inline-flex items-center justify-center gap-2 hover:bg-[#F8F1E7]"
                    >
                      <Navigation className="w-4 h-4" strokeWidth={1.5} />
                      <span>Visit to order</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {policies.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className={`${fontHeading} text-2xl font-semibold text-[#1D1B1B]`}>
            Dining Notes &amp; Policies
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {policies.map((p, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E8DDD0] rounded-xl p-5 space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-[#1D1B1B]">{p.question}</h3>
                <p className="text-sm text-[#4E4541]">{p.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {services.length > 0 && (
        <p className="text-center text-xs italic text-[#807571]">
          Seasonal items and availability may vary. Please confirm by phone.
        </p>
      )}
    </div>
  );
}

/* ------------------------------ GALLERY PAGE ------------------------------ */
export function RestaurantGalleryPage({
  businessName,
  galleryItems,
  accent,
  accentText,
  labelAccent,
  fontHeading,
  onSelectSection,
  onUploadGalleryClick,
}: CommonSubPageProps) {
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);

  return (
    <div
      onClick={() => onSelectSection?.("gallery")}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-10"
    >
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span
          className="text-xs font-semibold uppercase tracking-widest block"
          style={{ color: labelAccent }}
        >
          Visual Journey
        </span>
        <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
          Gallery
        </h1>
        <p className="text-sm sm:text-base text-[#4E4541] leading-relaxed">
          Dishes, dining atmosphere, and moments from {businessName}.
        </p>
      </div>

      {galleryItems.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-[#E8DDD0] rounded-2xl p-10 text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-sm text-[#4E4541]">
            No photos added yet. Upload restaurant and dish photos to showcase your kitchen.
          </p>
          {onUploadGalleryClick && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUploadGalleryClick();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
              style={{ backgroundColor: accent, color: accentText }}
            >
              <ImagePlus className="w-4 h-4" strokeWidth={1.5} />
              <span>Upload photos</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {galleryItems.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(idx);
              }}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E8DDD0] bg-[#EFE9E4] shadow-sm text-left"
            >
              <img
                src={item.url}
                alt={item.caption || `${businessName} photo ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              {(item.caption || item.attribution?.displayName) && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 py-3 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.caption || `Photo by ${item.attribution?.displayName}`}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxIdx !== null && galleryItems[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>

          {galleryItems.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    (lightboxIdx - 1 + galleryItems.length) % galleryItems.length
                  );
                }}
                className="absolute left-3 sm:left-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % galleryItems.length);
                }}
                className="absolute right-3 sm:right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={galleryItems[lightboxIdx].url}
              alt={galleryItems[lightboxIdx].caption || `${businessName} photo`}
              className="max-h-[80vh] w-auto max-w-full rounded-lg object-contain"
            />
            {(galleryItems[lightboxIdx].caption ||
              galleryItems[lightboxIdx].attribution?.displayName) && (
              <p className="text-sm text-white/85 text-center">
                {galleryItems[lightboxIdx].caption ||
                  `Photo by ${galleryItems[lightboxIdx].attribution?.displayName} on Google`}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ REVIEWS PAGE ------------------------------ */
export function RestaurantReviewsPage({
  place,
  directionsUrl,
  realReviews,
  labelAccent,
  fontHeading,
  onSelectSection,
}: CommonSubPageProps) {
  const [filter, setFilter] = React.useState<"all" | "5" | "4">("all");

  const filtered = React.useMemo(() => {
    if (filter === "5") {
      return realReviews.filter(({ r }) => (r.rating ?? 0) >= 5);
    }
    if (filter === "4") {
      return realReviews.filter(({ r }) => (r.rating ?? 0) >= 4);
    }
    return realReviews;
  }, [realReviews, filter]);

  return (
    <div
      onClick={() => onSelectSection?.("reviews")}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-10"
    >
      {/* Header Split (01-reviews) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-widest block"
            style={{ color: labelAccent }}
          >
            Guest Testimonials
          </span>
          <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
            Customer Experiences
          </h1>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="px-5 py-3 rounded-lg text-sm font-medium bg-[#1E1410] text-white hover:opacity-90 inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
          <span>View on Google</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Summary Card */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E8DDD0] p-7 shadow-sm space-y-5">
          {place.rating && (
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className={`${fontHeading} text-5xl font-bold text-[#1D1B1B]`}>
                  {place.rating.toFixed(1)}
                </span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(place.rating ?? 0)
                          ? "fill-[#F28C28] text-[#F28C28]"
                          : "text-slate-300"
                      }`}
                      strokeWidth={1.5}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-[#4E4541]">
                {place.userRatingCount
                  ? `Based on ${place.userRatingCount.toLocaleString()} Google reviews`
                  : "Google Business rating"}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-[#E8DDD0] space-y-1.5">
            <div className="text-sm font-semibold text-[#1D1B1B]">
              Google Reviews Attribution
            </div>
            <p className="text-xs text-[#4E4541] leading-relaxed">
              Showing authentic guest feedback retrieved from Google Places for this listing.
            </p>
          </div>
        </div>

        {/* Right Review List */}
        <div className="lg:col-span-8 space-y-5">
          {realReviews.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "5", label: "5 stars" },
                  { id: "4", label: "4+ stars" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFilter(tab.id);
                  }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? "bg-[#1E1410] text-white"
                      : "bg-white border border-[#E8DDD0] text-[#4E4541] hover:text-[#1D1B1B]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E8DDD0] rounded-xl p-8 text-center text-sm text-[#4E4541]">
              No reviews match this filter yet.
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map(({ r, idx }) => {
                const name = r.authorAttribution?.displayName || "Google User";
                const text = r.text?.text || r.originalText?.text || "";
                const initials =
                  name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() ?? "")
                    .join("") || "GU";
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-xl border border-[#E8DDD0] p-6 shadow-sm space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                          style={{ backgroundColor: "#FFDCC3", color: labelAccent }}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1D1B1B] truncate">
                            {name}
                          </div>
                          {r.relativePublishTimeDescription && (
                            <div className="text-xs text-[#807571]">
                              {r.relativePublishTimeDescription}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded bg-[#F2EDEB] text-[#4E4541] shrink-0">
                        Google
                      </span>
                    </div>

                    {typeof r.rating === "number" && (
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-4 h-4 ${
                              starIdx < Math.round(r.rating ?? 0)
                                ? "fill-[#F28C28] text-[#F28C28]"
                                : "text-slate-300"
                            }`}
                            strokeWidth={1.5}
                          />
                        ))}
                      </div>
                    )}

                    <p className="text-sm sm:text-base text-[#1D1B1B] leading-relaxed">
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- ABOUT PAGE ------------------------------- */
export function RestaurantAboutPage({
  place,
  config,
  businessName,
  address,
  directionsUrl,
  groupedHours,
  heroPhotoUrl,
  aboutPhotoUrl,
  galleryItems,
  labelAccent,
  fontHeading,
  basePath,
  previewQuery,
  onNavigatePage,
  onSelectSection,
}: CommonSubPageProps) {
  const leadPhoto = aboutPhotoUrl;
  const secondaryPhoto =
    galleryItems.find((g) => g.url !== leadPhoto && g.url !== heroPhotoUrl)?.url ||
    galleryItems.find((g) => g.url !== leadPhoto)?.url ||
    null;
  const hasMenu = config.services.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-16">
      {/* Top Heritage Split (06-menu / About) */}
      <section
        onClick={() => onSelectSection?.("about")}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
      >
        <div className={`${leadPhoto ? "lg:col-span-7" : "lg:col-span-12 max-w-3xl"} space-y-5`}>
          <span
            className="text-xs font-semibold uppercase tracking-widest inline-flex items-center gap-1.5"
            style={{ color: labelAccent }}
          >
            <Utensils className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Our Heritage &amp; Philosophy</span>
          </span>
          <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
            About {businessName}
          </h1>
          <h2 className={`${fontHeading} text-xl font-medium text-[#4E4541]`}>
            {config.about.heading}
          </h2>
          <p className="text-base text-[#4E4541] leading-relaxed">
            {config.about.body}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {hasMenu &&
              (onNavigatePage || !basePath ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigatePage?.("menu");
                  }}
                  className="px-6 py-3 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                  style={{ backgroundColor: "#914D00" }}
                >
                  Explore Menu
                </button>
              ) : (
                <Link
                  href={buildPageHref(basePath, "menu", previewQuery)}
                  className="px-6 py-3 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                  style={{ backgroundColor: "#914D00" }}
                >
                  Explore Menu
                </Link>
              ))}

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-6 py-3 rounded-lg text-sm font-semibold border border-[#E8DDD0] bg-white text-[#1D1B1B] hover:bg-[#F2EAE0]"
            >
              Get directions
            </a>
          </div>
        </div>

        {leadPhoto && (
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#E8DDD0] shadow-md aspect-[4/3] lg:aspect-[4/4]">
              <img
                src={leadPhoto}
                alt={businessName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
      </section>

      {/* Core Pillars from Evidenced Highlights */}
      {config.highlights.length > 0 && (
        <section
          onClick={() => onSelectSection?.("highlights")}
          className="space-y-8"
        >
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span
              className="text-xs font-semibold uppercase tracking-widest block"
              style={{ color: labelAccent }}
            >
              Our Core Pillars
            </span>
            <h2 className={`${fontHeading} text-2xl sm:text-4xl font-semibold text-[#1D1B1B]`}>
              What Guides Our Kitchen
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {config.highlights.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="bg-white border border-[#E8DDD0] rounded-xl p-7 shadow-sm space-y-3"
              >
                <div
                  className="w-11 h-11 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "#FFDCC3", color: labelAccent }}
                >
                  <Utensils className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className={`${fontHeading} text-xl font-medium text-[#1D1B1B]`}>
                  {item.label}
                </h3>
                {item.description && (
                  <p className="text-sm text-[#4E4541] leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Opening Hours & Schedule Split */}
      <section
        onClick={() => onSelectSection?.("hours")}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-1.5">
            <span
              className="text-xs font-semibold uppercase tracking-widest block"
              style={{ color: labelAccent }}
            >
              Plan Your Visit
            </span>
            <h2 className={`${fontHeading} text-2xl sm:text-3xl font-semibold text-[#1D1B1B]`}>
              Opening Hours &amp; Schedule
            </h2>
          </div>
          {address && (
            <p className="text-sm text-[#4E4541] leading-relaxed">{address}</p>
          )}
          <div className="bg-white border border-[#E8DDD0] rounded-xl p-6 divide-y divide-[#E8DDD0] shadow-sm">
            {groupedHours.length > 0 ? (
              groupedHours.map((row) => (
                <div
                  key={row.days}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="font-medium text-[#1D1B1B]">{row.days}</span>
                  <span className="text-[#4E4541] text-right">{row.hours}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#4E4541]">
                Opening hours are listed on Google Maps.
              </p>
            )}
          </div>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: "#914D00" }}
          >
            <Navigation className="w-4 h-4" strokeWidth={1.5} />
            <span>Open in Google Maps</span>
          </a>
        </div>

        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#E8DDD0] shadow-sm min-h-[320px]">
          {secondaryPhoto ? (
            <img
              src={secondaryPhoto}
              alt={`${businessName} interior`}
              className="w-full h-[360px] object-cover"
            />
          ) : (
            <iframe
              title={`Map for ${businessName}`}
              src={buildEmbedMapUrl(place)}
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-[360px] border-0"
            />
          )}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------ CONTACT PAGE ------------------------------ */
export function RestaurantContactPage({
  place,
  businessName,
  address,
  phone,
  telHref,
  directionsUrl,
  whatsappEnabled,
  whatsappDigits,
  ownerEmail,
  groupedHours,
  accent,
  accentText,
  labelAccent,
  fontHeading,
  onSelectSection,
}: CommonSubPageProps) {
  const contactCards: Array<{
    key: string;
    icon: React.ReactNode;
    title: string;
    detail: string;
    actionLabel?: string;
    actionHref?: string;
    external?: boolean;
  }> = [];

  if (phone && telHref) {
    contactCards.push({
      key: "phone",
      icon: <Phone className="w-5 h-5" strokeWidth={1.5} />,
      title: "Direct Line",
      detail: "Call directly during operating hours for enquiries.",
      actionLabel: `${phone} →`,
      actionHref: telHref,
    });
  }

  if (whatsappEnabled && whatsappDigits) {
    contactCards.push({
      key: "whatsapp",
      icon: <MessageCircle className="w-5 h-5" strokeWidth={1.5} />,
      title: "WhatsApp",
      detail: "Message our team directly on WhatsApp.",
      actionLabel: "Start Chat",
      actionHref: `https://wa.me/${whatsappDigits}`,
      external: true,
    });
  } else if (ownerEmail) {
    contactCards.push({
      key: "email",
      icon: <Mail className="w-5 h-5" strokeWidth={1.5} />,
      title: "Email",
      detail: "Send us an email enquiry directly.",
      actionLabel: ownerEmail,
      actionHref: `mailto:${ownerEmail}`,
    });
  }

  if (address) {
    contactCards.push({
      key: "location",
      icon: <MapPin className="w-5 h-5" strokeWidth={1.5} />,
      title: "Location",
      detail: address,
      actionLabel: "Open in Google Maps →",
      actionHref: directionsUrl,
      external: true,
    });
  }

  if (groupedHours.length > 0) {
    contactCards.push({
      key: "hours",
      icon: <Clock className="w-5 h-5" strokeWidth={1.5} />,
      title: "Opening Hours",
      detail: groupedHours.map((r) => `${r.days}: ${r.hours}`).join(" • "),
    });
  }

  const colsClass =
    contactCards.length >= 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : contactCards.length === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2";

  return (
    <div
      onClick={() => onSelectSection?.("contact")}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-12"
    >
      {/* Top Header (04-contact) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-widest block"
            style={{ color: labelAccent }}
          >
            Get In Touch
          </span>
          <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
            We are here to welcome you
          </h1>
        </div>
        <p className="text-sm sm:text-base text-[#4E4541] max-w-md leading-relaxed">
          Reach {businessName} directly by phone, message, or visit us using the map below.
        </p>
      </div>

      {/* Contact Cards */}
      {contactCards.length > 0 && (
        <div className={`grid ${colsClass} gap-5`}>
          {contactCards.map((c) => (
            <div
              key={c.key}
              className="bg-white border border-[#E8DDD0] rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-[#1E1410] text-white flex items-center justify-center">
                  {c.icon}
                </div>
                <h2 className={`${fontHeading} text-xl font-medium text-[#1D1B1B]`}>
                  {c.title}
                </h2>
                <p className="text-sm text-[#4E4541] leading-relaxed break-words">
                  {c.detail}
                </p>
              </div>
              {c.actionLabel && c.actionHref && (
                <a
                  href={c.actionHref}
                  target={c.external ? "_blank" : undefined}
                  rel={c.external ? "noopener noreferrer" : undefined}
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm font-semibold hover:underline break-words"
                  style={{ color: labelAccent }}
                >
                  {c.actionLabel}
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Map Banner with Floating Direction Card (04-contact) */}
      <div className="relative rounded-2xl overflow-hidden border border-[#E8DDD0] shadow-sm min-h-[380px] bg-[#EFE9E4]">
        <iframe
          title={`Map for ${businessName}`}
          src={buildEmbedMapUrl(place)}
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-[400px] border-0"
        />
        <div className="sm:absolute sm:bottom-6 sm:left-6 sm:max-w-md bg-white border border-[#E8DDD0] rounded-xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className={`${fontHeading} text-lg font-medium text-[#1D1B1B]`}>
              Find your way to us
            </div>
            {address && (
              <p className="text-xs text-[#4E4541] break-words">{address}</p>
            )}
          </div>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 shrink-0"
            style={{ backgroundColor: accent, color: accentText }}
          >
            <Navigation className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Get directions</span>
          </a>
        </div>
      </div>
    </div>
  );
}
