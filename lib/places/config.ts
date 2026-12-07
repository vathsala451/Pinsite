/**
 * Centralized Google Places API (New) field masks & caching settings.
 *
 * Billing note (Google Places API New SKUs):
 * - Essentials: id, formattedAddress, shortFormattedAddress, location, types, photos
 * - Pro: displayName, primaryType, primaryTypeDisplayName, googleMapsUri
 * - Enterprise: nationalPhoneNumber, internationalPhoneNumber, websiteUri,
 *   regularOpeningHours, rating, userRatingCount, priceLevel
 * - Enterprise + Atmosphere: reviews, editorialSummary, outdoorSeating,
 *   servesBreakfast, servesBrunch, servesLunch, servesDinner, servesCoffee,
 *   takeout, delivery, dineIn, reservable, allowsDogs, goodForChildren,
 *   goodForGroups, parkingOptions, accessibilityOptions
 *
 * Trim fields here if you want to reduce SKU billing tiers.
 */
export const PLACE_DETAILS_FIELDS = [
  "id",
  "displayName",
  "formattedAddress",
  "shortFormattedAddress",
  "nationalPhoneNumber",
  "internationalPhoneNumber",
  "websiteUri",
  "googleMapsUri",
  "regularOpeningHours",
  "rating",
  "userRatingCount",
  "reviews",
  "editorialSummary",
  "photos",
  "location",
  "types",
  "primaryType",
  "primaryTypeDisplayName",
  "priceLevel",
  "outdoorSeating",
  "servesBreakfast",
  "servesBrunch",
  "servesLunch",
  "servesDinner",
  "servesCoffee",
  "takeout",
  "delivery",
  "dineIn",
  "reservable",
  "allowsDogs",
  "goodForChildren",
  "goodForGroups",
  "parkingOptions",
  "accessibilityOptions",
] as const;

export const PLACE_SEARCH_FIELDS = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.shortFormattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.primaryType",
  "places.primaryTypeDisplayName",
  "places.types",
  "places.photos",
] as const;

export const PLACE_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // ~24 hours
export const MAX_PLACE_PHOTOS = 10;
export const MAX_RESOLVE_CANDIDATES = 3;
