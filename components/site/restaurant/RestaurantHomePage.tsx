"use client";

import { copyText } from "@/lib/site/copy";
import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  Navigation,
  Phone,
  ShoppingBag,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import type { SectionId, WebsiteConfig } from "@/lib/ai/schema";
import { CustomSectionBlock } from "../CustomSectionBlock";
import type { GroupedHoursRow } from "@/lib/site/hours";
import type { PlaceDetails } from "@/lib/places/types";
import {
  buildEmbedMapUrl,
  buildPageHref,
  type GalleryEntry,
  type RestaurantPage,
  type ReviewEntry,
} from "./types";

interface RestaurantHomePageProps {
  place: PlaceDetails;
  config: WebsiteConfig;
  businessName: string;
  address: string;
  phone: string;
  telHref: string | null;
  directionsUrl: string;
  openNow: boolean | null;
  groupedHours: GroupedHoursRow[];
  heroPhotoUrl: string | null;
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
}

function getHighlightIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("take") || lower.includes("pickup") || lower.includes("delivery")) {
    return <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />;
  }
  if (lower.includes("family") || lower.includes("group") || lower.includes("kid")) {
    return <Users className="w-5 h-5" strokeWidth={1.5} />;
  }
  return <Utensils className="w-5 h-5" strokeWidth={1.5} />;
}

