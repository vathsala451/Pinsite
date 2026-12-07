"use client";

import type { TemplateData } from "../data";
import { HighlightsHead, Btn, DirectionsCta, OpenBadge, PageLink, Photo, Sel, SectionTitle, Wrap, headingStyle } from "../ui";
import { HomeSections } from "./common";

function hero(d: TemplateData) {
  const side = d.gallery.filter((g) => g.url !== d.heroUrl).slice(0, 2);
  return (
    <Sel d={d} id="hero">
      <Wrap className="pt-12 sm:pt-20 pb-10">
        <p className="text-xs uppercase tracking-[0.25em] opacity-60 mb-6">{d.typeLabel || "Store"}</p>
        <h1 className={`text-5xl sm:text-7xl lg:text-8xl leading-[0.98] max-w-5xl ${d.spec.headingClass}`} style={headingStyle(d)}>{d.config.hero.headline}</h1>
        <div className="mt-8 grid md:grid-cols-12 gap-6 items-end">
          <p className="md:col-span-5 text-lg opacity-80 leading-relaxed">{d.config.hero.subheadline}</p>
          <div className="md:col-span-7 flex flex-wrap gap-3 md:justify-end">
            <Btn d={d} href={d.primaryCta.href} external={d.primaryCta.external}>{d.primaryCta.label}</Btn>
            <DirectionsCta d={d} />
          </div>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-3 sm:gap-4">
          <Photo d={d} src={d.heroUrl} alt={d.name} className="col-span-3 sm:col-span-2 w-full aspect-[16/10] sm:row-span-2 sm:h-full" />
          {side.map((g, i) => <Photo key={`${g.idx}-${i}`} d={d} src={g.url} alt={`${d.name} ${i + 1}`} className="hidden sm:block w-full aspect-[4/3]" />)}
        </div>
        <div className="mt-4"><OpenBadge d={d} className="opacity-70" /></div>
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
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10">
          {d.services.slice(0, 9).map((s, i) => (
            <article key={s.index}>
              <Photo d={d} src={s.photoUrl} alt={s.name} className="w-full aspect-square mb-4" />
              <p className="text-xs opacity-50 mb-1">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="font-medium" style={headingStyle(d)}>{s.name}</h3>
              {s.description && <p className="text-sm opacity-70 mt-1 leading-relaxed">{s.description}</p>}
            </article>
          ))}
        </div>
        <PageLink d={d} page="menu" className="inline-block mt-10 text-sm font-medium border-b border-current pb-0.5">View the full collection</PageLink>
      </Wrap>
    </Sel>
  );
}

function highlights(d: TemplateData) {
  const items = d.config.highlights;
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="highlights" className="py-12 border-y" style={{ borderColor: d.spec.palette.border }}>
      <Wrap className="grid sm:grid-cols-3 gap-6"><HighlightsHead d={d} />
        {items.slice(0, 3).map((h) => (
          <div key={h.label}>
            <p className="font-medium" style={headingStyle(d)}>{h.label}</p>
            {h.description && <p className="text-sm opacity-65 mt-1">{h.description}</p>}
          </div>
        ))}
      </Wrap>
    </Sel>
  );
}

export function CurateStoreHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ services, highlights }} />;
}
