import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.joaomarceio.com.br/",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