export function RestaurantHomePage({
  place,
  config,
  businessName,
  address,
  phone,
  telHref,
  directionsUrl,
  openNow,
  groupedHours,
  heroPhotoUrl,
  realReviews,
  accent,
  accentText,
  labelAccent,
  fontHeading,
  basePath,
  previewQuery,
  onNavigatePage,
  onSelectSection,
}: RestaurantHomePageProps) {
  const hidden = new Set(config.hiddenSections);
  const hasMenu = config.services.length > 0;
  const customMap = new Map<string, NonNullable<typeof config.customSections>[number]>(
    (config.customSections ?? []).map((cs) => [cs.id, cs])
  );
  const locIdx = config.sectionsOrder.indexOf("location");
  const visibleCustomBeforeLocation = config.sectionsOrder
    .filter((id, i) => !hidden.has(id) && customMap.has(id) && (locIdx === -1 || i < locIdx))
    .map((id) => customMap.get(id)!);
  const visibleCustomAfterLocation = config.sectionsOrder
    .filter((id, i) => !hidden.has(id) && customMap.has(id) && locIdx !== -1 && i > locIdx)
    .map((id) => customMap.get(id)!);
  const restaurantCustomTheme = {
    bg: "#FBF8F6",
    surface: "#FFFFFF",
    surfaceAlt: "#F2EDEB",
    text: "#1D1B1B",
    muted: "#4E4541",
    border: "#E8DDD0",
    accent,
    onAccent: accentText,
    headingFont: fontHeading,
  };

  const shortAddress = place.shortFormattedAddress || address;
  const infoItems: Array<{
    key: string;
    icon: React.ReactNode;
    title: string;
    detail?: string;
    href?: string;
    isOpen?: boolean;
  }> = [];

  if (openNow !== null || groupedHours.length > 0) {
    infoItems.push({
      key: "hours",
      icon: <Clock className="w-5 h-5 shrink-0" style={{ color: labelAccent }} strokeWidth={1.5} />,
      title: openNow === null ? "Hours" : openNow ? "Open now" : "Closed now",
      detail: groupedHours[0] ? `${groupedHours[0].days}: ${groupedHours[0].hours}` : undefined,
      isOpen: openNow === true,
    });
  }

  if (place.rating) {
    infoItems.push({
      key: "rating",
      icon: <Star className="w-5 h-5 shrink-0" style={{ color: labelAccent }} strokeWidth={1.5} />,
      title: `${place.rating.toFixed(1)} stars`,
      detail: place.userRatingCount
        ? `${place.userRatingCount.toLocaleString()} Google reviews`
        : "Google rating",
    });
  }

  if (phone && telHref) {
    infoItems.push({
      key: "phone",
      icon: <Phone className="w-5 h-5 shrink-0" style={{ color: labelAccent }} strokeWidth={1.5} />,
      title: "Call Us",
      detail: phone,
      href: telHref,
    });
  }

  if (shortAddress) {
    infoItems.push({
      key: "location",
      icon: <MapPin className="w-5 h-5 shrink-0" style={{ color: labelAccent }} strokeWidth={1.5} />,
      title: "Location",
      detail: shortAddress,
      href: directionsUrl,
    });
  }

  const infoGridClass =
    infoItems.length >= 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : infoItems.length === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : infoItems.length === 2
          ? "grid-cols-1 sm:grid-cols-2"
          : "grid-cols-1";

  function sectionProps(id: SectionId) {
    if (!onSelectSection) return {};
    return {
      onClick: () => onSelectSection(id),
      className: "cursor-pointer",
    };
  }

  function renderMenuNavAction(label: string, className: string, style?: React.CSSProperties) {
    if (onNavigatePage || !basePath) {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigatePage?.("menu");
          }}
          className={className}
          style={style}
        >
          {label}
        </button>
      );
    }
    return (
      <Link
        href={buildPageHref(basePath, "menu", previewQuery)}
        className={className}
        style={style}
      >
        {label}
      </Link>
    );
  }

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section (02-home / 08-home-alt) */}
      {!hidden.has("hero") && (
        <div {...sectionProps("hero")}>
          <section
            className="relative min-h-[500px] sm:min-h-[580px] flex items-center pb-24 pt-16 sm:pt-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
            style={{ backgroundColor: "#1E1410" }}
          >
            {heroPhotoUrl ? (
              <>
                <img
                  src={heroPhotoUrl}
                  alt={businessName}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(16,10,8,0.88) 0%, rgba(16,10,8,0.62) 55%, rgba(16,10,8,0.28) 100%)",
                  }}
                />
              </>
            ) : (
              <>
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 80% 30%, rgba(242,140,40,0.16), transparent 55%), linear-gradient(135deg, #1E1410 0%, #2F1F18 55%, #442A1E 100%)",
                  }}
                />
              </>
            )}

            <div className="relative z-10 max-w-7xl mx-auto w-full">
              <div className="max-w-2xl flex flex-col gap-5">
                {place.primaryTypeDisplayName?.text && (
                  <div>
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium uppercase tracking-wider bg-white/10 text-[#F8F1E7] border border-white/15">
                      {place.primaryTypeDisplayName.text}
                    </span>
                  </div>
                )}

                <h1
                  className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.14]`}
                >
                  {config.hero.headline}
                </h1>

                <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
                  {config.hero.subheadline}
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  {hasMenu ? (
                    renderMenuNavAction(
                      "View menu",
                      "px-7 py-3.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90",
                      { backgroundColor: accent, color: accentText }
                    )
                  ) : (
                    <a
                      href={
                        config.hero.primaryCta.action === "call" && telHref
                          ? telHref
                          : directionsUrl
                      }
                      target={
                        config.hero.primaryCta.action === "call" && telHref
                          ? undefined
                          : "_blank"
                      }
                      rel={
                        config.hero.primaryCta.action === "call" && telHref
                          ? undefined
                          : "noopener noreferrer"
                      }
                      onClick={(e) => e.stopPropagation()}
                      className="px-7 py-3.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                      style={{ backgroundColor: accent, color: accentText }}
                    >
                      {config.hero.primaryCta.action === "call" && telHref ? (
                        <Phone className="w-4 h-4" strokeWidth={1.5} />
                      ) : (
                        <Navigation className="w-4 h-4" strokeWidth={1.5} />
                      )}
                      <span>{config.hero.primaryCta.label}</span>
                    </a>
                  )}

                  {(hasMenu || config.hero.primaryCta.action !== "directions") && (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-7 py-3.5 rounded-lg text-sm font-semibold border border-white/70 text-white hover:bg-white/10 transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <Navigation className="w-4 h-4" strokeWidth={1.5} />
                      <span>Get directions</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Info Strip BELOW Hero (02-home) */}
          {infoItems.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20 w-full">
              <div
                className={`bg-white rounded-xl border border-[#E8DDD0] shadow-[0_12px_32px_rgba(30,20,16,0.08)] p-5 sm:p-7 grid ${infoGridClass} gap-5 items-start`}
              >
                {infoItems.map((item) => (
                  <div key={item.key} className="flex items-start gap-3.5 min-w-0">
                    <div className="mt-0.5 shrink-0">{item.icon}</div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-semibold flex items-center gap-2 ${
                          item.isOpen ? "text-emerald-700" : "text-[#1D1B1B]"
                        }`}
                      >
                        {item.isOpen && (
                          <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                        )}
                        <span className="break-words">{item.title}</span>
                      </div>
                      {item.detail &&
                        (item.href ? (
                          <a
                            href={item.href}
                            target={item.href.startsWith("http") ? "_blank" : undefined}
                            rel={
                              item.href.startsWith("http")
                                ? "noopener noreferrer"
                                : undefined
                            }
                            onClick={(e) => e.stopPropagation()}
                            className="text-sm text-[#4E4541] mt-0.5 block hover:underline break-words"
                          >
                            {item.detail}
                          </a>
                        ) : (
                          <p className="text-sm text-[#4E4541] mt-0.5 break-words">
                            {item.detail}
                          </p>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* 3 Highlight Cards (02-home) */}
      {!hidden.has("highlights") && config.highlights.length > 0 && (
        <section
          {...sectionProps("highlights")}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {config.highlights.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="bg-[#FFFFFF] border border-[#E8DDD0] p-6 sm:p-7 rounded-xl flex flex-col gap-3.5 shadow-sm"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "#FFDCC3", color: labelAccent }}
                >
                  {getHighlightIcon(item.label)}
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

      {/* Popular Dishes Preview (only if owner added items) */}
      {!hidden.has("services") && config.services.length > 0 && (
        <section
          {...sectionProps("services")}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10 sm:py-14"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-1">
              <span
                className="text-xs font-semibold uppercase tracking-widest block"
                style={{ color: labelAccent }}
              >
                Our Specialties
              </span>
              <h2 className={`${fontHeading} text-2xl sm:text-3xl font-semibold text-[#1D1B1B]`}>
                {copyText(config.copy, "services", "title", "Popular dishes")}
              </h2>
            </div>

            {onNavigatePage || !basePath ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigatePage?.("menu");
                }}
                className="text-sm font-medium inline-flex items-center gap-1.5 hover:underline self-start sm:self-auto"
                style={{ color: labelAccent }}
              >
                <span>View full menu</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            ) : (
              <Link
                href={buildPageHref(basePath, "menu", previewQuery)}
                className="text-sm font-medium inline-flex items-center gap-1.5 hover:underline self-start sm:self-auto"
                style={{ color: labelAccent }}
              >
                <span>View full menu</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {config.services.slice(0, 4).map((srv, idx) => {
              const itemPhoto = srv.photoUrl || undefined;
              return (
                <div
                  key={`${srv.name}-${idx}`}
                  className="bg-white rounded-xl border border-[#E8DDD0] overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  {itemPhoto && (
                    <div className="h-44 overflow-hidden">
                      <img
                        src={itemPhoto}
                        alt={srv.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className={`${fontHeading} text-lg font-medium text-[#1D1B1B]`}>
                        {srv.name}
                      </h3>
                      {srv.description && (
                        <p className="text-sm text-[#4E4541] leading-relaxed">
                          {srv.description}
                        </p>
                      )}
                    </div>
                    {renderMenuNavAction(
                      "View on menu →",
                      "text-xs font-semibold hover:underline text-left",
                      { color: labelAccent }
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Testimonials Preview (only if real reviews exist) */}
      {!hidden.has("reviews") && realReviews.length > 0 && (
        <section
          {...sectionProps("reviews")}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10 sm:py-14"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-1">
              <span
                className="text-xs font-semibold uppercase tracking-widest block"
                style={{ color: labelAccent }}
              >
                Testimonials
              </span>
              <h2 className={`${fontHeading} text-2xl sm:text-3xl font-semibold text-[#1D1B1B]`}>
                {copyText(config.copy, "reviews", "title", "What our guests say")}
              </h2>
            </div>

            {onNavigatePage || !basePath ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigatePage?.("reviews");
                }}
                className="text-sm font-medium inline-flex items-center gap-1.5 hover:underline self-start sm:self-auto"
                style={{ color: labelAccent }}
              >
                <span>All reviews</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            ) : (
              <Link
                href={buildPageHref(basePath, "reviews", previewQuery)}
                className="text-sm font-medium inline-flex items-center gap-1.5 hover:underline self-start sm:self-auto"
                style={{ color: labelAccent }}
              >
                <span>All reviews</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {realReviews.slice(0, 2).map(({ r, idx }) => {
              const text = r.text?.text || r.originalText?.text || "";
              const name = r.authorAttribution?.displayName || "Google User";
              const initials =
                name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() ?? "")
                  .join("") || "GU";
              return (
                <div
                  key={idx}
                  className="bg-white border border-[#E8DDD0] rounded-xl p-6 sm:p-7 shadow-sm flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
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
                      <span className="text-[11px] font-medium uppercase tracking-wider px-2.5 py-1 rounded bg-[#F2EDEB] text-[#4E4541]">
                        Google Review
                      </span>
                    </div>
                    <p className="text-sm sm:text-base italic text-[#1D1B1B] leading-relaxed">
                      &ldquo;{text}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-[#E8DDD0]/70">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                      style={{ backgroundColor: "#FFDCC3", color: labelAccent }}
                    >
                      {initials}
                    </div>
                    <span className="text-sm font-medium text-[#1D1B1B] truncate">
                      {name}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {visibleCustomBeforeLocation.map((cs) => (
        <CustomSectionBlock
          key={cs.id}
          section={cs}
          theme={restaurantCustomTheme}
          onSelectSection={onSelectSection}
        />
      ))}

      {/* Location / Map Split Card (02-home) */}
      {(!hidden.has("hours") || !hidden.has("location")) && (
        <section
          {...sectionProps("location")}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10 sm:py-14"
        >
          <div className="bg-white rounded-xl border border-[#E8DDD0] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-2">
            <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-center gap-5">
              <div className="space-y-1.5">
                <span
                  className="text-xs font-semibold uppercase tracking-widest block"
                  style={{ color: labelAccent }}
                >
                  Find Us
                </span>
                <h2 className={`${fontHeading} text-2xl sm:text-3xl font-semibold text-[#1D1B1B]`}>
                  {copyText(config.copy, "location", "title", "Visit our restaurant")}
                </h2>
              </div>

              {address && (
                <p className="text-sm sm:text-base font-medium text-[#1D1B1B] leading-relaxed">
                  {address}
                </p>
              )}

              {groupedHours.length > 0 && (
                <div className="space-y-1.5 text-sm text-[#4E4541]">
                  {groupedHours.map((row) => (
                    <div key={row.days} className="flex justify-between gap-4">
                      <span>{row.days}</span>
                      <span className="font-medium text-[#1D1B1B] text-right">
                        {row.hours}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent, color: accentText }}
                >
                  <Navigation className="w-4 h-4" strokeWidth={1.5} />
                  <span>Get directions</span>
                </a>
              </div>
            </div>

            <div className="min-h-[320px] lg:min-h-[380px] border-t lg:border-t-0 lg:border-l border-[#E8DDD0]">
              <iframe
                title={`Map for ${businessName}`}
                src={buildEmbedMapUrl(place)}
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[320px] border-0"
              />
            </div>
          </div>
        </section>
      )}

      {visibleCustomAfterLocation.map((cs) => (
        <CustomSectionBlock
          key={cs.id}
          section={cs}
          theme={restaurantCustomTheme}
          onSelectSection={onSelectSection}
        />
      ))}
    </div>
  );
}
