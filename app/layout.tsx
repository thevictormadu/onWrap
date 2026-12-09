import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { GitHubProvider } from "@/context/GithubContext";
import { publicShareOrigin } from "@/lib/onwrap-share";
import "./globals.css";

const inter=Inter({subsets:["latin"],variable:"--font-inter",display:"swap"});
const jetbrainsMono=JetBrains_Mono({subsets:["latin"],variable:"--font-jetbrains-mono",display:"swap"});
const origin=publicShareOrigin();
const title="onWrap | GitHub Year in Review";
const description="See your GitHub year at a glance: contributions, busiest month, longest streak and a shareable recap.";
const image={url:"/onwrap-social.jpg",width:1200,height:630,alt:"onWrap GitHub year in review, with a chromium and emerald contribution grid"};

export const metadata:Metadata={
 metadataBase:new URL(origin),
 title:{default:title,template:"%s | onWrap"},description,
 authors:[{name:"Victor Madu",url:"https://www.victormadu.com"}],
 alternates:{canonical:"/"},
 manifest:"/manifest.json",
 icons:{icon:[{url:"/favicon.ico",sizes:"any"},{url:"/favicon.svg",type:"image/svg+xml",sizes:"any"},{url:"/favicon-32x32.png",type:"image/png",sizes:"32x32"}],apple:[{url:"/apple-touch-icon.png",sizes:"180x180"}]},
 openGraph:{type:"website",locale:"en_GB",siteName:"onWrap",title,description,url:origin,images:[image]},
 twitter:{card:"summary_large_image",title,description,images:[image]},
};
export const viewport:Viewport={width:"device-width",initialScale:1,themeColor:"#0d1117",colorScheme:"dark"};
export default function RootLayout({children}:{children:ReactNode}){
 const jsonLd={"@context":"https://schema.org","@type":"WebApplication",name:"onWrap",description,url:origin,applicationCategory:"DeveloperApplication",operatingSystem:"Web",creator:{"@type":"Person",name:"Victor Madu",url:"https://www.victormadu.com"}};
 return <html lang="en" className={inter.variable}>
   <head><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,"\\u003c")}}/></head>
   <body className={jetbrainsMono.variable}><GitHubProvider>{children}</GitHubProvider></body>
 </html>;
}
