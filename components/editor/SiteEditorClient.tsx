"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Check,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import {
  EditorShell,
  type ViewportMode,
} from "@/components/layout/EditorShell";
import type { RestaurantPage } from "@/components/site/restaurant/types";
import { CATEGORY_THEMES } from "@/components/site/themes";
import { TemplateThumb } from "@/components/templates/TemplateThumb";
import {
  applyTemplate,
  clearTemplate,
  getTemplate,
  getThemes,
  resolveSpec,
  templateForCategory,
  TEMPLATE_LIST,
} from "@/lib/templates/registry";
import type { TemplateId } from "@/lib/templates/ids";
import { PublishSuccessModal } from "@/components/editor/PublishSuccessModal";
import {
  CreateCustomSectionModal,
  type CustomSectionPlacement,
} from "@/components/editor/CreateCustomSectionModal";
import { Input } from "@/components/ui/Input";
import { SectionTextFields } from "@/components/editor/SectionTextFields";
import { Tabs } from "@/components/ui/Tabs";
import {
  isCustomSectionId,
  type BuiltinSectionId,
  type CustomSection,
  type CustomSectionLayout,
  type SectionId,
  type WebsiteConfig,
} from "@/lib/ai/schema";
import type { BusinessCategory, PlaceDetails } from "@/lib/places/types";

interface SiteEditorClientProps {
  siteId: string;
  initialSlug: string;
  initialStatus: "draft" | "published";
  initialConfig: WebsiteConfig;
  place: PlaceDetails;
  appUrl: string;
}

const SECTION_LABELS: Record<BuiltinSectionId, string> = {
  hero: "Hero",
  highlights: "Highlights",
  about: "About",
  services: "Services & Info",
  gallery: "Gallery",
  reviews: "Reviews",
  hours: "Hours",
  location: "Location",
  contact: "Contact",
};

const CUSTOM_LAYOUT_LABELS: Record<CustomSectionLayout, string> = {
  banner: "Banner",
  cards: "Cards",
  text: "Text",
  faq: "FAQ",
};

function getSectionLabel(secId: SectionId, config: WebsiteConfig): string {
  if (!isCustomSectionId(secId)) {
    return SECTION_LABELS[secId];
  }
  return (
    config.customSections?.find((c) => c.id === secId)?.name || "Custom Section"
  );
}

const FONT_PAIR_OPTIONS: Array<{
  id: WebsiteConfig["theme"]["fontPair"];
  label: string;
}> = [
  { id: "editorial_serif", label: "Editorial Serif (Fraunces + Inter)" },
  { id: "classic_serif", label: "Classic Serif (Cormorant + Inter)" },
  { id: "modern_sans", label: "Modern Sans (Plus Jakarta + Inter)" },
  { id: "bold_condensed", label: "Bold Condensed (Oswald + Inter)" },
];

const CATEGORY_OPTIONS: Array<{ id: BusinessCategory; label: string }> = [
  { id: "restaurant_cafe", label: "Cafe & Restaurant" },
  { id: "hotel_stay", label: "Hotel & Stay" },
  { id: "salon_spa", label: "Salon & Spa" },
  { id: "clinic", label: "Clinic & Healthcare" },
  { id: "gym", label: "Gym & Fitness" },
  { id: "home_services", label: "Home Services" },
  { id: "retail", label: "Retail & Store" },
  { id: "generic", label: "Generic Local Business" },
];

const MAX_HISTORY = 30;

