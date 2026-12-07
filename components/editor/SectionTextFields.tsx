"use client";

import * as React from "react";
import {
  isBuiltinSectionId,
  type BuiltinSectionId,
  type SectionCopy,
  type SectionId,
} from "@/lib/ai/schema";

type Field = "eyebrow" | "title" | "body" | "cta";

interface FieldDef {
  field: Field;
  label: string;
  max: number;
  multiline?: boolean;
  /** Only shown on template layouts (classic layouts don't render it). */
  templateOnly?: boolean;
}

const EYEBROW: FieldDef = { field: "eyebrow", label: "Small label above the title", max: 60, templateOnly: true };
const TITLE: FieldDef = { field: "title", label: "Section title", max: 120 };
const BODY: FieldDef = { field: "body", label: "Intro text under the title", max: 600, multiline: true, templateOnly: true };

const FIELDS: Record<BuiltinSectionId, FieldDef[]> = {
  hero: [{ ...EYEBROW, label: "Small label above the headline" }],
  about: [EYEBROW],
  highlights: [EYEBROW, { ...TITLE, label: "Heading above the cards" }, BODY],
  services: [EYEBROW, TITLE, BODY],
  gallery: [EYEBROW, TITLE, BODY],
  reviews: [EYEBROW, TITLE, BODY],
  hours: [EYEBROW, TITLE, BODY],
  location: [EYEBROW, TITLE, BODY],
  contact: [
    { ...TITLE, label: "Heading" },
    { field: "body", label: "Text under the heading", max: 600, multiline: true },
    { field: "cta", label: "Directions button label", max: 48, templateOnly: true },
  ],
};

const DEFAULT_HINT: Partial<Record<BuiltinSectionId, Partial<Record<Field, string>>>> = {
  hero: { eyebrow: "Your business type" },
  gallery: { title: "A look inside" },
  reviews: { title: "What people say" },
  hours: { title: "When to visit" },
  location: { title: "Location" },
  contact: { title: "Your button text", body: "Your address", cta: "Directions" },
};

const inputClass =
  "w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-primary";

export function SectionTextFields({
  section,
  copy,
  hasTemplate,
  onChange,
}: {
  section: SectionId;
  copy: Record<string, SectionCopy> | undefined;
  hasTemplate: boolean;
  onChange: (id: string, field: Field, value: string) => void;
}) {
  if (!isBuiltinSectionId(section)) return null;
  const defs = FIELDS[section].filter((f) => hasTemplate || !f.templateOnly);
  const showFooter = section === "contact" && hasTemplate;
  if (defs.length === 0 && !showFooter) return null;
  const hints = DEFAULT_HINT[section] ?? {};

  return (
    <div className="pt-4 border-t border-border space-y-3" data-testid="section-text-fields">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary block">
          Section text
        </span>
        <p className="text-xs text-text-secondary mt-0.5">
          Change the wording shown on your site. Leave a field empty to use the default.
        </p>
      </div>
      {defs.map((def) => {
        const value = copy?.[section]?.[def.field] ?? "";
        const id = `copy-${section}-${def.field}`;
        return (
          <div key={def.field} className="space-y-1">
            <label htmlFor={id} className="block text-xs font-medium text-text-primary">
              {def.label}
            </label>
            {def.multiline ? (
              <textarea
                id={id}
                rows={3}
                maxLength={def.max}
                value={value}
                placeholder={hints[def.field] ?? "Default"}
                onChange={(e) => onChange(section, def.field, e.target.value)}
                className={`${inputClass} resize-y`}
              />
            ) : (
              <input
                id={id}
                type="text"
                maxLength={def.max}
                value={value}
                placeholder={hints[def.field] ?? "Default"}
                onChange={(e) => onChange(section, def.field, e.target.value)}
                className={inputClass}
              />
            )}
          </div>
        );
      })}
      {showFooter && (
        <div className="space-y-1">
          <label htmlFor="copy-footer-body" className="block text-xs font-medium text-text-primary">
            Footer tagline
          </label>
          <input
            id="copy-footer-body"
            type="text"
            maxLength={600}
            value={copy?.footer?.body ?? ""}
            placeholder="Your business type"
            onChange={(e) => onChange("footer", "body", e.target.value)}
            className={inputClass}
          />
        </div>
      )}
      {!hasTemplate && (
        <p className="text-xs text-text-secondary leading-relaxed">
          Want a small label and intro text on every section too? Pick a template in the Templates tab.
        </p>
      )}
    </div>
  );
}
