"use client";

import { Check } from "lucide-react";
import type { TemplateData } from "../data";
import { DirectionsCta, OpenBadge, PageLink, Photo, PrimaryCta, RatingLine, Sel, SectionTitle, Wrap, headingStyle } from "../ui";
import { HomeSections, surfaceCard } from "./common";

function hero(d: TemplateData) {
  return (
    <Sel d={d} id="hero">
      <Wrap className="py-6 sm:py-10">
        <div className="relative overflow-hidden rounded-[2rem] min-h-[460px] flex items-end" style={{ backgroundColor: d.spec.palette.footerBg }}>
          <Photo d={d} src={d.heroUrl} alt={d.name} className="absolute inset-0 w-full h-full opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
          <div className="relative p-7 sm:p-12 text-white space-y-5 max-w-2xl">
            <OpenBadge d={d} className="px-3 py-1.5 rounded-full bg-white/15" />
            <h1 className={`text-4xl sm:text-6xl leading-[1.05] ${d.spec.headingClass}`} style={headingStyle(d)}>{d.config.hero.headline}</h1>
            <p className="text-lg opacity-90 leading-relaxed">{d.config.hero.subheadline}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <PrimaryCta d={d} />
              <DirectionsCta d={d} onDark />
            </div>
          </div>
        </div>
        {d.config.highlights.length > 0 && (
          <div className="relative -mt-6 px-4 sm:px-10 flex flex-wrap gap-2">
            {d.config.highlights.slice(0, 5).map((h) => (
              <span key={h.label} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-sm font-medium shadow-sm" style={surfaceCard(d)}>
                <Check className="w-4 h-4" strokeWidth={1.5} style={{ color: d.accent }} />{h.label}
              </span>
            ))}
          </div>
        )}
        <div className="mt-5 px-2"><RatingLine d={d} /></div>
      </Wrap>
    </Sel>
  );
}

function services(d: TemplateData) {
  if (d.services.length === 0) return null;
  return (
    <Sel d={d} id="services" className="py-14 sm:py-20">
      <Wrap>
        <SectionTitle d={d} sid="services" eyebrow={d.spec.offerings.eyebrow} title={d.spec.offerings.heading} />
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {d.services.slice(0, 6).map((s, i) => (
            <article key={s.index} className="rounded-3xl border p-6 shadow-sm" style={surfaceCard(d)}>
              {s.photoUrl ? <Photo d={d} src={s.photoUrl} alt={s.name} className="w-full aspect-[16/10] rounded-2xl mb-4" /> : <span className="w-11 h-11 rounded-full flex items-center justify-center font-bold mb-4" style={{ backgroundColor: d.spec.palette.surfaceAlt, color: d.accent }}>{i + 1}</span>}
              <h3 className="font-bold text-lg mb-1.5" style={headingStyle(d)}>{s.name}</h3>
              {s.description && <p className="text-sm opacity-75 leading-relaxed">{s.description}</p>}
            </article>
          ))}
        </div>
        {d.services.length > 6 && <PageLink d={d} page="menu" className="inline-block mt-8 text-sm font-semibold underline" style={{ color: d.accent }}>See everything</PageLink>}
      </Wrap>
    </Sel>
  );
}

function highlights() {
  return null; // shown as chips under the hero
}

export function LocalProHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ services, highlights }} />;
}
