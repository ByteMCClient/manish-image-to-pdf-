import type { MetadataRoute } from "next";
import { DOCS } from "@/lib/info";
import { ALIASES, IMAGE_PAGES } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/contact", ...Object.keys(IMAGE_PAGES).map((k) => `/${k}`), ...Object.keys(ALIASES).map((k) => `/${k}`), ...Object.keys(DOCS).map((k) => `/${k}`), ...TOOLS.map((t) => `/tools/${t.slug}`)];
  return paths.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date() }));
}
