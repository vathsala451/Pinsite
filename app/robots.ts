import type { MetadataRoute } from "next";
import { getEnvStatus } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const env = getEnvStatus();
  const base = env.appUrl.replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/s/"],
      disallow: ["/api/", "/editor/", "/generate/", "/select"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
