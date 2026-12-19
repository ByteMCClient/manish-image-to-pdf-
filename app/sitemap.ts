import type { MetadataRoute } from "next";
import { DOCS } from "@/lib/info";
import { SITE_URL } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/image-to-pdf", "/jpg-to-pdf", "/png-to-pdf", "/webp-to-pdf", "/contact", ...Object.keys(DOCS).map((k) => `/${k}`), ...TOOLS.map((t) => `/tools/${t.slug}`)];
  return paths.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date() }));
}
