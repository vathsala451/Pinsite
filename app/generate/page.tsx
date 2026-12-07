import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Footer } from "@/components/layout/Footer";
import { requirePageUser } from "@/lib/auth/guards";
import { StartGenerationClient } from "@/components/app/StartGenerationClient";
import { Card } from "@/components/ui/Card";

export default async function GenerateIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ placeId?: string; template?: string }>;
}) {
  const { placeId, template } = await searchParams;
  const qs = new URLSearchParams();
  if (placeId) qs.set("placeId", placeId);
  if (template) qs.set("template", template);
  await requirePageUser(`/generate${qs.size ? `?${qs.toString()}` : ""}`);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader activePath="new" />
      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6">
        {!placeId ? (
          <Card padding="lg" className="max-w-xl mx-auto space-y-4">
            <h1 className="text-headline-lg text-text-primary">
              No business selected
            </h1>
            <p className="text-sm text-text-secondary">
              Search for a Google Maps business first to generate your website.
            </p>
            <Link
              href="/select"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Go to business search
            </Link>
          </Card>
        ) : (
          <StartGenerationClient placeId={placeId} template={template} />
        )}
      </main>
      <Footer />
    </div>
  );
}
