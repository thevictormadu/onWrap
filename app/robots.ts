import type { MetadataRoute } from "next";
import { publicShareOrigin } from "@/lib/onwrap-share";

export default function robots():MetadataRoute.Robots {
  return { rules:{userAgent:"*",allow:"/",disallow:"/api/"},sitemap:new URL("/sitemap.xml",publicShareOrigin()).href };
}

