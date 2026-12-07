"use client";

import * as React from "react";
import { SiteRenderer } from "./SiteRenderer";
import type { RestaurantPage } from "./restaurant/types";
import type { WebsiteConfig } from "@/lib/ai/schema";
import type { PlaceDetails } from "@/lib/places/types";

interface ExampleSiteFrameProps {
  place: PlaceDetails;
  config: WebsiteConfig;
  sampleImageUrls: string[];
}

export function ExampleSiteFrame({
  place,
  config,
  sampleImageUrls,
}: ExampleSiteFrameProps) {
  const [activePage, setActivePage] = React.useState<RestaurantPage>("home");

  return (
    <SiteRenderer
      place={place}
      config={config}
      sampleImageUrls={sampleImageUrls}
      activePage={activePage}
      onNavigatePage={(page) => {
        setActivePage(page);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      embedded
    />
  );
}
