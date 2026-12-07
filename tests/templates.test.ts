import assert from "node:assert/strict";
import test from "node:test";
import { WebsiteConfigSchema } from "../lib/ai/schema.ts";
import { TEMPLATE_IDS, isTemplateId } from "../lib/templates/ids.ts";
import {
  TEMPLATES,
  applyTemplate,
  clearTemplate,
  getTemplate,
} from "../lib/templates/registry.ts";
import { getTemplateSample } from "../lib/templates/samples.ts";

test("exactly the nine requested templates are registered", () => {
  assert.deepEqual(
    TEMPLATE_IDS.map((id) => TEMPLATES[id].name).sort(),
    [
      "Atelier Beauty",
      "ClearCare Clinic",
      "Curate Store",
      "FixIt Pro",
      "Heritage Stay",
      "Iron Pulse",
      "Local Pro",
      "Meridian Firm",
      "Modern Cafe",
    ]
  );
});

test("isTemplateId / getTemplate reject unknown ids", () => {
  assert.equal(isTemplateId("modern-cafe"), true);
  assert.equal(isTemplateId("nope"), false);
  assert.equal(isTemplateId(42), false);
  assert.equal(getTemplate("nope"), null);
  assert.equal(getTemplate(undefined), null);
});

test("every sample config is valid and carries its template", () => {
  for (const id of TEMPLATE_IDS) {
    const { config, place, images } = getTemplateSample(id);
    assert.equal(config.template, id);
    assert.equal(WebsiteConfigSchema.safeParse(config).success, true, id);
    assert.ok(place.displayName, id);
    assert.ok(images.length >= 3, id);
  }
});

test("applyTemplate switches category; clearTemplate restores it from the place", () => {
  const base = getTemplateSample("modern-cafe").config;
  const hotel = applyTemplate(base, "heritage-stay");
  assert.equal(hotel.template, "heritage-stay");
  assert.equal(hotel.category, "hotel_stay");

  const back = clearTemplate(hotel, {
    primaryType: "cafe",
    types: ["cafe", "food"],
  });
  assert.equal(back.template, undefined);
  assert.equal(back.category, "restaurant_cafe");
});

test("clearTemplate keeps the category when the place has no type data", () => {
  const hotel = applyTemplate(getTemplateSample("modern-cafe").config, "heritage-stay");
  assert.equal(clearTemplate(hotel, {}).category, "hotel_stay");
  assert.equal(clearTemplate(hotel).category, "hotel_stay");
});
