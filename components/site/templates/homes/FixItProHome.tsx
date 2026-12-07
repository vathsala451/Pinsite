"use client";

import { CheckCircle2, Phone, Wrench } from "lucide-react";
import type { TemplateData } from "../data";
import { Btn, DirectionsCta, OpenBadge, PageLink, Photo, Sel, SectionTitle, Wrap, headingStyle } from "../ui";
import { HomeSections, surfaceCard } from "./common";

function hero(d: TemplateData) {
  return (
    <Sel d={d} id="hero" style={{ backgroundColor: d.spec.palette.footerBg, color: "#fff" }}>
      <Wrap className="grid lg:grid-cols-2 gap-10 items-center py-12 sm:py-20">
        <div className="space-y-6">
          <OpenBadge d={d} className="px-3 py-1.5 bg-white/10 rounded-full" />
          <h1 className={`text-4xl sm:text-6xl leading-[1.05] ${d.spec.headingClass}`} style={headingStyle(d)}>{d.config.hero.headline}</h1>
          <p className="text-lg opacity-85 max-w-xl leading-relaxed">{d.config.hero.subheadline}</p>
          {d.config.highlights.length > 0 && (
            <ul className="space-y-2">
              {d.config.highlights.slice(0, 4).map((h) => (
                <li key={h.label} className="flex gap-2.5 text-sm"><CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={1.5} style={{ color: d.accent }} />{h.label}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            {d.telHref ? (
              <a href={d.telHref} className="inline-flex items-center gap-2.5 px-6 py-4 text-lg font-extrabold rounded-md" style={{ backgroundColor: d.accent, color: d.onAccent }}><Phone className="w-5 h-5" strokeWidth={1.5} />Call {d.phone}</a>
            ) : (
              <Btn d={d} href={d.primaryCta.href} external={d.primaryCta.external}>{d.primaryCta.label}</Btn>
            )}
            <DirectionsCta d={d} onDark />
          </div>
        </div>
        <Photo d={d} src={d.heroUrl} alt={d.name} className="w-full aspect-[4/3] rounded-md border-4" />
      </Wrap>
    </Sel>
  );
}

function services(d: TemplateData) {
  if (d.services.length === 0) return null;
  return (
    <Sel d={d} id="services" className="py-16 sm:py-24">
      <Wrap>
        <SectionTitle d={d} sid="services" eyebrow={d.spec.offerings.eyebrow} title={d.spec.offerings.heading} />
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {d.services.slice(0, 9).map((s) => (
            <article key={s.index} className="rounded-md border border-l-[6px] p-5 flex gap-4" style={{ ...surfaceCard(d), borderLeftColor: d.accent }}>
              <Wrench className="w-6 h-6 shrink-0 mt-0.5" strokeWidth={1.5} style={{ color: d.accent }} />
              <div>
                <h3 className="font-extrabold mb-1" style={headingStyle(d)}>{s.name}</h3>
                {s.description && <p className="text-sm opacity-75 leading-relaxed">{s.description}</p>}
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          {d.telHref && <Btn d={d} href={d.telHref}>{d.spec.offerings.action}</Btn>}
          {d.services.length > 9 && <PageLink d={d} page="menu" className="text-sm font-semibold underline">See every service</PageLink>}
        </div>
      </Wrap>
    </Sel>
  );
}

function highlights() {
  return null; // highlights are shown as the checklist in the hero
}

function gallery(d: TemplateData) {
  const items = d.gallery.slice(0, 6);
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="gallery" className="py-16 sm:py-20" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap>
        <SectionTitle d={d} sid="gallery" eyebrow="Our work" title="Recent jobs" />
        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-3">
          {items.map((g, i) => <Photo key={`${g.idx}-${i}`} d={d} src={g.url} alt={`${d.name} job ${i + 1}`} className="w-full aspect-[4/3] rounded-md" />)}
        </div>
        {d.gallery.length > 6 && <PageLink d={d} page="gallery" className="inline-block mt-6 text-sm font-semibold underline">More photos</PageLink>}
      </Wrap>
    </Sel>
  );
}

export function FixItProHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ services, highlights, gallery }} />;
}
