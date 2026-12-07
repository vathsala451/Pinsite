import assert from "node:assert/strict";
import test from "node:test";
import { WebsiteConfigSchema } from "../lib/ai/schema.ts";
import { resolveCopy, hasCustomCopy, copyText } from "../lib/site/copy.ts";
import { TEMPLATE_IDS } from "../lib/templates/ids.ts";
import {
  DEFAULT_THEME_ID,
  allThemes,
  applyTemplate,
  clearTemplate,
  getThemes,
  resolveSpec,
  templateForCategory,
} from "../lib/templates/registry.ts";
import { getTemplateSample } from "../lib/templates/samples.ts";

const HEX = /^#[0-9A-F]{6}$/i;

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

test("every category offers exactly five themes (45 in total)", () => {
  for (const id of TEMPLATE_IDS) assert.equal(getThemes(id).length, 5, id);
  assert.equal(allThemes().length, 45);
});

test("theme ids are unique within a template and start with the default", () => {
  for (const id of TEMPLATE_IDS) {
    const ids = getThemes(id).map((t) => t.id);
    assert.equal(ids[0], DEFAULT_THEME_ID);
    assert.equal(new Set(ids).size, ids.length, id);
  }
});

test("all theme colours are valid hex and body text is readable", () => {
  for (const { templateId, theme } of allThemes()) {
    const p = theme.palette;
    for (const [k, v] of Object.entries({ ...p, accent: theme.accent })) {
      assert.match(v, HEX, `${templateId}/${theme.id}/${k}`);
    }
    assert.ok(contrast(p.text, p.bg) >= 7, `${templateId}/${theme.id} text on bg`);
    assert.ok(contrast(p.footerText, p.footerBg) >= 7, `${templateId}/${theme.id} footer`);
    assert.ok(contrast(p.muted, p.bg) >= 3, `${templateId}/${theme.id} muted`);
  }
});

test("themes within a category look different from each other", () => {
  for (const id of TEMPLATE_IDS) {
    const sigs = getThemes(id).map((t) => `${t.palette.bg}|${t.accent}|${t.fontHeading}`);
    assert.equal(new Set(sigs).size, 5, id);
  }
});

test("resolveSpec merges a theme and falls back for unknown ids", () => {
  const base = resolveSpec("modern-cafe");
  assert.equal(base.themeId, DEFAULT_THEME_ID);
  const noir = resolveSpec("modern-cafe", "bistro-noir");
  assert.equal(noir.mode, "dark");
  assert.equal(noir.themeName, "Bistro Noir");
  assert.equal(noir.heroStyle, "overlay");
  assert.equal(noir.category, base.category);
  assert.equal(resolveSpec("modern-cafe", "does-not-exist").themeId, DEFAULT_THEME_ID);
});

test("applyTemplate stores a theme (not for default) and clearTemplate drops it", () => {
  const cfg = getTemplateSample("heritage-stay").config;
  const themed = applyTemplate(cfg, "heritage-stay", "boutique-noir");
  assert.equal(themed.themeVariant, "boutique-noir");
  assert.equal(themed.theme.mode, "dark");
  assert.equal(applyTemplate(themed, "heritage-stay").themeVariant, undefined);
  assert.equal(applyTemplate(themed, "iron-pulse").themeVariant, undefined);
  assert.equal(clearTemplate(themed).themeVariant, undefined);
  assert.equal(WebsiteConfigSchema.safeParse(themed).success, true);
});

test("templateForCategory maps each template's category back to it", () => {
  for (const id of TEMPLATE_IDS) {
    const cat = resolveSpec(id).category;
    assert.equal(resolveSpec(templateForCategory(cat)).category, cat);
  }
});

test("section text overrides: blank keeps default, custom wins", () => {
  const copy = { gallery: { title: "  Our space  ", eyebrow: "" }, contact: { cta: "Find us" } };
  assert.equal(resolveCopy(copy, "gallery", { title: "A look inside" }).title, "Our space");
  assert.equal(resolveCopy(copy, "gallery", { eyebrow: "Gallery" }).eyebrow, "Gallery");
  assert.equal(resolveCopy(undefined, "x", { title: "T" }).title, "T");
  assert.equal(copyText(copy, "contact", "cta", "Directions"), "Find us");
  assert.equal(hasCustomCopy(copy, "gallery"), true);
  assert.equal(hasCustomCopy(copy, "reviews"), false);
});

test("a config with section text validates and over-long text is rejected", () => {
  const cfg = getTemplateSample("modern-cafe").config;
  const ok = { ...cfg, copy: { services: { title: "Our menu", body: "Fresh daily." } } };
  assert.equal(WebsiteConfigSchema.safeParse(ok).success, true);
  const bad = { ...cfg, copy: { services: { title: "x".repeat(121) } } };
  assert.equal(WebsiteConfigSchema.safeParse(bad).success, false);
});
