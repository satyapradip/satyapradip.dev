import type { MetadataRoute } from "next";
import { studies } from "@/components/signal/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/work",
    "/about",
    "/resume",
    "/contact",
    ...studies.map((p) => "/work/" + p.id),
  ].map((path) => ({ url: siteUrl + path }));
}
