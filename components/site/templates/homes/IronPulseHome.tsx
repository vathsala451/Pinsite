"use client";

import type { TemplateData } from "../data";
import { Btn, DirectionsCta, OpenBadge, PageLink, Photo, RatingLine, Sel, SectionTitle, Wrap, headingStyle, HighlightsHead } from "../ui";
import { HomeSections } from "./common";

function hero(d: TemplateData) {
  return (
    <Sel d={d} id="hero">
      <div className="relative min-h-[88vh] flex items-end overflow-hidden">
        <Photo d={d} src={d.heroUrl} alt={d.name} className="absolute inset-0 w-full h-full opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/70 to-transparent" />
        <Wrap className="relative pb-16 pt-32">
          <span className="inline-block h-1.5 w-20 mb-6" style={{ backgroundColor: d.accent }} />
          <h1 className={`text-6xl sm:text-8xl lg:text-9xl leading-[0.95] max-w-5xl ${d.spec.headingClass}`} style={headingStyle(d)}>
            {d.config.hero.headline}
          </h1>
          <p className="mt-6 max-w-xl text-lg opacity-80">{d.config.hero.subheadline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn d={d} href={d.primaryCta.href} external={d.primaryCta.external} className="uppercase tracking-wider">{d.primaryCta.label}</Btn>
            <DirectionsCta d={d} onDark className="uppercase tracking-wider" />
          </div>
        </Wrap>
      </div>
      <div style={{ backgroundColor: d.accent, color: d.onAccent }}>
        <Wrap className="py-4 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 text-sm font-semibold uppercase tracking-wider">
          <OpenBadge d={d} className="!font-semibold uppercase" />
          {typeof d.rating === "number" && <span>★ {d.rating.toFixed(1)}{typeof d.ratingCount === "number" ? ` · ${d.ratingCount} Google reviews` : ""}</span>}
          {d.address && <span className="hidden md:inline truncate max-w-md normal-case tracking-normal font-medium">{d.address}</span>}
        </Wrap>
      </div>
    </Sel>
  );
}

function services(d: TemplateData) {
  if (d.services.length === 0) return null;
  return (
    <Sel d={d} id="services" className="py-20 sm:py-28">
      <Wrap>
        <SectionTitle d={d} sid="services" eyebrow={d.spec.offerings.eyebrow} title={d.spec.offerings.heading} />
        <div className="mt-12 border-t" style={{ borderColor: d.spec.palette.border }}>
          {d.services.slice(0, 8).map((s, i) => (
            <div key={s.index} className="grid grid-cols-[auto_1fr] md:grid-cols-[100px_1fr_1.2fr] gap-x-6 gap-y-2 items-baseline py-7 border-b group" style={{ borderColor: d.spec.palette.border }}>
              <span className="text-4xl font-bold opacity-40 group-hover:opacity-100 transition-opacity" style={{ ...headingStyle(d), color: d.accent }}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={`text-2xl sm:text-3xl ${d.spec.headingClass}`} style={headingStyle(d)}>{s.name}</h3>
              {s.description && <p className="col-span-2 md:col-span-1 text-sm opacity-70 leading-relaxed">{s.description}</p>}
            </div>
          ))}
        </div>
      </Wrap>
    </Sel>
  );
}

function highlights(d: TemplateData) {
  const items = d.config.highlights;
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="highlights" className="pb-16">
      <Wrap className="flex flex-wrap gap-3"><HighlightsHead d={d} />
        {items.slice(0, 8).map((h) => (
          <span key={h.label} className="px-4 py-2 text-xs font-semibold uppercase tracking-wider border" style={{ borderColor: d.accent, color: d.accent }}>{h.label}</span>
        ))}
      </Wrap>
    </Sel>
  );
}

function gallery(d: TemplateData) {
  const items = d.gallery.slice(0, 6);
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="gallery" className="py-20">
      <Wrap>
        <div className="flex items-end justify-between gap-4 mb-8">
          <SectionTitle d={d} sid="gallery" eyebrow="Inside" title="The floor" />
          {d.gallery.length > 6 && <PageLink d={d} page="gallery" className="uppercase text-xs font-bold tracking-wider shrink-0" style={{ color: d.accent }}>All photos →</PageLink>}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
          {items.map((g, i) => <Photo key={`${g.idx}-${i}`} d={d} src={g.url} alt={`${d.name} photo ${i + 1}`} className="w-full aspect-[4/3] grayscale hover:grayscale-0 transition" />)}
        </div>
      </Wrap>
    </Sel>
  );
}

function about(d: TemplateData) {
  return (
    <Sel d={d} id="about" className="py-20" style={{ backgroundColor: d.spec.palette.surface }}>
      <Wrap className="grid md:grid-cols-2 gap-10 items-center">
        <div>
          <SectionTitle d={d} sid="about" eyebrow="About" title={d.config.about.heading} />
          <p className="mt-5 opacity-80 leading-relaxed whitespace-pre-line">{d.config.about.body}</p>
          <div className="mt-5"><RatingLine d={d} /></div>
        </div>
        {d.aboutUrl && <Photo d={d} src={d.aboutUrl} alt={d.name} className="w-full aspect-[4/3] border" />}
      </Wrap>
    </Sel>
  );
}

export function IronPulseHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ services, highlights, gallery, about }} />;
}
