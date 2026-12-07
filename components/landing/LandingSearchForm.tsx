"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, MapPin, X } from "lucide-react";
import { getTemplate } from "@/lib/templates/registry";

interface LandingSearchFormProps {
  id?: string;
  buttonLabel?: string;
  variant?: "hero" | "cta";
  signedIn?: boolean;
  /** Template chosen from the template gallery, carried through the build flow */
  template?: string | null;
}

const MAPS_HOST = /(^|\.)(google\.[a-z.]+|goo\.gl|g\.co|maps\.app\.goo\.gl)$/i;

type InputKind = "empty" | "maps-link" | "other-link" | "name";

function classify(value: string): InputKind {
  const v = value.trim();
  if (!v) return "empty";
  if (/^https?:\/\//i.test(v) || /^(www\.|maps\.)/i.test(v)) {
    try {
      const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
      return MAPS_HOST.test(url.hostname) ? "maps-link" : "other-link";
    } catch {
      return "other-link";
    }
  }
  return "name";
}

export function LandingSearchForm({
  id,
  buttonLabel = "Build my site",
  variant = "hero",
  signedIn = false,
  template = null,
}: LandingSearchFormProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const chosen = getTemplate(template);
  const kind = classify(query);
  const onDark = variant === "cta";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setError("Paste a Google Maps link or type your business name to continue.");
      return;
    }
    if (kind === "other-link") {
      setError(
        "That doesn't look like a Google Maps link. Open your business on Google Maps, tap Share, and paste the link here."
      );
      return;
    }
    setError("");
    setBusy(true);
    const dest = `/select?q=${encodeURIComponent(trimmed)}${
      chosen ? `&template=${encodeURIComponent(chosen.id)}` : ""
    }`;
    router.push(signedIn ? dest : `/signin?next=${encodeURIComponent(dest)}`);
  }

  return (
    <div id={id} className="w-full max-w-xl space-y-3">
      {chosen && (
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-teal-tint pl-3.5 pr-1.5 py-1.5 text-xs font-medium text-primary-on-tint">
          <span>
            Template: <span className="font-semibold">{chosen.name}</span>
          </span>
          <button
            type="button"
            onClick={() => router.replace("/#build", { scroll: false })}
            aria-label="Remove template choice"
            className="w-5 h-5 rounded-full hover:bg-teal-tint-alt flex items-center justify-center"
          >
            <X className="w-3 h-3" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={`w-full bg-surface border border-border p-2 rounded-[12px] flex flex-col sm:flex-row gap-2 ${
          variant === "cta" ? "shadow-soft" : ""
        }`}
      >
        <div className="flex-1 flex items-center px-3 gap-2.5 min-w-0">
          <MapPin className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (error) setError("");
            }}
            aria-label="Google Maps link or business name"
            aria-invalid={Boolean(error)}
            autoComplete="off"
            spellCheck={false}
            placeholder="Paste Google Maps link or business name…"
            className="w-full bg-transparent border-none outline-none text-sm text-text-primary placeholder:text-text-secondary/75 py-2 focus:ring-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setError("");
              }}
              aria-label="Clear"
              className="text-text-secondary hover:text-text-primary shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={busy}
          className="bg-primary text-white px-5 py-3 rounded-[10px] text-sm font-semibold hover:bg-primary-hover transition-colors inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
        >
          <span>{busy ? "Opening…" : buttonLabel}</span>
          {variant === "hero" && !busy && (
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          )}
        </button>
      </form>

      {error ? (
        <p
          role="alert"
          className={`text-xs font-medium ${
            onDark ? "text-white bg-error/90 px-3 py-1.5 rounded-lg inline-block" : "text-error"
          }`}
        >
          {error}
        </p>
      ) : (
        <p
          className={`text-xs flex items-center gap-1.5 min-h-[18px] ${
            onDark ? "text-white/85" : "text-text-secondary"
          }`}
        >
          {kind === "maps-link" ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              Google Maps link detected
            </>
          ) : kind === "name" ? (
            <>We&apos;ll search Google Maps for this business name.</>
          ) : signedIn ? (
            <>Tip: open your business on Google Maps, tap Share, then paste the link.</>
          ) : (
            <>You&apos;ll sign in with Google first, then choose your business.</>
          )}
        </p>
      )}
    </div>
  );
}
