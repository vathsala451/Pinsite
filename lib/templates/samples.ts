import type { WebsiteConfig } from "../ai/schema.ts";
import type { PlaceDetails } from "../places/types.ts";
import type { TemplateId } from "./ids.ts";
import { TEMPLATES, applyTemplate } from "./registry.ts";

export interface TemplateSample {
  place: PlaceDetails;
  config: WebsiteConfig;
  images: string[];
}

const HOURS_DAILY = (h: string) =>
  ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(
    (d) => `${d}: ${h}`
  );

interface SampleDef {
  name: string;
  type: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  hours: string[];
  headline: string;
  sub: string;
  cta: string;
  aboutHeading: string;
  about: string;
  highlights: Array<[string, string, string]>;
  services: Array<[string, string]>;
  images: string[];
}

const DEFS: Record<TemplateId, SampleDef> = {
  "modern-cafe": {
    name: "District Roasters",
    type: "Specialty Coffee Shop",
    address: "100 Feet Road, Indiranagar, Bengaluru 560038",
    phone: "+91 80 4123 4567",
    lat: 12.9784,
    lng: 77.6408,
    hours: HOURS_DAILY("8:00 AM – 10:30 PM"),
    headline: "Coffee worth the detour",
    sub: "Small-batch coffee and fresh bakes in a sunlit courtyard.",
    cta: "Call to order",
    aboutHeading: "Unhurried mornings, properly made coffee",
    about: "Sample copy showing how Pinsite presents a cafe using real Google hours, location and attributes.",
    highlights: [["Specialty coffee", "Sample highlight", "servesCoffee: true"], ["Outdoor seating", "Sample highlight", "outdoorSeating: true"], ["Takeout", "Sample highlight", "takeout: true"]],
    services: [["Single-origin pour over", "Rotating beans, brewed to order."], ["Butter croissant", "Baked every morning."], ["Cold brew", "Steeped overnight."], ["Avocado toast", "Sourdough, lime, chilli flakes."]],
    images: ["/examples/cafe-hero.jpg", "/examples/restaurant-coffee.jpg", "/examples/restaurant-hero.jpg"],
  },
  "heritage-stay": {
    name: "Veranda Heritage Stay",
    type: "Boutique Hotel",
    address: "12 Palace Road, Mysuru 570004",
    phone: "+91 821 234 5678",
    lat: 12.3052,
    lng: 76.6552,
    hours: HOURS_DAILY("Open 24 hours"),
    headline: "A courtyard stay, unhurried",
    sub: "Restored rooms around a quiet garden, a short walk from the old city.",
    cta: "Call to enquire",
    aboutHeading: "A house with a long memory",
    about: "Sample copy showing how Pinsite presents a heritage property using real Google listing data.",
    highlights: [["Courtyard garden", "Sample highlight", "types: lodging"], ["Parking on site", "Sample highlight", "parkingOptions: freeParkingLot"], ["Accessible entrance", "Sample highlight", "accessibilityOptions: wheelchairAccessibleEntrance"]],
    services: [["Garden Room", "Ground floor with a private sit-out."], ["Courtyard Suite", "Two rooms opening onto the central courtyard."], ["Heritage Loft", "Upper floor with teak beams."]],
    images: ["/examples/hotel-hero.jpg", "/examples/hotel-garden.jpg", "/examples/hotel-arcade.jpg"],
  },
  "atelier-beauty": {
    name: "Lumen Day Spa",
    type: "Day Spa",
    address: "7 Park Street, Kolkata 700016",
    phone: "+91 33 4000 1234",
    lat: 22.5535,
    lng: 88.3517,
    hours: HOURS_DAILY("10:00 AM – 8:00 PM"),
    headline: "Quiet hands, considered care",
    sub: "Facials, hair and massage in a calm, light-filled studio.",
    cta: "Book by phone",
    aboutHeading: "A slower kind of salon",
    about: "Sample copy showing how Pinsite presents a salon or spa using real Google data.",
    highlights: [["Walk-ins welcome", "Sample highlight", "types: spa"], ["Private treatment rooms", "Sample highlight", "primaryType: spa"]],
    services: [["Signature facial", "Cleanse, massage and mask."], ["Hair cut & finish", "Consultation included."], ["Deep tissue massage", "Focused work on tension."], ["Manicure", "Shape, care and polish."]],
    images: ["/examples/salon-hero.jpg", "/examples/barber-hero.jpg", "/examples/hotel-hero.jpg"],
  },
  "clearcare-clinic": {
    name: "Greenleaf Family Clinic",
    type: "Medical Clinic",
    address: "22 Residency Road, Bengaluru 560025",
    phone: "+91 80 4200 9988",
    lat: 12.9716,
    lng: 77.6101,
    hours: ["Monday: 9:00 AM – 7:00 PM", "Tuesday: 9:00 AM – 7:00 PM", "Wednesday: 9:00 AM – 7:00 PM", "Thursday: 9:00 AM – 7:00 PM", "Friday: 9:00 AM – 7:00 PM", "Saturday: 9:00 AM – 2:00 PM", "Sunday: Closed"],
    headline: "Care that is easy to reach",
    sub: "General consultations and check-ups, with a clear way to call or find us.",
    cta: "Call the clinic",
    aboutHeading: "Straightforward family care",
    about: "Sample copy showing how Pinsite presents a clinic using only real listing details and owner input.",
    highlights: [["Wheelchair accessible entrance", "Sample highlight", "accessibilityOptions: wheelchairAccessibleEntrance"], ["Parking available", "Sample highlight", "parkingOptions: freeParkingLot"]],
    services: [["General consultation", "Add the details your clinic wants to show."], ["Health check-ups", "Owner-provided description appears here."], ["Vaccinations", "Owner-provided description appears here."], ["Follow-up visits", "Owner-provided description appears here."]],
    images: ["/examples/clinic-hero.jpg", "/examples/hotel-hero.jpg", "/examples/salon-hero.jpg"],
  },
  "iron-pulse": {
    name: "Forge Strength Club",
    type: "Gym",
    address: "45 Linking Road, Mumbai 400050",
    phone: "+91 22 4000 7788",
    lat: 19.0607,
    lng: 72.8362,
    hours: HOURS_DAILY("5:00 AM – 11:00 PM"),
    headline: "Train like it matters",
    sub: "Free weights, a conditioning floor and coaches who know your name.",
    cta: "Call to join",
    aboutHeading: "Built for people who show up",
    about: "Sample copy showing how Pinsite presents a gym using real hours, rating and location.",
    highlights: [["Open early", "Sample highlight", "regularOpeningHours"], ["Good for groups", "Sample highlight", "goodForGroups: true"]],
    services: [["Strength floor", "Racks, platforms and free weights."], ["Group conditioning", "Coached sessions through the week."], ["Personal training", "One-to-one programming."], ["Mobility sessions", "Recovery-focused classes."]],
    images: ["/examples/gym-hero.jpg", "/examples/gym-racks.jpg", "/examples/gym-floor.jpg"],
  },
  "fixit-pro": {
    name: "Bright Spark Electricals",
    type: "Electrician",
    address: "Service area: Pune and nearby",
    phone: "+91 20 4100 5566",
    lat: 18.5204,
    lng: 73.8567,
    hours: HOURS_DAILY("8:00 AM – 8:00 PM"),
    headline: "Electrical repairs, done right the first time",
    sub: "Call and describe the problem. We tell you what happens next.",
    cta: "Call for a quote",
    aboutHeading: "Local, practical, on time",
    about: "Sample copy showing how Pinsite presents a home-services business without inventing claims.",
    highlights: [["Phone-first enquiries", "Sample highlight", "nationalPhoneNumber"], ["Open daily", "Sample highlight", "regularOpeningHours"]],
    services: [["Wiring repairs", "Faults, rewiring and safety checks."], ["Fan & light fitting", "Installation and replacement."], ["Switchboard upgrades", "Modern, safer boards."], ["Inverter hookups", "Connection and testing."]],
    images: ["/examples/home-services-hero.jpg", "/examples/home-kitchen.jpg", "/examples/home-living.jpg"],
  },
  "curate-store": {
    name: "Paper & Thread",
    type: "Gift Shop",
    address: "9 Church Street, Bengaluru 560001",
    phone: "+91 80 4150 3344",
    lat: 12.9755,
    lng: 77.6068,
    hours: HOURS_DAILY("11:00 AM – 9:00 PM"),
    headline: "Objects worth keeping",
    sub: "Stationery, textiles and small-batch homeware, chosen by hand.",
    cta: "Call the store",
    aboutHeading: "A small shop with a clear point of view",
    about: "Sample copy showing how Pinsite presents a store using real listing data.",
    highlights: [["Walk-ins welcome", "Sample highlight", "types: store"], ["Gift wrapping", "Sample highlight", "editorialSummary"]],
    services: [["Notebooks & stationery", "Papers, pens and desk goods."], ["Handloom textiles", "Throws, napkins and cushions."], ["Ceramics", "Small-batch studio pieces."], ["Gifting", "Curated sets for every budget."]],
    images: ["/examples/restaurant-coffee.jpg", "/examples/cafe-hero.jpg", "/examples/salon-hero.jpg"],
  },
  "meridian-firm": {
    name: "Rao & Menon Associates",
    type: "Consulting Firm",
    address: "Level 4, Brigade Road, Bengaluru 560001",
    phone: "+91 80 4500 2211",
    lat: 12.9719,
    lng: 77.6071,
    hours: ["Monday: 9:30 AM – 6:00 PM", "Tuesday: 9:30 AM – 6:00 PM", "Wednesday: 9:30 AM – 6:00 PM", "Thursday: 9:30 AM – 6:00 PM", "Friday: 9:30 AM – 6:00 PM", "Saturday: Closed", "Sunday: Closed"],
    headline: "Clear advice for considered decisions",
    sub: "A small practice offering measured, plain-spoken guidance.",
    cta: "Call the office",
    aboutHeading: "The practice",
    about: "Sample copy showing how Pinsite presents a professional firm without invented credentials.",
    highlights: [["By appointment", "Sample highlight", "regularOpeningHours"], ["Central location", "Sample highlight", "formattedAddress"]],
    services: [["Advisory", "Describe this area of work."], ["Compliance", "Describe this area of work."], ["Contracts", "Describe this area of work."], ["Dispute support", "Describe this area of work."]],
    images: ["/examples/home-services-hero.jpg", "/examples/clinic-hero.jpg", "/examples/hotel-arcade.jpg"],
  },
  "local-pro": {
    name: "Corner Studio",
    type: "Local Business",
    address: "3 Market Lane, Jaipur 302001",
    phone: "+91 141 400 1122",
    lat: 26.9124,
    lng: 75.7873,
    hours: HOURS_DAILY("10:00 AM – 7:00 PM"),
    headline: "Your neighbourhood, done well",
    sub: "A friendly local business with a clear way to call or visit.",
    cta: "Get in touch",
    aboutHeading: "Rooted in the neighbourhood",
    about: "Sample copy showing how Pinsite presents any local business using real Google data.",
    highlights: [["Walk-ins welcome", "Sample highlight", "types"], ["Easy to find", "Sample highlight", "formattedAddress"]],
    services: [["Service one", "Describe what you offer."], ["Service two", "Describe what you offer."], ["Service three", "Describe what you offer."]],
    images: ["/examples/restaurant-hero.jpg", "/examples/cafe-hero.jpg", "/examples/home-services-hero.jpg"],
  },
};

