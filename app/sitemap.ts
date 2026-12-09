import type { MetadataRoute } from "next";
import { publicShareOrigin } from "@/lib/onwrap-share";

export default function sitemap():MetadataRoute.Sitemap {
  const origin=publicShareOrigin();
  // Preview and personalized routes are deliberately not indexed.
  return ["/","/about"].map(path=>({url:new URL(path,origin).href}));
}

