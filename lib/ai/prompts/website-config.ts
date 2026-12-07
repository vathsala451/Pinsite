import type { BusinessCategory, PlaceDetails } from "@/lib/places/types";

export const PROMPT_VERSION = "pinsite-v1.0.0";

export function buildWebsitePrompt(params: {
  place: PlaceDetails;
  category: BusinessCategory;
  amenityFlags: string[];
  ownerNotes?: string;
  validationFeedback?: string;
}): { system: string; user: string } {
  const { place, category, amenityFlags, ownerNotes, validationFeedback } =
    params;

  const trimmedPlace = {
    id: place.id,
    name: place.displayName?.text,
    primaryType: place.primaryType,
    primaryTypeDisplayName: place.primaryTypeDisplayName?.text,
    types: place.types,
    formattedAddress: place.formattedAddress,
    shortFormattedAddress: place.shortFormattedAddress,
    nationalPhoneNumber: place.nationalPhoneNumber,
    internationalPhoneNumber: place.internationalPhoneNumber,
    websiteUri: place.websiteUri,
    googleMapsUri: place.googleMapsUri,
    rating: place.rating,
    userRatingCount: place.userRatingCount,
    priceLevel: place.priceLevel,
    editorialSummary: place.editorialSummary?.text,
    regularOpeningHours: place.regularOpeningHours?.weekdayDescriptions,
    amenityFlags,
    rawAmenityBooleans: {
      outdoorSeating: place.outdoorSeating,
      servesBreakfast: place.servesBreakfast,
      servesBrunch: place.servesBrunch,
      servesLunch: place.servesLunch,
      servesDinner: place.servesDinner,
      servesCoffee: place.servesCoffee,
      takeout: place.takeout,
      delivery: place.delivery,
      dineIn: place.dineIn,
      reservable: place.reservable,
      allowsDogs: place.allowsDogs,
      goodForChildren: place.goodForChildren,
      goodForGroups: place.goodForGroups,
      parkingOptions: place.parkingOptions,
      accessibilityOptions: place.accessibilityOptions,
    },
    photoCount: place.photos?.length ?? 0,
    reviews: (place.reviews ?? []).map((r, idx) => ({
      index: idx,
      rating: r.rating,
      author: r.authorAttribution?.displayName,
      text: r.text?.text ?? r.originalText?.text,
    })),
  };

  const system = `You are a careful brand copywriter and web architect for Pinsite (prompt ${PROMPT_VERSION}).
Your job is to output a single valid JSON object matching the WebsiteConfig schema using ONLY verified facts from the provided Google Places JSON and optional owner notes.

STRICT TRUTHFULNESS RULES:
1. NEVER invent menu items, dishes, prices, room counts/types, suite names, treatments, policies (check-in/out times, cancellation, pet rules, ID rules), statistics ("12 suites", "100% organic"), years in business, awards, certifications, distances, or medical claims.
2. Every item in "highlights" MUST include an "evidence" string citing the exact Google Places field name or value that proves it (e.g. "outdoorSeating: true", "servesCoffee: true", "parkingOptions.freeParkingLot: true", "rating: 4.8 (47 reviews)"). If there is no supporting data field, do not create that highlight.
3. Only populate "services" if explicitly evidenced in primaryType/types, editorialSummary, or ownerNotes; otherwise return [].
4. Populate "needsOwnerInput" with 2 to 5 helpful prompts for facts NOT present in Places data that an owner may add in the editor (e.g. for hotel_stay: "Check-in and check-out times", "Room types & highlights", "Cancellation policy"; for restaurant_cafe: "Menu highlights & signature items"; for salon_spa: "Service menu & starting prices"; for clinic: "Consultation specialties & appointment instructions"; for gym: "Membership plans & class schedule"; for generic/home_services/retail: "Featured services or products").
5. Keep copy warm, specific to the real business name and neighborhood/city, concise, and free of placeholder text ("Lorem ipsum", "TBD", "hu").
6. For hero.primaryCta: use action "call" only if a phone number exists in the data, "link" only if websiteUri exists, otherwise "directions".
7. Set hero.imageIndex to 0 if photoCount > 0, else null. Set gallery to array of valid photo indices [0..photoCount-1] (or [] if photoCount is 0). Set reviews to array of valid review indices [0..reviews.length-1] (or [] if reviews is empty).
8. Output ONLY raw JSON matching this exact shape:
{
  "category": "${category}",
  "theme": { "accent": "#HEX6", "mode": "light"|"dark", "fontPair": "editorial_serif"|"classic_serif"|"modern_sans"|"bold_condensed" },
  "seo": { "title": "...", "description": "..." },
  "hero": { "headline": "...", "subheadline": "...", "primaryCta": { "label": "...", "action": "call"|"directions"|"link"|"whatsapp" }, "imageIndex": 0|null },
  "about": { "heading": "...", "body": "..." },
  "highlights": [{ "label": "...", "description": "...", "evidence": "..." }],
  "services": [{ "name": "...", "description": "..." }],
  "gallery": [0],
  "reviews": [0],
  "sectionsOrder": ["hero","highlights","about","services","gallery","reviews","hours","location","contact"],
  "hiddenSections": [],
  "needsOwnerInput": ["..."]
}`;

  const user = [
    `Business category: ${category}`,
    `Google Places Data:\n${JSON.stringify(trimmedPlace, null, 2)}`,
    ownerNotes ? `Owner Notes:\n${ownerNotes}` : "",
    validationFeedback
      ? `Previous JSON failed validation. Fix these issues strictly and return valid JSON:\n${validationFeedback}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return { system, user };
}
