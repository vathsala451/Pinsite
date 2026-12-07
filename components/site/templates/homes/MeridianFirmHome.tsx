"use client";

import { MapPin, Phone } from "lucide-react";
import type { TemplateData } from "../data";
import { Btn, DirectionsCta, Eyebrow, OpenBadge, PageLink, Photo, Sel, SectionTitle, Wrap, headingStyle, HighlightsHead } from "../ui";
import { HomeSections } from "./common";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

function hero(d: TemplateData) {
  return (
    <Sel d={d} id="hero">
      <Wrap className="grid lg:grid-cols-12 gap-0 items-stretch py-12 sm:py-16">
        <div className="lg:col-span-8 lg:pr-14 py-6 space-y-6">
          {d.heroEyebrow && <Eyebrow d={d}>{d.heroEyebrow}</Eyebrow>}
          <h1 className={`text-4xl sm:text-6xl leading-[1.1] ${d.spec.headingClass}`} style={headingStyle(d)}>{d.config.hero.headline}</h1>
          <p className="text-lg opacity-80 max-w-2xl leading-relaxed">{d.config.hero.subheadline}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Btn d={d} href={d.primaryCta.href} external={d.primaryCta.external}>{d.primaryCta.label}</Btn>
            <DirectionsCta d={d} />
          </div>
        </div>
        <aside className="lg:col-span-4 p-7 space-y-5 text-sm" style={{ backgroundColor: d.accent, color: d.onAccent }}>
          <p className="text-xs uppercase tracking-[0.2em] opacity-75">Contact the office</p>
          {d.telHref && <a href={d.telHref} className="flex gap-3 text-lg font-semibold"><Phone className="w-5 h-5 mt-1 shrink-0" strokeWidth={1.5} />{d.phone}</a>}
          {d.address && <p className="flex gap-3 opacity-95"><MapPin className="w-5 h-5 shrink-0" strokeWidth={1.5} />{d.address}</p>}
          <OpenBadge d={d} className="opacity-90" />
        </aside>
      </Wrap>
      {d.heroUrl && <Photo d={d} src={d.heroUrl} alt={d.name} className="w-full h-56 sm:h-80" />}
    </Sel>
  );
}

function services(d: TemplateData) {
  if (d.services.length === 0) return null;
  return (
    <Sel d={d} id="services" className="py-16 sm:py-24">
      <Wrap>
        <SectionTitle d={d} sid="services" eyebrow={d.spec.offerings.eyebrow} title={d.spec.offerings.heading} />
        <div className="mt-10 grid md:grid-cols-2 gap-x-16">
          {d.services.slice(0, 10).map((s, i) => (
            <div key={s.index} className="flex gap-5 py-6 border-t" style={{ borderColor: d.spec.palette.border }}>
              <span className="text-sm w-8 shrink-0 pt-1" style={{ color: d.accent, ...headingStyle(d) }}>{ROMAN[i] ?? i + 1}</span>
              <div>
                <h3 className="text-xl mb-1.5" style={headingStyle(d)}>{s.name}</h3>
                {s.description && <p className="text-sm opacity-75 leading-relaxed">{s.description}</p>}
              </div>
            </div>
          ))}
        </div>
        {d.services.length > 10 && <PageLink d={d} page="menu" className="inline-block mt-6 text-sm font-semibold underline" style={{ color: d.accent }}>All areas of work</PageLink>}
      </Wrap>
    </Sel>
  );
}

function highlights(d: TemplateData) {
  const items = d.config.highlights;
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="highlights" className="py-14" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap><HighlightsHead d={d} />
        <h2 className="text-2xl mb-6" style={headingStyle(d)}>{d.t("highlights", { title: "Why clients choose us" }).title}</h2>
        <ul className="grid sm:grid-cols-2 gap-x-12 gap-y-3 text-sm">
          {items.slice(0, 6).map((h) => <li key={h.label} className="border-l-2 pl-4 py-1" style={{ borderColor: d.accent }}><span className="font-semibold">{h.label}</span>{h.description ? ` — ${h.description}` : ""}</li>)}
        </ul>
      </Wrap>
    </Sel>
  );
}

export function MeridianFirmHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ services, highlights }} />;
}
