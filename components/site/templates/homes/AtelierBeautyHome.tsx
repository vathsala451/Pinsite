"use client";

import { Sparkles } from "lucide-react";
import type { TemplateData } from "../data";
import { DirectionsCta, Eyebrow, OpenBadge, PageLink, Photo, PrimaryCta, Sel, SectionTitle, Wrap, headingStyle, HighlightsHead } from "../ui";
import { HomeSections } from "./common";

function hero(d: TemplateData) {
  return (
    <Sel d={d} id="hero">
      <Wrap className="grid md:grid-cols-12 gap-10 items-center py-14 sm:py-24">
        <div className="md:col-span-7 space-y-6">
          {d.heroEyebrow && <Eyebrow d={d}>{d.heroEyebrow}</Eyebrow>}
          <h1 className={`text-5xl sm:text-7xl leading-[1.05] ${d.spec.headingClass}`} style={headingStyle(d)}>
            {d.config.hero.headline}
          </h1>
          <p className="text-lg opacity-80 max-w-md leading-relaxed">{d.config.hero.subheadline}</p>
          <div className="flex flex-wrap gap-3">
            <PrimaryCta d={d} />
            <DirectionsCta d={d} />
          </div>
          <OpenBadge d={d} className="opacity-75" />
        </div>
        <div className="md:col-span-5 relative">
          <div className="absolute inset-x-6 -bottom-4 top-8 rounded-t-full" style={{ backgroundColor: d.spec.palette.surfaceAlt }} />
          <Photo d={d} src={d.heroUrl} alt={d.name} className="relative w-full aspect-[3/4] rounded-t-full" />
        </div>
      </Wrap>
    </Sel>
  );
}

function services(d: TemplateData) {
  if (d.services.length === 0) return null;
  return (
    <Sel d={d} id="services" className="py-16 sm:py-24" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap narrow>
        <SectionTitle d={d} sid="services" eyebrow={d.spec.offerings.eyebrow} title={d.spec.offerings.heading} align="center" />
        <ul className="mt-12 divide-y" style={{ borderColor: d.spec.palette.border }}>
          {d.services.slice(0, 9).map((s) => (
            <li key={s.index} className="py-6 text-center border-b" style={{ borderColor: d.spec.palette.border }}>
              <h3 className="text-2xl italic" style={headingStyle(d)}>{s.name}</h3>
              {s.description && <p className="text-sm opacity-75 mt-2 max-w-md mx-auto leading-relaxed">{s.description}</p>}
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          {d.telHref ? <a href={d.telHref} className="inline-block px-7 py-3 rounded-full text-sm font-semibold" style={{ backgroundColor: d.accent, color: d.onAccent }}>{d.spec.offerings.action}</a> : <PageLink d={d} page="contact" className="underline text-sm font-semibold">How to find us</PageLink>}
        </div>
      </Wrap>
    </Sel>
  );
}

function highlights(d: TemplateData) {
  const items = d.config.highlights;
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="highlights" className="py-14">
      <Wrap className="flex flex-wrap justify-center gap-x-10 gap-y-6"><HighlightsHead d={d} />
        {items.slice(0, 5).map((h) => (
          <div key={h.label} className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: d.spec.palette.surfaceAlt, color: d.accent }}>
              <Sparkles className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <span className="text-sm font-medium">{h.label}</span>
          </div>
        ))}
      </Wrap>
    </Sel>
  );
}

function gallery(d: TemplateData) {
  const items = d.gallery.slice(0, 4);
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="gallery" className="py-16 sm:py-24">
      <Wrap>
        <SectionTitle d={d} sid="gallery" eyebrow="Gallery" title="In the studio" align="center" />
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map((g, i) => (
            <Photo key={`${g.idx}-${i}`} d={d} src={g.url} alt={`${d.name} photo ${i + 1}`} className={`w-full aspect-[3/4] ${i % 2 ? "rounded-t-full" : "rounded-b-full"}`} />
          ))}
        </div>
        {d.gallery.length > 4 && (
          <div className="text-center mt-8"><PageLink d={d} page="gallery" className="underline text-sm font-semibold" style={{ color: d.accent }}>View all photos</PageLink></div>
        )}
      </Wrap>
    </Sel>
  );
}

export function AtelierBeautyHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ services, highlights, gallery }} />;
}
