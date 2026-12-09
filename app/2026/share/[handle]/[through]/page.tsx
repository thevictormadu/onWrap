import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { lookupPublicRecap } from "@/lib/lookup-public-recap";
import { publicShareOrigin, recapSharePath } from "@/lib/onwrap-share";
import { activityStats, anonymousActivityNote, number, shortDate, voiceFacts } from "@/lib/recap2026";
import { voiceOptions } from "@/lib/recap-voice";
import { artUrl } from "../../../card-art";
import styles from "../../../recap.module.css";

export const dynamic="force-dynamic";
const getRecap=cache(lookupPublicRecap);
type Props={params:Promise<{handle:string; through:string}>};

export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {handle,through}=await params;
  const result=await getRecap(handle,through);
  if (!("recap" in result)) return {title:"Recap unavailable",robots:{index:false,follow:false},openGraph:{title:"onWrap 2026",description:"This recap is unavailable."}};
  const r=result.recap, path=recapSharePath(r.handle,r.through), origin=publicShareOrigin();
  const stats=activityStats(r.days);
  const title=`@${r.handle} on GitHub in ${r.year}`;
  const description=`${number(r.total)} contributions · ${number(stats.longest)}-day longest streak · through ${shortDate(r.through)} ${r.year} UTC${r.includesAnonymousPrivateActivity ? " · includes anonymised private activity" : ""}`;
  const image={url:new URL(path+"/preview.png",origin).href,width:1200,height:630,type:"image/png",alt:`GitHub recap card for @${r.handle}`};
  return {
    title,description,alternates:{canonical:new URL(path,origin).href},robots:{index:false,follow:true},
    openGraph:{type:"website",siteName:"onWrap",url:new URL(path,origin).href,title,description,images:[image]},
    twitter:{card:"summary_large_image",title,description,images:[image]},
  };
}

export default async function SharedRecap({params}:Props) {
 const {handle,through}=await params;
  const result=await getRecap(handle,through);
 const r="recap" in result ? result.recap : null;
 const voice=r ? voiceOptions(voiceFacts(r))[0] : undefined;
 return <div className={styles.shell}>
   <header className={styles.header}><Link href="/2026" className={styles.brand}>onWrap<span>.</span></Link><span className={styles.edition}>GitHub year in review</span></header>
   <main className={styles.main}>
     {r ? <article className={styles.final}>
       <div><div className={styles.kicker}>Shared recap</div>
       <h1>@{r.handle}</h1>
       <p>{number(r.total)} contributions through {shortDate(r.through)} {r.year} UTC.</p>
       {r.includesAnonymousPrivateActivity && <p className={styles.caption}>{anonymousActivityNote}</p>}
       {voice && <div className={styles.voiceNote}><h2>{voice.title}</h2><p>{voice.line}</p></div>}
       <div className={styles.actions}><Link href="/2026" className={styles.primary}>Make my recap</Link></div></div>
       {/* eslint-disable-next-line @next/next/no-img-element */}
       <img className={styles.preview} src={artUrl(r,voice)} alt={`@${r.handle}: ${number(r.total)} contributions in ${r.year}`} width={1080} height={1350}/>
     </article> : <section className={styles.chapter}><h1>Recap unavailable</h1><p className={styles.detail}>This public recap couldn’t be loaded. Check the link or try again later.</p><div className={styles.actions}><Link href="/2026" className={styles.primary}>Go to onWrap</Link></div></section>}
   </main>
   <footer className={styles.footer}><span>onWrap · 2026</span><span>Not affiliated with GitHub</span></footer>
 </div>;
}
