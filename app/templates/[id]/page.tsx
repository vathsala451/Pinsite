import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TemplatePreviewClient } from "@/components/templates/TemplatePreviewClient";
import { isTemplateId } from "@/lib/templates/ids";
import { TEMPLATES, applyTemplate, getThemes, resolveSpec } from "@/lib/templates/registry";
import { getTemplateSample } from "@/lib/templates/samples";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!isTemplateId(id)) return { title: "Template not found — Pinsite" };
  return { title: `${TEMPLATES[id].name} template — Pinsite` };
}

export default async function TemplatePreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ theme?: string }>;
}) {
  const { id } = await params;
  const { theme } = await searchParams;
  if (!isTemplateId(id)) notFound();
  const themes = getThemes(id);
  const themeId = themes.some((t) => t.id === theme) ? theme : "default";
  const spec = resolveSpec(id, themeId);
  const sample = getTemplateSample(id);
  const config = applyTemplate(sample.config, id, themeId);

  return (
    <>
      <div className="relative z-[60] bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3 text-sm">
          <Link href="/#templates" className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary font-medium">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            All templates
          </Link>
          <span className="hidden sm:inline text-text-secondary">
            Sample design: <span className="font-semibold text-text-primary">{spec.themeName ?? spec.name}</span> — placeholder business, not real data
          </span>
          <Link href={`/?template=${id}#build`} className="bg-primary text-white px-4 py-1.5 rounded-[10px] font-semibold hover:bg-primary-hover transition-colors whitespace-nowrap">
            Use this template
          </Link>
        </div>
      </div>
      <nav aria-label="Themes" className="relative z-[60] bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto text-sm">
          <span className="shrink-0 text-text-secondary mr-1">Themes:</span>
          {themes.map((t) => (
            <Link
              key={t.id}
              href={`/templates/${id}?theme=${t.id}`}
              aria-current={t.id === themeId ? "true" : undefined}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium transition-colors ${
                t.id === themeId
                  ? "border-primary bg-teal-tint text-primary-on-tint"
                  : "border-border text-text-secondary hover:border-primary/40"
              }`}
            >
              <span className="w-3 h-3 rounded-full border border-black/10" style={{ backgroundColor: t.accent }} />
              {t.name}
            </Link>
          ))}
        </div>
      </nav>
      <TemplatePreviewClient place={sample.place} config={config} images={sample.images} />
    </>
  );
}
