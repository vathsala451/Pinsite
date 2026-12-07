"use client";

import { Clock, MapPin, Phone, Stethoscope } from "lucide-react";
import type { TemplateData } from "../data";
import { Btn, Eyebrow, OpenBadge, Photo, RatingLine, Sel, SectionTitle, Wrap, cardRadius, headingStyle, HighlightsHead } from "../ui";
import { HomeSections, surfaceCard } from "./common";

function hero(d: TemplateData) {
  return (
    <Sel d={d} id="hero" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap className="grid lg:grid-cols-12 gap-10 items-center py-12 sm:py-20">
        <div className="lg:col-span-7 space-y-6">
          {d.heroEyebrow && <Eyebrow d={d}>{d.heroEyebrow}</Eyebrow>}
          <h1 className={`text-4xl sm:text-6xl leading-[1.08] ${d.spec.headingClass}`} style={headingStyle(d)}>{d.config.hero.headline}</h1>
          <p className="text-lg opacity-80 max-w-xl leading-relaxed">{d.config.hero.subheadline}</p>
          <RatingLine d={d} />
          <div className="rounded-2xl border p-5 max-w-xl flex flex-col sm:flex-row sm:items-center gap-4 justify-between" style={surfaceCard(d)}>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-60">Reach the clinic</p>
              {d.telHref ? <a href={d.telHref} className="text-2xl font-bold flex items-center gap-2" style={headingStyle(d)}><Phone className="w-5 h-5" strokeWidth={1.5} style={{ color: d.accent }} />{d.phone}</a> : <p className="font-semibold">Find us on Google Maps</p>}
              <OpenBadge d={d} className="opacity-80" />
            </div>
            <Btn d={d} href={d.primaryCta.href} external={d.primaryCta.external}>{d.primaryCta.label}</Btn>
          </div>
        </div>
        <div className="lg:col-span-5">
          <Photo d={d} src={d.heroUrl} alt={d.name} className="w-full aspect-[4/5] rounded-[28px]" />
        </div>
      </Wrap>
    </Sel>
  );
}

function highlights(d: TemplateData) {
  const items = d.config.highlights;
  if (items.length === 0) return null;
  return (
    <Sel d={d} id="highlights" className="py-12">
      <Wrap className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"><HighlightsHead d={d} />
        {items.slice(0, 4).map((h) => (
          <div key={h.label} className="rounded-2xl border p-5 border-t-4" style={{ ...surfaceCard(d), borderTopColor: d.accent }}>
            <p className="font-bold" style={headingStyle(d)}>{h.label}</p>
            {h.description && <p className="text-sm opacity-75 mt-1.5">{h.description}</p>}
          </div>
        ))}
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
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {d.services.slice(0, 9).map((s) => (
            <article key={s.index} className={`border p-6 flex gap-4 ${cardRadius.lg}`} style={surfaceCard(d)}>
              <span className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center" style={{ backgroundColor: d.spec.palette.surfaceAlt, color: d.accent }}><Stethoscope className="w-5 h-5" strokeWidth={1.5} /></span>
              <div>
                <h3 className="font-bold mb-1.5" style={headingStyle(d)}>{s.name}</h3>
                {s.description && <p className="text-sm opacity-75 leading-relaxed">{s.description}</p>}
              </div>
            </article>
          ))}
        </div>
      </Wrap>
    </Sel>
  );
}

function hours(d: TemplateData) {
  if (d.hours.length === 0) return null;
  return (
    <Sel d={d} id="hours" className="py-16" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap className="grid md:grid-cols-2 gap-8">
        <div className="rounded-2xl border p-6" style={surfaceCard(d)}>
          <h2 className="text-xl font-bold mb-3 flex items-center gap-2" style={headingStyle(d)}><Clock className="w-5 h-5" strokeWidth={1.5} style={{ color: d.accent }} />{d.t("hours", { title: "Visiting hours" }).title}</h2>
          <dl>{d.hours.map((r) => (<div key={r.days} className="flex justify-between py-2.5 text-sm border-b last:border-0" style={{ borderColor: d.spec.palette.border }}><dt className="font-medium">{r.days}</dt><dd className="opacity-80">{r.hours}</dd></div>))}</dl>
        </div>
        <div className="rounded-2xl border p-6 flex flex-col gap-3 justify-center" style={surfaceCard(d)}>
          <h2 className="text-xl font-bold flex items-center gap-2" style={headingStyle(d)}><MapPin className="w-5 h-5" strokeWidth={1.5} style={{ color: d.accent }} />{d.t("location", { title: "Find the clinic" }).title}</h2>
          <p className="opacity-80">{d.address}</p>
          <div><Btn d={d} href={d.directionsUrl} external variant="outline">Get directions</Btn></div>
        </div>
      </Wrap>
    </Sel>
  );
}

export function ClearCareClinicHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ highlights, services, hours }} />;
}
