"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  LayoutTemplate,
  Map as MapIcon,
  MapPin,
  Phone,
  Star,
} from "lucide-react";

type PreviewTab = "overview" | "services" | "hours";

export function ComparisonPreviewCard() {
  const [tab, setTab] = React.useState<PreviewTab>("overview");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
      {/* Unformatted Maps Card */}
      <div className="bg-surface border border-border p-6 rounded-card flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Unformatted Maps Card
          </span>
          <MapIcon className="w-4 h-4 text-text-secondary" strokeWidth={1.5} />
        </div>

        <div className="bg-background border border-border p-5 rounded-card space-y-4 flex-1 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex gap-4 items-center">
              <div className="relative w-16 h-16 rounded-[10px] overflow-hidden shrink-0 border border-border">
                <Image
                  src="/examples/gym-hero.jpg"
                  alt="Apex Fitness Studio sample"
                  fill
                  loading="eager"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-headline font-semibold text-base text-text-primary truncate">
                    Apex Fitness Studio
                  </h3>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-surface-subtle text-text-secondary border border-border shrink-0">
                    Sample
                  </span>
                </div>
                <p className="text-xs text-text-secondary mt-1">
                  Fitness Center • 4.7 ★ • Open 6 AM – 10 PM
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-text-secondary border-t border-border pt-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>124 Market St • Buried inside map results</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>Hours &amp; programs split across map drawers</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-text-secondary border-t border-border pt-3 flex items-center justify-between">
            <span>Plain directory snippet</span>
            <span className="font-mono text-[11px]">maps.google.com</span>
          </div>
        </div>
      </div>

      {/* Structured Pinsite Page */}
      <div className="bg-teal-tint border border-primary/25 p-6 rounded-card flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-on-tint">
            Structured Pinsite Page
          </span>
          <LayoutTemplate
            className="w-4 h-4 text-primary"
            strokeWidth={1.5}
          />
        </div>

        <div className="bg-surface border border-border p-5 rounded-card space-y-4 flex-1 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex justify-between items-center gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-headline font-semibold text-base text-text-primary truncate">
                  Apex Fitness
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-teal-tint text-primary-on-tint shrink-0">
                  Sample
                </span>
              </div>

              <div className="flex items-center gap-1 bg-surface-subtle border border-border rounded-lg p-0.5 shrink-0">
                {(
                  [
                    { id: "overview", label: "Home" },
                    { id: "services", label: "Programs" },
                    { id: "hours", label: "Hours" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      tab === item.id
                        ? "bg-surface text-text-primary shadow-sm"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {tab === "overview" && (
              <>
                <div className="relative h-28 rounded-[10px] overflow-hidden border border-border">
                  <Image
                    src="/examples/gym-hero.jpg"
                    alt="Structured Pinsite gym hero preview"
                    fill
                    loading="eager"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/35 to-transparent flex items-end p-3">
                    <div className="text-white">
                      <div className="text-xs font-semibold">
                        Strength &amp; Conditioning Studio
                      </div>
                      <div className="text-[11px] text-white/80 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" strokeWidth={1.5} />
                        4.7 on Google • 124 Market St
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Structured opening hours, directions, real facility photos, and multi-page navigation arranged for visitors.
                </p>
              </>
            )}

            {tab === "services" && (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg border border-border bg-background space-y-1">
                  <div className="text-xs font-semibold text-text-primary">
                    Strength Training
                  </div>
                  <p className="text-[11px] text-text-secondary">
                    Free weights, squat racks, and coaching hours.
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-border bg-background space-y-1">
                  <div className="text-xs font-semibold text-text-primary">
                    Small Group Turf
                  </div>
                  <p className="text-[11px] text-text-secondary">
                    Conditioning sessions with clear daily schedule.
                  </p>
                </div>
              </div>
            )}

            {tab === "hours" && (
              <div className="p-3 rounded-lg border border-border bg-background space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Mon – Fri</span>
                  <span className="font-medium text-text-primary">6:00 AM – 10:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Sat – Sun</span>
                  <span className="font-medium text-text-primary">7:00 AM – 8:00 PM</span>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border pt-3 flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/select?q=Apex+Fitness+Studio"
              className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors"
            >
              <Phone className="w-3 h-3" strokeWidth={1.5} />
              <span>Try building yours</span>
            </Link>
            <Link
              href="/examples/restaurant"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>See live sample</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
