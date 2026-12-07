export const TEMPLATE_IDS = [
  "modern-cafe",
  "heritage-stay",
  "atelier-beauty",
  "clearcare-clinic",
  "iron-pulse",
  "fixit-pro",
  "curate-store",
  "meridian-firm",
  "local-pro",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export function isTemplateId(value: unknown): value is TemplateId {
  return (
    typeof value === "string" &&
    (TEMPLATE_IDS as readonly string[]).includes(value)
  );
}
