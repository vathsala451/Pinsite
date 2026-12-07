import type { BusinessCategory, PlaceDetails } from "./types.ts";

const TYPE_MAP: Array<{ category: BusinessCategory; types: string[] }> = [
  {
    category: "hotel_stay",
    types: [
      "hotel",
      "lodging",
      "resort_hotel",
      "bed_and_breakfast",
      "guest_house",
      "hostel",
      "motel",
      "inn",
      "extended_stay_hotel",
      "cottage",
      "villa",
      "campground",
      "rv_park",
    ],
  },
  {
    category: "salon_spa",
    types: [
      "beauty_salon",
      "hair_salon",
      "barber_shop",
      "spa",
      "nail_salon",
      "massage",
      "skin_care_clinic",
      "wellness_center",
    ],
  },
  {
    category: "clinic",
    types: [
      "doctor",
      "dentist",
      "dental_clinic",
      "medical_clinic",
      "hospital",
      "physiotherapist",
      "pharmacy",
      "optometrist",
      "chiropractor",
      "veterinary_care",
      "health",
    ],
  },
  {
    category: "gym",
    types: [
      "gym",
      "fitness_center",
      "yoga_studio",
      "pilates_studio",
      "sports_club",
      "martial_arts_school",
    ],
  },
  {
    category: "restaurant_cafe",
    types: [
      "restaurant",
      "cafe",
      "coffee_shop",
      "bakery",
      "bar",
      "bistro",
      "tea_house",
      "ice_cream_shop",
      "dessert_shop",
      "brunch_restaurant",
      "breakfast_restaurant",
      "pizza_restaurant",
      "fast_food_restaurant",
      "meal_takeaway",
      "meal_delivery",
      "sandwich_shop",
    ],
  },
  {
    category: "home_services",
    types: [
      "plumber",
      "electrician",
      "roofing_contractor",
      "painter",
      "locksmith",
      "moving_company",
      "general_contractor",
      "carpenter",
      "hvac_contractor",
      "cleaning_service",
      "landscaper",
      "handyman",
    ],
  },
  {
    category: "retail",
    types: [
      "store",
      "clothing_store",
      "shoe_store",
      "jewelry_store",
      "book_store",
      "electronics_store",
      "furniture_store",
      "home_goods_store",
      "gift_shop",
      "florist",
      "supermarket",
      "grocery_store",
      "department_store",
      "shopping_mall",
    ],
  },
];

function matchSingleType(typeName?: string): BusinessCategory | null {
  if (!typeName) return null;
  const normalized = typeName.toLowerCase().trim();
  for (const entry of TYPE_MAP) {
    if (entry.types.includes(normalized)) {
      return entry.category;
    }
  }
  return null;
}

export function mapPlaceCategory(
  primaryType?: string,
  types?: string[]
): BusinessCategory {
  const fromPrimary = matchSingleType(primaryType);
  if (fromPrimary) return fromPrimary;

  if (Array.isArray(types)) {
    for (const t of types) {
      const matched = matchSingleType(t);
      if (matched) return matched;
    }
  }

  return "generic";
}

export function extractAmenityFlags(place: PlaceDetails): string[] {
  const flags: string[] = [];
  const booleanLabels: Array<[keyof PlaceDetails, string]> = [
    ["outdoorSeating", "Outdoor seating"],
    ["servesCoffee", "Serves coffee"],
    ["servesBreakfast", "Serves breakfast"],
    ["servesBrunch", "Serves brunch"],
    ["servesLunch", "Serves lunch"],
    ["servesDinner", "Serves dinner"],
    ["dineIn", "Dine-in"],
    ["takeout", "Takeout"],
    ["delivery", "Delivery"],
    ["reservable", "Reservations accepted"],
    ["allowsDogs", "Dogs allowed"],
    ["goodForChildren", "Good for children"],
    ["goodForGroups", "Good for groups"],
  ];

  for (const [key, label] of booleanLabels) {
    if (place[key] === true) {
      flags.push(label);
    }
  }

  if (place.parkingOptions) {
    if (place.parkingOptions.freeParkingLot || place.parkingOptions.freeStreetParking) {
      flags.push("Free parking");
    } else if (
      place.parkingOptions.paidParkingLot ||
      place.parkingOptions.paidStreetParking ||
      place.parkingOptions.valetParking ||
      place.parkingOptions.freeGarageParking ||
      place.parkingOptions.paidGarageParking
    ) {
      flags.push("Parking available");
    }
  }

  if (place.accessibilityOptions) {
    if (place.accessibilityOptions.wheelchairAccessibleEntrance) {
      flags.push("Wheelchair-accessible entrance");
    }
    if (place.accessibilityOptions.wheelchairAccessibleParking) {
      flags.push("Accessible parking");
    }
    if (place.accessibilityOptions.wheelchairAccessibleRestroom) {
      flags.push("Accessible restroom");
    }
    if (place.accessibilityOptions.wheelchairAccessibleSeating) {
      flags.push("Accessible seating");
    }
  }

  return flags;
}
