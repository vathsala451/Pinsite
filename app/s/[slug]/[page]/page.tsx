import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  parseRestaurantPage,
  RESTAURANT_PAGE_LABELS,
} from "@/components/site/restaurant/types";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { getCurrentUser } from "@/lib/auth/session";
import {
  buildLocalBusinessJsonLd,
  buildSiteMetadata,
  loadSiteBySlug,
} from "@/lib/site/loadSite";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; page: string }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const { slug, page } = await params;
  const { preview } = await searchParams;
  const parsed = parseRestaurantPage(page);
  const data = await loadSiteBySlug(slug, preview === "1");
  if (!data || !parsed) {
    return { title: "Page not found — Pinsite" };
  }
  if (data.site.status !== "published") {
    const viewer = await getCurrentUser();
    if (data.site.userId !== viewer?.id) {
      return { title: "Page not found — Pinsite" };
    }
  }
  return buildSiteMetadata(
    slug,
    data.place,
    data.config,
    RESTAURANT_PAGE_LABELS[parsed]
  );
}

export default async function PublishedSiteSubPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; page: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug, page } = await params;
  const { preview } = await searchParams;
  const allowDraft = preview === "1";
  const viewer = allowDraft ? await getCurrentUser() : null;

  const parsedPage = parseRestaurantPage(page);
  if (!parsedPage) {
    notFound();
  }
  if (parsedPage === "home") {
    redirect(allowDraft ? `/s/${slug}?preview=1` : `/s/${slug}`);
  }

  const data = await loadSiteBySlug(slug, allowDraft);
  if (!data) {
    notFound();
  }
  if (data.site.status !== "published" && data.site.userId !== viewer?.id) {
    notFound();
  }

  const { place, config, site } = data;
  const jsonLd = buildLocalBusinessJsonLd(slug, place, config);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {site.status !== "published" && (
        <div className="bg-teal-tint border-b border-primary/20 px-4 py-2 text-center text-xs font-medium text-primary-on-tint">
          Draft preview — publish in the editor to make /s/{slug} active.
        </div>
      )}
      <SiteRenderer
        place={place}
        config={config}
        activePage={parsedPage}
        basePath={`/s/${slug}`}
        previewQuery={allowDraft}
      />
    </>
  );
}
