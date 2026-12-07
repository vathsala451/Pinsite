import type { SectionCopy } from "../ai/schema.ts";

export interface CopyDefaults {
  eyebrow?: string;
  title?: string;
  body?: string;
  cta?: string;
}

type CopyMap = Record<string, SectionCopy> | undefined;

/**
 * Merges owner-edited section text over the defaults. A field the owner left
 * empty (or blank) keeps the default, so clearing a field restores it.
 */
export function resolveCopy(
  copy: CopyMap,
  id: string,
  defaults: CopyDefaults = {}
): CopyDefaults {
  const o = copy?.[id];
  const pick = (k: keyof CopyDefaults): string | undefined => {
    const v = o?.[k];
    return typeof v === "string" && v.trim() ? v.trim() : defaults[k];
  };
  return {
    eyebrow: pick("eyebrow"),
    title: pick("title"),
    body: pick("body"),
    cta: pick("cta"),
  };
}

/** True when the owner has typed any custom text for this section. */
export function hasCustomCopy(copy: CopyMap, id: string): boolean {
  const o = copy?.[id];
  return Boolean(o && Object.values(o).some((v) => typeof v === "string" && v.trim()));
}

/** One owner-editable text field with a fallback, for layouts without a CopyDefaults flow. */
export function copyText(
  copy: CopyMap,
  id: string,
  field: keyof CopyDefaults,
  fallback: string
): string {
  return resolveCopy(copy, id, { [field]: fallback })[field] ?? fallback;
}
