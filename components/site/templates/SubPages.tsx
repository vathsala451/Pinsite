/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Mail, MapPin, MessageCircle, Phone, X } from "lucide-react";
import type { RestaurantPage } from "../restaurant/types";
import type { SectionId } from "@/lib/ai/schema";
import type { TemplateData } from "./data";
import {
  Btn,
  DirectionsCta,
  GalleryButton,
  HoursList,
  MapEmbed,
  Photo,
  PrimaryCta,
  RatingLine,
  ReviewCard,
  Sel,
  Wrap,
  cardRadius,
  headingStyle,
  Eyebrow,
} from "./ui";

function PageHead({ d, eyebrow, title, intro, sid }: { d: TemplateData; eyebrow: string; title: string; intro?: string; sid?: SectionId }) {
  const c = sid ? d.t(sid, { eyebrow, title, body: intro }) : { eyebrow, title, body: intro };
  eyebrow = c.eyebrow ?? eyebrow;
  title = c.title ?? title;
  intro = c.body;
  return (
    <div style={{ backgroundColor: d.spec.palette.surfaceAlt }} className="py-14 sm:py-20">
      <Wrap>
        <Eyebrow d={d} className="mb-3">{eyebrow}</Eyebrow>
        <h1 className={`text-4xl sm:text-5xl leading-tight ${d.spec.headingClass}`} style={headingStyle(d)}>
          {title}
        </h1>
        {intro && <p className="mt-4 max-w-2xl opacity-80">{intro}</p>}
      </Wrap>
    </div>
  );
}

function Offerings({ d }: { d: TemplateData }) {
  const o = d.spec.offerings;
  const rows = d.spec.id === "heritage-stay" || d.spec.id === "curate-store";
  const card = `${cardRadius[d.spec.radius]} overflow-hidden border`;
  return (
    <>
      <PageHead d={d} sid="services" eyebrow={o.eyebrow} title={o.heading} />
      <Sel d={d} id="services" className="py-14">
        <Wrap>
          {d.services.length === 0 ? (
            <p className="opacity-70">Services will appear here once added in the editor.</p>
          ) : rows ? (
            <div className="space-y-12">
              {d.services.map((s, i) => (
                <article key={s.index} className={`grid md:grid-cols-2 gap-8 items-center ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                  <Photo d={d} src={s.photoUrl} alt={s.name} className={`w-full aspect-[4/3] ${cardRadius[d.spec.radius]}`} />
                  <div>
                    <h2 className={`text-3xl mb-3 ${d.spec.headingClass}`} style={headingStyle(d)}>{s.name}</h2>
                    {s.description && <p className="opacity-80 leading-relaxed mb-5">{s.description}</p>}
                    {d.telHref && <Btn d={d} href={d.telHref} variant="outline">{o.action}</Btn>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {d.services.map((s) => (
                <article key={s.index} className={card} style={{ backgroundColor: d.spec.palette.surface, borderColor: d.spec.palette.border }}>
                  {s.photoUrl && <Photo d={d} src={s.photoUrl} alt={s.name} className="w-full aspect-[16/10]" />}
                  <div className="p-6">
                    <h2 className={`text-xl mb-2 ${d.spec.headingClass}`} style={headingStyle(d)}>{s.name}</h2>
                    {s.description && <p className="text-sm opacity-80 leading-relaxed">{s.description}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="mt-12 flex flex-wrap gap-3">
            <PrimaryCta d={d} />
            <DirectionsCta d={d} />
          </div>
        </Wrap>
      </Sel>
    </>
  );
}

function GalleryPage({ d }: { d: TemplateData }) {
  const [open, setOpen] = React.useState<number | null>(null);
  const items = d.gallery;
  const cur = open !== null ? items[open] : null;
  return (
    <>
      <PageHead d={d} sid="gallery" eyebrow="Photos" title="Gallery" />
      <Sel d={d} id="gallery" className="py-14">
        <Wrap>
          {items.length === 0 ? (
            <div>
              <p className="opacity-70">No photos yet.</p>
              <GalleryButton d={d} />
            </div>
          ) : (
            <div className="columns-2 md:columns-3 gap-4 [&>*]:mb-4">
              {items.map((g, i) => (
                <button
                  key={`${g.idx}-${i}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpen(i);
                  }}
                  className={`block w-full overflow-hidden ${cardRadius[d.spec.radius]}`}
                >
                  <img src={g.url} alt={g.caption || `${d.name} photo ${i + 1}`} loading="lazy" className="w-full h-auto" />
                </button>
              ))}
            </div>
          )}
          <p className="mt-6 text-xs opacity-60">Photos from the Google Maps listing and the owner.</p>
        </Wrap>
      </Sel>
      {cur && open !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <button type="button" aria-label="Close" className="absolute top-4 right-4 text-white p-2" onClick={() => setOpen(null)}>
            <X className="w-6 h-6" strokeWidth={1.5} />
          </button>
          <button type="button" aria-label="Previous photo" className="absolute left-3 text-white p-2" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + items.length) % items.length); }}>
            <ChevronLeft className="w-8 h-8" strokeWidth={1.5} />
          </button>
          <img src={cur.url} alt="" className="max-h-[85vh] max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" aria-label="Next photo" className="absolute right-3 text-white p-2" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % items.length); }}>
            <ChevronRight className="w-8 h-8" strokeWidth={1.5} />
          </button>
          {cur.attribution?.displayName && (
            <p className="absolute bottom-4 text-xs text-white/80">Photo by {cur.attribution.displayName} on Google</p>
          )}
        </div>
      )}
    </>
  );
}

