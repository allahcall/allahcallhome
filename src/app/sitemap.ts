import type { MetadataRoute } from "next";
import { articlePath, articles } from "@/content/articles";
import { pages } from "@/content/pages";
import { paperPath, summarized } from "@/content/research";
import { site } from "@/lib/site";

// Pages people search for directly rank above supporting pages.
const key = new Set(["islam", "new-muslims", "accept-islam-now", "shahada", "courses", "religions", "contact"]);

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/ask`, changeFrequency: "monthly", priority: 0.8 },
    ...pages.map((p) => ({
      url: `${site.url}/${p.slug}`,
      changeFrequency: p.slug === "events" ? ("weekly" as const) : ("monthly" as const),
      priority: key.has(p.slug) ? 0.9 : p.slug === "privacy" ? 0.3 : 0.7,
    })),
    ...summarized.map((p) => ({
      url: `${site.url}${paperPath(p)}`,
      lastModified: p.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...articles.map((a) => ({
      url: `${site.url}${articlePath(a)}`,
      lastModified: a.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
