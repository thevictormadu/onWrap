import type { VoiceFacts, Voice, StatNotes, StatChapter } from "./recap-voice";
const STAT_CHAPTERS = ["overview", "month", "streak", "peak"] as const satisfies readonly StatChapter[];

type Options = { key: string; model: string; request?: typeof fetch; details?: Record<StatChapter,string> };

/** Let a model choose an approved line, never write metrics or pass through its text. */
export async function chooseVoice(facts: VoiceFacts, choices: Voice[], options?: Options): Promise<Voice | undefined> {
  const fallback = choices[0];
  if (!fallback || choices.length < 2 || !options) return fallback;
  try {
    const request=options.request ?? fetch;
    const response=await request("https://openrouter.ai/api/v1/chat/completions", {
      method:"POST",
      cache:"no-store",
      signal:AbortSignal.timeout(1500),
      headers:{Authorization:`Bearer ${options.key}`,"Content-Type":"application/json"},
      body:JSON.stringify({
        model:options.model,
        temperature:0,
        max_tokens:40,
        provider:{zdr:true,data_collection:"deny",require_parameters:true},
        messages:[
          {role:"system",content:"Pick the best dry, affectionate joke for this GitHub year recap. Prioritize the most distinctive verified fact. The text is already approved: don't rewrite it. Output the zero-based choice only."},
          {role:"user",content:JSON.stringify({facts,choices:choices.map(({title,line},index)=>({index,title,line}))})},
        ],
        response_format:{type:"json_schema",json_schema:{name:"recap_voice_choice",strict:true,schema:{
          type:"object",properties:{choice:{type:"integer"}},required:["choice"],additionalProperties:false,
        }}},
      }),
    });
    if (!response.ok) return fallback;
    const result=await response.json();
    const raw=result?.choices?.[0]?.message?.content;
    if (typeof raw!=="string" || raw.length>128) return fallback;
    const parsed=JSON.parse(raw);
    const index=parsed?.choice;
    return Number.isInteger(index) && index>=0 && index<choices.length ? choices[index] : fallback;
  } catch { return fallback; }
}

type Angle = "month" | "streak" | "active";
const MONTH = /^(January|February|March|April|May|June|July|August|September|October|November|December)$/;

function groundedOpeners(facts: VoiceFacts): Partial<Record<Angle, string>> {
  const openers: Partial<Record<Angle, string>> = {};
  if (facts.busiestMonth && MONTH.test(facts.busiestMonth) && facts.busiestMonthTotal > 0) {
    const share = facts.busiestMonthTotal / facts.total;
    openers.month = share >= .185 && share < .2
      ? `${facts.busiestMonth} accounted for nearly a fifth of your contributions.`
      : `${facts.busiestMonth} was your busiest month, with ${facts.busiestMonthTotal} contributions.`;
  }
  if (facts.longestStreak >= 3) openers.streak = `You contributed ${facts.longestStreak} days in a row.`;
  if (facts.activeDays >= 3) openers.active = `You contributed on ${facts.activeDays} days.`;
  return openers;
}

