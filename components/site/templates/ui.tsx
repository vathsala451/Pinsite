/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import Link from "next/link";
import { ImageIcon, MapPin, Phone, Star } from "lucide-react";
import type { SectionId } from "@/lib/ai/schema";
import type { TemplateRadius } from "@/lib/templates/registry";
import { buildEmbedMapUrl, buildPageHref, type RestaurantPage } from "../restaurant/types";
import type { ReviewView, TemplateData } from "./data";

export const cardRadius: Record<TemplateRadius, string> = {
  none: "rounded-none",
  sm: "rounded-md",
  lg: "rounded-2xl",
  pill: "rounded-[28px]",
};
export const btnRadius: Record<TemplateRadius, string> = {
  none: "rounded-none",
  sm: "rounded-md",
  lg: "rounded-xl",
  pill: "rounded-full",
};

export function headingStyle(d: TemplateData): React.CSSProperties {
  return { fontFamily: d.spec.fontHeading };
}

/** Wraps an editable section so clicking it in the editor selects it. */
export function Sel({
  d,
  id,
  className = "",
  style,
  children,
}: {
  d: TemplateData;
  id: SectionId;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const editable = Boolean(d.onSelectSection);
  return (
    <section
      id={id}
      style={style}
      onClick={editable ? () => d.onSelectSection?.(id) : undefined}
      className={`${className} ${editable ? "cursor-pointer hover:outline hover:outline-2 hover:-outline-offset-2 hover:outline-[color:var(--tp-accent)]" : ""}`}
    >
      {children}
    </section>
  );
}

export function Wrap({
  children,
  className = "",
  narrow,
}: {
  children: React.ReactNode;
  className?: string;
  narrow?: boolean;
}) {
  return (
    <div
      className={`mx-auto w-full px-5 sm:px-8 ${narrow ? "max-w-3xl" : "max-w-6xl"} ${className}`}
    >
      {children}
    </div>
  );
}

export function Eyebrow({
  d,
  children,
  className = "",
}: {
  d: TemplateData;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`text-xs font-semibold uppercase tracking-[0.18em] ${className}`}
      style={{ color: d.accent }}
    >
      {children}
    </p>
  );
}

export function Btn({
  d,
  href,
  external,
  variant = "solid",
  children,
  className = "",
  onDark,
}: {
  d: TemplateData;
  href: string;
  external?: boolean;
  variant?: "solid" | "outline" | "ghost";
  children: React.ReactNode;
  className?: string;
  onDark?: boolean;
}) {
  const r = btnRadius[d.spec.radius];
  const base = `inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90 ${r} ${className}`;
  const style: React.CSSProperties =
    variant === "solid"
      ? { backgroundColor: d.accent, color: d.onAccent, border: `1px solid ${d.accent}` }
      : variant === "outline"
        ? {
            border: `1px solid ${onDark ? "rgba(255,255,255,0.6)" : d.spec.palette.text}`,
            color: onDark ? "#fff" : d.spec.palette.text,
          }
        : { color: onDark ? "#fff" : d.spec.palette.text };
  const ext = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <a href={href} className={base} style={style} {...ext}>
      {children}
    </a>
  );
}

export function PrimaryCta({
  d,
  className,
  onDark,
}: {
  d: TemplateData;
  className?: string;
  onDark?: boolean;
}) {
  void onDark;
  return (
    <Btn d={d} href={d.primaryCta.href} external={d.primaryCta.external} className={className}>
      {d.primaryCta.href.startsWith("tel:") && (
        <Phone className="w-4 h-4" strokeWidth={1.5} />
      )}
      {d.primaryCta.label}
    </Btn>
  );
}

export function DirectionsCta({
  d,
  className,
  onDark,
}: {
  d: TemplateData;
  className?: string;
  onDark?: boolean;
}) {
  return (
    <Btn d={d} href={d.directionsUrl} external variant="outline" onDark={onDark} className={className}>
      <MapPin className="w-4 h-4" strokeWidth={1.5} />
      Get directions
    </Btn>
  );
}

export function Photo({
  d,
  src,
  alt,
  className = "",
}: {
  d: TemplateData;
  src: string | null | undefined;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ backgroundColor: d.spec.palette.surfaceAlt, color: d.spec.palette.muted }}
        aria-hidden
      >
        <ImageIcon className="w-8 h-8 opacity-40" strokeWidth={1.5} />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}

export function Stars({ value, color }: { value: number; color: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className="w-3.5 h-3.5"
          strokeWidth={1.5}
          style={{ color, fill: n <= Math.round(value) ? color : "transparent" }}
        />
      ))}
    </span>
  );
}

export function RatingLine({ d, className = "" }: { d: TemplateData; className?: string }) {
  if (typeof d.rating !== "number") return null;
  return (
    <span className={`inline-flex items-center gap-2 text-sm ${className}`}>
      <Stars value={d.rating} color={d.accent} />
      <span className="font-semibold">{d.rating.toFixed(1)}</span>
      {typeof d.ratingCount === "number" && (
        <span className="opacity-70">({d.ratingCount} Google reviews)</span>
      )}
    </span>
  );
}

