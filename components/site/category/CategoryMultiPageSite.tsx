"use client";

import { copyText } from "@/lib/site/copy";
import * as React from "react";
import Link from "next/link";
import {
  BedDouble,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  ImagePlus,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import type { SectionId, WebsiteConfig } from "@/lib/ai/schema";
import { CustomSectionBlock } from "../CustomSectionBlock";
import type { BusinessCategory, PlaceDetails } from "@/lib/places/types";
import { computeOpenNow, groupOpeningHours } from "@/lib/site/hours";
import {
  buildDirectionsUrl,
  buildEmbedMapUrl,
  buildGalleryEntries,
  buildPageHref,
  getPhotoUrl,
  getVisibleRestaurantPages,
  type RestaurantPage,
} from "../restaurant/types";
import { CATEGORY_THEMES, getFontPairClass } from "../themes";

export interface CategoryMultiPageSiteProps {
  place: PlaceDetails;
  config: WebsiteConfig;
  activePage?: RestaurantPage;
  basePath?: string;
  previewQuery?: boolean;
  sampleImageUrls?: string[];
  onNavigatePage?: (page: RestaurantPage) => void;
  onSelectSection?: (sectionId: SectionId) => void;
  onUploadGalleryClick?: () => void;
}

function getContrastText(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#FFFFFF";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? "#0F172A" : "#FFFFFF";
}

function getOfferingsMeta(category: BusinessCategory): {
  label: string;
  slug: string;
  eyebrow: string;
  heading: string;
  actionLabel: string;
} {
  if (category === "hotel_stay") {
    return {
      label: "Rooms & Stays",
      slug: "rooms",
      eyebrow: "Accommodations",
      heading: "Rooms & Suites",
      actionLabel: "Enquire to book",
    };
  }
  if (category === "salon_spa") {
    return {
      label: "Treatments",
      slug: "treatments",
      eyebrow: "Curated Care",
      heading: "Signature Treatments",
      actionLabel: "Book by phone",
    };
  }
  return {
    label: "Services",
    slug: "services",
    eyebrow: "What We Offer",
    heading: "Services & Programs",
    actionLabel: "Call to enquire",
  };
}

export function CategoryMultiPageSite({
  place,
  config,
  activePage = "home",
  basePath,
  previewQuery,
  sampleImageUrls,
  onNavigatePage,
  onSelectSection,
  onUploadGalleryClick,
}: CategoryMultiPageSiteProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);
  const [serviceQuery, setServiceQuery] = React.useState("");
  const [reviewFilter, setReviewFilter] = React.useState<"all" | "5" | "4">("all");
  const [checkIn, setCheckIn] = React.useState("");
  const [checkOut, setCheckOut] = React.useState("");
  const [guests, setGuests] = React.useState("2 Adults, 1 Room");

  const themeSpec = CATEGORY_THEMES[config.category] ?? CATEGORY_THEMES.generic;
  const isDark = config.theme.mode === "dark";
  const bg = isDark && config.category !== "gym" ? "#111418" : themeSpec.bg;
  const surface = isDark && config.category !== "gym" ? "#1B2028" : themeSpec.surface;
  const surfaceAlt = isDark && config.category !== "gym" ? "#232933" : themeSpec.surfaceAlt;
  const textPrimary = isDark && config.category !== "gym" ? "#F8FAFC" : themeSpec.text;
  const textMuted = isDark && config.category !== "gym" ? "#94A3B8" : themeSpec.textMuted;
  const border = isDark && config.category !== "gym" ? "#2E3643" : themeSpec.border;

  const accent = config.theme.accent || themeSpec.defaultAccent;
  const accentText = getContrastText(accent);
  const fonts = getFontPairClass(config.theme.fontPair);

  const businessName = place.displayName?.text || "Local Business";
  const address = place.formattedAddress || place.shortFormattedAddress || "";
  const shortAddress = place.shortFormattedAddress || address;
  const phone = place.nationalPhoneNumber || place.internationalPhoneNumber || "";
  const telHref = phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : null;
  const directionsUrl = buildDirectionsUrl(place);
  const websiteUri = place.websiteUri;
  const whatsappEnabled = Boolean(
    config.ownerInputs?.whatsappEnabled && config.ownerInputs?.whatsappNumber
  );
  const whatsappDigits = (config.ownerInputs?.whatsappNumber || "").replace(/[^\d]/g, "");
  const ownerEmail = config.ownerInputs?.email?.trim() || "";

  const openNow = computeOpenNow(place.regularOpeningHours);
  const groupedHours = groupOpeningHours(place.regularOpeningHours);

  const photos = place.photos ?? [];
  const uploadedPhotos = config.ownerInputs?.uploadedPhotos ?? [];
  const heroIdx = config.hero.imageIndex ?? 0;
  const googleHeroUrl =
    photos.length > 0 ? getPhotoUrl(photos[heroIdx], undefined, heroIdx, 1400) : null;
  const sampleHeroUrl =
    sampleImageUrls && sampleImageUrls.length > 0
      ? sampleImageUrls[heroIdx] ?? sampleImageUrls[0] ?? null
      : null;

  const heroPhotoUrl = config.ownerInputs?.heroPhotoRemoved
    ? null
    : config.ownerInputs?.heroPhotoUrl ||
      googleHeroUrl ||
      uploadedPhotos[0]?.url ||
      sampleHeroUrl ||
      null;

  const galleryItems = buildGalleryEntries(place, config, sampleImageUrls);

  const aboutPhotoUrl = config.ownerInputs?.aboutPhotoRemoved
    ? null
    : config.ownerInputs?.aboutPhotoUrl ||
      galleryItems.find((g) => g.url !== heroPhotoUrl)?.url ||
      heroPhotoUrl ||
      null;

  const realReviews = (place.reviews ?? [])
    .map((r, idx) => ({ r, idx }))
    .filter(({ r, idx }) => {
      const text = r.text?.text || r.originalText?.text || "";
      return Boolean(text.trim()) && config.reviews.includes(idx);
    });

  const visiblePages = getVisibleRestaurantPages(
    config,
    galleryItems.length,
    realReviews.length
  );

  const resolvedPage: RestaurantPage = visiblePages.includes(activePage)
    ? activePage
    : activePage === "menu" || activePage === "gallery" || activePage === "reviews"
      ? activePage
      : "home";

  const offeringsMeta = getOfferingsMeta(config.category);
  const hidden = new Set(config.hiddenSections);

  const headerIsDark =
    config.category === "hotel_stay" || config.category === "gym" || isDark;
  const headerBg =
    config.category === "hotel_stay"
      ? "#1F3D36"
      : config.category === "gym" || isDark
        ? "#0F1115"
        : surface;
  const headerText = headerIsDark ? "#FFFFFF" : textPrimary;
  const headerBorder = headerIsDark ? "rgba(255,255,255,0.12)" : border;

  function pageLabel(p: RestaurantPage): string {
    if (p === "menu") return offeringsMeta.label;
    return p.charAt(0).toUpperCase() + p.slice(1);
  }

  function ctaHref(action: WebsiteConfig["hero"]["primaryCta"]["action"]): string {
    if (action === "call" && telHref) return telHref;
    if (action === "link" && websiteUri) return websiteUri;
    if (action === "whatsapp" && whatsappEnabled && whatsappDigits) {
      return `https://wa.me/${whatsappDigits}`;
    }
    return directionsUrl;
  }

  function ctaIsExternal(action: WebsiteConfig["hero"]["primaryCta"]["action"]): boolean {
    return action === "directions" || action === "link" || action === "whatsapp";
  }

  function handleHotelEnquiry(e: React.FormEvent) {
    e.preventDefault();
    const parts = [
      `Hello ${businessName}, I would like to enquire about a stay.`,
      checkIn ? `Check-in: ${checkIn}` : "",
      checkOut ? `Check-out: ${checkOut}` : "",
      guests ? `Guests: ${guests}` : "",
    ].filter(Boolean);
    if (whatsappEnabled && whatsappDigits) {
      window.open(
        `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(parts.join(" | "))}`,
        "_blank",
        "noopener,noreferrer"
      );
    } else if (telHref) {
      window.location.href = telHref;
    } else if (websiteUri) {
      window.open(websiteUri, "_blank", "noopener,noreferrer");
    } else {
      window.open(directionsUrl, "_blank", "noopener,noreferrer");
    }
  }

  function renderNavItem(page: RestaurantPage, className: string, closeDrawer?: boolean) {
    const label = pageLabel(page);
    const active = page === resolvedPage;
    if (onNavigatePage || !basePath) {
      return (
        <button
          key={page}
          type="button"
          onClick={() => {
            onNavigatePage?.(page);
            if (closeDrawer) setMenuOpen(false);
          }}
          aria-current={active ? "page" : undefined}
          className={className}
        >
          {label}
        </button>
      );
    }
    return (
      <Link
        key={page}
        href={buildPageHref(basePath, page, previewQuery, offeringsMeta.slug)}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          if (closeDrawer) setMenuOpen(false);
        }}
        className={className}
      >
        {label}
      </Link>
    );
  }

  function renderOfferingsAction(label: string, className: string, style?: React.CSSProperties) {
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
        href={buildPageHref(basePath, "menu", previewQuery, offeringsMeta.slug)}
        className={className}
        style={style}
      >
        {label}
      </Link>
    );
  }

  const primaryHeaderHref = telHref || directionsUrl;
  const primaryHeaderLabel =
    telHref && config.category === "hotel_stay"
      ? "Call to enquire"
      : telHref && config.category === "salon_spa"
        ? "Call to book"
        : telHref
          ? "Call"
          : "Directions";

  const infoItems: Array<{
    key: string;
    icon: React.ReactNode;
    title: string;
    detail?: string;
    href?: string;
  }> = [];

  if (openNow !== null || groupedHours.length > 0) {
    infoItems.push({
      key: "hours",
      icon: <Clock className="w-5 h-5 shrink-0" style={{ color: accent }} strokeWidth={1.5} />,
      title: openNow === null ? "Hours" : openNow ? "Open now" : "Closed now",
      detail: groupedHours[0] ? `${groupedHours[0].days}: ${groupedHours[0].hours}` : undefined,
    });
  }
  if (place.rating) {
    infoItems.push({
      key: "rating",
      icon: <Star className="w-5 h-5 shrink-0" style={{ color: accent }} strokeWidth={1.5} />,
      title: `${place.rating.toFixed(1)} stars`,
      detail: place.userRatingCount
        ? `${place.userRatingCount.toLocaleString()} Google reviews`
        : "Google rating",
    });
  }
  if (phone && telHref) {
    infoItems.push({
      key: "phone",
      icon: <Phone className="w-5 h-5 shrink-0" style={{ color: accent }} strokeWidth={1.5} />,
      title: "Call Us",
      detail: phone,
      href: telHref,
    });
  }
  if (shortAddress) {
    infoItems.push({
      key: "location",
      icon: <MapPin className="w-5 h-5 shrink-0" style={{ color: accent }} strokeWidth={1.5} />,
      title: "Location",
      detail: shortAddress,
      href: directionsUrl,
    });
  }

  const infoGridCols =
    infoItems.length >= 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : infoItems.length === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : infoItems.length === 2
          ? "grid-cols-1 sm:grid-cols-2"
          : "grid-cols-1";

  const filteredServices = React.useMemo(() => {
    const q = serviceQuery.trim().toLowerCase();
    if (!q) return config.services;
    return config.services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description ?? "").toLowerCase().includes(q)
    );
  }, [config.services, serviceQuery]);

  const filteredReviews = React.useMemo(() => {
    if (reviewFilter === "5") return realReviews.filter(({ r }) => (r.rating ?? 0) >= 5);
    if (reviewFilter === "4") return realReviews.filter(({ r }) => (r.rating ?? 0) >= 4);
    return realReviews;
  }, [realReviews, reviewFilter]);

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
  const categoryCustomTheme = {
    bg,
    surface,
    surfaceAlt,
    text: textPrimary,
    muted: textMuted,
    border,
    accent,
    onAccent: accentText,
  };

  return (
    <div
      className={`min-h-screen flex flex-col ${fonts.body} pb-16 md:pb-0`}
      style={{ backgroundColor: bg, color: textPrimary }}
    >
      {/* Multi-page Sticky Header */}
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          backgroundColor: headerBg,
          borderColor: headerBorder,
          color: headerText,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] md:h-[76px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 shrink">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: headerIsDark ? "rgba(255,255,255,0.08)" : surfaceAlt,
                borderColor: headerBorder,
                color: accent,
              }}
            >
              {config.category === "hotel_stay" ? (
                <BedDouble className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Sparkles className="w-4 h-4" strokeWidth={1.5} />
              )}
            </div>
            {onNavigatePage || !basePath ? (
              <button
                type="button"
                onClick={() => onNavigatePage?.("home")}
                className={`${fonts.heading} text-base sm:text-lg font-semibold truncate text-left`}
                style={{ color: headerText }}
              >
                {businessName}
              </button>
            ) : (
              <Link
                href={buildPageHref(basePath, "home", previewQuery, offeringsMeta.slug)}
                className={`${fonts.heading} text-base sm:text-lg font-semibold truncate`}
                style={{ color: headerText }}
              >
                {businessName}
              </Link>
            )}
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 lg:gap-7 shrink-0"
          >
            {visiblePages.map((page) => {
              const active = page === resolvedPage;
              return renderNavItem(
                page,
                `text-[13px] lg:text-sm whitespace-nowrap transition-colors py-1 border-b-2 ${
                  active ? "font-semibold" : "border-transparent opacity-75 hover:opacity-100"
                }`
              );
            })}
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <a
              href={primaryHeaderHref}
              target={telHref ? undefined : "_blank"}
              rel={telHref ? undefined : "noopener noreferrer"}
              className="px-4 py-2 rounded-lg text-xs lg:text-sm font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-opacity hover:opacity-90"
              style={{ backgroundColor: accent, color: accentText }}
            >
              {telHref ? (
                <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
              ) : (
                <Navigation className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
              <span>{primaryHeaderLabel}</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="md:hidden w-10 h-10 rounded-lg flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
            style={{ color: headerText }}
          >
            {menuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {menuOpen && (
          <div
            className="md:hidden border-t px-4 py-4 space-y-2"
            style={{ backgroundColor: headerBg, borderColor: headerBorder }}
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {visiblePages.map((page) => {
                const active = page === resolvedPage;
                return renderNavItem(
                  page,
                  `w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    active ? "font-semibold" : "opacity-80"
                  }`,
                  true
                );
              })}
            </nav>
            <div className="pt-2 border-t" style={{ borderColor: headerBorder }}>
              <a
                href={primaryHeaderHref}
                target={telHref ? undefined : "_blank"}
                rel={telHref ? undefined : "noopener noreferrer"}
                onClick={() => setMenuOpen(false)}
                className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
                style={{ backgroundColor: accent, color: accentText }}
              >
                {telHref ? (
                  <Phone className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Navigation className="w-4 h-4" strokeWidth={1.5} />
                )}
                <span>{primaryHeaderLabel}</span>
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Active Page Body */}
      <main className="flex-1 flex flex-col">
        {resolvedPage === "home" && (
          <div className="flex flex-col w-full">
            {/* Category Hero */}
            {!hidden.has("hero") &&
              (config.category === "hotel_stay" ? (
                <section
                  onClick={() => onSelectSection?.("hero")}
                  className="relative min-h-[520px] flex items-end pb-14 pt-20 px-4 sm:px-6 lg:px-12 overflow-hidden cursor-pointer"
                  style={{
                    backgroundColor: "#1F3D36",
                  }}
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
                            "linear-gradient(to top, rgba(15,35,30,0.88) 12%, rgba(15,35,30,0.45) 55%, rgba(15,35,30,0.3) 100%)",
                        }}
                      />
                    </>
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(circle at 80% 25%, rgba(176,141,87,0.18), transparent 55%), linear-gradient(135deg, #162E28 0%, #1F3D36 60%, #2C544B 100%)",
                      }}
                    />
                  )}
                  <div className="relative z-10 max-w-5xl mx-auto w-full flex flex-col items-center text-center gap-5">
                    {place.rating && (
                      <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium tracking-wide bg-white/15 text-white border border-white/20">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" strokeWidth={1.5} />
                        <span>
                          {place.rating.toFixed(1)}
                          {place.userRatingCount
                            ? ` (${place.userRatingCount.toLocaleString()} Google reviews)`
                            : " on Google"}
                        </span>
                      </span>
                    )}
                    <h1
                      className={`${fonts.heading} text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight max-w-3xl leading-[1.1] text-[#FAF7F2]`}
                    >
                      {config.hero.headline}
                    </h1>
                    <p className="text-base sm:text-lg max-w-2xl leading-relaxed text-[#FAF7F2]/90">
                      {config.hero.subheadline}
                    </p>

                    <form
                      onSubmit={handleHotelEnquiry}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full mt-2 p-4 rounded-xl border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end text-left shadow-soft"
                      style={{ backgroundColor: surface, borderColor: border, color: textPrimary }}
                    >
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: textMuted }}>
                          Check-in
                        </label>
                        <input
                          type="date"
                          value={checkIn}
                          onChange={(e) => setCheckIn(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent"
                          style={{ borderColor: border }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: textMuted }}>
                          Check-out
                        </label>
                        <input
                          type="date"
                          value={checkOut}
                          onChange={(e) => setCheckOut(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent"
                          style={{ borderColor: border }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: textMuted }}>
                          Guests
                        </label>
                        <select
                          value={guests}
                          onChange={(e) => setGuests(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border text-sm bg-transparent"
                          style={{ borderColor: border }}
                        >
                          <option>1 Adult, 1 Room</option>
                          <option>2 Adults, 1 Room</option>
                          <option>Family (3–4 Guests)</option>
                          <option>Group Enquiry</option>
                        </select>
                      </div>
                      {websiteUri ? (
                        <a
                          href={websiteUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                          style={{ backgroundColor: accent, color: accentText }}
                        >
                          <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                          <span>Visit booking page</span>
                        </a>
                      ) : (
                        <button
                          type="submit"
                          className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                          style={{ backgroundColor: accent, color: accentText }}
                        >
                          {whatsappEnabled ? (
                            <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                          ) : telHref ? (
                            <Phone className="w-4 h-4" strokeWidth={1.5} />
                          ) : (
                            <Navigation className="w-4 h-4" strokeWidth={1.5} />
                          )}
                          <span>
                            {whatsappEnabled
                              ? "WhatsApp enquiry"
                              : telHref
                                ? "Call to enquire"
                                : "Directions"}
                          </span>
                        </button>
                      )}
                    </form>
                  </div>
                </section>
              ) : config.category === "salon_spa" ? (
                <section
                  onClick={() => onSelectSection?.("hero")}
                  className="py-12 sm:py-20 px-4 sm:px-6 lg:px-12 border-b cursor-pointer"
                  style={{ borderColor: border }}
                >
                  <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-7 space-y-6">
                      {openNow !== null && (
                        <span
                          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border"
                          style={{ borderColor: border, backgroundColor: surface }}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              openNow ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {openNow ? "Open now" : "Currently closed"}
                        </span>
                      )}
                      <h1
                        className={`${fonts.heading} text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.1]`}
                        style={{ color: textPrimary }}
                      >
                        {config.hero.headline}
                      </h1>
                      <p className="text-base sm:text-lg max-w-xl leading-relaxed" style={{ color: textMuted }}>
                        {config.hero.subheadline}
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        {config.services.length > 0 ? (
                          renderOfferingsAction(
                            `View ${offeringsMeta.label.toLowerCase()}`,
                            "px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-opacity hover:opacity-90",
                            { backgroundColor: accent, color: accentText }
                          )
                        ) : (
                          <a
                            href={ctaHref(config.hero.primaryCta.action)}
                            target={
                              ctaIsExternal(config.hero.primaryCta.action) ? "_blank" : undefined
                            }
                            rel={
                              ctaIsExternal(config.hero.primaryCta.action)
                                ? "noopener noreferrer"
                                : undefined
                            }
                            onClick={(e) => e.stopPropagation()}
                            className="px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-opacity hover:opacity-90"
                            style={{ backgroundColor: accent, color: accentText }}
                          >
                            <Phone className="w-4 h-4" strokeWidth={1.5} />
                            <span>{config.hero.primaryCta.label}</span>
                          </a>
                        )}
                        <a
                          href={directionsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="px-6 py-3 rounded-full text-sm font-medium border inline-flex items-center gap-2"
                          style={{ borderColor: border, backgroundColor: surface, color: textPrimary }}
                        >
                          <Navigation className="w-4 h-4" strokeWidth={1.5} />
                          <span>Directions</span>
                        </a>
                      </div>
                    </div>
                    <div className="lg:col-span-5 flex justify-center">
                      {heroPhotoUrl ? (
                        <div
                          className="w-full max-w-sm aspect-[3/4] rounded-t-[160px] rounded-b-2xl overflow-hidden border"
                          style={{ borderColor: border }}
                        >
                          <img
                            src={heroPhotoUrl}
                            alt={businessName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-full max-w-sm p-8 rounded-t-[140px] rounded-b-2xl border text-center space-y-4"
                          style={{ backgroundColor: surfaceAlt, borderColor: border }}
                        >
                          <Sparkles className="w-8 h-8 mx-auto" style={{ color: accent }} strokeWidth={1.5} />
                          <div className={`${fonts.heading} text-2xl font-medium`} style={{ color: textPrimary }}>
                            {businessName}
                          </div>
                          {address && (
                            <p className="text-sm" style={{ color: textMuted }}>
                              {address}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              ) : (
                <section
                  onClick={() => onSelectSection?.("hero")}
                  className="relative min-h-[480px] sm:min-h-[540px] flex items-center py-16 px-4 sm:px-6 lg:px-12 overflow-hidden cursor-pointer"
                  style={{
                    backgroundColor: heroPhotoUrl
                      ? config.category === "gym"
                        ? "#0F1115"
                        : "#0F172A"
                      : surfaceAlt,
                  }}
                >
                  {heroPhotoUrl && (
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
                            "linear-gradient(to right, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.6) 55%, rgba(15,23,42,0.28) 100%)",
                        }}
                      />
                    </>
                  )}
                  <div className="relative z-10 max-w-6xl mx-auto w-full">
                    <div className="max-w-2xl space-y-5">
                      {place.primaryTypeDisplayName?.text && (
                        <span
                          className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border"
                          style={
                            heroPhotoUrl
                              ? {
                                  backgroundColor: "rgba(255,255,255,0.12)",
                                  borderColor: "rgba(255,255,255,0.25)",
                                  color: "#FFFFFF",
                                }
                              : {
                                  backgroundColor: surface,
                                  borderColor: border,
                                  color: textPrimary,
                                }
                          }
                        >
                          {place.primaryTypeDisplayName.text}
                        </span>
                      )}
                      <h1
                        className={`${fonts.heading} text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]`}
                        style={{ color: heroPhotoUrl ? "#FFFFFF" : textPrimary }}
                      >
                        {config.hero.headline}
                      </h1>
                      <p
                        className="text-base sm:text-lg leading-relaxed"
                        style={{
                          color: heroPhotoUrl ? "rgba(255,255,255,0.9)" : textMuted,
                        }}
                      >
                        {config.hero.subheadline}
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <a
                          href={ctaHref(config.hero.primaryCta.action)}
                          target={
                            ctaIsExternal(config.hero.primaryCta.action) ? "_blank" : undefined
                          }
                          rel={
                            ctaIsExternal(config.hero.primaryCta.action)
                              ? "noopener noreferrer"
                              : undefined
                          }
                          onClick={(e) => e.stopPropagation()}
                          className="px-6 py-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-opacity hover:opacity-90"
                          style={{ backgroundColor: accent, color: accentText }}
                        >
                          <span>{config.hero.primaryCta.label}</span>
                        </a>
                        {config.hero.primaryCta.action !== "directions" && (
                          <a
                            href={directionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className={`px-6 py-3.5 rounded-xl text-sm font-semibold border inline-flex items-center gap-2 ${
                              heroPhotoUrl ? "border-white/50 text-white hover:bg-white/10" : ""
                            }`}
                            style={
                              heroPhotoUrl
                                ? undefined
                                : { backgroundColor: surface, borderColor: border, color: textPrimary }
                            }
                          >
                            <Navigation className="w-4 h-4" strokeWidth={1.5} />
                            <span>Get directions</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              ))}

            {/* Quick Info Strip */}
            {infoItems.length > 0 && (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8">
                <div
                  className={`rounded-xl border p-5 sm:p-6 shadow-sm grid ${infoGridCols} gap-5`}
                  style={{ backgroundColor: surface, borderColor: border }}
                >
                  {infoItems.map((item) => (
                    <div key={item.key} className="flex items-start gap-3 min-w-0">
                      <div className="mt-0.5 shrink-0">{item.icon}</div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold break-words" style={{ color: textPrimary }}>
                          {item.title}
                        </div>
                        {item.detail &&
                          (item.href ? (
                            <a
                              href={item.href}
                              target={item.href.startsWith("http") ? "_blank" : undefined}
                              rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                              className="text-sm mt-0.5 block hover:underline break-words"
                              style={{ color: textMuted }}
                            >
                              {item.detail}
                            </a>
                          ) : (
                            <p className="text-sm mt-0.5 break-words" style={{ color: textMuted }}>
                              {item.detail}
                            </p>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Highlights */}
            {!hidden.has("highlights") && config.highlights.length > 0 && (
              <section
                onClick={() => onSelectSection?.("highlights")}
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8 sm:py-12 cursor-pointer"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {config.highlights.map((item, idx) => (
                    <div
                      key={`${item.label}-${idx}`}
                      className="p-6 rounded-2xl border flex flex-col gap-3"
                      style={{ backgroundColor: surface, borderColor: border }}
                    >
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: surfaceAlt, color: accent }}
                      >
                        <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />
                      </div>
                      <h3 className={`${fonts.heading} text-xl font-semibold`} style={{ color: textPrimary }}>
                        {item.label}
                      </h3>
                      {item.description && (
                        <p className="text-sm leading-relaxed" style={{ color: textMuted }}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Offerings Preview (up to 3 items, click-through to Offerings page) */}
            {!hidden.has("services") && config.services.length > 0 && (
              <section
                onClick={() => onSelectSection?.("services")}
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8 sm:py-12 cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-widest block mb-1" style={{ color: accent }}>
                      {offeringsMeta.eyebrow}
                    </span>
                    <h2 className={`${fonts.heading} text-2xl sm:text-3xl font-semibold`} style={{ color: textPrimary }}>
                      {copyText(config.copy, "services", "title", offeringsMeta.heading)}
                    </h2>
                  </div>
                  {renderOfferingsAction(
                    `View all ${offeringsMeta.label.toLowerCase()} →`,
                    "text-sm font-semibold hover:underline self-start sm:self-auto",
                    { color: accent }
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {config.services.slice(0, 3).map((srv, idx) => (
                    <div
                      key={`${srv.name}-${idx}`}
                      className="rounded-xl border overflow-hidden flex flex-col justify-between"
                      style={{ backgroundColor: surface, borderColor: border }}
                    >
                      {srv.photoUrl && (
                        <div className="h-44 overflow-hidden">
                          <img
                            src={srv.photoUrl}
                            alt={srv.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <h3 className={`${fonts.heading} text-lg font-semibold`} style={{ color: textPrimary }}>
                            {srv.name}
                          </h3>
                          {srv.description && (
                            <p className="text-sm leading-relaxed" style={{ color: textMuted }}>
                              {srv.description}
                            </p>
                          )}
                        </div>
                        {renderOfferingsAction(
                          "View details →",
                          "text-xs font-semibold hover:underline text-left",
                          { color: accent }
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {visibleCustomBeforeLocation.map((cs) => (
              <CustomSectionBlock
                key={cs.id}
                section={cs}
                theme={categoryCustomTheme}
                onSelectSection={onSelectSection}
              />
            ))}

            {/* Visit & Map */}
            {(!hidden.has("hours") || !hidden.has("location")) && (
              <section
                onClick={() => onSelectSection?.("location")}
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10 cursor-pointer"
              >
                <div
                  className="rounded-2xl border overflow-hidden grid grid-cols-1 lg:grid-cols-2"
                  style={{ backgroundColor: surface, borderColor: border }}
                >
                  <div className="p-7 sm:p-10 flex flex-col justify-center gap-5">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-widest block mb-1.5" style={{ color: accent }}>
                        Visit Us
                      </span>
                      <h2 className={`${fonts.heading} text-2xl sm:text-3xl font-semibold`} style={{ color: textPrimary }}>
                        {copyText(config.copy, "hours", "title", "Hours & Location")}
                      </h2>
                    </div>
                    {address && (
                      <p className="text-sm sm:text-base font-medium leading-relaxed" style={{ color: textPrimary }}>
                        {address}
                      </p>
                    )}
                    {groupedHours.length > 0 && (
                      <div className="divide-y border-t" style={{ borderColor: border }}>
                        {groupedHours.map((row) => (
                          <div key={row.days} className="py-2.5 flex justify-between gap-4 text-sm">
                            <span style={{ color: textMuted }}>{row.days}</span>
                            <span className="font-semibold text-right" style={{ color: textPrimary }}>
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
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold"
                        style={{ backgroundColor: accent, color: accentText }}
                      >
                        <Navigation className="w-4 h-4" strokeWidth={1.5} />
                        <span>Get directions</span>
                      </a>
                    </div>
                  </div>
                  <div className="min-h-[320px] border-t lg:border-t-0 lg:border-l" style={{ borderColor: border }}>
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
                theme={categoryCustomTheme}
                onSelectSection={onSelectSection}
              />
            ))}
          </div>
        )}

        {/* Offerings / Rooms / Treatments Page */}
        {resolvedPage === "menu" && (
          <div
            onClick={() => onSelectSection?.("services")}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 space-y-8"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest block mb-1.5" style={{ color: accent }}>
                  {offeringsMeta.eyebrow}
                </span>
                <h1 className={`${fonts.heading} text-3xl sm:text-5xl font-semibold`} style={{ color: textPrimary }}>
                  {copyText(config.copy, "services", "title", offeringsMeta.heading)}
                </h1>
              </div>
              {config.services.length > 0 && (
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: textMuted }} strokeWidth={1.5} />
                  <input
                    type="search"
                    value={serviceQuery}
                    onChange={(e) => setServiceQuery(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder={`Search ${offeringsMeta.label.toLowerCase()}...`}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm focus:outline-none"
                    style={{ backgroundColor: surface, borderColor: border, color: textPrimary }}
                  />
                </div>
              )}
            </div>

            {filteredServices.length === 0 ? (
              <div className="p-10 rounded-xl border text-center text-sm" style={{ backgroundColor: surface, borderColor: border, color: textMuted }}>
                No items available yet. Add or edit items in the editor.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredServices.map((srv, idx) => (
                  <div
                    key={`${srv.name}-${idx}`}
                    className="rounded-xl border overflow-hidden flex flex-col justify-between shadow-sm"
                    style={{ backgroundColor: surface, borderColor: border }}
                  >
                    {srv.photoUrl && (
                      <div className="h-48 overflow-hidden">
                        <img
                          src={srv.photoUrl}
                          alt={srv.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <h2 className={`${fonts.heading} text-xl font-semibold`} style={{ color: textPrimary }}>
                          {srv.name}
                        </h2>
                        {srv.description && (
                          <p className="text-sm leading-relaxed" style={{ color: textMuted }}>
                            {srv.description}
                          </p>
                        )}
                      </div>
                      <a
                        href={telHref || directionsUrl}
                        target={telHref ? undefined : "_blank"}
                        rel={telHref ? undefined : "noopener noreferrer"}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2"
                        style={{ backgroundColor: accent, color: accentText }}
                      >
                        {telHref ? <Phone className="w-4 h-4" strokeWidth={1.5} /> : <Navigation className="w-4 h-4" strokeWidth={1.5} />}
                        <span>{telHref ? offeringsMeta.actionLabel : "Get directions"}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(config.ownerInputs?.policies ?? []).length > 0 && (
              <div className="space-y-4 pt-4">
                <h2 className={`${fonts.heading} text-2xl font-semibold`} style={{ color: textPrimary }}>
                  Information &amp; Policies
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(config.ownerInputs?.policies ?? []).map((p, idx) => (
                    <div key={idx} className="p-5 rounded-xl border space-y-1.5" style={{ backgroundColor: surface, borderColor: border }}>
                      <h3 className="text-sm font-semibold" style={{ color: textPrimary }}>{p.question}</h3>
                      <p className="text-sm" style={{ color: textMuted }}>{p.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Gallery Page + Lightbox */}
        {resolvedPage === "gallery" && (
          <div
            onClick={() => onSelectSection?.("gallery")}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 space-y-8"
          >
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-semibold uppercase tracking-widest block" style={{ color: accent }}>
                Visual Journey
              </span>
              <h1 className={`${fonts.heading} text-3xl sm:text-5xl font-semibold`} style={{ color: textPrimary }}>
                {copyText(config.copy, "gallery", "title", "Gallery")}
              </h1>
            </div>

            {galleryItems.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed p-10 text-center space-y-3 max-w-2xl mx-auto" style={{ backgroundColor: surface, borderColor: border }}>
                <p className="text-sm" style={{ color: textMuted }}>
                  No photos added yet. Upload your own photography to populate the gallery.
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
                    className="group relative aspect-[4/3] rounded-xl overflow-hidden border shadow-sm text-left"
                    style={{ borderColor: border, backgroundColor: surfaceAlt }}
                  >
                    <img
                      src={item.url}
                      alt={item.caption || `${businessName} photo ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </button>
                ))}
              </div>
            )}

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
                        setLightboxIdx((lightboxIdx - 1 + galleryItems.length) % galleryItems.length);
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
                <div className="max-w-4xl w-full flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
                  <img
                    src={galleryItems[lightboxIdx].url}
                    alt={galleryItems[lightboxIdx].caption || `${businessName} photo`}
                    className="max-h-[80vh] w-auto max-w-full rounded-lg object-contain"
                  />
                  {galleryItems[lightboxIdx].caption && (
                    <p className="text-sm text-white/85 text-center">{galleryItems[lightboxIdx].caption}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Reviews Page */}
        {resolvedPage === "reviews" && (
          <div
            onClick={() => onSelectSection?.("reviews")}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest block mb-1.5" style={{ color: accent }}>
                  Guest Feedback
                </span>
                <h1 className={`${fonts.heading} text-3xl sm:text-5xl font-semibold`} style={{ color: textPrimary }}>
                  {copyText(config.copy, "reviews", "title", "Customer Experiences")}
                </h1>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
                style={{ backgroundColor: accent, color: accentText }}
              >
                <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                <span>View on Google</span>
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 p-7 rounded-xl border space-y-4" style={{ backgroundColor: surface, borderColor: border }}>
                {place.rating && (
                  <div>
                    <div className={`${fonts.heading} text-5xl font-bold`} style={{ color: textPrimary }}>
                      {place.rating.toFixed(1)}
                    </div>
                    <p className="text-sm mt-1" style={{ color: textMuted }}>
                      {place.userRatingCount
                        ? `Based on ${place.userRatingCount.toLocaleString()} Google reviews`
                        : "Google Business rating"}
                    </p>
                  </div>
                )}
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "5", label: "5 stars" },
                      { id: "4", label: "4+ stars" },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setReviewFilter(t.id);
                      }}
                      className="px-4 py-1.5 rounded-lg text-xs font-semibold border"
                      style={
                        reviewFilter === t.id
                          ? { backgroundColor: accent, borderColor: accent, color: accentText }
                          : { backgroundColor: surface, borderColor: border, color: textMuted }
                      }
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {filteredReviews.map(({ r, idx }) => (
                  <div
                    key={idx}
                    className="p-6 rounded-xl border space-y-3"
                    style={{ backgroundColor: surface, borderColor: border }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold" style={{ color: textPrimary }}>
                        {r.authorAttribution?.displayName || "Google User"}
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded bg-black/5" style={{ color: textMuted }}>
                        Google Review
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: textPrimary }}>
                      &ldquo;{r.text?.text || r.originalText?.text || ""}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* About Page */}
        {resolvedPage === "about" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 space-y-12">
            <section
              onClick={() => onSelectSection?.("about")}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center cursor-pointer"
            >
              <div className={`${aboutPhotoUrl ? "lg:col-span-7" : "lg:col-span-12 max-w-3xl"} space-y-5`}>
                <span className="text-xs font-semibold uppercase tracking-widest block" style={{ color: accent }}>
                  About {businessName}
                </span>
                <h1 className={`${fonts.heading} text-3xl sm:text-5xl font-semibold`} style={{ color: textPrimary }}>
                  {config.about.heading}
                </h1>
                <p className="text-base leading-relaxed" style={{ color: textMuted }}>
                  {config.about.body}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  {config.services.length > 0 &&
                    renderOfferingsAction(
                      `Explore ${offeringsMeta.label}`,
                      "px-6 py-3 rounded-xl text-sm font-semibold",
                      { backgroundColor: accent, color: accentText }
                    )}
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="px-6 py-3 rounded-xl text-sm font-semibold border"
                    style={{ borderColor: border, backgroundColor: surface, color: textPrimary }}
                  >
                    Get directions
                  </a>
                </div>
              </div>
              {aboutPhotoUrl && (
                <div className="lg:col-span-5">
                  <div className="rounded-2xl overflow-hidden border aspect-[4/3]" style={{ borderColor: border }}>
                    <img src={aboutPhotoUrl} alt={businessName} className="w-full h-full object-cover" />
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Contact Page */}
        {resolvedPage === "contact" && (
          <div
            onClick={() => onSelectSection?.("contact")}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 space-y-10"
          >
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest block mb-1.5" style={{ color: accent }}>
                Get In Touch
              </span>
              <h1 className={`${fonts.heading} text-3xl sm:text-5xl font-semibold`} style={{ color: textPrimary }}>
                {copyText(config.copy, "contact", "title", `Connect with ${businessName}`)}
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {phone && telHref && (
                <a
                  href={telHref}
                  onClick={(e) => e.stopPropagation()}
                  className="p-6 rounded-xl border space-y-2 hover:opacity-90"
                  style={{ backgroundColor: surface, borderColor: border }}
                >
                  <Phone className="w-5 h-5" style={{ color: accent }} strokeWidth={1.5} />
                  <h2 className={`${fonts.heading} text-xl font-semibold`} style={{ color: textPrimary }}>
                    Phone
                  </h2>
                  <p className="text-sm font-medium" style={{ color: accent }}>{phone}</p>
                </a>
              )}
              {whatsappEnabled && whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-6 rounded-xl border space-y-2 hover:opacity-90"
                  style={{ backgroundColor: surface, borderColor: border }}
                >
                  <MessageCircle className="w-5 h-5" style={{ color: accent }} strokeWidth={1.5} />
                  <h2 className={`${fonts.heading} text-xl font-semibold`} style={{ color: textPrimary }}>
                    WhatsApp
                  </h2>
                  <p className="text-sm font-medium" style={{ color: accent }}>Start chat →</p>
                </a>
              )}
              {ownerEmail && (
                <a
                  href={`mailto:${ownerEmail}`}
                  onClick={(e) => e.stopPropagation()}
                  className="p-6 rounded-xl border space-y-2 hover:opacity-90"
                  style={{ backgroundColor: surface, borderColor: border }}
                >
                  <Mail className="w-5 h-5" style={{ color: accent }} strokeWidth={1.5} />
                  <h2 className={`${fonts.heading} text-xl font-semibold`} style={{ color: textPrimary }}>
                    Email
                  </h2>
                  <p className="text-sm font-medium break-words" style={{ color: accent }}>{ownerEmail}</p>
                </a>
              )}
              {address && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-6 rounded-xl border space-y-2 hover:opacity-90"
                  style={{ backgroundColor: surface, borderColor: border }}
                >
                  <MapPin className="w-5 h-5" style={{ color: accent }} strokeWidth={1.5} />
                  <h2 className={`${fonts.heading} text-xl font-semibold`} style={{ color: textPrimary }}>
                    Location
                  </h2>
                  <p className="text-sm leading-relaxed break-words" style={{ color: textMuted }}>{address}</p>
                </a>
              )}
            </div>

            <div className="rounded-2xl overflow-hidden border min-h-[360px]" style={{ borderColor: border }}>
              <iframe
                title={`Map for ${businessName}`}
                src={buildEmbedMapUrl(place)}
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-[380px] border-0"
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        className="py-12 px-4 sm:px-6 lg:px-8 border-t"
        style={{
          backgroundColor: themeSpec.footerBg,
          color: themeSpec.footerText,
          borderColor: "rgba(255,255,255,0.1)",
        }}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-2">
            <div className={`${fonts.heading} text-lg font-semibold`}>{businessName}</div>
            {place.primaryTypeDisplayName?.text && (
              <p className="text-xs opacity-75">{place.primaryTypeDisplayName.text}</p>
            )}
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="font-semibold uppercase tracking-wider opacity-85">Contact</div>
            {address && <p className="opacity-75 leading-relaxed">{address}</p>}
            {phone && telHref && (
              <a href={telHref} className="block hover:underline">{phone}</a>
            )}
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="font-semibold uppercase tracking-wider opacity-85">Hours</div>
            {groupedHours.length > 0 ? (
              groupedHours.slice(0, 4).map((r) => (
                <p key={r.days} className="opacity-75">
                  <span className="opacity-100 font-medium">{r.days}:</span> {r.hours}
                </p>
              ))
            ) : (
              <p className="opacity-75">Hours listed on Google Maps</p>
            )}
          </div>
          <div className="space-y-2 text-xs">
            <div className="font-semibold uppercase tracking-wider opacity-85">Connect</div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block hover:underline"
            >
              Google Maps
            </a>
            <p className="opacity-70 pt-2">Data from Google Places • Built with Pinsite</p>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Bar */}
      <div
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t px-4 py-3"
        style={{ backgroundColor: headerBg, borderColor: headerBorder }}
      >
        <div className={`grid gap-3 ${telHref ? "grid-cols-2" : "grid-cols-1"}`}>
          {telHref && (
            <a
              href={telHref}
              className="py-2.5 px-3 rounded-lg text-sm font-semibold border inline-flex items-center justify-center gap-2"
              style={{ borderColor: headerBorder, backgroundColor: surface, color: textPrimary }}
            >
              <Phone className="w-4 h-4" strokeWidth={1.5} />
              <span>Call</span>
            </a>
          )}
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2"
            style={{ backgroundColor: accent, color: accentText }}
          >
            <Navigation className="w-4 h-4" strokeWidth={1.5} />
            <span>Directions</span>
          </a>
        </div>
      </div>
    </div>
  );
}
