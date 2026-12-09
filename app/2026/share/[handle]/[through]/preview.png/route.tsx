import { ImageResponse } from "next/og";
import { lookupPublicRecap } from "@/lib/lookup-public-recap";
import { activityStats, MONTHS, number, shortDate, tileLevel } from "@/lib/recap2026";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const green=["#21262d","#0e4429","#006d32","#26a641","#39d353"];
export async function GET(_request:Request,{params}:{params:Promise<{handle:string;through:string}>}) {
 const {handle,through}=await params;
 const result=await lookupPublicRecap(handle,through);
 if (!("recap" in result)) return new Response("Recap image unavailable.",{status:result.status,headers:{"Cache-Control":"no-store"}});
 const r=result.recap, stats=activityStats(r.days);
 const busiest=r.leaders.length===1 ? MONTHS[r.leaders[0]] : r.leaders.length>1 ? "Tied months" : "No activity";
 const cells=r.days.slice(-154);
 return new ImageResponse(<div style={{display:"flex",flexDirection:"column",width:1200,height:630,background:"#0d1117",color:"#f0f6fc",padding:"47px 58px",fontFamily:"sans-serif"}}>
   <div style={{display:"flex",justifyContent:"space-between",fontSize:28, paddingBottom:18,borderBottom:"2px solid #30363d"}}>
      <div style={{display:"flex",fontWeight:700}}>onWrap<span style={{color:"#7ee787"}}>.</span></div><span style={{color:"#a8b3bf"}}>GitHub year in review · {r.year}</span>
   </div>
   <div style={{display:"flex",flex:1,alignItems:"center",justifyContent:"space-between",gap:35}}>
     <div style={{display:"flex",flexDirection:"column",maxWidth:610}}>
       <div style={{display:"flex",color:"#a8b3bf",fontSize:26,wordBreak:"break-all"}}>@{r.handle}</div>
       <div style={{display:"flex",color:"#7ee787",fontSize:126,fontWeight:700,lineHeight:1,letterSpacing:"-6px"}}>{number(r.total)}</div>
       <div style={{display:"flex",fontSize:38}}>contributions</div>
       {r.includesAnonymousPrivateActivity && <div style={{display:"flex",fontSize:19,color:"#a8b3bf",marginTop:7}}>Public graph · includes anonymised private activity</div>}
     </div>
     <div style={{display:"flex",width:396,flexWrap:"wrap",justifyContent:"flex-start",gap:4}}>
       {cells.map(day=><div key={day.date} style={{width:14,height:14,borderRadius:2,background:green[tileLevel(day.contributionCount)]}}/>)}
     </div>
   </div>
   <div style={{display:"flex",justifyContent:"space-between",borderTop:"2px solid #30363d",paddingTop:20}}>
     <div style={{display:"flex",flexDirection:"column",gap:4}}><span style={{color:"#a8b3bf",fontSize:23}}>Busiest month</span><span style={{fontSize:32,fontWeight:700}}>{busiest}</span></div>
     <div style={{display:"flex",flexDirection:"column",gap:4}}><span style={{color:"#a8b3bf",fontSize:23}}>Longest streak</span><span style={{fontSize:32,fontWeight:700}}>{stats.longest} days</span></div>
     <div style={{display:"flex",flexDirection:"column",gap:4}}><span style={{color:"#a8b3bf",fontSize:23}}>Through (UTC)</span><span style={{fontSize:32,fontWeight:700}}>{shortDate(r.through)} {r.year}</span></div>
   </div>
 </div>,{width:1200,height:630,headers:{"Cache-Control":"public, max-age=300, s-maxage=3600"}});
}
