import type { Metadata } from "next";
import RecapExperience from "./recap-experience";

export const metadata: Metadata = {
  title: "2026 Preview",
  alternates:{canonical:"/2026"},
  openGraph:{type:"website",title:"onWrap 2026 | Your year on GitHub",description:"A personal recap of your GitHub year.",url:"/2026",images:[{url:"/onwrap-social.jpg",width:1200,height:630,alt:"onWrap chromium and emerald heatmap"}]},
  description: "Your GitHub year in code. Try the onWrap 2026 preview.",
  robots: {index:false, follow:true},
};
export const dynamic = "force-dynamic";
export default function Page() {
  return <RecapExperience liveLookup={Boolean(process.env.ONWRAP_PUBLIC_GITHUB_TOKEN?.trim())} />;
}
