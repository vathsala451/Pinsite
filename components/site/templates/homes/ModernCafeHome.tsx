"use client";

import { Star } from "lucide-react";
import type { TemplateData } from "../data";
import { DirectionsCta, Eyebrow, OpenBadge, PageLink, Photo, PrimaryCta, Sel, SectionTitle, Wrap, headingStyle } from "../ui";
import { HomeSections, surfaceCard } from "./common";

function hero(d: TemplateData) {
  return (
    <Sel d={d} id="hero" className="overflow-hidden">
      <Wrap className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center py-12 sm:py-20">
        <div className="space-y-6 order-2 lg:order-1">
          {d.heroEyebrow && <Eyebrow d={d}>{d.heroEyebrow}</Eyebrow>}
          <h1 className={`text-5xl sm:text-6xl leading-[1.05] ${d.spec.headingClass}`} style={headingStyle(d)}>
            {d.config.hero.headline}
          </h1>
          <p className="text-lg opacity-80 max-w-lg leading-relaxed">{d.config.hero.subheadline}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <PrimaryCta d={d} />
            <DirectionsCta d={d} />
          </div>
          <OpenBadge d={d} className="opacity-80" />
        </div>
        <div className="relative order-1 lg:order-2">
          <div className="absolute -inset-3 rounded-[2.5rem] rotate-2" style={{ backgroundColor: d.spec.palette.surfaceAlt }} />
          <Photo d={d} src={d.heroUrl} alt={d.name} className="relative w-full aspect-[5/4] lg:aspect-[4/5] rounded-[2rem]" />
          {typeof d.rating === "number" && (
            <div className="absolute -bottom-4 left-4 sm:left-6 flex items-center gap-2 px-4 py-2.5 rounded-full border shadow-sm text-sm font-semibold" style={surfaceCard(d)}>
              <Star className="w-4 h-4" strokeWidth={1.5} style={{ color: d.accent, fill: d.accent }} />
              {d.rating.toFixed(1)}
              {typeof d.ratingCount === "number" && <span className="font-normal opacity-70">· {d.ratingCount} reviews on Google</span>}
            </div>
          )}
        </div>
      </Wrap>
    </Sel>
  );
}

function services(d: TemplateData) {
  if (d.services.length === 0) return null;
  return (
    <Sel d={d} id="services" className="py-16 sm:py-24" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap>
        <SectionTitle d={d} sid="services" eyebrow={d.spec.offerings.eyebrow} title={d.spec.offerings.heading} />
        <div className="mt-10 grid md:grid-cols-2 gap-x-14 gap-y-1">
          {d.services.slice(0, 10).map((s) => (
            <div key={s.index} className="flex gap-4 py-5 border-b border-dashed" style={{ borderColor: d.spec.palette.border }}>
              {s.photoUrl && <Photo d={d} src={s.photoUrl} alt={s.name} className="w-16 h-16 rounded-xl shrink-0" />}
              <div>
                <h3 className="text-lg font-semibold" style={headingStyle(d)}>{s.name}</h3>
                {s.description && <p className="text-sm opacity-75 mt-1 leading-relaxed">{s.description}</p>}
              </div>
            </div>
          ))}
        </div>
        <PageLink d={d} page="menu" className="inline-block mt-8 text-sm font-semibold underline" style={{ color: d.accent }}>
          Open the full menu
        </PageLink>
      </Wrap>
    </Sel>
  );
}

export function ModernCafeHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ services }} />;
}
