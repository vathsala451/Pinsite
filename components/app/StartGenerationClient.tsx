"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function StartGenerationClient({
  placeId,
  template,
}: {
  placeId: string;
  template?: string;
}) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    async function start() {
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ placeId, template }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          jobId?: string;
          error?: string;
        };
        if (!active) return;
        if (res.status === 401) {
          window.location.href = "/signin?next=/sites";
          return;
        }
        if (!res.ok || !data.ok || !data.jobId) {
          setError(data.error || "Could not start website generation.");
          return;
        }
        router.replace(`/generate/${data.jobId}`);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Network error starting job."
        );
      }
    }
    void start();
    return () => {
      active = false;
    };
  }, [placeId, template, router]);

  if (error) {
    return (
      <Card padding="lg" className="max-w-xl mx-auto border-error/30 bg-error-tint flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" strokeWidth={1.5} />
        <div>
          <h1 className="text-headline-sm text-error">Generation failed to start</h1>
          <p className="text-sm text-text-primary mt-1">{error}</p>
        </div>
      </Card>
    );
  }

  return (
    <Card padding="lg" className="max-w-xl mx-auto flex items-center gap-4">
      <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0" strokeWidth={1.5} />
      <div>
        <h1 className="text-headline-sm text-text-primary">
          Starting website generation...
        </h1>
        <p className="text-sm text-text-secondary">
          Preparing your Google Places data and AI copy pipeline.
        </p>
      </div>
    </Card>
  );
}
