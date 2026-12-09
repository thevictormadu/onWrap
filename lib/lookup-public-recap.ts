import {buildPublicGraphRecap,cleanHandle,windowFor,type Day,type Recap} from "@/lib/recap2026";
import {publicAvatarUrl} from "@/lib/recap-avatar";
import {validateShareDate} from "@/lib/onwrap-share";
import {getSignedOutCalendar} from "@/lib/public-github-calendar";

type Lookup = { recap:Recap } | { error:string; status:number };
function problem(error:string,status:number): Lookup { return {error,status}; }
const query = `query OnWrap2026($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    avatarUrl(size: 96)
    contributionsCollection(from: $from, to: $to) {
      restrictedContributionsCount
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

function isLimit(errors: {type?: string; message?: string}[]) {
  return errors.some((error) => error.type === "RATE_LIMITED" || /rate limit/i.test(error.message ?? ""));
}

export async function lookupPublicRecap(login: unknown, cutoff?: string): Promise<Lookup> {
  const handle=cleanHandle(login);
  if (!handle) return problem("Enter a GitHub username, like octocat.",400);
  const window=windowFor();
  if (!window.ready) return problem("The 2026 recap isn't available yet.",422);
  const from=window.from;
  const through=cutoff===undefined ? window.through : validateShareDate(cutoff,window.through);
  if (!through) return problem("This recap date isn't available.",404);
  const token = process.env.ONWRAP_PUBLIC_GITHUB_TOKEN?.trim();
  if (!token) return problem("Live lookup isn't configured in this preview. You can still try the example.", 503);
  const until = new Date(Date.parse(through) + 86_400_000 - 1).toISOString();
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type":"application/json" },
      body: JSON.stringify({query, variables:{login:handle, from:from+"T00:00:00Z", to:until}}),
      cache: "no-store",
      signal: AbortSignal.timeout(9000),
    });
    if (response.status === 429 || (response.status === 403 && (response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after")))) {
      return problem("GitHub is limiting requests right now. Try again in a few minutes.", 429);
    }
    if (!response.ok) return problem("Live lookup is temporarily unavailable. Try the example or come back later.", 503);
    const payload = await response.json();
    const errors = Array.isArray(payload.errors) ? payload.errors : [];
    if (isLimit(errors)) return problem("GitHub is limiting requests right now. Try again in a few minutes.", 429);
    if (errors.length && errors.every((error: {type?: string; path?: string[]}) => error.type === "NOT_FOUND" && error.path?.[0] === "user")) {
      return problem("GitHub couldn't find that profile. Check the spelling and try again.", 404);
    }
    if (errors.length) return problem("GitHub returned incomplete data. Try again in a moment.", 502);
    if (payload.data?.user === null) return problem("GitHub couldn't find that profile. Check the spelling and try again.", 404);
    const user = payload.data?.user;
    const canonical = cleanHandle(user?.login);
    const collection = user?.contributionsCollection;
    const weeks = collection?.contributionCalendar?.weeks;
    if (!canonical || !Number.isSafeInteger(collection?.restrictedContributionsCount) || collection.restrictedContributionsCount < 0 || !Array.isArray(weeks)) {
      return problem("GitHub returned incomplete data. Try again in a moment.", 502);
    }
    const avatarUrl=publicAvatarUrl(user?.avatarUrl);
    const build=(days: Day[])=>({...buildPublicGraphRecap(canonical,from,through,days,collection.restrictedContributionsCount), ...(avatarUrl ? {avatarUrl} : {})});
    if (collection.restrictedContributionsCount > 0) {
      // GitHub flags anonymised activity in GraphQL without necessarily adding it to each day.
      // Use the same signed-out graph a visitor sees rather than guessing where to add it.
      const publicDays = await getSignedOutCalendar(canonical, from, through);
      if (!publicDays) return problem("GitHub’s public contribution graph couldn’t be loaded. Try again in a moment.", 503);
      return {recap:build(publicDays)};
    }
    const days: Day[] = [];
    for (const week of weeks) {
      if (!Array.isArray(week?.contributionDays)) return problem("GitHub returned incomplete data. Try again in a moment.", 502);
      for (const day of week.contributionDays) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day?.date ?? "") || !Number.isSafeInteger(day.contributionCount) || day.contributionCount < 0) {
          return problem("GitHub returned incomplete data. Try again in a moment.", 502);
        }
        days.push({date: day.date, contributionCount: day.contributionCount});
      }
    }
    if (!days.some(day => day.date >= from && day.date <= through)) return problem("GitHub didn't return the requested calendar. Try again later.", 502);
    return {recap:build(days)};
  } catch { return problem("GitHub didn't respond in time. Try again or explore the example.",503); }
}
