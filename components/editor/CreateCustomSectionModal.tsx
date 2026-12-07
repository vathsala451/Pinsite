"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import type { CustomSection, CustomSectionLayout } from "@/lib/ai/schema";

export type CustomSectionPlacement = "before_contact" | "after_hero" | "bottom";

interface CreateCustomSectionModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (section: CustomSection, placement: CustomSectionPlacement) => void;
}

const LAYOUT_OPTIONS: Array<{
  layout: CustomSectionLayout;
  label: string;
  description: string;
}> = [
  {
    layout: "banner",
    label: "Hero / Callout Banner",
    description: "Bold accent banner with headline, copy & button",
  },
  {
    layout: "cards",
    label: "Highlight Cards",
    description: "Multi-card grid for features, perks, or steps",
  },
  {
    layout: "text",
    label: "Text Block",
    description: "Clean editorial section with eyebrow & body",
  },
  {
    layout: "faq",
    label: "FAQ / Q&A List",
    description: "Expandable questions, policies, or visitor info",
  },
];

export function CreateCustomSectionModal({
  open,
  onClose,
  onCreate,
}: CreateCustomSectionModalProps) {
  const [name, setName] = React.useState("");
  const [layout, setLayout] = React.useState<CustomSectionLayout>("banner");
  const [eyebrow, setEyebrow] = React.useState("");
  const [heading, setHeading] = React.useState("");
  const [body, setBody] = React.useState("");
  const [ctaLabel, setCtaLabel] = React.useState("");
  const [ctaHref, setCtaHref] = React.useState("");
  const [placement, setPlacement] =
    React.useState<CustomSectionPlacement>("before_contact");
  const [items, setItems] = React.useState<
    Array<{ title: string; description: string }>
  >([
    { title: "", description: "" },
    { title: "", description: "" },
  ]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setName("");
      setLayout("banner");
      setEyebrow("");
      setHeading("");
      setBody("");
      setCtaLabel("");
      setCtaHref("");
      setPlacement("before_contact");
      setItems([
        { title: "", description: "" },
        { title: "", description: "" },
      ]);
      setError(null);
    }
  }, [open]);

  const hasItems = layout === "cards" || layout === "faq";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanHeading = heading.trim();

    if (!cleanName) {
      setError("Give your section a name (e.g. Our Doctors or Special Offers).");
      return;
    }
    if (!cleanHeading) {
      setError("Enter a heading for this section.");
      return;
    }

    const cleanItems = hasItems
      ? items
          .filter((it) => it.title.trim().length > 0)
          .map((it) => ({
            title: it.title.trim(),
            ...(it.description.trim()
              ? { description: it.description.trim() }
              : {}),
          }))
      : undefined;

    if (hasItems && (!cleanItems || cleanItems.length === 0)) {
      setError(
        layout === "faq"
          ? "Add at least one question."
          : "Add at least one card title."
      );
      return;
    }

    const suffix = Math.random().toString(36).slice(2, 8);
    const section: CustomSection = {
      id: `custom:${suffix}`,
      layout,
      name: cleanName,
      ...(eyebrow.trim() ? { eyebrow: eyebrow.trim() } : {}),
      heading: cleanHeading,
      ...(body.trim() ? { body: body.trim() } : {}),
      ...(layout !== "faq" && ctaLabel.trim()
        ? { ctaLabel: ctaLabel.trim() }
        : {}),
      ...(layout !== "faq" && ctaHref.trim()
        ? { ctaHref: ctaHref.trim() }
        : {}),
      ...(cleanItems && cleanItems.length > 0 ? { items: cleanItems } : {}),
    };

    onCreate(section, placement);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create custom section"
      maxWidthClass="max-w-xl"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4 max-h-[75vh] overflow-y-auto pr-1"
      >
        {error && (
          <p
            role="alert"
            className="text-xs font-medium text-error bg-error-tint border border-error/20 rounded-lg px-3 py-2"
          >
            {error}
          </p>
        )}

        <Input
          label="Section name (shown in your Sections list)"
          placeholder="e.g. Our Doctors, Special Offers, Visitor Guide"
          maxLength={60}
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-primary">
            Section type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {LAYOUT_OPTIONS.map((opt) => {
              const active = layout === opt.layout;
              return (
                <button
                  key={opt.layout}
                  type="button"
                  onClick={() => setLayout(opt.layout)}
                  className={`text-left p-3 rounded-[10px] border transition-colors ${
                    active
                      ? "bg-teal-tint/60 border-primary ring-1 ring-primary/30"
                      : "bg-surface border-border hover:bg-surface-subtle"
                  }`}
                >
                  <p className="text-xs font-semibold text-text-primary">
                    {opt.label}
                  </p>
                  <p className="text-[11px] text-text-secondary mt-0.5 leading-snug">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Small label / eyebrow (optional)"
            placeholder="e.g. Featured"
            maxLength={60}
            value={eyebrow}
            onChange={(e) => setEyebrow(e.target.value)}
          />
          <div className="space-y-1.5">
            <label
              htmlFor="custom-placement"
              className="block text-sm font-medium text-text-primary"
            >
              Place section
            </label>
            <select
              id="custom-placement"
              value={placement}
              onChange={(e) =>
                setPlacement(e.target.value as CustomSectionPlacement)
              }
              className="w-full px-3 py-2.5 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="before_contact">Before Contact (recommended)</option>
              <option value="after_hero">Right after Hero</option>
              <option value="bottom">At the bottom</option>
            </select>
          </div>
        </div>

        <Input
          label="Section heading"
          placeholder="e.g. Meet our specialists"
          maxLength={120}
          required
          value={heading}
          onChange={(e) => {
            setHeading(e.target.value);
            if (error) setError(null);
          }}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="custom-body"
            className="block text-sm font-medium text-text-primary"
          >
            Description / body copy (optional)
          </label>
          <textarea
            id="custom-body"
            rows={3}
            maxLength={1200}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Add details visitors should see in this section..."
            className="w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary placeholder:text-text-secondary/65 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
          />
        </div>

        {layout !== "faq" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border">
            <Input
              label="Button label (optional)"
              placeholder="e.g. Call now"
              maxLength={48}
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
            />
            <Input
              label="Button link (optional)"
              placeholder="https://... or tel:+91..."
              maxLength={300}
              value={ctaHref}
              onChange={(e) => setCtaHref(e.target.value)}
            />
          </div>
        )}

        {hasItems && (
          <div className="space-y-2.5 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-primary">
                {layout === "faq" ? "Questions & answers" : "Highlight cards"}
              </span>
              <button
                type="button"
                disabled={items.length >= 12}
                onClick={() =>
                  setItems((prev) => [...prev, { title: "", description: "" }])
                }
                className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                Add {layout === "faq" ? "question" : "card"}
              </button>
            </div>

            {items.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-[10px] border border-border bg-surface-subtle space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={120}
                    value={item.title}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((it, i) =>
                          i === idx ? { ...it, title: e.target.value } : it
                        )
                      )
                    }
                    placeholder={
                      layout === "faq"
                        ? `Question ${idx + 1}...`
                        : `Card ${idx + 1} title...`
                    }
                    className="flex-1 px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs font-medium text-text-primary focus:outline-none focus:border-primary"
                  />
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove item"
                      className="p-1.5 rounded text-error hover:bg-error-tint"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={item.description}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx ? { ...it, description: e.target.value } : it
                      )
                    )
                  }
                  placeholder={
                    layout === "faq" ? "Answer..." : "Short description..."
                  }
                  className="w-full px-2.5 py-1.5 bg-surface border border-border rounded-lg text-xs text-text-primary focus:outline-none focus:border-primary resize-none"
                />
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-[10px] border border-border bg-surface text-sm font-medium text-text-primary hover:bg-surface-subtle transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-[10px] bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
          >
            Create section
          </button>
        </div>
      </form>
    </Modal>
  );
}
