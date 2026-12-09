import type { Day } from "./recap2026";

const DAY_MS = 86_400_000;

/** Parse only the anonymous contribution-grid dates and their count tooltips. Fail closed if markup changes. */
export function parsePublicCalendar(html: string, from: string, through: string): Day[] | null {
  const dates = new Map<string, string>();
  const counts = new Map<string, number>();
  const attribute = (tag: string, name: string) =>
    new RegExp('(?:^|\\s)' + name + '="([^"]*)"').exec(tag)?.[1];

  for (const match of html.matchAll(/<td\b[^>]*>/gi)) {
    const id = attribute(match[0], "id");
    const date = attribute(match[0], "data-date");
    if (id?.startsWith("contribution-day-component-") && date && date >= from && date <= through) {
      dates.set(id, date);
    }
  }
  for (const match of html.matchAll(/(<tool-tip\b[^>]*>)\s*(No|[\d,]+) contributions? on [^<]+<\/tool-tip>/gi)) {
    const id = attribute(match[1], "for");
    if (!id || !dates.has(id)) continue;
    const count = match[2].toLowerCase() === "no" ? 0 : Number(match[2].replaceAll(",", ""));
    if (!Number.isSafeInteger(count) || count < 0 || counts.has(id)) return null;
    counts.set(id, count);
  }
  const calendar = new Map<string, number>();
  for (const [id, date] of dates) {
    const count = counts.get(id);
    if (count === undefined || calendar.has(date)) return null;
    calendar.set(date, count);
  }
  const days: Day[] = [];
  for (let ms = Date.parse(from); ms <= Date.parse(through); ms += DAY_MS) {
    const date = new Date(ms).toISOString().slice(0,10);
    const contributionCount = calendar.get(date);
    if (contributionCount === undefined) return null;
    days.push({date, contributionCount});
  }
  return days.length ? days : null;
}

export async function getSignedOutCalendar(handle: string, from: string, through: string): Promise<Day[] | null> {
  const url = new URL("/users/"+encodeURIComponent(handle)+"/contributions", "https://github.com");
  url.searchParams.set("from", from);
  url.searchParams.set("to", through);
  const response = await fetch(url, {
    headers: {Accept:"text/html", "Accept-Language":"en-US"},
    credentials:"omit", redirect:"error", cache:"no-store", signal:AbortSignal.timeout(6500),
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) return null;
  return parsePublicCalendar(await response.text(), from, through);
}
