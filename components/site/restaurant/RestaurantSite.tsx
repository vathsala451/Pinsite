"use client";

import * as React from "react";
import type { SectionId, WebsiteConfig } from "@/lib/ai/schema";
import type { PlaceDetails } from "@/lib/places/types";
import { computeOpenNow, groupOpeningHours } from "@/lib/site/hours";
import { CATEGORY_THEMES, getFontPairClass } from "../themes";
import {
  RestaurantFooter,
  RestaurantHeader,
  RestaurantMobileBottomBar,
} from "./RestaurantChrome";
import { RestaurantHomePage } from "./RestaurantHomePage";
import {
  RestaurantAboutPage,
  RestaurantContactPage,
  RestaurantGalleryPage,
  RestaurantMenuPage,
  RestaurantReviewsPage,
} from "./RestaurantSubPages";
import {
  buildDirectionsUrl,
  buildGalleryEntries,
  getContrastText,
  getPhotoUrl,
  getVisibleRestaurantPages,
  type RestaurantPage,
} from "./types";

export interface RestaurantSiteProps {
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

export function RestaurantSite({
  place,
  config,
  activePage = "home",
  basePath,
  previewQuery,
  sampleImageUrls,
  onNavigatePage,
  onSelectSection,
  onUploadGalleryClick,
}: RestaurantSiteProps) {
  const themeSpec = CATEGORY_THEMES.restaurant_cafe;
  const accent = config.theme.accent || themeSpec.defaultAccent;
  const accentText = getContrastText(accent);
  const labelAccent = accent.toLowerCase() === "#f28c28" ? "#914D00" : accent;

  const fonts =
    config.theme.fontPair === "editorial_serif"
      ? {
          heading: "font-[family-name:var(--font-playfair)]",
          body: "font-[family-name:var(--font-inter)]",
        }
      : getFontPairClass(config.theme.fontPair);

  const businessName = place.displayName?.text || "Restaurant";
  const address = place.formattedAddress || place.shortFormattedAddress || "";
  const phone =
    place.nationalPhoneNumber || place.internationalPhoneNumber || "";
  const telHref = phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : null;
  const directionsUrl = buildDirectionsUrl(place);
  const websiteUri = place.websiteUri;
  const whatsappEnabled = Boolean(
    config.ownerInputs?.whatsappEnabled && config.ownerInputs?.whatsappNumber
  );
  const whatsappDigits = (config.ownerInputs?.whatsappNumber || "").replace(
    /[^\d]/g,
    ""
  );
  const ownerEmail = config.ownerInputs?.email?.trim() || "";

  const openNow = computeOpenNow(place.regularOpeningHours);
  const groupedHours = groupOpeningHours(place.regularOpeningHours);

  const photos = place.photos ?? [];
  const uploadedPhotos = config.ownerInputs?.uploadedPhotos ?? [];
  const heroIdx = config.hero.imageIndex ?? 0;
  const googleHeroUrl =
    photos.length > 0
      ? getPhotoUrl(photos[heroIdx], undefined, heroIdx, 1400)
      : null;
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
    : activePage === "menu" ||
        activePage === "gallery" ||
        activePage === "reviews"
      ? activePage
      : "home";

  const sharedProps = {
    place,
    config,
    businessName,
    address,
    phone,
    telHref,
    directionsUrl,
    whatsappEnabled,
    whatsappDigits,
    ownerEmail,
    websiteUri,
    openNow,
    groupedHours,
    heroPhotoUrl,
    aboutPhotoUrl,
    galleryItems,
    realReviews,
    accent,
    accentText,
    labelAccent,
    fontHeading: fonts.heading,
    basePath,
    previewQuery,
    onNavigatePage,
    onSelectSection,
    onUploadGalleryClick,
  };

  return (
    <div
      className={`min-h-screen flex flex-col ${fonts.body} pb-16 md:pb-0`}
      style={{ backgroundColor: themeSpec.bg, color: themeSpec.text }}
    >
      <RestaurantHeader
        businessName={businessName}
        visiblePages={visiblePages}
        activePage={resolvedPage}
        basePath={basePath}
        previewQuery={previewQuery}
        onNavigatePage={onNavigatePage}
        telHref={telHref}
        directionsUrl={directionsUrl}
        accent={accent}
        accentText={accentText}
        fontHeading={fonts.heading}
      />

      <main className="flex-1 flex flex-col">
        {resolvedPage === "home" && <RestaurantHomePage {...sharedProps} />}
        {resolvedPage === "menu" && <RestaurantMenuPage {...sharedProps} />}
        {resolvedPage === "gallery" && <RestaurantGalleryPage {...sharedProps} />}
        {resolvedPage === "reviews" && <RestaurantReviewsPage {...sharedProps} />}
        {resolvedPage === "about" && <RestaurantAboutPage {...sharedProps} />}
        {resolvedPage === "contact" && <RestaurantContactPage {...sharedProps} />}
      </main>

      <RestaurantFooter
        businessName={businessName}
        tagline={place.primaryTypeDisplayName?.text}
        address={address}
        phone={phone}
        telHref={telHref}
        websiteUri={websiteUri}
        directionsUrl={directionsUrl}
        groupedHours={groupedHours}
        accent={accent}
        accentText={accentText}
        fontHeading={fonts.heading}
        ctaMode={
          resolvedPage === "home"
            ? "home"
            : resolvedPage === "menu" && config.services.length > 0
              ? "menu"
              : "none"
        }
      />

      <RestaurantMobileBottomBar
        telHref={telHref}
        directionsUrl={directionsUrl}
        accent={accent}
        accentText={accentText}
      />
    </div>
  );
}
