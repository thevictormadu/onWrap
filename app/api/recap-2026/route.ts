import { NextResponse } from "next/server";
import { voiceDetails, voiceFacts } from "@/lib/recap2026";
import { lookupPublicRecap } from "@/lib/lookup-public-recap";
import { voiceOptions } from "@/lib/recap-voice";
import { writeVoice } from "@/lib/openrouter-recap-voice";

export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
export async function GET(request:Request) {
  const result=await lookupPublicRecap(new URL(request.url).searchParams.get("username"));
  if (!("recap" in result)) return NextResponse.json({error:result.error},{status:result.status,headers});
  const {recap}=result;
  // Local opt-in only. Production remains deterministic until the feature is approved for release.
  if (process.env.NODE_ENV==="development" && process.env.ONWRAP_AI_PREVIEW==="1") {
    const key=process.env.OPENROUTER_API_KEY?.trim(), model=process.env.ONWRAP_OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini";
    if (key && model) {
      const facts=voiceFacts(recap);
      recap.voice=await writeVoice(facts,voiceOptions(facts)[0],{key,model,details:voiceDetails(recap)});
    }
  }
  return NextResponse.json(recap,{headers});
}
