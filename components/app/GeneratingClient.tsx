"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { PlaceDetails } from "@/lib/places/types";

interface JobState {
  id: string;
  placeId: string;
  siteId: string | null;
  status: "pending" | "running" | "completed" | "failed";
  step: string;
  error: string | null;
}

const STEPS = [
  {
    id: "found",
    num: 1,
    title: "Found your business",
    subtitle: "Matched exact location and profile data",
  },
  {
    id: "details",
    num: 2,
    title: "Fetched details and hours",
    subtitle: "Operating hours, contact info, and attributes loaded",
  },
  {
    id: "photos",
    num: 3,
    title: "Fetched photos",
    subtitle: "Checked Google Places photography & attributions",
  },
  {
    id: "writing",
    num: 4,
    title: "Writing your content",
    subtitle: "Generating structured copy grounded in real facts...",
  },
  {
    id: "building",
    num: 5,
    title: "Building your website",
    subtitle: "Assembling layout and styles",
  },
] as const;

export function GeneratingClient({
  initialJob,
  initialPlace,
}: {
  initialJob: JobState;
  initialPlace: PlaceDetails | null;
}) {
  const router = useRouter();
  const [job, setJob] = React.useState<JobState>(initialJob);
  const [place, setPlace] = React.useState<PlaceDetails | null>(initialPlace);
  const [retrying, setRetrying] = React.useState(false);

  React.useEffect(() => {
    if (job.status === "completed" && job.siteId) {
      const t = setTimeout(() => {
        router.push(`/editor/${job.siteId}`);
      }, 450);
      return () => clearTimeout(t);
    }
    if (job.status === "failed") return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/jobs/${job.id}`);
        if (!res.ok) return;
        const data = (await res.json()) as { ok: boolean; job?: JobState };
        if (data.ok && data.job) {
          setJob(data.job);
          if (!place && (data.job.step === "photos" || data.job.step === "writing" || data.job.status === "completed")) {
            const pRes = await fetch(
              `/api/places/${encodeURIComponent(data.job.placeId)}`
            );
            if (pRes.ok) {
              const pJson = (await pRes.json()) as { place?: PlaceDetails };
              if (pJson.place) setPlace(pJson.place);
            }
          }
        }
      } catch {
        // poll next tick
      }
    }, 600);

    return () => clearInterval(interval);
  }, [job.id, job.status, job.siteId, job.placeId, place, router]);

  async function handleRetry() {
    setRetrying(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      if (res.ok) {
        setJob((prev) => ({ ...prev, status: "running", error: null }));
      }
    } finally {
      setRetrying(false);
    }
  }

  const currentStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.id === job.step)
  );
  const progressPct =
    job.status === "completed"
      ? 100
      : Math.min(95, (currentStepIdx + 1) * 20);

  const photos = place?.photos?.slice(0, 5) ?? [];

  return (
    <div className="w-full">
      {/* Top progress bar */}
      <div className="w-full h-1 bg-teal-tint-alt fixed top-16 left-0 z-40">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-primary block mb-1.5">
              {job.status === "completed"
                ? "Generation complete"
                : job.status === "failed"
                  ? "Generation paused"
                  : "Generation in progress"}
            </span>
            <h1 className="text-headline-lg text-text-primary">
              Building your website
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 bg-surface border border-border px-4 py-2 rounded-[10px] text-sm text-text-secondary self-start">
            <Clock className="w-4 h-4 text-primary" strokeWidth={1.5} />
            <span>This usually takes under a minute.</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Matched Business Card */}
          <Card className="lg:col-span-5 space-y-6 bg-surface">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary block mb-1.5">
                Matched Business
              </span>
              <h2 className="text-headline-md text-text-primary">
                {place?.displayName?.text || "Loading business details..."}
              </h2>
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-5 gap-2 h-20 rounded-lg overflow-hidden">
                {photos.map((photo) => (
                  <img
                    key={photo.name}
                    src={`/api/photo?name=${encodeURIComponent(photo.name)}&maxWidthPx=320`}
                    alt={place?.displayName?.text || "Business photo"}
                    className="w-full h-full object-cover"
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[10px] bg-surface-subtle border border-border p-4 text-xs text-text-secondary">
                No Google Places photos were returned for this listing.
              </div>
            )}

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-text-secondary">
                  <Star className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  Rating
                </span>
                <span className="font-semibold text-text-primary">
                  {typeof place?.rating === "number"
                    ? `${place.rating.toFixed(1)} (${place.userRatingCount ?? 0} reviews)`
                    : "Not listed"}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-text-secondary shrink-0">
                  <MapPin className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  Address
                </span>
                <span className="font-medium text-text-primary text-right">
                  {place?.shortFormattedAddress ||
                    place?.formattedAddress ||
                    "Loading..."}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-text-secondary">
                  <Phone className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  Phone
                </span>
                <span className="font-medium text-text-primary">
                  {place?.nationalPhoneNumber || "Not listed"}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-text-secondary">
              <span>Data source: Google Places</span>
              <span className="text-primary-on-tint font-medium">
                Matched via Google Places
              </span>
            </div>
          </Card>

          {/* Right: 5 Generation Steps */}
          <Card className="lg:col-span-7 space-y-5 bg-surface">
            <h3 className="text-headline-sm text-text-primary">
              Generation Steps
            </h3>

            <div className="space-y-3">
              {STEPS.map((step, idx) => {
                const isDone =
                  job.status === "completed" || idx < currentStepIdx;
                const isActive =
                  job.status !== "completed" &&
                  job.status !== "failed" &&
                  idx === currentStepIdx;

                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-4 p-4 rounded-[10px] border transition-colors ${
                      isActive
                        ? "bg-teal-tint/50 border-primary/40"
                        : isDone
                          ? "bg-surface border-border"
                          : "bg-surface-subtle/60 border-border opacity-65"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        isDone
                          ? "bg-primary text-white"
                          : isActive
                            ? "bg-teal-tint-alt text-primary border border-primary/30"
                            : "bg-surface-subtle text-text-secondary border border-border"
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-4 h-4" strokeWidth={1.75} />
                      ) : isActive ? (
                        <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                      ) : (
                        <span className="text-xs font-medium">{step.num}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-text-primary">
                        {step.title}
                      </h4>
                      <p
                        className={`text-xs ${
                          isActive ? "text-primary" : "text-text-secondary"
                        }`}
                      >
                        {step.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Real error state ONLY on failure */}
            {job.status === "failed" && (
              <div className="p-4 rounded-[10px] bg-error-tint border border-error/25 flex items-start gap-3">
                <AlertCircle
                  className="w-5 h-5 text-error shrink-0 mt-0.5"
                  strokeWidth={1.5}
                />
                <div className="flex-1 space-y-3">
                  <div>
                    <h4 className="text-sm font-semibold text-error">
                      Generation interrupted
                    </h4>
                    <p className="text-xs text-text-primary mt-1">
                      {job.error || "An unexpected error occurred."}
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleRetry}
                    disabled={retrying}
                  >
                    {retrying ? "Retrying..." : "Retry"}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