export function getTemplateSample(id: TemplateId): TemplateSample {
  const def = DEFS[id];
  const spec = TEMPLATES[id];
  const place: PlaceDetails = {
    id: `sample-${id}`,
    displayName: { text: def.name },
    primaryTypeDisplayName: { text: def.type },
    formattedAddress: def.address,
    nationalPhoneNumber: def.phone,
    location: { latitude: def.lat, longitude: def.lng },
    regularOpeningHours: { weekdayDescriptions: def.hours },
  };
  const base: WebsiteConfig = {
    category: spec.category,
    theme: { accent: spec.accent, mode: spec.mode, fontPair: "modern_sans" },
    seo: { title: `${def.name} — sample design`, description: "Sample design built with Pinsite." },
    hero: {
      headline: def.headline,
      subheadline: def.sub,
      primaryCta: { label: def.cta, action: "call" },
      imageIndex: 0,
    },
    about: { heading: def.aboutHeading, body: def.about },
    highlights: def.highlights.map(([label, description, evidence]) => ({ label, description, evidence })),
    services: def.services.map(([name, description]) => ({ name, description })),
    gallery: [],
    reviews: [],
    sectionsOrder: ["hero", "highlights", "about", "services", "gallery", "reviews", "hours", "location", "contact"],
    hiddenSections: [],
    needsOwnerInput: [],
  };
  return { place, config: applyTemplate(base, id), images: def.images };
}
