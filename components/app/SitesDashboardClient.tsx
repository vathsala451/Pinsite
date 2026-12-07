"use client";

import * as React from "react";
import Link from "next/link";
import {
  Copy,
  Edit3,
  Eye,
  MapPin,
  MoreVertical,
  Plus,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { Toast } from "@/components/ui/Toast";
import type { UsageSummary } from "@/lib/auth/limits";
import { getTemplate } from "@/lib/templates/registry";

export interface SiteSummaryItem {
  id: string;
  slug: string;
  placeId: string;
  name: string;
  category: string;
  status: "draft" | "published";
  heroPhotoName: string | null;
  uploadedHeroUrl?: string | null;
  template?: string | null;
  createdAt: number;
  updatedAt: number;
  publishedAt: number | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  restaurant_cafe: "Food & Drink",
  hotel_stay: "Hotels & Stays",
  salon_spa: "Beauty & Spa",
  clinic: "Healthcare",
  gym: "Fitness",
  home_services: "Home Services",
  retail: "Retail",
  generic: "Local Business",
};

function formatRelativeTime(ts: number): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 60) return `Last updated ${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Last updated ${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `Last updated ${diffDay}d ago`;
}

function UsageMeter({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number;
}) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const full = used >= limit;
  return (
    <div className="bg-surface border border-border rounded-card p-4 space-y-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          {label}
        </span>
        <span className="text-sm font-semibold text-text-primary">
          {used} / {limit}
        </span>
      </div>
      <div
        className="h-1.5 rounded-full bg-surface-subtle overflow-hidden"
        role="progressbar"
        aria-valuenow={used}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-label={label}
      >
        <div
          className={`h-full rounded-full ${full ? "bg-warning" : "bg-primary"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function SitesDashboardClient({
  initialSites,
  userName,
  usage,
}: {
  initialSites: SiteSummaryItem[];
  userName?: string | null;
  usage: UsageSummary;
}) {
  const [sort, setSort] = React.useState<"updated" | "name">("updated");
  const [sitesList, setSitesList] =
    React.useState<SiteSummaryItem[]>(initialSites);
  const [tab, setTab] = React.useState<"all" | "published" | "draft">("all");
  const [search, setSearch] = React.useState("");
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);
  const [renameTarget, setRenameTarget] =
    React.useState<SiteSummaryItem | null>(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [deleteTarget, setDeleteTarget] =
    React.useState<SiteSummaryItem | null>(null);
  const [toast, setToast] = React.useState<{
    open: boolean;
    message: string;
    type: "success" | "error" | "info";
  }>({ open: false, message: "", type: "info" });

  const publishedCount = sitesList.filter((s) => s.status === "published").length;
  const draftCount = sitesList.filter((s) => s.status === "draft").length;

  const atSiteLimit = sitesList.length >= usage.sites.limit;
  const firstName = userName?.trim().split(/\s+/)[0];

  async function copyLink(site: SiteSummaryItem) {
    const url = `${window.location.origin}/s/${site.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast({ open: true, message: "Link copied.", type: "success" });
    } catch {
      setToast({ open: true, message: url, type: "info" });
    }
  }

  const filtered = sitesList.filter((s) => {
    if (tab === "published" && s.status !== "published") return false;
    if (tab === "draft" && s.status !== "draft") return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        (CATEGORY_LABELS[s.category] || s.category).toLowerCase().includes(q)
      );
    }
    return true;
  });
  filtered.sort((a, b) =>
    sort === "name" ? a.name.localeCompare(b.name) : b.updatedAt - a.updatedAt
  );

  async function handleTogglePublish(site: SiteSummaryItem) {
    setOpenMenuId(null);
    const nextStatus = site.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/sites/${site.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setSitesList((prev) =>
        prev.map((item) =>
          item.id === site.id
            ? { ...item, status: nextStatus, updatedAt: Date.now() }
            : item
        )
      );
      setToast({
        open: true,
        message:
          nextStatus === "published"
            ? "Website published."
            : "Website moved to drafts.",
        type: "success",
      });
    }
  }

  async function handleRenameSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    const res = await fetch(`/api/sites/${renameTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: renameValue.trim() }),
    });
    if (res.ok) {
      setSitesList((prev) =>
        prev.map((item) =>
          item.id === renameTarget.id
            ? { ...item, name: renameValue.trim(), updatedAt: Date.now() }
            : item
        )
      );
      setRenameTarget(null);
      setToast({ open: true, message: "Website renamed.", type: "success" });
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/sites/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSitesList((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ open: true, message: "Website deleted.", type: "info" });
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider">
            <span className="text-primary">Dashboard</span>
            <span className="text-border">•</span>
            <span className="text-text-secondary">
              {sitesList.length} Active {sitesList.length === 1 ? "Site" : "Sites"}
            </span>
          </div>
          <h1 className="text-headline-xl text-text-primary">
            {firstName ? `Welcome back, ${firstName}` : "My websites"}
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Edit, preview and publish your websites.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="w-full sm:w-72">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search websites..."
              leadingIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort websites"
            className="px-3 py-2.5 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary"
          >
            <option value="updated">Recently updated</option>
            <option value="name">Name A–Z</option>
          </select>
          {atSiteLimit ? (
            <span
              aria-disabled="true"
              className="inline-flex items-center justify-center gap-2 bg-surface-subtle text-text-secondary border border-border px-5 py-2.5 rounded-[10px] text-sm font-medium whitespace-nowrap cursor-not-allowed"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Limit reached</span>
            </span>
          ) : (
            <Link
              href="/#build"
              className="inline-flex items-center justify-center gap-2 bg-primary text-white px-5 py-2.5 rounded-[10px] text-sm font-medium hover:bg-primary-hover transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>New website</span>
            </Link>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <UsageMeter label="Websites" used={sitesList.length} limit={usage.sites.limit} />
        <UsageMeter
          label="Generations in the last 24h"
          used={usage.generationsToday.used}
          limit={usage.generationsToday.limit}
        />
      </div>
      {atSiteLimit && (
        <p className="text-sm text-text-secondary -mt-4">
          You&apos;ve reached your limit of {usage.sites.limit} websites. Delete one to create another.
        </p>
      )}

      <Tabs
        activeId={tab}
        onChange={(id) => setTab(id as typeof tab)}
        items={[
          { id: "all", label: "All sites", count: sitesList.length },
          { id: "published", label: "Published", count: publishedCount },
          { id: "draft", label: "Drafts", count: draftCount },
        ]}
      />

      {filtered.length === 0 ? (
        <div className="py-8">
          <EmptyState
            title="No websites found"
            description="Get started by turning your real Google Maps business listing into a structured website in seconds."
            action={
              <Link
                href="/#build"
                className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-[10px] text-sm font-medium hover:bg-primary-hover transition-colors"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>New website</span>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((site) => (
            <div
              key={site.id}
              className="bg-surface border border-border hover:border-primary/40 transition-colors p-4 rounded-card flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                {site.uploadedHeroUrl || site.heroPhotoName ? (
                  <img
                    src={
                      site.uploadedHeroUrl ||
                      `/api/photo?name=${encodeURIComponent(
                        site.heroPhotoName!
                      )}&maxWidthPx=240`
                    }
                    alt={site.name}
                    className="w-16 h-12 rounded-lg object-cover shrink-0 border border-border"
                  />
                ) : (
                  <div className="w-16 h-12 rounded-lg bg-teal-tint-alt text-primary flex items-center justify-center shrink-0 border border-border">
                    <MapPin className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-headline-sm text-text-primary truncate">
                      {site.name}
                    </h2>
                    <Chip
                      variant={site.status === "published" ? "teal" : "subtle"}
                      pill
                    >
                      {site.status === "published" ? "Published" : "Draft"}
                    </Chip>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                    <span>{CATEGORY_LABELS[site.category] || site.category}</span>
                    {getTemplate(site.template) && (
                      <>
                        <span>•</span>
                        <span>{getTemplate(site.template)!.name} template</span>
                      </>
                    )}
                    <span>•</span>
                    <span>{formatRelativeTime(site.updatedAt)}</span>
                  </div>
                  {site.status === "published" && (
                    <button
                      type="button"
                      onClick={() => void copyLink(site)}
                      className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                    >
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Copy link /s/{site.slug}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-border relative">
                <Link
                  href={`/editor/${site.id}`}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium text-primary hover:bg-teal-tint transition-colors inline-flex items-center gap-1.5"
                >
                  <Edit3 className="w-4 h-4" strokeWidth={1.5} />
                  <span>Open editor</span>
                </Link>
                <Link
                  href={
                    site.status === "published"
                      ? `/s/${site.slug}`
                      : `/s/${site.slug}?preview=1`
                  }
                  target="_blank"
                  className="px-3 py-1.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-surface-subtle transition-colors inline-flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" strokeWidth={1.5} />
                  <span>Preview</span>
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    aria-label="More actions"
                    onClick={() =>
                      setOpenMenuId(openMenuId === site.id ? null : site.id)
                    }
                    className="w-9 h-9 rounded-lg hover:bg-surface-subtle flex items-center justify-center text-text-secondary"
                  >
                    <MoreVertical className="w-4 h-4" strokeWidth={1.5} />
                  </button>

                  {openMenuId === site.id && (
                    <div className="absolute right-0 mt-1 w-44 bg-surface border border-border rounded-[10px] shadow-soft py-1.5 z-20 text-sm">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(site)}
                        className="w-full text-left px-3.5 py-2 hover:bg-surface-subtle text-text-primary"
                      >
                        {site.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setRenameTarget(site);
                          setRenameValue(site.name);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-surface-subtle text-text-primary"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setDeleteTarget(site);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-error-tint text-error"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rename Modal */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename website"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <Input
            label="Website Title"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setRenameTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save name
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete website"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-text-secondary leading-relaxed">
            Are you sure you want to delete{" "}
            <strong className="text-text-primary">{deleteTarget?.name}</strong>?
            This removes the draft/published website configuration.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm}>
              Delete website
            </Button>
          </div>
        </div>
      </Modal>

      <Toast
        open={toast.open}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />
    </div>
  );
}
