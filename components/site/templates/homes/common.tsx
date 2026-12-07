"use client";

import * as React from "react";
import { Check, Mail, MessageCircle, Star } from "lucide-react";
import type { BuiltinSectionId, CustomSection } from "@/lib/ai/schema";
import { CustomSectionBlock } from "../../CustomSectionBlock";
import type { TemplateData } from "../data";
import {
  DirectionsCta,
  Eyebrow,
  GalleryButton,
  HoursList,
  MapEmbed,
  OpenBadge,
  PageLink,
  Photo,
  PrimaryCta,
  ReviewCard,
  Sel,
  SectionTitle,
  Wrap,
  btnRadius,
  cardRadius,
  headingStyle,
  HighlightsHead,
} from "../ui";

export type Renderer = (d: TemplateData) => React.ReactNode;
export type Renderers = Partial<Record<BuiltinSectionId, Renderer>>;

export function surfaceCard(d: TemplateData): React.CSSProperties {
  return {
    backgroundColor: d.spec.palette.surface,
    borderColor: d.spec.palette.border,
  };
}

export function DefaultAbout(d: TemplateData) {
  return (
    <Sel d={d} id="about" className="py-16 sm:py-24">
      <Wrap className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center">
        {d.aboutUrl && (
          <Photo d={d} src={d.aboutUrl} alt={`${d.name} interior`} className={`w-full aspect-[4/3] ${cardRadius[d.spec.radius]}`} />
        )}
        <div className={d.aboutUrl ? "" : "md:col-span-2 max-w-3xl"}>
          <SectionTitle d={d} sid="about" eyebrow="About" title={d.config.about.heading} />
          <p className="mt-5 leading-relaxed opacity-85 whitespace-pre-line">{d.config.about.body}</p>
        </div>
      </Wrap>
    </Sel>
  );
}

export function DefaultHighlights(d: TemplateData) {
  const items = d.config.highlights;
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="highlights" className="py-14" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap><HighlightsHead d={d} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((h) => (
            <div key={h.label} className={`flex gap-3 p-5 border ${cardRadius[d.spec.radius]}`} style={surfaceCard(d)}>
              <Check className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.5} style={{ color: d.accent }} />
              <div>
                <p className="font-semibold">{h.label}</p>
                {h.description && <p className="text-sm opacity-75 mt-1">{h.description}</p>}
              </div>
            </div>
          ))}
        </div>
      </Wrap>
    </Sel>
  );
}

export function DefaultServices(d: TemplateData) {
  const o = d.spec.offerings;
  if (d.services.length === 0) return null;
  return (
    <Sel d={d} id="services" className="py-16 sm:py-24">
      <Wrap>
        <SectionTitle d={d} sid="services" eyebrow={o.eyebrow} title={o.heading} />
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {d.services.slice(0, 6).map((s) => (
            <article key={s.index} className={`border overflow-hidden ${cardRadius[d.spec.radius]}`} style={surfaceCard(d)}>
              {s.photoUrl && <Photo d={d} src={s.photoUrl} alt={s.name} className="w-full aspect-[16/10]" />}
              <div className="p-6">
                <h3 className={`text-xl mb-2 ${d.spec.headingClass}`} style={headingStyle(d)}>{s.name}</h3>
                {s.description && <p className="text-sm opacity-80 leading-relaxed">{s.description}</p>}
              </div>
            </article>
          ))}
        </div>
        {d.services.length > 6 && (
          <PageLink d={d} page="menu" className="inline-block mt-8 text-sm font-semibold underline" style={{ color: d.accent }}>
            See all {d.spec.offerings.nav.toLowerCase()}
          </PageLink>
        )}
      </Wrap>
    </Sel>
  );
}

