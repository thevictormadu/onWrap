import type { Metadata } from "next";
import RecapExperience from "./2026/recap-experience";

export const metadata: Metadata = {
  title: "Your 2026 on GitHub",
  alternates:{canonical:"/"},
  openGraph:{type:"website",title:"onWrap 2026 | Your year on GitHub",description:"A personal recap of your GitHub year.",url:"/",images:[{url:"/onwrap-social.jpg",width:1200,height:630,alt:"onWrap chromium and emerald heatmap"}]},
  description: "Your GitHub year in code. Explore your onWrap 2026 recap.",
};
export const dynamic = "force-dynamic";
export default function Page() {
  return <RecapExperience liveLookup={Boolean(process.env.ONWRAP_PUBLIC_GITHUB_TOKEN?.trim())} />;
}
