import type { MetadataRoute } from "next";
import { getAllTech, getProjects, site } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const base = site.url;

  return [
    { url: base, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/projects`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/experience`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    ...getProjects().map((p) => ({
      url: `${base}/projects/${p.id}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: p.caseStudy ? 0.85 : 0.7,
    })),
    ...getAllTech().map((t) => ({
      url: `${base}/tech/${encodeURIComponent(t)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}
