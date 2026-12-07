"use client";

import * as React from "react";
import type { WebsiteConfig } from "@/lib/ai/schema";
import type { PlaceDetails } from "@/lib/places/types";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import type { RestaurantPage } from "@/components/site/restaurant/types";

export function TemplatePreviewClient({
  place,
  config,
  images,
}: {
  place: PlaceDetails;
  config: WebsiteConfig;
  images: string[];
}) {
  const [page, setPage] = React.useState<RestaurantPage>("home");
  return (
    <SiteRenderer
      place={place}
      config={config}
      sampleImageUrls={images}
      activePage={page}
      onNavigatePage={(p) => {
        setPage(p);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      embedded
    />
  );
}