export function SiteEditorClient({
  siteId,
  initialSlug,
  initialStatus,
  initialConfig,
  place,
  appUrl,
}: SiteEditorClientProps) {
  const [history, setHistory] = React.useState<{
    past: WebsiteConfig[];
    present: WebsiteConfig;
    future: WebsiteConfig[];
  }>({
    past: [],
    present: initialConfig,
    future: [],
  });

  const [status, setStatus] = React.useState<"draft" | "published">(
    initialStatus
  );
  const [viewport, setViewport] = React.useState<ViewportMode>("desktop");
  const [leftTab, setLeftTab] = React.useState<
    "sections" | "templates" | "style" | "photos"
  >("sections");
  const [previewTemplate, setPreviewTemplate] = React.useState<
    TemplateId | "classic" | null
  >(null);
  const [previewTheme, setPreviewTheme] = React.useState<string | null>(null);
  const [selectedSection, setSelectedSection] =
    React.useState<SectionId>("hero");
  const [saveState, setSaveState] = React.useState<
    "saved" | "saving" | "error"
  >("saved");
  const [publishing, setPublishing] = React.useState(false);
  const [publishModalOpen, setPublishModalOpen] = React.useState(false);
  const [dragIdx, setDragIdx] = React.useState<number | null>(null);
  const [createSectionModalOpen, setCreateSectionModalOpen] =
    React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [previewPage, setPreviewPage] = React.useState<RestaurantPage>("home");
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const iframeRef = React.useRef<HTMLIFrameElement | null>(null);

  const config = history.present;
  // While a template is being previewed, the iframe shows it without touching the saved config.
  const displayConfig = React.useMemo(
    () =>
      previewTemplate === null
        ? config
        : previewTemplate === "classic"
          ? clearTemplate(config, place)
          : applyTemplate(config, previewTemplate, previewTheme),
    [config, previewTemplate, previewTheme, place]
  );
  const configRef = React.useRef(displayConfig);
  configRef.current = displayConfig;

  // Keep iframe synced immediately on every config edit
  React.useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: "PINSITE_CONFIG_UPDATE", config: displayConfig },
      window.location.origin
    );
  }, [displayConfig]);

  // Listen to iframe ready, page navigation, section click, and upload requests
  React.useEffect(() => {
    function handleIframeMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | { type?: string; page?: RestaurantPage; sectionId?: SectionId }
        | undefined;
      if (!data?.type) return;
      if (data.type === "PINSITE_PREVIEW_READY") {
        iframeRef.current?.contentWindow?.postMessage(
          { type: "PINSITE_CONFIG_UPDATE", config: configRef.current },
          window.location.origin
        );
      } else if (data.type === "PINSITE_PAGE_CHANGE" && data.page) {
        setPreviewPage(data.page);
      } else if (data.type === "PINSITE_SELECT_SECTION" && data.sectionId) {
        setSelectedSection(data.sectionId);
      } else if (data.type === "PINSITE_UPLOAD_CLICK") {
        uploadTargetRef.current = { target: "gallery" };
        fileInputRef.current?.click();
      }
    }

    window.addEventListener("message", handleIframeMessage);
    return () => window.removeEventListener("message", handleIframeMessage);
  }, []);

  const uploadTargetRef = React.useRef<{
    target: "gallery" | "hero" | "about" | "service";
    serviceIndex?: number;
  }>({ target: "gallery" });

  function triggerUpload(
    target: "gallery" | "hero" | "about" | "service",
    serviceIndex?: number
  ) {
    uploadTargetRef.current = { target, serviceIndex };
    fileInputRef.current?.click();
  }

  function navigatePreviewPage(page: RestaurantPage) {
    setPreviewPage(page);
    iframeRef.current?.contentWindow?.postMessage(
      { type: "PINSITE_SET_PAGE", page },
      window.location.origin
    );
  }
  const photos = place.photos ?? [];
  const uploadedPhotos = config.ownerInputs?.uploadedPhotos ?? [];
  const hasPhone = Boolean(
    place.nationalPhoneNumber || place.internationalPhoneNumber
  );
  const hasWebsite = Boolean(place.websiteUri);

  // Debounced autosave
  const isFirstRender = React.useRef(true);
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveState("saving");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/sites/${siteId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ config }),
        });
        setSaveState(res.ok ? "saved" : "error");
      } catch {
        setSaveState("error");
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [config, siteId]);

  function updateConfig(updater: (prev: WebsiteConfig) => WebsiteConfig) {
    setHistory((h) => {
      const next = updater(h.present);
      const nextPast = [...h.past, h.present].slice(-MAX_HISTORY);
      return {
        past: nextPast,
        present: next,
        future: [],
      };
    });
  }

  function applyPreviewedTemplate() {
    if (previewTemplate === null) return;
    const target = previewTemplate;
    const theme = previewTheme;
    updateConfig((prev) =>
      target === "classic" ? clearTemplate(prev, place) : applyTemplate(prev, target, theme)
    );
    setPreviewTemplate(null);
    setPreviewTheme(null);
  }

  function handleUndo() {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1]!;
      return {
        past: h.past.slice(0, -1),
        present: previous,
        future: [h.present, ...h.future].slice(0, MAX_HISTORY),
      };
    });
  }

  function handleRedo() {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0]!;
      return {
        past: [...h.past, h.present].slice(-MAX_HISTORY),
        present: next,
        future: h.future.slice(1),
      };
    });
  }

  function moveSection(fromIdx: number, toIdx: number) {
    if (toIdx < 0 || toIdx >= config.sectionsOrder.length) return;
    updateConfig((prev) => {
      const nextOrder = [...prev.sectionsOrder];
      const [moved] = nextOrder.splice(fromIdx, 1);
      if (!moved) return prev;
      nextOrder.splice(toIdx, 0, moved);
      return { ...prev, sectionsOrder: nextOrder };
    });
  }

  function toggleSectionVisibility(sectionId: SectionId) {
    updateConfig((prev) => {
      const isHidden = prev.hiddenSections.includes(sectionId);
      return {
        ...prev,
        hiddenSections: isHidden
          ? prev.hiddenSections.filter((s) => s !== sectionId)
          : [...prev.hiddenSections, sectionId],
      };
    });
  }

  function handleCreateCustomSection(
    newSection: CustomSection,
    placement: CustomSectionPlacement
  ) {
    const id = newSection.id;
    updateConfig((prev) => {
      const nextCustom = [...(prev.customSections ?? []), newSection];
      const nextOrder = [...prev.sectionsOrder];
      if (placement === "after_hero") {
        const heroIdx = nextOrder.indexOf("hero");
        nextOrder.splice(heroIdx >= 0 ? heroIdx + 1 : 0, 0, id);
      } else if (placement === "bottom") {
        nextOrder.push(id);
      } else {
        const contactIdx = nextOrder.indexOf("contact");
        if (contactIdx >= 0) {
          nextOrder.splice(contactIdx, 0, id);
        } else {
          nextOrder.push(id);
        }
      }
      return {
        ...prev,
        customSections: nextCustom,
        sectionsOrder: nextOrder,
      };
    });
    setSelectedSection(id);
    navigatePreviewPage("home");
  }

  function updateCustomSection(
    id: SectionId,
    updater: (sec: CustomSection) => CustomSection
  ) {
    updateConfig((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).map((cs) =>
        cs.id === id ? updater(cs) : cs
      ),
    }));
  }

  function deleteCustomSection(id: SectionId) {
    updateConfig((prev) => ({
      ...prev,
      customSections: (prev.customSections ?? []).filter((cs) => cs.id !== id),
      sectionsOrder: prev.sectionsOrder.filter((s) => s !== id),
      hiddenSections: prev.hiddenSections.filter((s) => s !== id),
    }));
    if (selectedSection === id) {
      setSelectedSection("hero");
    }
  }

  async function handlePublish() {
    setPreviewTemplate(null);
    setPublishing(true);
    try {
      const res = await fetch(`/api/sites/${siteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config, status: "published" }),
      });
      if (res.ok) {
        setStatus("published");
        setSaveState("saved");
        setPublishModalOpen(true);
      }
    } finally {
      setPublishing(false);
    }
  }

  async function handlePhotoUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    const { target, serviceIndex } = uploadTargetRef.current;
    try {
      const formData = new FormData();
      formData.append("target", target);
      if (typeof serviceIndex === "number") {
        formData.append("serviceIndex", String(serviceIndex));
      }
      for (const f of Array.from(files)) {
        formData.append("file", f);
      }
      const res = await fetch(`/api/sites/${siteId}/photos`, {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        ok: boolean;
        services?: WebsiteConfig["services"];
        uploadedPhotos?: Array<{ url: string; caption?: string; isStarter?: boolean }>;
        heroPhotoUrl?: string;
        aboutPhotoUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setUploadError(data.error || "Failed to upload photo.");
        return;
      }
      updateConfig((prev) => ({
        ...prev,
        services: data.services ?? prev.services,
        ownerInputs: {
          ...(prev.ownerInputs ?? {}),
          uploadedPhotos: data.uploadedPhotos ?? prev.ownerInputs?.uploadedPhotos ?? [],
          heroPhotoUrl: data.heroPhotoUrl,
          heroPhotoRemoved:
            target === "hero" ? false : prev.ownerInputs?.heroPhotoRemoved,
          aboutPhotoUrl: data.aboutPhotoUrl,
          aboutPhotoRemoved:
            target === "about" ? false : prev.ownerInputs?.aboutPhotoRemoved,
        },
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Network error uploading photo."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleRemovePhoto(
    target: "gallery" | "hero" | "about" | "service",
    url?: string,
    serviceIndex?: number
  ) {
    const qs = new URLSearchParams({ target });
    if (url) qs.set("url", url);
    if (typeof serviceIndex === "number") {
      qs.set("serviceIndex", String(serviceIndex));
    }
    const res = await fetch(`/api/sites/${siteId}/photos?${qs.toString()}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as {
        services?: WebsiteConfig["services"];
        uploadedPhotos?: Array<{ url: string; caption?: string; isStarter?: boolean }>;
        heroPhotoUrl?: string;
        aboutPhotoUrl?: string;
      };
      updateConfig((prev) => ({
        ...prev,
        services: data.services ?? prev.services,
        ownerInputs: {
          ...(prev.ownerInputs ?? {}),
          uploadedPhotos: data.uploadedPhotos ?? prev.ownerInputs?.uploadedPhotos ?? [],
          heroPhotoUrl: data.heroPhotoUrl,
          heroPhotoRemoved:
            target === "hero" ? true : prev.ownerInputs?.heroPhotoRemoved,
          aboutPhotoUrl: data.aboutPhotoUrl,
          aboutPhotoRemoved:
            target === "about" ? true : prev.ownerInputs?.aboutPhotoRemoved,
        },
      }));
    }
  }

  const themeSpec = CATEGORY_THEMES[config.category] ?? CATEGORY_THEMES.generic;
  const activeTemplate = getTemplate(config.template);
  const cleanHost = appUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "");

  const leftSidebar = (
    <div className="flex flex-col h-full">
      <Tabs
        variant="panel"
        activeId={leftTab}
        onChange={(id) => setLeftTab(id as typeof leftTab)}
        items={[
          { id: "sections", label: "Sections" },
          { id: "templates", label: "Templates" },
          { id: "style", label: "Style" },
          { id: "photos", label: "Photos" },
        ]}
      />

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {leftTab === "sections" && (
          <>
            {config.sectionsOrder.map((secId, idx) => {
              const isHidden = config.hiddenSections.includes(secId);
              const isActive = selectedSection === secId;
              const isCustom = isCustomSectionId(secId);
              const label = getSectionLabel(secId, config);

              return (
                <div
                  key={secId}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null && dragIdx !== idx) {
                      moveSection(dragIdx, idx);
                    }
                    setDragIdx(null);
                  }}
                  onClick={() => {
                    setSelectedSection(secId);
                    const targetPage: RestaurantPage = isCustom
                      ? "home"
                      : secId === "about"
                        ? "about"
                        : secId === "contact"
                          ? "contact"
                          : secId === "gallery"
                            ? "gallery"
                            : secId === "services" && config.services.length > 0
                              ? "menu"
                              : secId === "reviews" && (place.reviews?.length ?? 0) > 0
                                ? "reviews"
                                : "home";
                    navigatePreviewPage(targetPage);
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-[10px] border cursor-pointer transition-colors ${
                    isActive
                      ? "bg-teal-tint/60 border-primary/40"
                      : "bg-surface border-border hover:bg-surface-subtle"
                  } ${isHidden ? "opacity-55" : ""}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical
                      className="w-4 h-4 text-text-secondary cursor-grab shrink-0"
                      strokeWidth={1.5}
                    />
                    <div className="min-w-0">
                      <span className="block text-sm font-medium text-text-primary truncate">
                        {label}
                      </span>
                      {isCustom && (
                        <span className="block text-[10px] font-medium text-primary-on-tint leading-tight">
                          Custom ·{" "}
                          {CUSTOM_LAYOUT_LABELS[
                            config.customSections?.find((c) => c.id === secId)
                              ?.layout ?? "text"
                          ]}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Move ${label} up`}
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSection(idx, idx - 1);
                      }}
                      className="p-1 text-text-secondary hover:text-text-primary disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${label} down`}
                      disabled={idx === config.sectionsOrder.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSection(idx, idx + 1);
                      }}
                      className="p-1 text-text-secondary hover:text-text-primary disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      aria-label={
                        isHidden ? `Show ${label}` : `Hide ${label}`
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSectionVisibility(secId);
                      }}
                      className="p-1 text-primary hover:bg-surface-subtle rounded"
                    >
                      {isHidden ? (
                        <EyeOff className="w-4 h-4 text-text-secondary" strokeWidth={1.5} />
                      ) : (
                        <Eye className="w-4 h-4" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="pt-2 border-t border-border">
              <button
                type="button"
                disabled={(config.customSections?.length ?? 0) >= 12}
                onClick={() => setCreateSectionModalOpen(true)}
                className="w-full py-2.5 px-3 rounded-[10px] border border-dashed border-primary/50 bg-teal-tint/40 hover:bg-teal-tint text-xs font-semibold text-primary-on-tint inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Add custom section</span>
              </button>
            </div>
          </>
        )}

        {leftTab === "templates" && (
          <div className="p-1 space-y-3">
            <p className="text-xs text-text-secondary leading-relaxed">
              Switch the look of your whole website. Your photos, copy, hours and
              reviews stay exactly as they are. Pick a template to preview it,
              then apply it.
            </p>

            {previewTemplate !== null && (
              <div className="sticky top-0 z-10 rounded-[10px] border border-primary/40 bg-teal-tint p-3 space-y-2">
                <p className="text-xs font-semibold text-primary-on-tint">
                  Previewing{" "}
                  {previewTemplate === "classic"
                    ? "Classic"
                    : `${getTemplate(previewTemplate)?.name}${
                        previewTheme && previewTheme !== "default"
                          ? ` · ${resolveSpec(previewTemplate, previewTheme).themeName}`
                          : ""
                      }`}{" "}
                  — not saved yet
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={applyPreviewedTemplate}
                    className="flex-1 bg-primary text-white rounded-[10px] py-2 text-xs font-semibold hover:bg-primary-hover transition-colors"
                  >
                    Apply template
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewTemplate(null);
                      setPreviewTheme(null);
                    }}
                    className="flex-1 bg-surface border border-border rounded-[10px] py-2 text-xs font-semibold text-text-primary hover:bg-surface-subtle transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {(() => {
              const baseId = config.template ?? templateForCategory(config.category);
              const baseName = getTemplate(baseId)?.name ?? "";
              const currentTheme = config.template ? (config.themeVariant ?? "default") : null;
              return (
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                      5 themes for your business type
                    </p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Same layout family ({baseName}), different colours, fonts, corners and hero.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {getThemes(baseId).map((th) => {
                      const spec = resolveSpec(baseId, th.id);
                      const isCurrent = currentTheme === th.id;
                      const isPreviewing = previewTemplate === baseId && previewTheme === th.id;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          aria-label={`Theme ${th.name}`}
                          aria-pressed={isPreviewing || (isCurrent && previewTemplate === null)}
                          onClick={() => {
                            if (isCurrent) {
                              setPreviewTemplate(null);
                              setPreviewTheme(null);
                              return;
                            }
                            setPreviewTemplate(baseId);
                            setPreviewTheme(th.id);
                            navigatePreviewPage("home");
                          }}
                          className={`text-left rounded-card border overflow-hidden transition-colors ${
                            isPreviewing
                              ? "border-primary ring-2 ring-primary/20"
                              : isCurrent
                                ? "border-primary/50"
                                : "border-border hover:border-primary/40"
                          }`}
                        >
                          <TemplateThumb spec={spec} className="border-0 border-b" />
                          <div className="p-2 bg-surface">
                            <p className="text-xs font-semibold text-text-primary leading-tight">{th.name}</p>
                            <p className="text-[11px] text-text-secondary mt-0.5 line-clamp-2">
                              {isCurrent ? "Current theme" : th.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary pt-2">
                    Other templates
                  </p>
                </div>
              );
            })()}

            {(
              [
                {
                  id: "classic" as const,
                  name: "Classic",
                  note: "The original layout for your business category",
                  spec: null,
                },
                ...TEMPLATE_LIST.map((t) => ({
                  id: t.id,
                  name: t.name,
                  note: t.bestFor,
                  spec: t,
                })),
              ]
            ).map((item) => {
              const isCurrent =
                item.id === "classic" ? !config.template : config.template === item.id;
              const isPreviewing = previewTemplate === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isCurrent) {
                      setPreviewTemplate(null);
                      setPreviewTheme(null);
                      return;
                    }
                    setPreviewTemplate(item.id);
                    setPreviewTheme(null);
                    navigatePreviewPage("home");
                  }}
                  aria-pressed={isPreviewing || (isCurrent && previewTemplate === null)}
                  className={`w-full text-left rounded-card border overflow-hidden transition-colors ${
                    isPreviewing
                      ? "border-primary ring-2 ring-primary/20"
                      : isCurrent
                        ? "border-primary/50"
                        : "border-border hover:border-primary/40"
                  }`}
                >
                  {item.spec ? (
                    <TemplateThumb spec={item.spec} className="border-0 border-b" />
                  ) : (
                    <div className="aspect-[16/6] bg-surface-subtle border-b border-border flex items-center justify-center text-xs text-text-secondary">
                      Category layout
                    </div>
                  )}
                  <div className="p-3 flex items-start justify-between gap-2 bg-surface">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-text-primary">{item.name}</p>
                      <p className="text-xs text-text-secondary mt-0.5">{item.note}</p>
                    </div>
                    {isCurrent && (
                      <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-primary-on-tint bg-teal-tint-alt rounded-md px-2 py-1">
                        <Check className="w-3 h-3" strokeWidth={1.5} />
                        Current
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {leftTab === "style" && (
          <div className="p-1 space-y-5">
            {activeTemplate && (
              <p className="text-xs text-text-secondary leading-relaxed rounded-[10px] bg-surface-subtle border border-border p-3">
                Typography and surfaces are set by the{" "}
                <span className="font-semibold text-text-primary">{activeTemplate.name}</span>{" "}
                template. You can still change the accent colour below, or
                switch template in the Templates tab.
              </p>
            )}
            {!activeTemplate && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Category Layout
              </label>
              <select
                value={config.category}
                onChange={(e) => {
                  const cat = e.target.value as BusinessCategory;
                  const spec = CATEGORY_THEMES[cat];
                  updateConfig((prev) => ({
                    ...prev,
                    category: cat,
                    theme: {
                      ...prev.theme,
                      accent: spec.defaultAccent,
                      mode: spec.mode,
                    },
                  }));
                }}
                className="w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Accent Color
              </label>
              <div className="flex flex-wrap gap-2">
                {(activeTemplate?.swatches ?? themeSpec.swatches).map((hex) => {
                  const active =
                    config.theme.accent.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Select accent color ${hex}`}
                      onClick={() =>
                        updateConfig((prev) => ({
                          ...prev,
                          theme: { ...prev.theme, accent: hex },
                        }))
                      }
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                        active
                          ? "border-text-primary scale-110"
                          : "border-border"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>
            </div>

            {!activeTemplate && (<>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Font Pair
              </label>
              <select
                value={config.theme.fontPair}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    theme: {
                      ...prev.theme,
                      fontPair: e.target.value as WebsiteConfig["theme"]["fontPair"],
                    },
                  }))
                }
                className="w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary"
              >
                {FONT_PAIR_OPTIONS.map((fp) => (
                  <option key={fp.id} value={fp.id}>
                    {fp.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Surface Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["light", "dark"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      updateConfig((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, mode: m },
                      }))
                    }
                    className={`py-2 rounded-lg border text-xs font-medium capitalize ${
                      config.theme.mode === m
                        ? "bg-teal-tint border-primary text-primary-on-tint"
                        : "bg-surface border-border text-text-secondary"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            </>)}
          </div>
        )}

        {leftTab === "photos" && (
          <div className="p-1 space-y-4">
            <div className="space-y-2">
              <p className="text-xs text-text-secondary leading-relaxed">
                Upload your own hospitality photos or choose from Google Places photos.
              </p>
              <button
                type="button"
                disabled={uploading}
                onClick={() => triggerUpload("gallery")}
                className="w-full py-2.5 px-3 rounded-[10px] bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                ) : (
                  <Upload className="w-4 h-4" strokeWidth={1.5} />
                )}
                <span>{uploading ? "Uploading..." : "Upload business photos"}</span>
              </button>
              <p className="text-[11px] text-text-secondary">
                JPG, PNG, or WebP (max 5 MB each, up to 10 photos).
              </p>
              {uploadError && (
                <p className="text-xs text-error bg-error-tint px-2.5 py-1.5 rounded-lg">
                  {uploadError}
                </p>
              )}
            </div>

            {uploadedPhotos.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                  Uploaded Photos ({uploadedPhotos.length})
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {uploadedPhotos.map((u, idx) => {
                    return (
                      <div
                        key={u.url}
                        className="rounded-lg border border-border overflow-hidden bg-surface"
                      >
                        <img
                          src={u.url}
                          alt={`Uploaded photo ${idx + 1}`}
                          className="w-full h-20 object-cover"
                        />
                        <div className="p-1.5 flex items-center justify-between gap-1 text-[11px]">
                          <button
                            type="button"
                              onClick={() =>
                                updateConfig((prev) => ({
                                  ...prev,
                                  ownerInputs: {
                                    ...(prev.ownerInputs ?? {}),
                                    heroPhotoUrl: u.url,
                                    heroPhotoRemoved: false,
                                  },
                                }))
                              }
                              className={`px-1.5 py-0.5 rounded font-medium ${
                                !config.ownerInputs?.heroPhotoRemoved &&
                                config.ownerInputs?.heroPhotoUrl === u.url
                                  ? "bg-primary text-white"
                                  : "bg-surface-subtle text-text-secondary"
                              }`}
                            >
                              {!config.ownerInputs?.heroPhotoRemoved &&
                              config.ownerInputs?.heroPhotoUrl === u.url
                                ? "Hero"
                                : "Set hero"}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleRemovePhoto("gallery", u.url)}
                              aria-label="Remove uploaded photo"
                              className="p-1 rounded text-error hover:bg-error-tint"
                            >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {photos.length === 0 ? (
              uploadedPhotos.length === 0 && (
                <div className="p-3 rounded-[10px] bg-surface-subtle border border-border text-xs text-text-secondary">
                  No Google Places photos were returned for this listing. Upload photos above to populate your hero and gallery.
                </div>
              )
            ) : (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                  Google Places Photos ({photos.length})
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {photos.map((photo, idx) => {
                    const isHero =
                      !config.ownerInputs?.heroPhotoUrl &&
                      config.hero.imageIndex === idx;
                    const inGallery = config.gallery.includes(idx);
                    return (
                      <div
                        key={photo.name}
                        className="rounded-lg border border-border overflow-hidden bg-surface"
                      >
                        <img
                          src={`/api/photo?name=${encodeURIComponent(
                            photo.name
                          )}&maxWidthPx=320`}
                          alt={`Google photo ${idx + 1}`}
                          className="w-full h-20 object-cover"
                        />
                        <div className="p-1.5 flex items-center justify-between gap-1 text-[11px]">
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig((prev) => ({
                                ...prev,
                                hero: { ...prev.hero, imageIndex: idx },
                                ownerInputs: {
                                  ...(prev.ownerInputs ?? {}),
                                  heroPhotoUrl: undefined,
                                },
                              }))
                            }
                            className={`px-1.5 py-0.5 rounded font-medium ${
                              isHero
                                ? "bg-primary text-white"
                                : "bg-surface-subtle text-text-secondary"
                            }`}
                          >
                            {isHero ? "Hero" : "Set hero"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig((prev) => ({
                                ...prev,
                                gallery: inGallery
                                  ? prev.gallery.filter((g) => g !== idx)
                                  : [...prev.gallery, idx],
                              }))
                            }
                            className={`px-1.5 py-0.5 rounded font-medium ${
                              inGallery
                                ? "bg-teal-tint text-primary-on-tint"
                                : "bg-surface-subtle text-text-secondary"
                            }`}
                          >
                            {inGallery ? "In gallery" : "+ Gallery"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const rightInspector = (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <span className="text-headline-sm text-text-primary truncate">
          {getSectionLabel(selectedSection, config)}
        </span>
        <span className="text-xs font-medium text-primary shrink-0">
          {config.hiddenSections.includes(selectedSection) ? "Hidden" : "Visible"}
        </span>
      </div>

      {selectedSection === "hero" && (
        <div className="space-y-4">
          <Input
            label="Headline"
            value={config.hero.headline}
            onChange={(e) =>
              updateConfig((prev) => ({
                ...prev,
                hero: { ...prev.hero, headline: e.target.value },
              }))
            }
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">
              Subheadline
            </label>
            <textarea
              rows={3}
              value={config.hero.subheadline}
              onChange={(e) =>
                updateConfig((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, subheadline: e.target.value },
                }))
              }
              className="w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary resize-none"
            />
          </div>
          <Input
            label="Primary Button Label"
            value={config.hero.primaryCta.label}
            onChange={(e) =>
              updateConfig((prev) => ({
                ...prev,
                hero: {
                  ...prev.hero,
                  primaryCta: { ...prev.hero.primaryCta, label: e.target.value },
                },
              }))
            }
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">
              Primary Button Action
            </label>
            <select
              value={config.hero.primaryCta.action}
              onChange={(e) =>
                updateConfig((prev) => ({
                  ...prev,
                  hero: {
                    ...prev.hero,
                    primaryCta: {
                      ...prev.hero.primaryCta,
                      action: e.target
                        .value as WebsiteConfig["hero"]["primaryCta"]["action"],
                    },
                  },
                }))
              }
              className="w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary"
            >
              {hasPhone && <option value="call">Call phone number</option>}
              <option value="directions">Open Google Maps directions</option>
              {hasWebsite && <option value="link">Open business website</option>}
              {config.ownerInputs?.whatsappEnabled && (
                <option value="whatsapp">WhatsApp enquiry</option>
              )}
            </select>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-text-primary">
                Hero Photo
              </label>
              {(config.ownerInputs?.heroPhotoUrl || photos.length > 0) &&
                !config.ownerInputs?.heroPhotoRemoved && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleRemovePhoto("hero", config.ownerInputs?.heroPhotoUrl)
                    }
                    className="text-xs font-medium text-error hover:underline"
                  >
                    Remove hero photo
                  </button>
                )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {uploadedPhotos.slice(0, 3).map((u, idx) => (
                <button
                  key={u.url}
                  type="button"
                  onClick={() =>
                    updateConfig((prev) => ({
                      ...prev,
                      ownerInputs: {
                        ...(prev.ownerInputs ?? {}),
                        heroPhotoUrl: u.url,
                        heroPhotoRemoved: false,
                      },
                    }))
                  }
                  className={`h-16 rounded-lg overflow-hidden border-2 ${
                    !config.ownerInputs?.heroPhotoRemoved &&
                    config.ownerInputs?.heroPhotoUrl === u.url
                      ? "border-primary"
                      : "border-border opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={u.url}
                    alt={`Uploaded hero ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
              {photos.slice(0, Math.max(0, 3 - uploadedPhotos.length)).map((photo, idx) => (
                <button
                  key={photo.name}
                  type="button"
                  onClick={() =>
                    updateConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, imageIndex: idx },
                      ownerInputs: {
                        ...(prev.ownerInputs ?? {}),
                        heroPhotoUrl: undefined,
                        heroPhotoRemoved: false,
                      },
                    }))
                  }
                  className={`h-16 rounded-lg overflow-hidden border-2 ${
                    !config.ownerInputs?.heroPhotoRemoved &&
                    !config.ownerInputs?.heroPhotoUrl &&
                    config.hero.imageIndex === idx
                      ? "border-primary"
                      : "border-border opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={`/api/photo?name=${encodeURIComponent(
                      photo.name
                    )}&maxWidthPx=320`}
                    alt={`Choice ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
              <button
                type="button"
                disabled={uploading}
                onClick={() => triggerUpload("hero")}
                className="h-16 rounded-lg border border-dashed border-border bg-surface-subtle hover:bg-teal-tint/40 text-xs font-medium text-primary flex flex-col items-center justify-center gap-1 transition-colors"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                ) : (
                  <Plus className="w-4 h-4" strokeWidth={1.5} />
                )}
                <span>{uploading ? "Uploading..." : "Upload Hero"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedSection === "highlights" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">
              Highlight Cards ({config.highlights.length})
            </span>
            <button
              type="button"
              onClick={() =>
                updateConfig((prev) => ({
                  ...prev,
                  highlights: [
                    ...prev.highlights,
                    {
                      label: "New Highlight",
                      description: "Describe this feature for visitors.",
                      evidence: "ownerInputs",
                    },
                  ],
                }))
              }
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add highlight</span>
            </button>
          </div>
          {config.highlights.map((h, idx) => (
            <div
              key={idx}
              className="p-3 rounded-[10px] border border-border bg-surface-subtle space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={h.label}
                  onChange={(e) =>
                    updateConfig((prev) => ({
                      ...prev,
                      highlights: prev.highlights.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item
                      ),
                    }))
                  }
                  placeholder="Highlight title"
                  className="flex-1 px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs font-medium text-text-primary focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateConfig((prev) => ({
                      ...prev,
                      highlights: prev.highlights.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Remove highlight"
                  className="p-1.5 rounded text-error hover:bg-error-tint"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
              <textarea
                rows={2}
                value={h.description ?? ""}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    highlights: prev.highlights.map((item, i) =>
                      i === idx
                        ? { ...item, description: e.target.value }
                        : item
                    ),
                  }))
                }
                placeholder="Short description..."
                className="w-full px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs text-text-primary focus:outline-none focus:border-primary resize-none"
              />
            </div>
          ))}
        </div>
      )}

      {selectedSection === "about" && (
        <div className="space-y-4">
          <Input
            label="Heading"
            value={config.about.heading}
            onChange={(e) =>
              updateConfig((prev) => ({
                ...prev,
                about: { ...prev.about, heading: e.target.value },
              }))
            }
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text-primary">
              About Copy
            </label>
            <textarea
              rows={5}
              value={config.about.body}
              onChange={(e) =>
                updateConfig((prev) => ({
                  ...prev,
                  about: { ...prev.about, body: e.target.value },
                }))
              }
              className="w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary resize-none"
            />
          </div>

          <div className="space-y-2 pt-1 border-t border-border">
            <div className="flex items-center justify-between pt-2">
              <label className="block text-sm font-medium text-text-primary">
                About Section Photo
              </label>
              {config.ownerInputs?.aboutPhotoUrl &&
                !config.ownerInputs?.aboutPhotoRemoved && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleRemovePhoto("about", config.ownerInputs?.aboutPhotoUrl)
                    }
                    className="text-xs font-medium text-error hover:underline"
                  >
                    Remove photo
                  </button>
                )}
            </div>
            {config.ownerInputs?.aboutPhotoUrl &&
              !config.ownerInputs?.aboutPhotoRemoved && (
                <img
                  src={config.ownerInputs.aboutPhotoUrl}
                  alt="About preview"
                  className="w-full h-28 object-cover rounded-lg border border-border"
                />
              )}
            <button
              type="button"
              disabled={uploading}
              onClick={() => triggerUpload("about")}
              className="w-full py-2 px-3 rounded-[10px] border border-border bg-surface-subtle hover:bg-teal-tint/40 text-xs font-semibold text-primary inline-flex items-center justify-center gap-2"
            >
              <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{uploading ? "Uploading..." : "Upload About Photo"}</span>
            </button>
          </div>
        </div>
      )}

      {selectedSection === "services" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">
              {config.category === "restaurant_cafe"
                ? "Menu Items"
                : config.category === "hotel_stay"
                  ? "Rooms & Stays"
                  : config.category === "salon_spa"
                    ? "Treatments"
                    : "Services"}{" "}
              ({config.services.length})
            </span>
            <button
              type="button"
              onClick={() =>
                updateConfig((prev) => ({
                  ...prev,
                  services: [
                    ...prev.services,
                    {
                      name:
                        config.category === "restaurant_cafe"
                          ? "New Dish"
                          : config.category === "hotel_stay"
                            ? "New Room"
                            : "New Service",
                      description: "Add description...",
                    },
                  ],
                }))
              }
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add item</span>
            </button>
          </div>

          {config.services.map((srv, idx) => (
            <div
              key={idx}
              className="p-3 rounded-[10px] border border-border bg-surface-subtle space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={srv.name}
                  onChange={(e) =>
                    updateConfig((prev) => ({
                      ...prev,
                      services: prev.services.map((item, i) =>
                        i === idx ? { ...item, name: e.target.value } : item
                      ),
                    }))
                  }
                  placeholder="Item name"
                  className="flex-1 px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs font-semibold text-text-primary focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateConfig((prev) => ({
                      ...prev,
                      services: prev.services.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Delete item"
                  className="p-1.5 rounded text-error hover:bg-error-tint"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
              <textarea
                rows={2}
                value={srv.description ?? ""}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    services: prev.services.map((item, i) =>
                      i === idx
                        ? { ...item, description: e.target.value }
                        : item
                    ),
                  }))
                }
                placeholder="Description..."
                className="w-full px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs text-text-primary focus:outline-none focus:border-primary resize-none"
              />
              <div className="flex items-center justify-between gap-2 pt-1">
                {srv.photoUrl ? (
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={srv.photoUrl}
                      alt={srv.name}
                      className="w-10 h-10 rounded-lg object-cover border border-border shrink-0"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void handleRemovePhoto("service", srv.photoUrl, idx)
                      }
                      className="text-[11px] font-medium text-error hover:underline"
                    >
                      Remove photo
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] text-text-secondary">No item photo</span>
                )}
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => triggerUpload("service", idx)}
                  className="px-2.5 py-1.5 rounded-lg bg-surface border border-border text-[11px] font-medium text-primary hover:bg-teal-tint/40 inline-flex items-center gap-1 shrink-0"
                >
                  <Upload className="w-3 h-3" strokeWidth={1.5} />
                  <span>{srv.photoUrl ? "Replace" : "Upload photo"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedSection === "reviews" && (
        <div className="space-y-3">
          {(place.reviews?.length ?? 0) === 0 ? (
            <div className="p-3 rounded-[10px] bg-surface-subtle border border-border text-xs text-text-secondary leading-relaxed">
              Google Places returned 0 written reviews for this listing ({place.rating ? `${place.rating.toFixed(1)} rating, ${place.userRatingCount ?? 0} total` : "rating hidden"}). The Reviews nav tab automatically stays hidden until written reviews exist.
            </div>
          ) : (
            (place.reviews ?? []).map((rev, idx) => {
              const checked = config.reviews.includes(idx);
              return (
                <label
                  key={idx}
                  className="flex items-start gap-2.5 p-2.5 rounded-[10px] border border-border bg-surface-subtle text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        reviews: e.target.checked
                          ? Array.from(new Set([...prev.reviews, idx]))
                          : prev.reviews.filter((i) => i !== idx),
                      }))
                    }
                    className="mt-0.5 rounded border-border text-primary"
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-text-primary truncate">
                      {rev.authorAttribution?.displayName || `Review ${idx + 1}`}
                    </div>
                    <p className="text-text-secondary line-clamp-2 mt-0.5">
                      {rev.text?.text || rev.originalText?.text || ""}
                    </p>
                  </div>
                </label>
              );
            })
          )}
        </div>
      )}

      {selectedSection === "contact" && (
        <div className="space-y-4">
          <label className="flex items-center gap-2.5 text-sm font-medium text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(config.ownerInputs?.whatsappEnabled)}
              onChange={(e) =>
                updateConfig((prev) => ({
                  ...prev,
                  ownerInputs: {
                    ...prev.ownerInputs,
                    whatsappEnabled: e.target.checked,
                  },
                }))
              }
              className="rounded border-border text-primary focus:ring-primary"
            />
            <span>Enable WhatsApp enquiry button</span>
          </label>
          <Input
            label="WhatsApp Number (with country code)"
            placeholder="+91 98765 43210"
            value={config.ownerInputs?.whatsappNumber ?? ""}
            onChange={(e) =>
              updateConfig((prev) => ({
                ...prev,
                ownerInputs: {
                  ...prev.ownerInputs,
                  whatsappNumber: e.target.value,
                },
              }))
            }
          />
          <Input
            label="Public Email (optional)"
            placeholder="hello@business.com"
            value={config.ownerInputs?.email ?? ""}
            onChange={(e) =>
              updateConfig((prev) => ({
                ...prev,
                ownerInputs: {
                  ...prev.ownerInputs,
                  email: e.target.value,
                },
              }))
            }
          />
        </div>
      )}

      {selectedSection === "gallery" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs text-text-secondary leading-relaxed">
              Upload hospitality photos directly to your gallery section (JPG, PNG, or WebP, max 5 MB each).
            </p>
            <button
              type="button"
              disabled={uploading}
              onClick={() => triggerUpload("gallery")}
              className="w-full py-2.5 px-3 rounded-[10px] bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <Upload className="w-4 h-4" strokeWidth={1.5} />
              )}
              <span>{uploading ? "Uploading..." : "Upload gallery photos"}</span>
            </button>
            {uploadError && (
              <p className="text-xs text-error bg-error-tint px-2.5 py-1.5 rounded-lg">
                {uploadError}
              </p>
            )}
          </div>

          {uploadedPhotos.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-text-primary">
                Gallery Photos ({uploadedPhotos.length})
              </div>
              {uploadedPhotos.map((u, idx) => (
                <div
                  key={u.url}
                  className="p-2 rounded-[10px] border border-border bg-surface-subtle space-y-2"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={u.url}
                      alt={u.caption || `Gallery photo ${idx + 1}`}
                      className="w-14 h-12 rounded-lg object-cover shrink-0 border border-border"
                    />
                    <div className="flex-1 min-w-0 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig((prev) => ({
                            ...prev,
                            ownerInputs: {
                              ...(prev.ownerInputs ?? {}),
                              heroPhotoUrl: u.url,
                              heroPhotoRemoved: false,
                            },
                          }))
                        }
                        className={`px-2 py-1 rounded text-[11px] font-medium ${
                          !config.ownerInputs?.heroPhotoRemoved &&
                          config.ownerInputs?.heroPhotoUrl === u.url
                            ? "bg-primary text-white"
                            : "bg-surface border border-border text-text-secondary"
                        }`}
                      >
                        {!config.ownerInputs?.heroPhotoRemoved &&
                        config.ownerInputs?.heroPhotoUrl === u.url
                          ? "Hero"
                          : "Set hero"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRemovePhoto("gallery", u.url)}
                        aria-label="Remove photo"
                        className="p-1.5 rounded text-error hover:bg-error-tint"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Optional caption (e.g., Courtyard dining)"
                    value={u.caption ?? ""}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        ownerInputs: {
                          ...(prev.ownerInputs ?? {}),
                          uploadedPhotos: (
                            prev.ownerInputs?.uploadedPhotos ?? []
                          ).map((item) =>
                            item.url === u.url
                              ? { ...item, caption: e.target.value }
                              : item
                          ),
                        },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs text-text-primary focus:outline-none focus:border-primary"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {(selectedSection === "hours" || selectedSection === "location") && (
        <p className="text-xs text-text-secondary leading-relaxed">
          Opening hours and map coordinates sync directly from Google Places. You can hide this section in the left sidebar or add owner notes below.
        </p>
      )}

      {isCustomSectionId(selectedSection) &&
        (() => {
          const customSec = config.customSections?.find(
            (c) => c.id === selectedSection
          );
          if (!customSec) return null;
          const items = customSec.items ?? [];
          const hasItems = customSec.layout === "cards" || customSec.layout === "faq";
          return (
            <div className="space-y-4">
              <Input
                label="Sidebar label"
                maxLength={60}
                value={customSec.name}
                onChange={(e) =>
                  updateCustomSection(selectedSection, (s) => ({
                    ...s,
                    name: e.target.value,
                  }))
                }
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-text-primary">
                  Section layout
                </label>
                <select
                  value={customSec.layout}
                  onChange={(e) =>
                    updateCustomSection(selectedSection, (s) => ({
                      ...s,
                      layout: e.target.value as CustomSectionLayout,
                    }))
                  }
                  className="w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary"
                >
                  <option value="banner">Hero / Callout Banner</option>
                  <option value="cards">Highlight Cards</option>
                  <option value="text">Text Block</option>
                  <option value="faq">FAQ / Q&amp;A List</option>
                </select>
              </div>

              <Input
                label="Small label (optional)"
                maxLength={60}
                value={customSec.eyebrow ?? ""}
                onChange={(e) =>
                  updateCustomSection(selectedSection, (s) => ({
                    ...s,
                    eyebrow: e.target.value,
                  }))
                }
              />

              <Input
                label="Heading"
                maxLength={120}
                value={customSec.heading}
                onChange={(e) =>
                  updateCustomSection(selectedSection, (s) => ({
                    ...s,
                    heading: e.target.value,
                  }))
                }
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-text-primary">
                  Body copy
                </label>
                <textarea
                  rows={4}
                  maxLength={1200}
                  value={customSec.body ?? ""}
                  onChange={(e) =>
                    updateCustomSection(selectedSection, (s) => ({
                      ...s,
                      body: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary resize-y"
                />
              </div>

              {customSec.layout !== "faq" && (
                <div className="space-y-3 pt-2 border-t border-border">
                  <Input
                    label="Button label (optional)"
                    placeholder="e.g. Call now or View menu"
                    maxLength={48}
                    value={customSec.ctaLabel ?? ""}
                    onChange={(e) =>
                      updateCustomSection(selectedSection, (s) => ({
                        ...s,
                        ctaLabel: e.target.value,
                      }))
                    }
                  />
                  <Input
                    label="Button link (https://, tel:, mailto:, or /)"
                    placeholder="https://... or tel:+91..."
                    maxLength={300}
                    value={customSec.ctaHref ?? ""}
                    onChange={(e) =>
                      updateCustomSection(selectedSection, (s) => ({
                        ...s,
                        ctaHref: e.target.value,
                      }))
                    }
                  />
                </div>
              )}

              {hasItems && (
                <div className="space-y-3 pt-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-text-secondary">
                      {customSec.layout === "faq" ? "Questions" : "Cards"} ({items.length})
                    </span>
                    <button
                      type="button"
                      disabled={items.length >= 12}
                      onClick={() =>
                        updateCustomSection(selectedSection, (s) => ({
                          ...s,
                          items: [
                            ...(s.items ?? []),
                            {
                              title:
                                customSec.layout === "faq"
                                  ? "New question?"
                                  : "New card title",
                              description: "Supporting details...",
                            },
                          ],
                        }))
                      }
                      className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Add item</span>
                    </button>
                  </div>

                  {items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-[10px] border border-border bg-surface-subtle space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={item.title}
                          maxLength={120}
                          onChange={(e) =>
                            updateCustomSection(selectedSection, (s) => ({
                              ...s,
                              items: (s.items ?? []).map((it, i) =>
                                i === idx ? { ...it, title: e.target.value } : it
                              ),
                            }))
                          }
                          className="flex-1 px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs font-medium text-text-primary focus:outline-none focus:border-primary"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateCustomSection(selectedSection, (s) => ({
                              ...s,
                              items: (s.items ?? []).filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove item"
                          className="p-1.5 rounded text-error hover:bg-error-tint"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        maxLength={400}
                        value={item.description ?? ""}
                        onChange={(e) =>
                          updateCustomSection(selectedSection, (s) => ({
                            ...s,
                            items: (s.items ?? []).map((it, i) =>
                              i === idx
                                ? { ...it, description: e.target.value }
                                : it
                            ),
                          }))
                        }
                        className="w-full px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs text-text-primary focus:outline-none focus:border-primary resize-none"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => deleteCustomSection(selectedSection)}
                  className="w-full py-2 px-3 rounded-[10px] border border-error/30 bg-error-tint/40 hover:bg-error-tint text-xs font-semibold text-error inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Delete custom section</span>
                </button>
              </div>
            </div>
          );
        })()}

      <SectionTextFields
        section={selectedSection}
        copy={config.copy}
        hasTemplate={Boolean(config.template)}
        onChange={(id, field, value) =>
          updateConfig((prev) => ({
            ...prev,
            copy: {
              ...(prev.copy ?? {}),
              [id]: { ...(prev.copy?.[id] ?? {}), [field]: value },
            },
          }))
        }
      />

      {/* Owner-supplied optional details (needsOwnerInput) */}
      {config.needsOwnerInput.length > 0 && (
        <div className="pt-4 border-t border-border space-y-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-warning block">
              Optional Owner Details
            </span>
            <p className="text-xs text-text-secondary mt-0.5">
              Missing from Google Places. Add only what you want shown on the site.
            </p>
          </div>
          {config.needsOwnerInput.map((prompt) => {
            const val = config.ownerInputs?.notes?.[prompt] ?? "";
            return (
              <div key={prompt} className="space-y-1">
                <label className="block text-xs font-medium text-text-primary">
                  {prompt}
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder={`Add ${prompt.toLowerCase()}...`}
                    value={val}
                    onChange={(e) =>
                      updateConfig((prev) => ({
                        ...prev,
                        ownerInputs: {
                          ...prev.ownerInputs,
                          notes: {
                            ...(prev.ownerInputs?.notes ?? {}),
                            [prompt]: e.target.value,
                          },
                        },
                      }))
                    }
                    className="flex-1 px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs text-text-primary focus:outline-none focus:border-primary"
                  />
                  {val.trim() && (
                    <button
                      type="button"
                      title="Add to Services & Info section"
                      onClick={() => {
                        updateConfig((prev) => ({
                          ...prev,
                          services: [
                            ...prev.services,
                            { name: prompt, description: val.trim() },
                          ],
                          ownerInputs: {
                            ...prev.ownerInputs,
                            notes: {
                              ...(prev.ownerInputs?.notes ?? {}),
                              [prompt]: "",
                            },
                          },
                        }));
                      }}
                      className="px-2 py-1.5 rounded-lg bg-primary text-white text-xs font-medium inline-flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" strokeWidth={1.5} />
                      Add
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {config.services.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <div className="text-xs font-medium text-text-secondary">
                Added Items
              </div>
              {config.services.map((s, i) => (
                <div
                  key={`${s.name}-${i}`}
                  className="flex items-center justify-between gap-2 text-xs bg-surface-subtle px-2.5 py-1.5 rounded-lg"
                >
                  <span className="truncate font-medium text-text-primary">
                    {s.name}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateConfig((prev) => ({
                        ...prev,
                        services: prev.services.filter((_, idx) => idx !== i),
                      }))
                    }
                    className="text-error hover:opacity-80"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const frameWidthClass =
    viewport === "mobile"
      ? "w-[392px] shrink-0"
      : viewport === "tablet"
        ? "w-[770px] shrink-0"
        : "w-full max-w-5xl";

  const menuSegment =
    config.category === "hotel_stay"
      ? "rooms"
      : config.category === "salon_spa"
        ? "treatments"
        : config.category === "restaurant_cafe"
          ? "menu"
          : "services";

  const previewUrlPath =
    previewPage === "home"
      ? `/s/${initialSlug}`
      : `/s/${initialSlug}/${previewPage === "menu" ? menuSegment : previewPage}`;

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => void handlePhotoUpload(e.target.files)}
      />
      <EditorShell
        siteName={place.displayName?.text || config.seo.title}
        status={status}
        viewport={viewport}
        onViewportChange={setViewport}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        saveState={saveState}
        onPreview={() => window.open(`${previewUrlPath}?preview=1`, "_blank")}
        onPublish={handlePublish}
        isPublishing={publishing}
        leftSidebar={leftSidebar}
        rightInspector={rightInspector}
      >
        <div
          className={`${frameWidthClass} bg-surface rounded-card border border-border shadow-soft overflow-hidden flex flex-col transition-all duration-200`}
        >
          {/* Browser Chrome with real local URL */}
          <div className="h-10 bg-surface-subtle border-b border-border px-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-border" />
              <span className="w-2.5 h-2.5 rounded-full bg-border" />
              <span className="w-2.5 h-2.5 rounded-full bg-border" />
            </div>
            <div className="px-3 py-1 rounded-md bg-surface border border-border text-xs font-mono text-text-secondary truncate max-w-md">
              {cleanHost}
              {previewUrlPath}
            </div>
            <div className="w-10 text-right text-[10px] font-medium text-text-secondary uppercase">
              {viewport === "mobile" ? "390px" : viewport === "tablet" ? "768px" : "100%"}
            </div>
          </div>

          {/* Live Rendered Website in Real Responsive Iframe */}
          <div className="flex-1 bg-white">
            <iframe
              ref={iframeRef}
              title={`Preview of ${place.displayName?.text || initialSlug}`}
              src={`/editor/${siteId}/preview`}
              className="w-full h-[calc(100vh-9.5rem)] border-0 block"
            />
          </div>
        </div>
      </EditorShell>

      <PublishSuccessModal
        open={publishModalOpen}
        onClose={() => setPublishModalOpen(false)}
        slug={initialSlug}
        appUrl={appUrl}
      />

      <CreateCustomSectionModal
        open={createSectionModalOpen}
        onClose={() => setCreateSectionModalOpen(false)}
        onCreate={handleCreateCustomSection}
      />
    </>
  );
}
