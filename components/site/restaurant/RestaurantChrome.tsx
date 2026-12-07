"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Navigation, Phone, Utensils, X } from "lucide-react";
import type { GroupedHoursRow } from "@/lib/site/hours";
import {
  buildPageHref,
  RESTAURANT_PAGE_LABELS,
  type RestaurantPage,
} from "./types";

interface NavItemProps {
  page: RestaurantPage;
  active: boolean;
  basePath?: string;
  previewQuery?: boolean;
  onNavigatePage?: (page: RestaurantPage) => void;
  className: string;
  onClickDone?: () => void;
}

function RestaurantNavItem({
  page,
  active,
  basePath,
  previewQuery,
  onNavigatePage,
  className,
  onClickDone,
}: NavItemProps) {
  const label = RESTAURANT_PAGE_LABELS[page];

  if (onNavigatePage || !basePath) {
    return (
      <button
        type="button"
        onClick={() => {
          onNavigatePage?.(page);
          onClickDone?.();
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
      href={buildPageHref(basePath, page, previewQuery)}
      aria-current={active ? "page" : undefined}
      onClick={onClickDone}
      className={className}
    >
      {label}
    </Link>
  );
}

interface RestaurantHeaderProps {
  businessName: string;
  visiblePages: RestaurantPage[];
  activePage: RestaurantPage;
  basePath?: string;
  previewQuery?: boolean;
  onNavigatePage?: (page: RestaurantPage) => void;
  telHref: string | null;
  directionsUrl: string;
  accent: string;
  accentText: string;
  fontHeading: string;
}

export function RestaurantHeader({
  businessName,
  visiblePages,
  activePage,
  basePath,
  previewQuery,
  onNavigatePage,
  telHref,
  directionsUrl,
  accent,
  accentText,
  fontHeading,
}: RestaurantHeaderProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const primaryLabel = telHref ? "Call to order" : "Get directions";
  const primaryHref = telHref || directionsUrl;
  const primaryExternal = !telHref;

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: "#1E1410",
        borderColor: "rgba(255,255,255,0.08)",
        color: "#FFFFFF",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] md:h-[76px] flex items-center justify-between gap-3">
        {/* Brand Logo + Name */}
        <div className="flex items-center gap-2.5 min-w-0 shrink">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-white/10"
            style={{ backgroundColor: "#2C1E18", color: accent }}
          >
            <Utensils className="w-4 h-4" strokeWidth={1.5} />
          </div>
          {onNavigatePage || !basePath ? (
            <button
              type="button"
              onClick={() => onNavigatePage?.("home")}
              className={`${fontHeading} text-base sm:text-lg font-medium text-white truncate text-left`}
            >
              {businessName}
            </button>
          ) : (
            <Link
              href={buildPageHref(basePath, "home", previewQuery)}
              className={`${fontHeading} text-base sm:text-lg font-medium text-white truncate`}
            >
              {businessName}
            </Link>
          )}
        </div>

        {/* Desktop & Tablet Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 lg:gap-7 shrink-0"
        >
          {visiblePages.map((page) => {
            const active = page === activePage;
            return (
              <RestaurantNavItem
                key={page}
                page={page}
                active={active}
                basePath={basePath}
                previewQuery={previewQuery}
                onNavigatePage={onNavigatePage}
                className={`text-[13px] lg:text-sm whitespace-nowrap transition-colors ${
                  active
                    ? "text-white font-semibold border-b-2 border-[#F28C28] py-1"
                    : "text-[#A99B94] hover:text-white font-normal py-1"
                }`}
              />
            );
          })}
        </nav>

        {/* Desktop & Tablet Primary CTA */}
        <div className="hidden md:flex items-center shrink-0">
          <a
            href={primaryHref}
            target={primaryExternal ? "_blank" : undefined}
            rel={primaryExternal ? "noopener noreferrer" : undefined}
            className="px-4 py-2 rounded-lg text-xs lg:text-sm font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent, color: accentText }}
          >
            {primaryLabel}
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          className="md:hidden w-10 h-10 rounded-lg flex items-center justify-center text-white hover:bg-white/10 transition-colors shrink-0"
        >
          {menuOpen ? (
            <X className="w-5 h-5" strokeWidth={1.5} />
          ) : (
            <Menu className="w-5 h-5" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div
          className="md:hidden border-t px-4 py-4 space-y-2"
          style={{
            backgroundColor: "#1E1410",
            borderColor: "rgba(255,255,255,0.1)",
          }}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {visiblePages.map((page) => {
              const active = page === activePage;
              return (
                <RestaurantNavItem
                  key={page}
                  page={page}
                  active={active}
                  basePath={basePath}
                  previewQuery={previewQuery}
                  onNavigatePage={onNavigatePage}
                  onClickDone={() => setMenuOpen(false)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-white/10 text-white font-semibold"
                      : "text-[#D6C2BC] hover:bg-white/5 hover:text-white"
                  }`}
                />
              );
            })}
          </nav>
          <div className="pt-2 border-t border-white/10">
            <a
              href={primaryHref}
              target={primaryExternal ? "_blank" : undefined}
              rel={primaryExternal ? "noopener noreferrer" : undefined}
              onClick={() => setMenuOpen(false)}
              className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
              style={{ backgroundColor: accent, color: accentText }}
            >
              {telHref ? (
                <Phone className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Navigation className="w-4 h-4" strokeWidth={1.5} />
              )}
              <span>{primaryLabel}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

interface RestaurantMobileBottomBarProps {
  telHref: string | null;
  directionsUrl: string;
  accent: string;
  accentText: string;
}

export function RestaurantMobileBottomBar({
  telHref,
  directionsUrl,
  accent,
  accentText,
}: RestaurantMobileBottomBarProps) {
  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t px-4 py-3"
      style={{
        backgroundColor: "#1E1410",
        borderColor: "rgba(255,255,255,0.1)",
      }}
    >
      <div className={`grid gap-3 ${telHref ? "grid-cols-2" : "grid-cols-1"}`}>
        {telHref && (
          <a
            href={telHref}
            className="py-2.5 px-3 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2"
            style={{ backgroundColor: "#F8F1E7", color: "#1E1410" }}
          >
            <Phone className="w-4 h-4" strokeWidth={1.5} />
            <span>Call Us</span>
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
  );
}

interface RestaurantFooterProps {
  businessName: string;
  tagline?: string;
  address: string;
  phone: string;
  telHref: string | null;
  websiteUri?: string;
  directionsUrl: string;
  groupedHours: GroupedHoursRow[];
  accent: string;
  accentText: string;
  fontHeading: string;
  ctaMode?: "home" | "menu" | "none";
}

export function RestaurantFooter({
  businessName,
  tagline,
  address,
  phone,
  telHref,
  websiteUri,
  directionsUrl,
  groupedHours,
  accent,
  accentText,
  fontHeading,
  ctaMode = "none",
}: RestaurantFooterProps) {
  return (
    <div style={{ backgroundColor: "#1E1410", color: "#FFFFFF" }}>
      {ctaMode !== "none" && (
        <section
          className="py-12 px-4 sm:px-6 lg:px-8 border-b"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}
        >
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className={`${fontHeading} text-2xl sm:text-3xl font-semibold text-white`}>
                {ctaMode === "menu"
                  ? "Ready to place your order?"
                  : telHref
                    ? "Hungry? Call to order"
                    : `Visit ${businessName}`}
              </h2>
              <p className="text-sm text-[#A99B94]">
                {ctaMode === "menu"
                  ? "Call directly for fresh preparation and pickup times."
                  : "Traditional recipes and warm hospitality."}
              </p>
            </div>
            <div className="shrink-0">
              {telHref ? (
                <a
                  href={telHref}
                  className="px-6 py-3.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent, color: accentText }}
                >
                  <Phone className="w-4 h-4" strokeWidth={1.5} />
                  <span>{phone}</span>
                </a>
              ) : (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent, color: accentText }}
                >
                  <Navigation className="w-4 h-4" strokeWidth={1.5} />
                  <span>Get directions</span>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <footer className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-2">
            <div className={`${fontHeading} text-lg font-medium text-white`}>
              {businessName}
            </div>
            <p className="text-xs text-[#A99B94] leading-relaxed">
              {tagline || "Authentic culinary experiences crafted with care."}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold uppercase tracking-wider text-[#FFB77D]">
              Location &amp; Contact
            </div>
            {address && (
              <p className="text-[#D6C2BC] leading-relaxed">{address}</p>
            )}
            {phone && telHref && (
              <a
                href={telHref}
                className="block text-[#F8F1E7] hover:underline"
              >
                {phone}
              </a>
            )}
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold uppercase tracking-wider text-[#FFB77D]">
              Opening Hours
            </div>
            {groupedHours.length > 0 ? (
              groupedHours.slice(0, 4).map((row) => (
                <p key={row.days} className="text-[#D6C2BC]">
                  <span className="text-[#F8F1E7]">{row.days}:</span> {row.hours}
                </p>
              ))
            ) : (
              <p className="text-[#D6C2BC]">Hours available on Google Maps</p>
            )}
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-semibold uppercase tracking-wider text-[#FFB77D]">
              Connect
            </div>
            <div className="flex flex-col gap-1.5">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F8F1E7] hover:underline"
              >
                Google Maps
              </a>
              {websiteUri && (
                <a
                  href={websiteUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F8F1E7] hover:underline"
                >
                  Official website
                </a>
              )}
            </div>
            <p className="text-[#A99B94] pt-2">
              Data from Google Places • Built with Pinsite
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