function ReviewsPage({ d }: { d: TemplateData }) {
  return (
    <>
      <PageHead d={d} sid="reviews" eyebrow="Google reviews" title="What people say" />
      <Sel d={d} id="reviews" className="py-14">
        <Wrap>
          <div className="mb-8"><RatingLine d={d} /></div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {d.reviews.map((r) => (
              <ReviewCard
                key={r.idx}
                d={d}
                r={r}
                className={`${cardRadius[d.spec.radius]} border`}
                style={{ backgroundColor: d.spec.palette.surface, borderColor: d.spec.palette.border }}
              />
            ))}
          </div>
          <p className="mt-6 text-xs opacity-60">Reviews are shown as written on Google and refresh automatically.</p>
        </Wrap>
      </Sel>
    </>
  );
}

function AboutPage({ d }: { d: TemplateData }) {
  return (
    <>
      <PageHead d={d} sid="about" eyebrow="About" title={d.config.about.heading} />
      <Sel d={d} id="about" className="py-14">
        <Wrap className="grid md:grid-cols-2 gap-10 items-start">
          <p className="text-lg leading-relaxed whitespace-pre-line opacity-90">{d.config.about.body}</p>
          {d.aboutUrl && <Photo d={d} src={d.aboutUrl} alt={d.name} className={`w-full aspect-[4/3] ${cardRadius[d.spec.radius]}`} />}
        </Wrap>
      </Sel>
      {d.config.highlights.length > 0 && (
        <Sel d={d} id="highlights" className="pb-16">
          <Wrap>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {d.config.highlights.map((h) => (
                <div key={h.label} className={`p-5 border ${cardRadius[d.spec.radius]}`} style={{ borderColor: d.spec.palette.border, backgroundColor: d.spec.palette.surface }}>
                  <p className="font-semibold mb-1">{h.label}</p>
                  {h.description && <p className="text-sm opacity-75">{h.description}</p>}
                </div>
              ))}
            </div>
          </Wrap>
        </Sel>
      )}
    </>
  );
}

function ContactPage({ d }: { d: TemplateData }) {
  return (
    <>
      <PageHead d={d} sid="location" eyebrow="Visit & contact" title="Find us" />
      <Sel d={d} id="contact" className="py-14">
        <Wrap className="grid lg:grid-cols-2 gap-10">
          <div className="space-y-6">
            {d.address && (
              <p className="flex gap-3"><MapPin className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.5} style={{ color: d.accent }} />{d.address}</p>
            )}
            {d.telHref && (
              <p className="flex gap-3"><Phone className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.5} style={{ color: d.accent }} /><a href={d.telHref} className="hover:underline">{d.phone}</a></p>
            )}
            {d.emailHref && (
              <p className="flex gap-3"><Mail className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.5} style={{ color: d.accent }} /><a href={d.emailHref} className="hover:underline">{d.emailHref.replace("mailto:", "")}</a></p>
            )}
            {d.whatsappHref && (
              <p className="flex gap-3"><MessageCircle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.5} style={{ color: d.accent }} /><a href={d.whatsappHref} target="_blank" rel="noopener noreferrer" className="hover:underline">Message on WhatsApp</a></p>
            )}
            <div className="flex flex-wrap gap-3">
              <PrimaryCta d={d} />
              <DirectionsCta d={d} />
            </div>
            <div>
              <h2 className={`text-xl mb-2 ${d.spec.headingClass}`} style={headingStyle(d)}>Opening hours</h2>
              <HoursList d={d} />
            </div>
          </div>
          <MapEmbed d={d} className={`h-[420px] ${cardRadius[d.spec.radius]}`} />
        </Wrap>
      </Sel>
    </>
  );
}

export function TemplateSubPage({ d, page }: { d: TemplateData; page: RestaurantPage }) {
  switch (page) {
    case "menu":
      return <Offerings d={d} />;
    case "gallery":
      return <GalleryPage d={d} />;
    case "reviews":
      return <ReviewsPage d={d} />;
    case "about":
      return <AboutPage d={d} />;
    case "contact":
      return <ContactPage d={d} />;
    default:
      return null;
  }
}
