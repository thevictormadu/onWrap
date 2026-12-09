import type { Voice, VoiceFacts, StatChapter } from "./recap-voice";
export const EDITION = 2026;
const DAY = 86_400_000;
export const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"] as const;
export type Day = { date: string; contributionCount: number };
export type Recap = { year: number; handle: string; from: string; through: string; total: number; days: Day[]; months: number[]; leaders: number[]; demo: boolean; avatarUrl?: string; source?: "public-profile-snapshot"; includesAnonymousPrivateActivity?: boolean; voice?: Voice };
const iso = (millis: number) => new Date(millis).toISOString().slice(0, 10);

export function windowFor(now = new Date()) {
  const start = Date.UTC(EDITION, 0, 1);
  const end = Math.min(Date.UTC(EDITION, 11, 31), Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - DAY);
  return { from: iso(start), through: iso(end), ready: start <= end };
}

export function cleanHandle(value: unknown) {
  if (typeof value !== "string") return null;
  const handle = value.trim().replace(/^@/, "");
  return /^(?=.{1,39}$)[a-z\d]+(?:-[a-z\d]+)*$/i.test(handle) ? handle : null;
}

export function buildRecap(handle: string, from: string, through: string, input: Day[], demo = false): Recap {
  const counts = new Map(input.map(({date, contributionCount}) => [date, contributionCount]));
  const days: Day[] = [];
  const months = Array<number>(12).fill(0);
  for (let ms = Date.parse(from); ms <= Date.parse(through); ms += DAY) {
    const date = iso(ms);
    const contributionCount = counts.get(date) ?? 0;
    days.push({date, contributionCount});
    months[Number(date.slice(5, 7)) - 1] += contributionCount;
  }
  const top = Math.max(...months);
  const leaders = top ? months.flatMap((count, index) => count === top ? [index] : []) : [];
  return { year: EDITION, handle, from, through, days, months, leaders, total: months.reduce((sum, n) => sum + n, 0), demo };
}

export const anonymousActivityNote = "Includes anonymised private activity shown on GitHub’s public contribution graph.";

export function buildPublicGraphRecap(handle: string, from: string, through: string, days: Day[], restrictedCount: number): Recap {
  return {
    ...buildRecap(handle, from, through, days),
    // This is a source label only; the aggregate is already represented in GitHub's calendar.
    includesAnonymousPrivateActivity: restrictedCount > 0,
  };
}

export function sampleRecap(): Recap {
  const from = "2026-01-01", through = "2026-11-30";
  const counts: Day[] = [];
  for (let t = Date.parse(from), i = 0; t <= Date.parse(through); t += DAY, i++) {
    const date = iso(t);
    const month = Number(date.slice(5, 7));
    const signal = (i * 67 + (i % 11) * 17) % 23;
    counts.push({ date, contributionCount: signal < 8 ? 0 : Math.floor(signal / 5) + (month === 10 ? 4 : 0) });
  }
  return buildRecap("demo-dev", from, through, counts, true);
}

export const number = (n: number) => new Intl.NumberFormat("en-GB").format(n);
export const shortDate = (date: string) => new Intl.DateTimeFormat("en-GB", {day:"numeric", month:"short", timeZone:"UTC"}).format(new Date(date));
export function tileLevel(n: number) { return n <= 0 ? 0 : n <= 2 ? 1 : n <= 4 ? 2 : n <= 7 ? 3 : 4; }
export function gridOffset(recap: Recap) { return (new Date(recap.from).getUTCDay() + 6) % 7; }

export function activityStats(days: Day[]) {
  let longest = 0, run = 0, activeDays = 0, highest = 0, previous = "", start = "", bestStart = "", bestEnd = "";
  const peakDays: Day[] = [];
  for (const day of days) {
    if (!day.contributionCount) { run = 0; previous = day.date; continue; }
    activeDays++;
    if (!run || Date.parse(day.date) - Date.parse(previous) !== DAY) { run = 0; start = day.date; }
    run++;
    if (run > longest) { longest = run; bestStart = start; bestEnd = day.date; }
    previous = day.date;
    if (day.contributionCount > highest) { highest = day.contributionCount; peakDays.length = 0; }
    if (day.contributionCount === highest) peakDays.push(day);
  }
  return {longest, activeDays, bestStart, bestEnd, peakDays, highest};
}

export function voiceFacts(recap: Recap, stats = activityStats(recap.days)): VoiceFacts {
  const month = recap.leaders.length === 1 ? recap.leaders[0] : undefined;
  return {
    total: recap.total, busiestMonth: month === undefined ? null : MONTHS[month],
    busiestMonthTotal: month === undefined ? 0 : recap.months[month],
    longestStreak: stats.longest, activeDays: stats.activeDays,
  };
}

/** Only aggregate facts are sent to the copywriter. No handle or repository data. */
export function voiceDetails(recap: Recap): Record<StatChapter, string> {
  const stats = activityStats(recap.days);
  const activeCounts = recap.days.map(day=>day.contributionCount).filter(n=>n>0).sort((a,b)=>a-b);
  const n = activeCounts.length;
  const median = n ? (activeCounts[Math.floor((n-1)/2)] + activeCounts[Math.floor(n/2)])/2 : 0;
  const monthText = recap.leaders.map(i=>MONTHS[i]).join(" and ");
  return {
    overview: `${recap.total} contributions across ${stats.activeDays} active days in ${recap.days.length} calendar days`,
    month: recap.leaders.length ? `${monthText}: ${recap.months[recap.leaders[0]]} contributions ${recap.leaders.length>1 ? "each, joint busiest" : "in the busiest month"}` : "No busiest month",
    streak: stats.longest ? `${stats.longest} consecutive days${stats.bestStart.slice(5,7)!==stats.bestEnd.slice(5,7) ? ", spanning a month boundary" : ""}` : "No streak",
    peak: stats.highest ? `${stats.highest} contributions on the busiest day; median active day ${median} contributions` : "No busiest day",
  };
}

export function localNoteFacts(recap: Recap, stats = activityStats(recap.days)) {
  const counts=recap.days.map(day=>day.contributionCount).filter(n=>n>0).sort((a,b)=>a-b);
  const n=counts.length;
  return {
    total:recap.total,activeDays:stats.activeDays,calendarDays:recap.days.length,
    leaders:recap.leaders.length,busiestMonthTotal:recap.leaders.length ? recap.months[recap.leaders[0]] : 0,
    longestStreak:stats.longest,busiestDay:stats.highest,peakDayCount:stats.peakDays.length,
    medianActiveDay:n ? (counts[Math.floor((n-1)/2)]+counts[Math.floor(n/2)])/2 : 0,
  };
}
