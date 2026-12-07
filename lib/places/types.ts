export type BusinessCategory =
  | "restaurant_cafe"
  | "hotel_stay"
  | "salon_spa"
  | "clinic"
  | "gym"
  | "home_services"
  | "retail"
  | "generic";

export interface AuthorAttribution {
  displayName?: string;
  uri?: string;
  photoUri?: string;
}

export interface PlacePhoto {
  name: string;
  widthPx?: number;
  heightPx?: number;
  authorAttributions?: AuthorAttribution[];
}

export interface PlaceReview {
  name?: string;
  relativePublishTimeDescription?: string;
  rating?: number;
  text?: {
    text?: string;
    languageCode?: string;
  };
  originalText?: {
    text?: string;
    languageCode?: string;
  };
  authorAttribution?: AuthorAttribution;
  publishTime?: string;
}

export interface OpeningHoursPeriodPoint {
  day: number;
  hour: number;
  minute: number;
}

export interface OpeningHoursPeriod {
  open?: OpeningHoursPeriodPoint;
  close?: OpeningHoursPeriodPoint;
}

export interface RegularOpeningHours {
  openNow?: boolean;
  periods?: OpeningHoursPeriod[];
  weekdayDescriptions?: string[];
}

export interface PlaceDetails {
  id: string;
  displayName?: { text?: string; languageCode?: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  regularOpeningHours?: RegularOpeningHours;
  rating?: number;
  userRatingCount?: number;
  reviews?: PlaceReview[];
  editorialSummary?: { text?: string; languageCode?: string };
  photos?: PlacePhoto[];
  location?: { latitude: number; longitude: number };
  types?: string[];
  primaryType?: string;
  primaryTypeDisplayName?: { text?: string; languageCode?: string };
  priceLevel?: string;
  outdoorSeating?: boolean;
  servesBreakfast?: boolean;
  servesBrunch?: boolean;
  servesLunch?: boolean;
  servesDinner?: boolean;
  servesCoffee?: boolean;
  takeout?: boolean;
  delivery?: boolean;
  dineIn?: boolean;
  reservable?: boolean;
  allowsDogs?: boolean;
  goodForChildren?: boolean;
  goodForGroups?: boolean;
  parkingOptions?: Record<string, boolean | undefined>;
  accessibilityOptions?: Record<string, boolean | undefined>;
}

export type MatchLabel = "Exact match" | "Nearby" | "Alternative";

export interface ResolveCandidate {
  placeId: string;
  name: string;
  address: string;
  primaryTypeLabel: string;
  category: BusinessCategory;
  rating?: number;
  userRatingCount?: number;
  photoName?: string;
  distanceMeters?: number;
  matchLabel: MatchLabel;
}

export interface ParsedMapsInput {
  raw: string;
  kind: "url" | "text";
  expandedUrl?: string;
  textQuery?: string;
  placeId?: string;
  cid?: string;
  coords?: { latitude: number; longitude: number };
}
