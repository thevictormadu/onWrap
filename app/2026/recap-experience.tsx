"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { activityStats, anonymousActivityNote, cleanHandle, EDITION, gridOffset, localNoteFacts, MONTHS, number, sampleRecap, shortDate, tileLevel, voiceFacts, type Recap } from "@/lib/recap2026";
import { readAvatarData } from "@/lib/recap-avatar";
import { recapSharePath } from "@/lib/onwrap-share";
import { localStatNotes, voiceOptions } from "@/lib/recap-voice";
import { artUrl, makePng } from "./card-art";
import { ThoughtNote } from "./thought-note";
import styles from "./recap.module.css";

type Step = "home" | "overview" | "story" | "streak" | "peak" | "card";
const demo = sampleRecap();
const accent = ["#21262d","#0e4429","#006d32","#26a641","#39d353"];
const lime = ["#21262d","#14532d","#238636","#3fb950","#7ee787"];

function Emblem() { return <span className={styles.emblem} aria-hidden="true"><i/><i/><i/></span>; }

function ButtonArrow({direction}: {direction: "diagonal" | "right" | "down"}) {
  const paths = {diagonal: "M4 12 12 4 M5 4h7v7", right: "M3 8h10 M9 4l4 4-4 4", down: "M8 3v10 M4 9l4 4 4-4"};
  return <svg className={styles.buttonArrow} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
    <path d={paths[direction]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

function Grid({recap, revealed}:{recap:Recap; revealed:boolean}) {
  const offset = gridOffset(recap);
  const futureSlots = 53*7;
  return <svg className={styles.grid} viewBox="0 0 636 90" role="img" aria-label={revealed ? "Daily contribution grid with busiest months highlighted" : "Daily contribution grid"}>
    {Array.from({length:futureSlots},(_,i) => {
      const d=recap.days[i-offset];
      const selected = !!d && revealed && recap.leaders.includes(Number(d.date.slice(5,7))-1);
      return <rect key={i} x={Math.floor(i/7)*12+1} y={(i%7)*12+4} width="9" height="9" rx="1.8"
        opacity={d ? 1 : .32} fill={(selected ? lime : accent)[tileLevel(d?.contributionCount ?? 0)]}
        className={styles.tile} style={{"--delay":`${Math.floor(i/7)*12}ms`} as CSSProperties}/>;
    })}
  </svg>;
}

function guessOptions(recap: Recap) {
  if (recap.leaders.length !== 1) return [];
  const end = Number(recap.through.slice(5,7))-1;
  if (end < 2) return [];
  const peak = recap.leaders[0];
  const options = [peak];
  for (const distance of [2,5,1,3,4]) {
    for (const m of [peak-distance,peak+distance]) {
      if (m >= 0 && m <= end && !options.includes(m)) options.push(m);
      if (options.length === 3) return options.sort((a,b)=>a-b);
    }
  }
  return [];
}

export default function RecapExperience({liveLookup}:{liveLookup:boolean}) {
  const [step,setStep] = useState<Step>("home");
  const [recap,setRecap] = useState<Recap | null>(null);
  const [input,setInput] = useState("");
  const [waiting,setWaiting] = useState(false);
  const [error,setError] = useState("");
  const [revealed,setRevealed] = useState(false);
  const [guess,setGuess] = useState<number | null>(null);
  const [saving,setSaving] = useState(false);
  const [exportText,setExportText] = useState("");
  const [manualLink,setManualLink] = useState("");
  const [portrait,setPortrait] = useState<{url:string; data:string}>();
  const avatarUrl=recap?.demo ? undefined : recap?.avatarUrl;
  const avatarData=avatarUrl && portrait?.url===avatarUrl ? portrait.data : null;
  useEffect(()=>{
    if (step!=="card" || !avatarUrl) return;
    const controller=new AbortController();
    const timer=window.setTimeout(()=>controller.abort(),3000);
    void readAvatarData(avatarUrl,controller.signal).then(data=>{
      window.clearTimeout(timer);
      if (data && !controller.signal.aborted) setPortrait({url:avatarUrl,data});
    });
    return ()=>{controller.abort();window.clearTimeout(timer);};
  },[step,avatarUrl]);
  const manualField=useRef<HTMLInputElement>(null);
  const shareDetails=useRef<HTMLDetailsElement>(null);
  const shareSummary=useRef<HTMLElement>(null);
  useEffect(()=>{if(manualLink){manualField.current?.focus();manualField.current?.select();}},[manualLink]);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLHeadingElement>(null);
  useEffect(() => { window.scrollTo(0,0); if (step !== "home") title.current?.focus({preventScroll:true}); },[step]);
  useEffect(() => { if (revealed) feedback.current?.focus(); },[revealed]);

  function start(next: Recap) {
    setRecap(next); setError(""); setGuess(null); setRevealed(false); setExportText(""); setManualLink(""); setStep("overview");
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (waiting) return;
    const username=cleanHandle(input);
    if (!username) { setError("Enter a GitHub username, like octocat."); return; }
    setWaiting(true); setError("");
    try {
      const res=await fetch("/api/recap-2026?" + new URLSearchParams({username}));
      const payload=await res.json();
      if (!res.ok) { setError(payload.error || "Couldn't load that profile. Try again."); return; }
      start(payload);
    } catch { setError("Couldn't reach onWrap. Try again or explore the example."); }
    finally { setWaiting(false); }
  }
  function reset() { setRecap(null); setRevealed(false); setGuess(null); setExportText(""); setManualLink(""); setError(""); setStep("home"); }
  function reveal(which:number|null) { setGuess(which); setRevealed(true); }

  function closeShareMenu() {
    if (shareDetails.current) shareDetails.current.open=false;
    shareSummary.current?.focus({preventScroll:true});
  }

  async function copyShareLink() {
    if (!recap || recap.demo) return;
    closeShareMenu();
    const url=new URL(recapSharePath(recap.handle,recap.through),window.location.origin).href;
    setManualLink("");setExportText("");
    try {
      await navigator.clipboard.writeText(url);
      setExportText("Link copied.");
    } catch {
      setManualLink(url);
      setExportText("Select and copy the link below.");
    }
  }

  async function download() {
    if (!recap || saving) return;
    closeShareMenu();
    setSaving(true); setExportText("");
    try {
      const png=await makePng(recap, voice, avatarData);
      const url=URL.createObjectURL(png);
      const link=document.createElement("a");
      link.href=url; link.download=`onwrap-${recap.handle}-${recap.year}.png`;
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),15000);
      setExportText("PNG ready.");
    } catch { setExportText("Couldn’t create the PNG. Try again."); }
    finally { setSaving(false); }
  }

  const options=recap ? guessOptions(recap) : [];
  const winners=recap?.leaders.map(i=>MONTHS[i]).join(" + ") ?? "";
  const stats=recap ? activityStats(recap.days) : null;
  const voice=recap && stats ? recap.voice ?? voiceOptions(voiceFacts(recap, stats))[0] : undefined;
  // Optional model copy overrides an individual line; missing notes still work offline.
  const notes={...(recap && stats ? localStatNotes(localNoteFacts(recap,stats)) : {}),...recap?.voice?.notes};
  const snapshot=recap?.source==="public-profile-snapshot";
  const sampleBadge=recap?.demo ? "EXAMPLE" : snapshot ? "PROFILE SNAPSHOT" : null;
  return <div className={styles.shell}>
    <header className={styles.header}>
      <button className={styles.brand} onClick={reset} aria-label="onWrap home"><Emblem/>onWrap<span>.</span></button>
      <div className={styles.edition}><i/> GitHub year in review</div>
    </header>

    <main className={styles.main}>
      {step==="home" && <section className={styles.home}>
        <div className={styles.intro}>
          <div className={styles.kicker}>2026 edition</div>
          <h1>Your 2026 on GitHub</h1>
          <p>See your busiest month, longest streak, and the day you did the most.</p>
          {liveLookup ? <form onSubmit={submit} noValidate>
            <label htmlFor="gh-handle">GitHub username</label>
            <div className={styles.inputGroup}>
              <span aria-hidden="true">@</span>
              <input id="gh-handle" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" maxLength={40} value={input} placeholder="your-handle" aria-describedby={error ? "lookup-error" : undefined} onChange={e=>setInput(e.target.value)}/>
            </div>
            {error && <div className={styles.error} id="lookup-error" role="alert">{error}</div>}
            <div className={styles.actions}>
              <button className={styles.primary} type="submit" disabled={waiting}>{waiting ? "Checking GitHub…" : "Get my recap"} <ButtonArrow direction="diagonal"/></button>
              <button className={styles.secondary} type="button" disabled={waiting} onClick={()=>start(demo)}>Try an example</button>
            </div>
          </form> : <div className={styles.actions}>
            <button className={styles.primary} type="button" onClick={()=>start(demo)}>Try an example</button>
          </div>}
          <div className={styles.caption}>{liveLookup ? "No sign-in needed. Uses your public GitHub graph, which may show anonymised private activity." : "The example is ready. Live GitHub lookup isn’t available yet."}</div>
        </div>
        <figure className={styles.coverGrid}>
          <div className={styles.coverArt}>
            <Image src="/onwrap-hero-grid.webp" width={1730} height={909} alt="Emerald and chrome glass contribution tiles reflected on a dark surface" unoptimized fetchPriority="high"/>
          </div>
        </figure>
      </section>}


      {step==="overview" && recap && stats && <section className={styles.chapter} key="overview">
        <div className={styles.kicker}>Overview <span>01 / 05</span></div>
        <h1 ref={title} tabIndex={-1}><strong>{number(recap.total)}</strong> contributions</h1>
        <div className={styles.context}>@{recap.handle} · {shortDate(recap.from)} to {shortDate(recap.through)} {recap.year}</div>
        <div className={styles.chart}><Grid recap={recap} revealed={false}/>
          <div className={styles.monthLabels} aria-hidden="true">{MONTHS.map(m=><span key={m}>{m.slice(0,3)}</span>)}</div>
        </div>
        <p className={styles.detail}>{number(stats.activeDays)} days with activity. {sampleBadge ? (recap.demo ? "Example data." : "From your public profile snapshot.") : ""}</p>
        {recap.includesAnonymousPrivateActivity && <p className={styles.caption}>{anonymousActivityNote}</p>}
        {notes?.overview && <ThoughtNote line={notes.overview}/>}
        <div className={styles.actions}><button className={styles.primary} onClick={()=>setStep("story")}>Next: busiest month <ButtonArrow direction="right"/></button></div>
      </section>}

      {step==="story" && recap && <section className={styles.story} key="story">
        <div className={styles.kicker}>Busiest month <span>02 / 05</span></div>
        <h1 ref={title} tabIndex={-1}>{recap.leaders.length ? "Which month was your busiest?" : "No activity on the graph"}</h1>
        <div className={styles.chart}>
          <Grid recap={recap} revealed={revealed}/>
          <div className={styles.monthLabels} aria-hidden="true">{MONTHS.map(m=><span key={m}>{m.slice(0,3)}</span>)}</div>
        </div>
        <div className={styles.question}>
          {!recap.leaders.length ? <><p>GitHub shows no visible contributions in this date range.</p><div className={styles.actions}><button className={styles.secondary} onClick={reset}>Try another username</button></div></>
          : !revealed ? <>
            <div className={styles.actions}>{options.map(m=><button key={m} className={styles.secondary} onClick={()=>reveal(m)}>{MONTHS[m]}</button>)}
              <button className={styles.primary} onClick={()=>reveal(null)}>{options.length ? "Show me" : "Reveal"} <ButtonArrow direction="down"/></button>
            </div></>
          : <div className={styles.reveal}>
            <h2 ref={feedback} tabIndex={-1}>{winners}</h2>
            <p>{guess!==null && recap.leaders.includes(guess) ? "You got it. " : ""}{number(recap.months[recap.leaders[0]])} contributions{recap.leaders.length>1 ? " each." : " that month."}</p>
            {notes?.month && <ThoughtNote line={notes.month}/>}
            <div className={styles.actions}><button className={styles.primary} onClick={()=>setStep("streak")}>Next: longest streak <ButtonArrow direction="diagonal"/></button></div>
          </div>}
        </div>
      </section>}


      {step==="streak" && recap && stats && <section className={styles.chapter} key="streak">
        <div className={styles.kicker}>Longest streak <span>03 / 05</span></div>
        <h1 ref={title} tabIndex={-1}><strong>{number(stats.longest)}</strong> {stats.longest===1 ? "day" : "days in a row"}</h1>
        <p className={styles.context}>{stats.bestStart===stats.bestEnd ? shortDate(stats.bestStart) : shortDate(stats.bestStart)+" to "+shortDate(stats.bestEnd)}</p>
        <div className={styles.strip} role="img" aria-label={`${stats.longest} consecutive days with contributions`} style={{"--strip":Math.min(14,stats.longest)} as CSSProperties}>
          {recap.days.filter(d=>d.date>=stats.bestStart && d.date<=stats.bestEnd).map((d,i)=><i key={d.date} style={{"--n":i,background:accent[tileLevel(d.contributionCount)]} as CSSProperties}/>)}
        </div>
        <p className={styles.detail}>The streak didn’t care how big the change was. It just wanted another square.</p>
        {notes?.streak && <ThoughtNote line={notes.streak}/>}
        <div className={styles.actions}><button className={styles.primary} onClick={()=>setStep("peak")}>Next: busiest day <ButtonArrow direction="right"/></button><button className={styles.secondary} onClick={()=>setStep("story")}>Back</button></div>
      </section>}

      {step==="peak" && recap && stats && <section className={styles.chapter} key="peak">
        <div className={styles.kicker}>Busiest day <span>04 / 05</span></div>
        <h1 ref={title} tabIndex={-1}><strong>{number(stats.highest)}</strong> contributions</h1>
        <p className={styles.context}>{shortDate(stats.peakDays[0].date)}{stats.peakDays.length>1 ? ` · tied across ${stats.peakDays.length} days` : ""}</p>
        <div className={styles.week} aria-label="Contribution counts around your busiest day">
          {recap.days.filter(d=>Math.abs(Date.parse(d.date)-Date.parse(stats.peakDays[0].date))<=3*86400000).map((d,i)=>
            <div key={d.date} className={styles.weekDay} data-peak={d.date===stats.peakDays[0].date}>
              <span>{number(d.contributionCount)}</span><i aria-hidden="true" style={{"--n":i,"--bar":`${Math.max(3,100*d.contributionCount/stats.highest)}%`} as CSSProperties}/>
              <span>{shortDate(d.date)}</span>
            </div>)}
        </div>
        {notes?.peak && <ThoughtNote line={notes.peak}/>}
        <div className={styles.actions}><button className={styles.primary} onClick={()=>setStep("card")}>See my share card <ButtonArrow direction="diagonal"/></button><button className={styles.secondary} onClick={()=>setStep("streak")}>Back</button></div>
      </section>}

      {step==="card" && recap && <section className={styles.final} key="card">
        <div>
          <div className={styles.kicker}>Share card <span>05 / 05</span></div>
          <h1 ref={title} tabIndex={-1}>Your year at a glance</h1>
          {voice && <ThoughtNote title={voice.title} line={voice.line}/>}
          <div className={styles.actions}>
            <details className={styles.shareDetails} ref={shareDetails} onKeyDown={event=>{
              if (event.key==="Escape" && event.currentTarget.open) {
                event.preventDefault();
                closeShareMenu();
              }
            }}>
              <summary className={styles.primary} ref={shareSummary}>Share
                <svg className={styles.shareChevron} width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
                  <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </summary>
              <div className={styles.shareOptions} aria-label="Share options">
                <button type="button" disabled={recap.demo} onClick={copyShareLink}>Copy link</button>
                <button type="button" disabled={saving} onClick={download}>{saving ? "Making image…" : "Download image"}</button>
                {recap.demo && <p>Enter a GitHub username to get a share link.</p>}
              </div>
            </details>
            <button className={styles.secondary} onClick={()=>setStep("peak")}>Back to recap</button>
          </div>
          <div className={styles.exportStatus} role="status">{exportText}</div>
          {manualLink && <input className={styles.manualLink} ref={manualField} aria-label="Share link" readOnly value={manualLink}/>}
        </div>
        {/* Fixed-format, self-contained artwork; identical to the downloaded composition. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.preview} src={artUrl(recap, voice, avatarData)} alt={`onWrap ${recap.year} card for @${recap.handle}: ${number(recap.total)} visible contributions. Busiest: ${winners}.`} width={1080} height={1350}/>
      </section>}
    </main>
    <footer className={styles.footer}><span>onWrap · {EDITION}</span></footer>
  </div>;
}
