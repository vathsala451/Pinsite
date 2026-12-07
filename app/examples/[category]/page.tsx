import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Footer } from "@/components/layout/Footer";
import { ExampleSiteFrame } from "@/components/site/ExampleSiteFrame";
import { Chip } from "@/components/ui/Chip";
import type { WebsiteConfig } from "@/lib/ai/schema";
import type { PlaceDetails } from "@/lib/places/types";

const SAMPLES: Record<
  string,
  {
    label: string;
    images: string[];
    place: PlaceDetails;
    config: WebsiteConfig;
  }
> = {
  cafe: {
    label: "Cafe & Roastery Sample",
    images: ["/examples/cafe-hero.jpg"],
    place: {
      id: "sample-cafe",
      displayName: { text: "District Roasters" },
      primaryType: "coffee_shop",
      primaryTypeDisplayName: { text: "Specialty Coffee Shop" },
      formattedAddress: "100 Feet Road, Indiranagar, Bengaluru 560038",
      nationalPhoneNumber: "+91 80 4123 4567",
      location: { latitude: 12.9784, longitude: 77.6408 },
      servesCoffee: true,
      outdoorSeating: true,
      takeout: true,
      regularOpeningHours: {
        weekdayDescriptions: [
          "Monday: 8:00 AM – 10:30 PM",
          "Tuesday: 8:00 AM – 10:30 PM",
          "Wednesday: 8:00 AM – 10:30 PM",
          "Thursday: 8:00 AM – 10:30 PM",
          "Friday: 8:00 AM – 11:30 PM",
          "Saturday: 8:00 AM – 11:30 PM",
          "Sunday: 8:00 AM – 11:30 PM",
        ],
      },
    },
    config: {
      category: "restaurant_cafe",
      theme: { accent: "#C8643B", mode: "light", fontPair: "editorial_serif" },
      seo: {
        title: "District Roasters — Sample Cafe Design",
        description: "Editorial cafe layout sample.",
      },
      hero: {
        headline: "Coffee worth the detour",
        subheadline:
          "Handcrafted specialty coffee and small-batch bakes in a sunlit courtyard setting.",
        primaryCta: { label: "Call cafe", action: "call" },
        imageIndex: 0,
      },
      about: {
        heading: "Warm hospitality & unhurried mornings",
        body: "Sample layout demonstrating how Pinsite presents coffee shops using real Places hours, location coordinates, and verified attributes.",
      },
      highlights: [
        {
          label: "Specialty Coffee",
          description: "Sample highlight backed by servesCoffee.",
          evidence: "servesCoffee: true",
        },
        {
          label: "Outdoor Seating",
          description: "Sample highlight backed by outdoorSeating.",
          evidence: "outdoorSeating: true",
        },
        {
          label: "Takeout Available",
          description: "Sample highlight backed by takeout.",
          evidence: "takeout: true",
        },
      ],
      services: [],
      gallery: [0],
      reviews: [],
      sectionsOrder: [
        "hero",
        "highlights",
        "about",
        "gallery",
        "hours",
        "location",
        "contact",
      ],
      hiddenSections: ["services", "reviews"],
      needsOwnerInput: [],
    },
  },
  restaurant: {
    label: "South Indian Restaurant Sample",
    images: ["/examples/restaurant-hero.jpg", "/examples/restaurant-coffee.jpg"],
    place: {
      id: "sample-restaurant",
      displayName: { text: "Dakshin Spice Kitchen" },
      primaryType: "south_indian_restaurant",
      primaryTypeDisplayName: { text: "South Indian Restaurant" },
      formattedAddress: "12th Main Road, Indiranagar, Bengaluru 560038",
      shortFormattedAddress: "12th Main Rd, Indiranagar, Bengaluru",
      nationalPhoneNumber: "+91 80 4199 2020",
      location: { latitude: 12.9718, longitude: 77.6412 },
      rating: 4.6,
      userRatingCount: 1240,
      dineIn: true,
      takeout: true,
      goodForChildren: true,
      regularOpeningHours: {
        weekdayDescriptions: [
          "Monday: 7:00 AM – 10:30 PM",
          "Tuesday: 7:00 AM – 10:30 PM",
          "Wednesday: 7:00 AM – 10:30 PM",
          "Thursday: 7:00 AM – 10:30 PM",
          "Friday: 7:00 AM – 11:00 PM",
          "Saturday: 7:00 AM – 11:00 PM",
          "Sunday: 7:00 AM – 11:00 PM",
        ],
      },
      reviews: [
        {
          rating: 5,
          text: {
            text: "Crisp masala dosa, balanced chutneys, and traditional filter coffee served hot in brass tumblers.",
          },
          authorAttribution: {
            displayName: "Ramesh Iyer",
          },
        },
        {
          rating: 5,
          text: {
            text: "Warm hospitality, welcoming family seating, and comforting weekend banana-leaf meals.",
          },
          authorAttribution: {
            displayName: "Priya Sharma",
          },
        },
      ],
    },
    config: {
      category: "restaurant_cafe",
      theme: { accent: "#F28C28", mode: "light", fontPair: "editorial_serif" },
      seo: {
        title: "Dakshin Spice Kitchen — Sample Restaurant Design",
        description: "Warm South Indian culinary layout sample.",
      },
      hero: {
        headline: "Authentic South Indian flavours in the heart of Bengaluru",
        subheadline:
          "Traditional recipes, freshly ground spices, and warm hospitality served fresh daily.",
        primaryCta: { label: "Call to order", action: "call" },
        imageIndex: 0,
      },
      about: {
        heading: "Heritage recipes & slow-roasted spice blends",
        body: "This design sample shows how Pinsite transforms a local restaurant's Google Maps hours, location, ratings, and owner-uploaded dish photos into an editorial kitchen storefront.",
      },
      highlights: [
        {
          label: "Dine-in",
          description: "Comfortable table service backed by Google Places dineIn.",
          evidence: "dineIn: true",
        },
        {
          label: "Takeaway",
          description: "Freshly packed dosas and meals backed by takeout.",
          evidence: "takeout: true",
        },
        {
          label: "Family friendly",
          description: "Welcoming group seating backed by goodForChildren.",
          evidence: "goodForChildren: true",
        },
      ],
      services: [
        {
          name: "Masala Dosa",
          description:
            "Crisp fermented rice-lentil crepe filled with spiced potato masala and served with chutneys & sambar.",
          photoUrl: "/examples/restaurant-hero.jpg",
        },
        {
          name: "Filter Coffee",
          description:
            "Chikmagalur dark-roast decoction whisked with hot milk and served in a brass davara tumbler.",
          photoUrl: "/examples/restaurant-coffee.jpg",
        },
        {
          name: "Banana Leaf Meals",
          description:
            "Wholesome midday thali with steamed rice, sambar, rasam, poriyal, curd, and payasam.",
          photoUrl: "/examples/cafe-hero.jpg",
        },
      ],
      gallery: [0, 1],
      reviews: [0, 1],
      sectionsOrder: [
        "hero",
        "highlights",
        "about",
        "services",
        "gallery",
        "reviews",
        "hours",
        "location",
        "contact",
      ],
      hiddenSections: [],
      needsOwnerInput: [],
    },
  },
  hotel: {
    label: "Hotel & Stay Sample",
    images: [
      "/examples/hotel-hero.jpg",
      "/examples/home-services-hero.jpg",
      "/examples/cafe-hero.jpg",
    ],
    place: {
      id: "sample-hotel",
      displayName: { text: "Veranda Heritage Stay" },
      primaryType: "hotel",
      primaryTypeDisplayName: { text: "Heritage Hotel" },
      formattedAddress: "Heritage Lane, Vontikoppal, Mysuru 570002",
      shortFormattedAddress: "Heritage Lane, Vontikoppal, Mysuru",
      nationalPhoneNumber: "+91 821 240 0000",
      rating: 4.6,
      userRatingCount: 1580,
      location: { latitude: 12.3132, longitude: 76.6258 },
      parkingOptions: { freeParkingLot: true },
      servesBreakfast: true,
      regularOpeningHours: {
        weekdayDescriptions: [
          "Monday: Open 24 hours",
          "Tuesday: Open 24 hours",
          "Wednesday: Open 24 hours",
          "Thursday: Open 24 hours",
          "Friday: Open 24 hours",
          "Saturday: Open 24 hours",
          "Sunday: Open 24 hours",
        ],
      },
      reviews: [
        {
          rating: 5,
          text: {
            text: "An absolute hidden gem in Mysuru! Courtyard seating during morning coffee is calm and welcoming.",
          },
          authorAttribution: { displayName: "Ananya Sharma" },
        },
        {
          rating: 5,
          text: {
            text: "Quiet, clean rooms with traditional wooden Veranda charm and delicious South Indian breakfast.",
          },
          authorAttribution: { displayName: "Priya & Karthik" },
        },
      ],
    },
    config: {
      category: "hotel_stay",
      theme: { accent: "#B08D57", mode: "light", fontPair: "classic_serif" },
      seo: {
        title: "Veranda Heritage Stay — Sample Hotel Design",
        description: "Editorial multi-page hotel layout sample.",
      },
      hero: {
        headline: "Where timeless architecture meets calm",
        subheadline:
          "Experience serene courtyard architecture, attentive hospitality, and quiet heritage stays.",
        primaryCta: { label: "Call to enquire", action: "call" },
        imageIndex: 0,
      },
      about: {
        heading: "Rooted in heritage, designed for quiet stays",
        body: "Sample hotel layout built with the multi-page Pinsite renderer. Rooms, gallery photos, and guest policies are customizable directly in the editor.",
      },
      highlights: [
        {
          label: "Free Parking",
          description: "On-site parking backed by parkingOptions.",
          evidence: "parkingOptions.freeParkingLot: true",
        },
        {
          label: "Breakfast Service",
          description: "Morning dining backed by servesBreakfast.",
          evidence: "servesBreakfast: true",
        },
        {
          label: "24-Hour Check-in",
          description: "Reception open round the clock backed by regularOpeningHours.",
          evidence: "regularOpeningHours",
        },
      ],
      services: [
        {
          name: "Courtyard Heritage Suite",
          description:
            "Spacious suite overlooking the sunlit central courtyard with teak furnishings and verandah seating.",
          photoUrl: "/examples/hotel-hero.jpg",
        },
        {
          name: "Garden Craft Room",
          description:
            "Calm private room featuring natural wood finishes, high ceilings, and quiet garden views.",
          photoUrl: "/examples/home-services-hero.jpg",
        },
        {
          name: "Morning Lounge & Dining",
          description:
            "Complimentary fresh filter coffee and traditional breakfast served in the sunny courtyard.",
          photoUrl: "/examples/cafe-hero.jpg",
        },
      ],
      gallery: [0, 1, 2],
      reviews: [0, 1],
      sectionsOrder: [
        "hero",
        "about",
        "highlights",
        "services",
        "gallery",
        "reviews",
        "hours",
        "location",
        "contact",
      ],
      hiddenSections: [],
      needsOwnerInput: [],
    },
  },
  salon: {
    label: "Salon & Spa Sample",
    images: ["/examples/salon-hero.jpg", "/examples/clinic-hero.jpg"],
    place: {
      id: "sample-salon",
      displayName: { text: "Lumen Day Spa" },
      primaryType: "spa",
      primaryTypeDisplayName: { text: "Day Spa & Salon" },
      formattedAddress: "12th Main Road, Indiranagar, Bengaluru 560038",
      shortFormattedAddress: "12th Main Rd, Indiranagar, Bengaluru",
      nationalPhoneNumber: "+91 80 4999 1234",
      rating: 4.8,
      userRatingCount: 640,
      location: { latitude: 12.9718, longitude: 77.6411 },
      accessibilityOptions: { wheelchairAccessibleEntrance: true },
      regularOpeningHours: {
        weekdayDescriptions: [
          "Monday: Closed",
          "Tuesday: 10:00 AM – 8:00 PM",
          "Wednesday: 10:00 AM – 8:00 PM",
          "Thursday: 10:00 AM – 8:00 PM",
          "Friday: 10:00 AM – 8:00 PM",
          "Saturday: 10:00 AM – 8:00 PM",
          "Sunday: 10:00 AM – 8:00 PM",
        ],
      },
      reviews: [
        {
          rating: 5,
          text: {
            text: "Calm atmosphere, attentive stylists, and spotless treatment rooms. Always leave refreshed.",
          },
          authorAttribution: { displayName: "Meera Nair" },
        },
        {
          rating: 5,
          text: {
            text: "Wonderful botanical hair spa and unhurried service right in Indiranagar.",
          },
          authorAttribution: { displayName: "Kavya Rao" },
        },
      ],
    },
    config: {
      category: "salon_spa",
      theme: { accent: "#B58D63", mode: "light", fontPair: "editorial_serif" },
      seo: {
        title: "Lumen Day Spa — Sample Salon Design",
        description: "Editorial multi-page salon and spa layout sample.",
      },
      hero: {
        headline: "Calm, unhurried hair & skin care",
        subheadline:
          "Soft editorial salon layout featuring arched photography, signature treatments, and direct booking call actions.",
        primaryCta: { label: "Call to book", action: "call" },
        imageIndex: 0,
      },
      about: {
        heading: "Designed for restorative studio visits",
        body: "Sample salon layout built with Pinsite's multi-page renderer. Treatments, pricing notes, and studio photography are customizable in the editor.",
      },
      highlights: [
        {
          label: "Accessible Entrance",
          description: "Step-free studio access backed by accessibilityOptions.",
          evidence: "accessibilityOptions.wheelchairAccessibleEntrance: true",
        },
        {
          label: "Evening Hours",
          description: "Open until 8:00 PM Tuesday through Sunday backed by regularOpeningHours.",
          evidence: "regularOpeningHours",
        },
        {
          label: "Top Rated Studio",
          description: "4.8 stars on Google across 640+ visits.",
          evidence: "rating: 4.8",
        },
      ],
      services: [
        {
          name: "Botanical Hair Spa",
          description:
            "Warm herbal oil scalp ritual paired with nourishing botanical conditioning mask.",
          photoUrl: "/examples/salon-hero.jpg",
        },
        {
          name: "Calming Facial Ritual",
          description:
            "Gentle exfoliation, lymphatic facial massage, and hydrating mist therapy.",
          photoUrl: "/examples/clinic-hero.jpg",
        },
      ],
      gallery: [0, 1],
      reviews: [0, 1],
      sectionsOrder: [
        "hero",
        "highlights",
        "about",
        "services",
        "gallery",
        "reviews",
        "hours",
        "location",
        "contact",
      ],
      hiddenSections: [],
      needsOwnerInput: [],
    },
  },
};

export default async function ExampleCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const sample = SAMPLES[category];

  if (!sample) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader />

      <main className="flex-1 pt-16">
        <div className="bg-teal-tint border-b border-primary/20 px-4 sm:px-6 lg:px-12 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-primary-on-tint">
              <Chip variant="teal">Sample design</Chip>
              <span>
                {sample.label} — fictional sample data demonstrating layout &amp; typography.
              </span>
            </div>
            <Link
              href="/#templates"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              Back to landing
            </Link>
          </div>
        </div>

        <ExampleSiteFrame
          place={sample.place}
          config={sample.config}
          sampleImageUrls={sample.images}
        />
      </main>

      <Footer />
    </div>
  );
}
