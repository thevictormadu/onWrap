import { activityStats, gridOffset, MONTHS, number, shortDate, tileLevel, type Recap } from "@/lib/recap2026";

import type { Voice } from "@/lib/recap-voice";

const escapeXml = (s: string) => s.replace(/[<>&"'\u0000-\u001f]/g, (c) => ({ "<":"&lt;", ">":"&gt;", "&":"&amp;", '"':"&quot;", "'":"&apos;" }[c] ?? ""));
const ink = ["#21262d","#0e4429","#006d32","#26a641","#39d353"];

export function cardArt(recap: Recap, voice?: Voice, avatarData?: string | null) {
  const portrait=avatarData && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(avatarData) ? avatarData : null;
  const offset=gridOffset(recap);
  const peak=recap.leaders[0];
  const stats=activityStats(recap.days);
  const cells=recap.days.map((day,i)=>{
    const index=i+offset, x=72+Math.floor(index/7)*17.7, y=472+(index%7)*21;
    return `<rect x="${x}" y="${y}" width="13" height="15" rx="2" fill="${ink[tileLevel(day.contributionCount)]}"/>`;
  }).join("");
  const bars=MONTHS.map((name,i)=>{
    const x=73+i*78; const value=recap.months[i];
    const height=peak===undefined ? 0 : Math.round(143*value/recap.months[peak]);
    return `<rect x="${x}" y="${815-height}" width="49" height="${Math.max(height,2)}" rx="3" fill="${recap.leaders.includes(i) ? "#7ee787" : "#285238"}"/>
    <text x="${x+24}" y="853" text-anchor="middle" fill="#a8b3bf" font-size="20">${name.slice(0,3)}</text>`;
  }).join("");
  const foot=recap.demo ? "Example data" : recap.source === "public-profile-snapshot" ? "Snapshot of your public GitHub profile" : recap.includesAnonymousPrivateActivity ? "Public GitHub graph · includes anonymised private activity" : "Public contribution data from GitHub";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
<rect width="1080" height="1350" fill="#0d1117"/>
<g font-family="Arial,sans-serif">
 <text x="72" y="90" fill="#f0f6fc" font-weight="700" font-size="33">onWrap<tspan fill="#7ee787">.</tspan></text>
 <text x="1008" y="89" text-anchor="end" fill="#c1ccd7" font-size="23">${escapeXml(voice?.title ?? "GitHub year in review")}</text>
 <path d="M72 116h936M72 625h936M72 911h936M72 1188h936" stroke="#30363d" stroke-width="2"/>
 ${portrait ? `<defs><clipPath id="profile-avatar"><circle cx="99" cy="170" r="27"/></clipPath></defs>
 <image x="72" y="143" width="54" height="54" href="${portrait}" preserveAspectRatio="xMidYMid slice" clip-path="url(#profile-avatar)"/>
 <circle cx="99" cy="170" r="27" fill="none" stroke="#36463f" stroke-width="2"/>` : ""}
 <text x="${portrait ? 142 : 72}" y="181" fill="#a8b3bf" font-size="31">@${escapeXml(recap.handle)}</text>
 <text x="1008" y="181" text-anchor="end" fill="#a8b3bf" font-size="24">${recap.year}</text>
 <text x="64" y="374" fill="#7ee787" font-weight="700" font-size="185" letter-spacing="-10">${number(recap.total)}</text>
 <text x="73" y="425" fill="#e6edf3" font-size="37">contributions</text>
 ${cells}
 <text x="73" y="669" fill="#e6edf3" font-size="24">Activity by month</text>
 ${bars}
 <text x="73" y="964" fill="#a8b3bf" font-size="25">Busiest month</text>
 <text x="421" y="964" fill="#a8b3bf" font-size="25">Longest streak</text>
 <text x="755" y="964" fill="#a8b3bf" font-size="25">Best day</text>
 <text x="72" y="1036" fill="#f0f6fc" font-weight="700" font-size="49">${peak===undefined ? "None" : recap.leaders.length>1 ? "Tied" : MONTHS[peak]}</text>
 <text x="420" y="1036" fill="#f0f6fc" font-weight="700" font-size="49">${stats.longest} ${stats.longest===1 ? "day" : "days"}</text>
 <text x="754" y="1036" fill="#f0f6fc" font-weight="700" font-size="49">${stats.peakDays.length ? shortDate(stats.peakDays[0].date) : "None"}</text>
 <text x="73" y="1078" fill="#a8b3bf" font-size="23">${peak===undefined ? "" : number(recap.months[peak])+" contributions"}</text>
 <text x="421" y="1078" fill="#a8b3bf" font-size="23">${stats.activeDays} active days total</text>
 <text x="755" y="1078" fill="#a8b3bf" font-size="23">${number(stats.highest)} contributions</text>
 <text x="73" y="1238" fill="#d1dae3" font-size="25">${shortDate(recap.from)} to ${shortDate(recap.through)} ${recap.year} UTC</text>
 <text x="73" y="1280" fill="#a8b3bf" font-size="22">${foot}</text>
</g></svg>`;
}

export const artUrl = (recap: Recap, voice?: Voice, avatarData?: string | null) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(cardArt(recap, voice, avatarData));

export async function makePng(recap: Recap, voice?: Voice, avatarData?: string | null) {
  const img = new Image();
  const ready = new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Card image failed"));
  });
  img.src = artUrl(recap, voice, avatarData);
  await ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image export unavailable");
  context.drawImage(img, 0, 0);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG export failed")), "image/png"));
}
