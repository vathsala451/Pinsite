"use client";

import { MapPin, Phone } from "lucide-react";
import type { TemplateData } from "../data";
import { Btn, Eyebrow, Photo, ReviewCard, Sel, SectionTitle, Wrap, cardRadius, headingStyle, HighlightsHead } from "../ui";
import { HomeSections } from "./common";

function hero(d: TemplateData) {
  return (
    <Sel d={d} id="hero" className="relative">
      <div className="relative h-[78vh] min-h-[520px] overflow-hidden">
        <Photo d={d} src={d.heroUrl} alt={d.name} className="absolute inset-0 w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/60" />
        <div className="relative h-full flex flex-col items-center justify-center text-center px-6 text-white gap-6">
          {d.typeLabel && <p className="text-xs uppercase tracking-[0.3em] opacity-90">{d.typeLabel}</p>}
          <h1 className={`text-5xl sm:text-7xl max-w-4xl leading-[1.05] ${d.spec.headingClass}`} style={headingStyle(d)}>
            {d.config.hero.headline}
          </h1>
          <span className="block w-16 h-px" style={{ backgroundColor: d.accent }} />
          <p className="max-w-xl text-lg opacity-90">{d.config.hero.subheadline}</p>
          <Btn d={d} href={d.primaryCta.href} external={d.primaryCta.external} variant="outline" onDark>
            {d.primaryCta.label}
          </Btn>
        </div>
      </div>
      <Wrap className="relative -mt-12">
        <div className="grid sm:grid-cols-3 border shadow-sm text-sm" style={{ backgroundColor: d.spec.palette.surface, borderColor: d.spec.palette.border }}>
          <div className="p-5 flex gap-3"><MapPin className="w-5 h-5 shrink-0" strokeWidth={1.5} style={{ color: d.accent }} /><span>{d.address || "Find us on Google Maps"}</span></div>
          <div className="p-5 flex gap-3 sm:border-x" style={{ borderColor: d.spec.palette.border }}><Phone className="w-5 h-5 shrink-0" strokeWidth={1.5} style={{ color: d.accent }} />{d.telHref ? <a href={d.telHref} className="hover:underline">{d.phone}</a> : <span>Enquire via directions</span>}</div>
          <div className="p-5 flex items-center"><a href={d.directionsUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline" style={{ color: d.accent }}>Get directions</a></div>
        </div>
      </Wrap>
    </Sel>
  );
}

function services(d: TemplateData) {
  if (d.services.length === 0) return null;
  return (
    <Sel d={d} id="services" className="py-20 sm:py-28">
      <Wrap>
        <SectionTitle d={d} sid="services" eyebrow={d.spec.offerings.eyebrow} title={d.spec.offerings.heading} align="center" />
        <div className="mt-14 space-y-16">
          {d.services.slice(0, 4).map((s, i) => (
            <article key={s.index} className={`grid md:grid-cols-2 gap-8 md:gap-14 items-center ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <Photo d={d} src={s.photoUrl} alt={s.name} className={`w-full aspect-[4/3] ${cardRadius[d.spec.radius]}`} />
              <div>
                <p className="text-sm tracking-[0.2em] mb-3" style={{ color: d.accent }}>{String(i + 1).padStart(2, "0")}</p>
                <h3 className={`text-3xl sm:text-4xl mb-4 ${d.spec.headingClass}`} style={headingStyle(d)}>{s.name}</h3>
                {s.description && <p className="opacity-80 leading-relaxed mb-6">{s.description}</p>}
                {d.telHref && <Btn d={d} href={d.telHref} variant="outline">{d.spec.offerings.action}</Btn>}
              </div>
            </article>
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
    <Sel d={d} id="highlights" className="pt-20 pb-6">
      <Wrap><HighlightsHead d={d} />
        <div className="grid sm:grid-cols-3 gap-10 text-center">
          {items.slice(0, 6).map((h) => (
            <div key={h.label}>
              <span className="block w-8 h-px mx-auto mb-4" style={{ backgroundColor: d.accent }} />
              <p className="text-xl" style={headingStyle(d)}>{h.label}</p>
              {h.description && <p className="text-sm opacity-70 mt-2">{h.description}</p>}
            </div>
          ))}
        </div>
      </Wrap>
    </Sel>
  );
}

function reviews(d: TemplateData) {
  if (d.reviews.length === 0) return null;
  const [first, ...rest] = d.reviews;
  return (
    <Sel d={d} id="reviews" className="py-20 sm:py-28" style={{ backgroundColor: d.spec.palette.surfaceAlt }}>
      <Wrap narrow>
        <Eyebrow d={d} className="text-center mb-6">{d.t("reviews", { eyebrow: "Guest reviews on Google" }).eyebrow}</Eyebrow>
        <ReviewCard d={d} r={first!} className="text-center items-center !text-lg" />
        {rest.length > 0 && <p className="mt-8 text-center text-sm opacity-60">and {rest.length} more on the reviews page</p>}
      </Wrap>
    </Sel>
  );
}

export function HeritageStayHome({ d }: { d: TemplateData }) {
  return <HomeSections d={d} hero={hero} overrides={{ services, highlights, reviews }} />;
}
