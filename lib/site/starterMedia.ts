import type { WebsiteConfig } from "@/lib/ai/schema";
import type { BusinessCategory, PlaceDetails } from "@/lib/places/types";

export interface StarterPhoto {
  url: string;
  caption: string;
  isStarter: true;
}

export interface StarterService {
  name: string;
  description: string;
  photoUrl?: string;
}

const STARTER_PHOTOS: Record<BusinessCategory, StarterPhoto[]> = {
  restaurant_cafe: [
    {
      url: "/examples/restaurant-hero.jpg",
      caption: "Sample signature dining spread (replace with your own photo)",
      isStarter: true,
    },
    {
      url: "/examples/restaurant-coffee.jpg",
      caption: "Sample house beverage & interior (replace with your own photo)",
      isStarter: true,
    },
    {
      url: "/examples/cafe-hero.jpg",
      caption: "Sample seating atmosphere (replace with your own photo)",
      isStarter: true,
    },
  ],
  hotel_stay: [
    {
      url: "/examples/hotel-hero.jpg",
      caption: "Sample courtyard view (replace with your own photo)",
      isStarter: true,
    },
    {
      url: "/examples/home-services-hero.jpg",
      caption: "Sample heritage interior (replace with your own photo)",
      isStarter: true,
    },
    {
      url: "/examples/cafe-hero.jpg",
      caption: "Sample morning lounge (replace with your own photo)",
      isStarter: true,
    },
  ],
  salon_spa: [
    {
      url: "/examples/salon-hero.jpg",
      caption: "Sample studio interior (replace with your own photo)",
      isStarter: true,
    },
    {
      url: "/examples/clinic-hero.jpg",
      caption: "Sample treatment lounge (replace with your own photo)",
      isStarter: true,
    },
  ],
  clinic: [
    {
      url: "/examples/clinic-hero.jpg",
      caption: "Sample clinic reception (replace with your own photo)",
      isStarter: true,
    },
  ],
  gym: [
    {
      url: "/examples/gym-hero.jpg",
      caption: "Sample training floor (replace with your own photo)",
      isStarter: true,
    },
  ],
  home_services: [
    {
      url: "/examples/home-services-hero.jpg",
      caption: "Sample craftsmanship interior (replace with your own photo)",
      isStarter: true,
    },
  ],
  retail: [
    {
      url: "/examples/cafe-hero.jpg",
      caption: "Sample storefront display (replace with your own photo)",
      isStarter: true,
    },
  ],
  generic: [
    {
      url: "/examples/cafe-hero.jpg",
      caption: "Sample storefront view (replace with your own photo)",
      isStarter: true,
    },
  ],
};

export function getStarterPhotos(category: BusinessCategory): StarterPhoto[] {
  return STARTER_PHOTOS[category] ?? STARTER_PHOTOS.generic;
}

export function getStarterServices(category: BusinessCategory): StarterService[] {
  switch (category) {
    case "restaurant_cafe":
      return [
        {
          name: "Signature House Platter",
          description: "Edit or replace with your featured dish in the editor.",
          photoUrl: "/examples/restaurant-hero.jpg",
        },
        {
          name: "Traditional Filter Coffee",
          description: "Freshly brewed house beverage — customize name & photo anytime.",
          photoUrl: "/examples/restaurant-coffee.jpg",
        },
        {
          name: "Family Dining Special",
          description: "Edit description or remove if not offered at your kitchen.",
          photoUrl: "/examples/cafe-hero.jpg",
        },
      ];
    case "hotel_stay":
      return [
        {
          name: "Courtyard Heritage Suite",
          description: "Edit room details, beds, and upload your real suite photo.",
          photoUrl: "/examples/hotel-hero.jpg",
        },
        {
          name: "Deluxe Garden Room",
          description: "Customize room description or remove anytime in the editor.",
          photoUrl: "/examples/home-services-hero.jpg",
        },
        {
          name: "Morning Lounge & Dining",
          description: "Share dining times or upload your own breakfast area photo.",
          photoUrl: "/examples/cafe-hero.jpg",
        },
      ];
    case "salon_spa":
      return [
        {
          name: "Signature Hair & Styling",
          description: "Edit treatment details or upload your own studio photo.",
          photoUrl: "/examples/salon-hero.jpg",
        },
        {
          name: "Relaxing Spa Therapy",
          description: "Customize treatment options or remove anytime in the editor.",
          photoUrl: "/examples/clinic-hero.jpg",
        },
      ];
    default:
      return [];
  }
}

/**
 * When Google Places returns 0 photos for a newly generated site, attach removable
 * starter sample photos (and category starter offerings when empty) so the site
 * renders richly out of the box and owners can replace/remove every section photo.
 */
export function applyStarterMediaIfEmpty(
  config: WebsiteConfig,
  place: PlaceDetails
): WebsiteConfig {
  const hasGooglePhotos = (place.photos?.length ?? 0) > 0;
  const hasUploaded = (config.ownerInputs?.uploadedPhotos?.length ?? 0) > 0;

  if (hasGooglePhotos || hasUploaded) {
    return config;
  }

  const starterPhotos = getStarterPhotos(config.category);
  const starterServices =
    config.services.length === 0 ? getStarterServices(config.category) : config.services;
  const nextHidden = config.hiddenSections.filter(
    (sec) =>
      sec !== "gallery" &&
      !(sec === "services" && starterServices.length > 0)
  );

  return {
    ...config,
    services: starterServices,
    hiddenSections: nextHidden,
    ownerInputs: {
      ...(config.ownerInputs ?? {}),
      uploadedPhotos: starterPhotos,
      heroPhotoUrl: config.ownerInputs?.heroPhotoRemoved
        ? undefined
        : config.ownerInputs?.heroPhotoUrl || starterPhotos[0]?.url,
      aboutPhotoUrl: config.ownerInputs?.aboutPhotoRemoved
        ? undefined
        : config.ownerInputs?.aboutPhotoUrl ||
          starterPhotos[1]?.url ||
          starterPhotos[0]?.url,
    },
  };
}