function plainCopy(value: unknown, limit: number) {
  if (typeof value !== "string") return null;
  const line = value.trim();
  // Keep model text to prose: the verified opener already contains all metrics.
  if (!line || line.length > limit || !/^[A-Za-zÀ-ÖØ-öø-ÿ '’.,!?;:–-]+$/.test(line)) return null;
  if (/(?:https?|www|\.com|\.net)\b/i.test(line)) return null;
  if (/\b(?:percent|percentage|hundred|thousand|million|billion|hours?|minutes?|lazy|stupid|idiot|worthless)\b/i.test(line)) return null;
  return line;
}

/** The model writes fresh copy; code supplies and renders the factual sentence. */
export async function writeVoice(facts: VoiceFacts, fallback: Voice | undefined, options?: Options): Promise<Voice | undefined> {
  if (!options || !fallback || facts.total < 5) return fallback;
  const openers = groundedOpeners(facts);
  const angles = Object.keys(openers) as Angle[];
  if (!angles.length) return fallback;
  try {
    const withNotes=!!options.details;
    const notesSchema={type:"object",properties:Object.fromEntries(STAT_CHAPTERS.map(chapter=>[chapter,{type:"string"}])),required:[...STAT_CHAPTERS],additionalProperties:false};
    const response=await (options.request ?? fetch)("https://openrouter.ai/api/v1/chat/completions", {
      method:"POST",
      cache:"no-store",
      signal:AbortSignal.timeout(5500),
      headers:{Authorization:`Bearer ${options.key}`,"Content-Type":"application/json"},
      body:JSON.stringify({
        model:options.model,
        temperature:.8,
        max_tokens:withNotes ? 330 : 125,
        provider:{zdr:true,data_collection:"deny",require_parameters:true},
        messages:[
          {role:"system",content:"Write an original, dry GitHub yearbook line in natural English. Choose one of the supplied fact angles. Our app prints the verified opener before your punchline. Write a personal nickname of two to five words and exactly one dry punchline of no more than sixteen words, reacting to that specific opener. Sound like a colleague gently taking the mick, not a brand. Tease the calendar or the contribution pattern, never the person's ability. Don't repeat the opener, use digits or add factual claims about repos, code quality, job performance, sleep or personal life. No corporate pep talk, meme slang, emojis, or generic phrases like built different. For the month angle, imagine the calendar has been called into a project retrospective and one month is quietly carrying the rest. Let that premise imply the joke. For tone only: 'July carried the group project. The other months put their names on it.' Do not repeat that example or use the phrase group project. No praise, rhetorical questions, exclamation marks, seasons, training or sports metaphors. Avoid April Specialist, asked to comment, standing appointment, and missed the memo; those are already in the local version." + (withNotes ? " Also write a distinct note for each individual slide, using its own fact only. Each note must be under fourteen words and one sentence, plain English and typographically quiet. Do not restate the figures or title. Make the month sound like a teammate, the streak like a calendar refusing to take a break, and the busiest day like an outlier; for the overview focus on showing up consistently versus a single sprint. Do not put calendar dates or weekday names in the notes, and do not call this a full year. Avoid abstract report language like primary driver, specific period, and statistical outlier. Use irony sparingly, no cheering, no claims about the person's life, no exclamation marks. Vary sentence openings. The four notes must make sense on their own." : "")},
          {role:"user",content:JSON.stringify({verifiedOpeners:openers,...(withNotes ? { slideFacts:options.details } : {})})},
        ],
        response_format:{type:"json_schema",json_schema:{name:"recap_authored_voice",strict:true,schema:{
          type:"object",properties:{angle:{type:"string",enum:angles},title:{type:"string"},punchline:{type:"string"},...(withNotes ? {notes:notesSchema} : {})},required:["angle","title","punchline",...(withNotes ? ["notes"] : [])],additionalProperties:false,
        }}},
      }),
    });
    if (!response.ok) return fallback;
    const result=await response.json();
    const raw=result?.choices?.[0]?.message?.content;
    if (typeof raw!=="string" || raw.length>(withNotes ? 1100 : 450)) return fallback;
    const parsed=JSON.parse(raw);
    const title=plainCopy(parsed?.title,45), punchline=plainCopy(parsed?.punchline,115);
    const written=angles.includes(parsed?.angle) && title && punchline && title.split(/\s+/).length<=5 && punchline.split(/\s+/).length<=16 &&
      !/april specialist|asked to comment|standing appointment|missed the memo|built different|looks like|i hope|marathon|flowers/i.test(title+" "+punchline)
      ? {title,line:`${openers[parsed.angle as Angle]} ${punchline}`} : fallback;
    const notes: StatNotes={};
    const seen=new Set<string>();
    if (withNotes) for (const chapter of STAT_CHAPTERS) {
      const draft=parsed?.notes?.[chapter];
      const line=plainCopy(typeof draft==="string" ? draft.replace(/\bcommits\b/gi,"contributions") : draft,105);
      if (!line || line.split(/\s+/).length>14 || /[!?]/.test(line)) continue;
      // The chart owns calendar labels; don't let generated prose guess dates or weekdays.
      if (/\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|yesterday|tomorrow)\b|\b(?:whole|entire|full) (?:calendar )?year\b|primary driver|statistical outlier/i.test(line)) continue;
      const normalized=line.toLowerCase().replace(/[^a-z]/g,"");
      if (seen.has(normalized)) continue;
      seen.add(normalized);
      notes[chapter]=line;
    }
    return Object.keys(notes).length ? {...written,notes} : written;
  } catch { return fallback; }
}
