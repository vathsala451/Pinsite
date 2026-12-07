import Image from "next/image";
import Link from "next/link";
import { ArrowDown, MapPin, Navigation, Phone, Star } from "lucide-react";

export function HeroBeforeAfter() {
  return (
    <div className="w-full bg-surface border border-border rounded-card p-5 sm:p-6 flex flex-col gap-4">
      {/* Before: Maps Listing Card */}
      <div className="bg-surface-subtle border border-border rounded-card p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-[10px] bg-teal-tint-alt text-primary flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-headline font-bold text-sm text-text-primary truncate">
                District Roasters
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-surface border border-border text-text-secondary shrink-0">
                Sample
              </span>
            </div>
            <div className="text-xs text-text-secondary flex items-center gap-1.5 mt-0.5 truncate">
              <Star
                className="w-3.5 h-3.5 text-warning fill-warning shrink-0"
                strokeWidth={1.5}
              />
              <span>4.7 • Coffee Shop • 100 Feet Rd</span>
            </div>
          </div>
        </div>
        <span className="text-[11px] font-medium text-text-secondary hidden sm:inline shrink-0">
          Maps listing
        </span>
      </div>

      {/* Transition connector */}
      <div className="flex items-center justify-center">
        <div className="w-9 h-9 rounded-full bg-teal-tint-alt border border-primary/15 text-primary flex items-center justify-center">
          <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
        </div>
      </div>

      {/* After: Real mini rendered site component */}
      <Link
        href="/examples/cafe"
        className="block bg-surface border border-border rounded-card overflow-hidden hover:border-primary/50 transition-colors"
      >
        {/* Browser chrome */}
        <div className="bg-surface-subtle px-3.5 py-2.5 flex items-center justify-between gap-3 border-b border-border">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-border" />
            <span className="w-2.5 h-2.5 rounded-full bg-border" />
            <span className="w-2.5 h-2.5 rounded-full bg-border" />
          </div>
          <div className="bg-surface px-2.5 py-0.5 rounded-md text-[11px] text-text-secondary font-mono truncate border border-border flex-1">
            pinsite.app/s/district-roasters
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-teal-tint text-primary-on-tint shrink-0">
            Sample design
          </span>
        </div>

        {/* Mini Rendered Customer Site (Cafe Editorial Theme) */}
        <div className="bg-[#F7F1E8] text-[#2B1D14]">
          {/* Mini sticky bar */}
          <div className="px-4 py-2.5 flex items-center justify-between border-b border-[#2B1D14]/10">
            <span className="font-headline font-bold text-xs tracking-tight text-[#2B1D14]">
              District Roasters
            </span>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#2B1D14] text-[#F7F1E8] text-[10px] font-medium">
                <Phone className="w-2.5 h-2.5" strokeWidth={1.5} />
                Call
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#C8643B] text-white text-[10px] font-medium">
                <Navigation className="w-2.5 h-2.5" strokeWidth={1.5} />
                Directions
              </span>
            </div>
          </div>

          {/* Mini hero with real sample photo + contrast overlay */}
          <div className="relative h-48 flex items-end p-4 overflow-hidden">
            <Image
              src="/examples/cafe-hero.jpg"
              alt="Sample specialty coffee shop interior"
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[#2B1D14]/55" />
            <div className="relative z-10 max-w-xs space-y-1.5">
              <span className="inline-block text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C8643B] text-white">
                Open now • Google 4.7 ★
              </span>
              <h3 className="font-serif text-lg font-semibold text-[#F7F1E8] leading-tight">
                Coffee worth the detour
              </h3>
              <p className="text-[11px] text-[#F7F1E8]/90 line-clamp-2">
                Single-origin espresso and morning bakes with courtyard seating.
              </p>
            </div>
          </div>

          {/* Mini structured data strip */}
          <div className="grid grid-cols-3 divide-x divide-[#2B1D14]/10 bg-white/80 text-[11px]">
            <div className="p-2.5">
              <div className="font-semibold text-[#2B1D14]">Hours</div>
              <div className="text-[#475569] truncate">8:00 AM – 10:30 PM</div>
            </div>
            <div className="p-2.5">
              <div className="font-semibold text-[#2B1D14]">Highlights</div>
              <div className="text-[#475569] truncate">Outdoor seating</div>
            </div>
            <div className="p-2.5">
              <div className="font-semibold text-[#2B1D14]">Location</div>
              <div className="text-[#475569] truncate">Map &amp; directions</div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
