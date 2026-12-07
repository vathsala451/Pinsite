"use client";

import * as React from "react";
import { Menu, Navigation, Phone, X } from "lucide-react";
import type { SectionId, WebsiteConfig } from "@/lib/ai/schema";
import type { PlaceDetails } from "@/lib/places/types";
import type { RestaurantPage } from "../restaurant/types";
import { buildTemplateData, type TemplateData } from "./data";
import { TemplateSubPage } from "./SubPages";
import { HOMES } from "./homes";
import { PageLink, btnRadius, headingStyle, pageLabel } from "./ui";
import { HoursList } from "./ui";

export interface TemplateSiteProps {
  place: PlaceDetails;
  config: WebsiteConfig;
  activePage?: RestaurantPage;
  basePath?: string;
  previewQuery?: boolean;
  sampleImageUrls?: string[];
  onNavigatePage?: (page: RestaurantPage) => void;
  onSelectSection?: (id: SectionId) => void;
  onUploadGalleryClick?: () => void;
}

type HeaderVariant = "bar" | "centered" | "minimal";
const HEADER_VARIANT: Record<string, HeaderVariant> = {
  "heritage-stay": "centered",
  "atelier-beauty": "centered",
  "curate-store": "minimal",
};

function Header({ d, active }: { d: TemplateData; active: RestaurantPage }) {
  const [open, setOpen] = React.useState(false);
  const p = d.spec.palette;
  const variant = HEADER_VARIANT[d.spec.id] ?? "bar";
  const dark = d.spec.mode === "dark";
  const navClass = (page: RestaurantPage) =>
    `text-sm transition-opacity ${page === active ? "font-semibold" : "opacity-70 hover:opacity-100"} ${
      d.spec.id === "iron-pulse" ? "uppercase tracking-wider" : ""
    }`;
  const activeStyle = (page: RestaurantPage) =>
    page === active ? { borderBottom: `2px solid ${d.accent}` } : undefined;

  const brand = (
    <PageLink
      d={d}
      page="home"
      className={`text-xl truncate ${d.spec.headingClass}`}
      style={headingStyle(d)}
    >
      {d.name}
    </PageLink>
  );
  const nav = (
    <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
      {d.pages.map((page) => (
        <PageLink key={page} d={d} page={page} className={`${navClass(page)} py-1`} style={activeStyle(page)}>
          {pageLabel(d, page)}
        </PageLink>
      ))}
    </nav>
  );
  const cta = d.telHref ? (
    <a
      href={d.telHref}
      className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold ${btnRadius[d.spec.radius]}`}
      style={{ backgroundColor: d.accent, color: d.onAccent }}
    >
      <Phone className="w-4 h-4" strokeWidth={1.5} />
      {d.phone}
    </a>
  ) : (
    <a
      href={d.directionsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold ${btnRadius[d.spec.radius]}`}
      style={{ backgroundColor: d.accent, color: d.onAccent }}
    >
      <Navigation className="w-4 h-4" strokeWidth={1.5} />
      Directions
    </a>
  );
  const burger = (
    <button
      type="button"
      className="md:hidden p-2"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      onClick={() => setOpen((v) => !v)}
    >
      {open ? <X className="w-5 h-5" strokeWidth={1.5} /> : <Menu className="w-5 h-5" strokeWidth={1.5} />}
    </button>
  );

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: dark ? p.surface : p.bg,
        borderColor: p.border,
        color: p.text,
      }}
    >
      {variant === "centered" ? (
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex flex-col items-center gap-3 relative">
          <div className="w-full flex items-center justify-between md:justify-center">
            {brand}
            <div className="md:hidden">{burger}</div>
          </div>
          {nav}
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {brand}
          {nav}
          <div className="flex items-center gap-2">
            {variant === "bar" && cta}
            {burger}
          </div>
        </div>
      )}
      {open && (
        <div className="md:hidden border-t px-5 py-3 flex flex-col gap-1" style={{ borderColor: p.border, backgroundColor: p.bg }}>
          {d.pages.map((page) => (
            <PageLink key={page} d={d} page={page} onDone={() => setOpen(false)} className="py-2.5 text-base font-medium">
              {pageLabel(d, page)}
            </PageLink>
          ))}
        </div>
      )}
    </header>
  );
}

function Footer({ d }: { d: TemplateData }) {
  const p = d.spec.palette;
  const year = new Date().getFullYear();
  return (
    <footer style={{ backgroundColor: p.footerBg, color: p.footerText }} className="mt-auto">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid gap-10 md:grid-cols-3">
        <div>
          <p className={`text-2xl mb-3 ${d.spec.headingClass}`} style={headingStyle(d)}>{d.name}</p>
          {d.t("footer", { body: d.typeLabel }).body && (
            <p className="text-sm opacity-70 whitespace-pre-line">{d.t("footer", { body: d.typeLabel }).body}</p>
          )}
        </div>
        <div className="text-sm space-y-2 opacity-90">
          {d.address && <p>{d.address}</p>}
          {d.telHref && <p><a href={d.telHref} className="hover:underline">{d.phone}</a></p>}
          {d.emailHref && <p><a href={d.emailHref} className="hover:underline">{d.emailHref.replace("mailto:", "")}</a></p>}
          <p className="flex gap-4 pt-2">
            <a href={d.directionsUrl} target="_blank" rel="noopener noreferrer" className="underline">Directions</a>
            {d.websiteUri && <a href={d.websiteUri} target="_blank" rel="noopener noreferrer" className="underline">Website</a>}
          </p>
        </div>
        <div className="text-sm">
          <HoursList d={d} rowClass="!border-white/10" />
        </div>
      </div>
      <div className="border-t border-white/10 px-5 sm:px-8 py-5 text-xs opacity-60 text-center">
        © {year} {d.name}. Hours, ratings and reviews from Google. Built with Pinsite.
      </div>
    </footer>
  );
}

function MobileBar({ d }: { d: TemplateData }) {
  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-2 border-t"
      style={{ backgroundColor: d.spec.palette.surface, borderColor: d.spec.palette.border }}
    >
      {d.telHref ? (
        <a href={d.telHref} className="py-3.5 text-sm font-semibold text-center flex items-center justify-center gap-2" style={{ backgroundColor: d.accent, color: d.onAccent }}>
          <Phone className="w-4 h-4" strokeWidth={1.5} /> Call
        </a>
      ) : (
        <span />
      )}
      <a
        href={d.directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`py-3.5 text-sm font-semibold text-center flex items-center justify-center gap-2 ${d.telHref ? "" : "col-span-2"}`}
        style={{ color: d.spec.palette.text }}
      >
        <Navigation className="w-4 h-4" strokeWidth={1.5} /> Directions
      </a>
    </div>
  );
}

export function TemplateSite(props: TemplateSiteProps) {
  const { activePage = "home" } = props;
  const d = buildTemplateData(props);
  const page = d.pages.includes(activePage) || activePage === "menu" || activePage === "gallery" || activePage === "reviews" ? activePage : "home";
  const Home = HOMES[d.spec.id];

  return (
    <div
      className="tp-root min-h-screen flex flex-col pb-14 md:pb-0"
      style={
        {
          backgroundColor: d.spec.palette.bg,
          color: d.spec.palette.text,
          fontFamily: d.spec.fontBody,
          "--tp-accent": d.accent,
        } as React.CSSProperties
      }
    >
      <Header d={d} active={page} />
      <main className="flex-1 flex flex-col">
        {page === "home" ? <Home d={d} /> : <TemplateSubPage d={d} page={page} />}
      </main>
      <Footer d={d} />
      <MobileBar d={d} />
    </div>
  );
}
