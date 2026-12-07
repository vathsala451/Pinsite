import { AppHeader } from "@/components/layout/AppHeader";
import { Footer } from "@/components/layout/Footer";
import { requirePageUser } from "@/lib/auth/guards";
import { SelectBusinessClient } from "@/components/app/SelectBusinessClient";

export default async function SelectPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; template?: string }>;
}) {
  const { q, template } = await searchParams;
  const qs = new URLSearchParams();
  if (q) qs.set("q", q);
  if (template) qs.set("template", template);
  await requirePageUser(`/select${qs.size ? `?${qs.toString()}` : ""}`);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader activePath="new" />
      <main className="flex-1 pt-16">
        <SelectBusinessClient initialQuery={q ?? ""} template={template} />
      </main>
      <Footer />
    </div>
  );
}