export function DefaultGallery(d: TemplateData) {
  const items = d.gallery.slice(0, 6);
  if (items.length === 0) {
    if (!d.onUploadGalleryClick) return null;
    return (
      <Sel d={d} id="gallery" className="py-14">
        <Wrap><p className="opacity-70">No gallery photos yet.</p><GalleryButton d={d} /></Wrap>
      </Sel>
    );
  }
  return (
    <Sel d={d} id="gallery" className="py-16 sm:py-24">
      <Wrap>
        <div className="flex items-end justify-between gap-4 mb-8">
          <SectionTitle d={d} sid="gallery" eyebrow="Gallery" title="A look inside" />
          {d.gallery.length > 6 && (
            <PageLink d={d} page="gallery" className="text-sm font-semibold underline shrink-0" style={{ color: d.accent }}>
              View all
            </PageLink>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {items.map((g, i) => (
            <Photo key={`${g.idx}-${i}`} d={d} src={g.url} alt={g.caption || `${d.name} photo ${i + 1}`} className={`w-full aspect-square ${cardRadius[d.spec.radius]}`} />
          ))}
        </div>
      </Wrap>
    </Sel>
  );
}

export function DefaultReviews(d: TemplateData) {
  const items = d.reviews.slice(0, 3);
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="reviews" className="py-16 sm:py-24" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap>
        <div className="flex items-end justify-between gap-4 mb-10">
          <SectionTitle d={d} sid="reviews" eyebrow="Google reviews" title="What people say" />
          {d.reviews.length > 3 && (
            <PageLink d={d} page="reviews" className="text-sm font-semibold underline shrink-0" style={{ color: d.accent }}>
              Read more
            </PageLink>
          )}
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {items.map((r) => (
            <ReviewCard key={r.idx} d={d} r={r} className={`border ${cardRadius[d.spec.radius]}`} style={surfaceCard(d)} />
          ))}
        </div>
      </Wrap>
    </Sel>
  );
}

export function DefaultHours(d: TemplateData) {
  if (d.hours.length === 0) return null;
  return (
    <Sel d={d} id="hours" className="py-16 sm:py-20">
      <Wrap className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <SectionTitle d={d} sid="hours" eyebrow="Opening hours" title="When to visit" />
          <div className="mt-4"><OpenBadge d={d} /></div>
        </div>
        <div className={`border p-6 ${cardRadius[d.spec.radius]}`} style={surfaceCard(d)}>
          <HoursList d={d} />
        </div>
      </Wrap>
    </Sel>
  );
}

export function DefaultLocation(d: TemplateData) {
  if (!d.address && !d.place.location) return null;
  return (
    <Sel d={d} id="location" className="py-16 sm:py-20" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap className="grid md:grid-cols-5 gap-8 items-stretch">
        <div className="md:col-span-2 flex flex-col justify-center gap-5">
          <SectionTitle d={d} sid="location" eyebrow="Find us" title="Location" />
          {d.address && <p className="opacity-85">{d.address}</p>}
          <div><DirectionsCta d={d} /></div>
        </div>
        <MapEmbed d={d} className={`md:col-span-3 h-72 md:h-full min-h-[280px] ${cardRadius[d.spec.radius]}`} />
      </Wrap>
    </Sel>
  );
}

export function DefaultContact(d: TemplateData) {
  return (
    <Sel d={d} id="contact" className="py-16 sm:py-20" style={{ backgroundColor: d.accent, color: d.onAccent }}>
      <Wrap className="text-center">
        <h2 className={`text-3xl sm:text-4xl mb-4 ${d.spec.headingClass}`} style={headingStyle(d)}>
          {d.t("contact", { title: d.config.hero.primaryCta.label || "Get in touch" }).title}
        </h2>
        {d.t("contact", { body: d.address }).body && (
          <p className="opacity-90 mb-6 whitespace-pre-line">{d.t("contact", { body: d.address }).body}</p>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          {d.telHref && (
            <a href={d.telHref} className="px-6 py-3 text-sm font-semibold" style={{ backgroundColor: d.onAccent, color: d.accent, borderRadius: d.spec.radius === "pill" ? 999 : d.spec.radius === "none" ? 0 : 10 }}>
              Call {d.phone}
            </a>
          )}
          <a href={d.directionsUrl} target="_blank" rel="noopener noreferrer" className="px-6 py-3 text-sm font-semibold border" style={{ borderColor: d.onAccent, borderRadius: d.spec.radius === "pill" ? 999 : d.spec.radius === "none" ? 0 : 10 }}>
            {d.t("contact", { cta: "Directions" }).cta}
          </a>
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-5 text-sm">
          {d.whatsappHref && <a href={d.whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline"><MessageCircle className="w-4 h-4" strokeWidth={1.5} />WhatsApp</a>}
          {d.emailHref && <a href={d.emailHref} className="inline-flex items-center gap-1.5 underline"><Mail className="w-4 h-4" strokeWidth={1.5} />Email</a>}
        </div>
      </Wrap>
    </Sel>
  );
}


function RatingChip({ d, light = false }: { d: TemplateData; light?: boolean }) {
  if (typeof d.rating !== "number") return null;
  return (
    <span
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold ${light ? "bg-white/15 text-white backdrop-blur" : "border"}`}
      style={light ? undefined : surfaceCard(d)}
    >
      <Star className="w-4 h-4" strokeWidth={1.5} style={{ color: d.accent, fill: d.accent }} />
      {d.rating.toFixed(1)}
      {typeof d.ratingCount === "number" && <span className="font-normal opacity-80">· {d.ratingCount} on Google</span>}
    </span>
  );
}

/** Alternative hero layouts used by themes whose heroStyle is not "default". */
export function AltHero(d: TemplateData) {
  const style = d.spec.heroStyle;
  const h1 = `leading-[1.05] ${d.spec.headingClass}`;

  if (style === "overlay") {
    const hasImg = Boolean(d.heroUrl);
    return (
      <Sel d={d} id="hero" className="relative overflow-hidden" style={hasImg ? { color: "#fff" } : undefined}>
        {hasImg && (
          <>
            <Photo d={d} src={d.heroUrl} alt={d.name} className="absolute inset-0 w-full h-full" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,.78), rgba(0,0,0,.3) 60%, rgba(0,0,0,.45))" }} />
          </>
        )}
        <Wrap className="relative py-28 sm:py-44">
          <div className="max-w-3xl space-y-6">
            {d.heroEyebrow && <Eyebrow d={d}>{d.heroEyebrow}</Eyebrow>}
            <h1 className={`text-5xl sm:text-7xl ${h1}`} style={headingStyle(d)}>{d.config.hero.headline}</h1>
            <p className="text-lg sm:text-xl opacity-90 max-w-xl leading-relaxed">{d.config.hero.subheadline}</p>
            <div className="flex flex-wrap gap-3 pt-1"><PrimaryCta d={d} /><DirectionsCta d={d} /></div>
            <div className="flex flex-wrap items-center gap-4 pt-2"><RatingChip d={d} light={hasImg} /><OpenBadge d={d} className="opacity-90" /></div>
          </div>
        </Wrap>
      </Sel>
    );
  }

  if (style === "centered") {
    return (
      <Sel d={d} id="hero" className="pt-16 sm:pt-24 pb-10">
        <Wrap>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {d.heroEyebrow && <Eyebrow d={d}>{d.heroEyebrow}</Eyebrow>}
            <h1 className={`text-5xl sm:text-7xl ${h1}`} style={headingStyle(d)}>{d.config.hero.headline}</h1>
            <p className="text-lg opacity-80 max-w-xl mx-auto leading-relaxed">{d.config.hero.subheadline}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-1"><PrimaryCta d={d} /><DirectionsCta d={d} /></div>
            <div className="flex flex-wrap justify-center items-center gap-4"><RatingChip d={d} /><OpenBadge d={d} className="opacity-80" /></div>
          </div>
          <Photo d={d} src={d.heroUrl} alt={d.name} className={`mt-12 w-full aspect-[16/8] ${cardRadius[d.spec.radius]}`} />
        </Wrap>
      </Sel>
    );
  }

  // "split": photo flush to the left half, copy on a tinted panel
  return (
    <Sel d={d} id="hero" className="overflow-hidden">
      <div className="grid lg:grid-cols-2 min-h-[34rem]">
        <Photo d={d} src={d.heroUrl} alt={d.name} className="w-full h-72 lg:h-full" />
        <div className="flex items-center px-6 sm:px-12 lg:px-16 py-14" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
          <div className="max-w-lg space-y-6">
            {d.heroEyebrow && <Eyebrow d={d}>{d.heroEyebrow}</Eyebrow>}
            <h1 className={`text-4xl sm:text-6xl ${h1}`} style={headingStyle(d)}>{d.config.hero.headline}</h1>
            <p className="text-lg opacity-80 leading-relaxed">{d.config.hero.subheadline}</p>
            <div className="flex flex-wrap gap-3 pt-1"><PrimaryCta d={d} /><DirectionsCta d={d} /></div>
            <div className="flex flex-wrap items-center gap-4"><RatingChip d={d} /><OpenBadge d={d} className="opacity-80" /></div>
          </div>
        </div>
      </div>
    </Sel>
  );
}

const DEFAULTS: Renderers = {
  about: DefaultAbout,
  highlights: DefaultHighlights,
  services: DefaultServices,
  gallery: DefaultGallery,
  reviews: DefaultReviews,
  hours: DefaultHours,
  location: DefaultLocation,
  contact: DefaultContact,
};

/** Renders hero first, then the remaining sections in the editor's order, skipping hidden ones. */
export function HomeSections({
  d,
  hero,
  overrides = {},
}: {
  d: TemplateData;
  hero: Renderer;
  overrides?: Renderers;
}) {
  const hidden = new Set(d.config.hiddenSections);
  const customMap = new Map<string, CustomSection>(
    (d.config.customSections ?? []).map((cs) => [cs.id, cs])
  );
  const order = d.config.sectionsOrder.filter((s) => s !== "hero" && !hidden.has(s));
  return (
    <>
      {!hidden.has("hero") && (d.spec.heroStyle && d.spec.heroStyle !== "default" ? AltHero(d) : hero(d))}
      {order.map((id) => {
        const custom = customMap.get(id);
        if (custom) {
          return (
            <CustomSectionBlock
              key={id}
              section={custom}
              onSelectSection={d.onSelectSection}
              theme={{
                bg: d.spec.palette.bg,
                surface: d.spec.palette.surface,
                surfaceAlt: d.spec.palette.surfaceAlt,
                text: d.spec.palette.text,
                muted: d.spec.palette.muted,
                border: d.spec.palette.border,
                accent: d.accent,
                onAccent: d.onAccent,
                headingFont: d.spec.fontHeading,
                headingClass: d.spec.headingClass,
                cardRadiusClass: cardRadius[d.spec.radius],
                btnRadiusClass: btnRadius[d.spec.radius],
              }}
            />
          );
        }
        const r = overrides[id as BuiltinSectionId] ?? DEFAULTS[id as BuiltinSectionId];
        return r ? <React.Fragment key={id}>{r(d)}</React.Fragment> : null;
      })}
    </>
  );
}

export { PrimaryCta, DirectionsCta };
