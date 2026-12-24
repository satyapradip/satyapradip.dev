import type { MetadataRoute } from "next";
import { published } from "@/lib/portfolio";
import { siteUrl } from "@/lib/site";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    "/",
    "/work",
    "/about",
    "/resume",
    "/contact",
    ...(await published("projects")).map((p) => "/work/" + p.id),
  ].map((path) => ({ url: siteUrl + path }));
}
