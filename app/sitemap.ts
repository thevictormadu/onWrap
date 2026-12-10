import type { MetadataRoute } from "next";
import { publicShareOrigin } from "@/lib/onwrap-share";

export default function sitemap():MetadataRoute.Sitemap {
  const origin=publicShareOrigin();
  // Keep personalized routes and edition aliases out of the sitemap.
  return ["/","/about"].map(path=>({url:new URL(path,origin).href}));
}

