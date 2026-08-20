import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/supabase/env";
import { TEMPLATES } from "@/lib/templates/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/templates`, changeFrequency: "weekly", priority: 0.8 },
    ...TEMPLATES.map((template) => ({
      url: `${base}/templates/${template.key}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