export function OpenBadge({ d, className = "" }: { d: TemplateData; className?: string }) {
  if (d.openNow === null && !d.todayLine) return null;
  return (
    <span
      suppressHydrationWarning
      className={`inline-flex items-center gap-2 text-xs font-medium ${className}`}
    >
      {d.openNow !== null && (
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: d.openNow ? "#16A34A" : "#9CA3AF" }}
        />
      )}
      {d.openNow === null ? "" : d.openNow ? "Open now" : "Closed now"}
      {d.todayLine ? `${d.openNow === null ? "" : " · "}Today ${d.todayLine}` : ""}
    </span>
  );
}

export function HoursList({
  d,
  className = "",
  rowClass = "",
}: {
  d: TemplateData;
  className?: string;
  rowClass?: string;
}) {
  if (d.hours.length === 0) return null;
  return (
    <dl className={className}>
      {d.hours.map((row) => (
        <div
          key={row.days}
          className={`flex justify-between gap-4 py-2.5 text-sm border-b ${rowClass}`}
          style={{ borderColor: d.spec.palette.border }}
        >
          <dt className="font-medium">{row.days}</dt>
          <dd className="text-right opacity-80">{row.hours}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ReviewCard({
  d,
  r,
  className = "",
  style,
}: {
  d: TemplateData;
  r: ReviewView;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <figure className={`flex flex-col gap-3 p-6 ${className}`} style={style}>
      {typeof r.rating === "number" && <Stars value={r.rating} color={d.accent} />}
      <blockquote className="text-sm leading-relaxed line-clamp-6">{r.text}</blockquote>
      <figcaption className="mt-auto text-xs opacity-75">
        {r.authorUri ? (
          <a href={r.authorUri} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
            {r.author}
          </a>
        ) : (
          <span className="font-semibold">{r.author}</span>
        )}
        {r.when ? ` · ${r.when}` : ""} · Google review
      </figcaption>
    </figure>
  );
}

export function MapEmbed({ d, className = "" }: { d: TemplateData; className?: string }) {
  return (
    <iframe
      title={`Map showing ${d.name}`}
      src={buildEmbedMapUrl(d.place)}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className={`w-full border-0 ${className}`}
    />
  );
}

export function PageLink({
  d,
  page,
  className = "",
  style,
  children,
  onDone,
}: {
  d: TemplateData;
  page: RestaurantPage;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  onDone?: () => void;
}) {
  if (d.onNavigatePage || !d.basePath) {
    return (
      <button
        type="button"
        className={`text-left ${className}`}
        style={style}
        onClick={() => {
          d.onNavigatePage?.(page);
          onDone?.();
        }}
      >
        {children}
      </button>
    );
  }
  return (
    <Link
      href={buildPageHref(d.basePath, page, d.previewQuery, "services")}
      className={className}
      style={style}
      onClick={onDone}
    >
      {children}
    </Link>
  );
}

export function pageLabel(d: TemplateData, page: RestaurantPage): string {
  const labels: Record<RestaurantPage, string> = {
    home: "Home",
    menu: d.spec.offerings.nav,
    gallery: "Gallery",
    reviews: "Reviews",
    about: "About",
    contact: "Contact",
  };
  return labels[page];
}

export function SectionTitle({
  d,
  eyebrow,
  title,
  sid,
  align = "left",
  className = "",
}: {
  d: TemplateData;
  eyebrow?: string;
  title: string;
  /** Section id: lets the owner's edited label/title/intro replace the defaults. */
  sid?: SectionId;
  align?: "left" | "center";
  className?: string;
}) {
  const c = sid ? d.t(sid, { eyebrow, title }) : { eyebrow, title, body: undefined };
  return (
    <div className={`${align === "center" ? "text-center mx-auto" : ""} max-w-2xl ${className}`}>
      {c.eyebrow && <Eyebrow d={d} className="mb-3">{c.eyebrow}</Eyebrow>}
      <h2
        className={`text-3xl sm:text-4xl leading-tight ${d.spec.headingClass}`}
        style={headingStyle(d)}
      >
        {c.title ?? title}
      </h2>
      {sid && c.body && <p className="mt-4 opacity-80 leading-relaxed whitespace-pre-line">{c.body}</p>}
    </div>
  );
}

/** Optional heading above a highlights block; only renders once the owner adds text. */
export function HighlightsHead({ d, className = "" }: { d: TemplateData; className?: string }) {
  const c = d.t("highlights");
  if (!c.title && !c.eyebrow && !c.body) return null;
  return (
    <div className={`col-span-full w-full basis-full mb-6 ${className}`}>
      <SectionTitle d={d} sid="highlights" eyebrow={c.eyebrow} title={c.title ?? ""} />
    </div>
  );
}

export function GalleryButton({ d }: { d: TemplateData }) {
  if (!d.onUploadGalleryClick || d.gallery.length > 0) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        d.onUploadGalleryClick?.();
      }}
      className="mt-4 text-sm font-semibold underline"
      style={{ color: d.accent }}
    >
      Add photos
    </button>
  );
}
