import test from "node:test";
import assert from "node:assert/strict";
import {voiceOptions,localStatNotes} from "../lib/recap-voice.ts";
import {chooseVoice,writeVoice} from "../lib/openrouter-recap-voice.ts";

const facts={total:1756,busiestMonth:"April",busiestMonthTotal:346,longestStreak:33,activeDays:262};
const choices=voiceOptions(facts);

test("the line matches the actual month and ratio",()=>{
  assert.equal(choices[0].title,"The April Specialist");
  assert.match(choices[0].line,/nearly a fifth/);
  assert.equal(voiceOptions({...facts,total:0}).length,0);
  assert.equal(voiceOptions({total:3,busiestMonth:"June",busiestMonthTotal:3,longestStreak:1,activeDays:2})[0].title,"The Limited Edition");
});
test("no credential means no model request",async()=>{
  assert.deepEqual(await chooseVoice(facts,choices),choices[0]);
});
test("model can select but cannot inject its own copy",async()=>{
  let posted;
  const opts={key:"mock-key",model:"mock-model",request:async (_url,request)=>{posted=JSON.parse(request.body);return Response.json({choices:[{message:{content:'{"choice":2,"line":"invented text"}'}}]});}};
  const result=await chooseVoice(facts,choices,opts);
  assert.deepEqual(result,choices[2]);
  assert.equal(posted.provider.zdr,true);
  assert.equal(posted.provider.data_collection,"deny");
  assert.deepEqual(Object.keys(JSON.parse(posted.messages[1].content).facts).sort(),Object.keys(facts).sort());
});
test("invalid selection, unavailable provider and timeout use fallback",async()=>{
  for(const request of [async()=>Response.json({choices:[{message:{content:'{"choice":30}'}}]}),async()=>new Response("",{status:503}),async()=>{throw Error("timeout");}]){
    assert.deepEqual(await chooseVoice(facts,choices,{key:"mock-key",model:"mock-model",request}),choices[0]);
  }
});

test("model writes a new line but the printed fact comes from the app",async()=>{
  let posted;
  const request=async (_url,req)=>{posted=JSON.parse(req.body);return Response.json({choices:[{message:{content:JSON.stringify({angle:"month",title:"April's Favourite Colleague",punchline:"The rest of the calendar seems to have delegated."})}}]});};
  const r=await writeVoice(facts,choices[0],{key:"mock",model:"test",request});
  assert.deepEqual(r,{title:"April's Favourite Colleague",line:"April accounted for nearly a fifth of your contributions. The rest of the calendar seems to have delegated."});
  assert.deepEqual(Object.keys(JSON.parse(posted.messages[1].content)),["verifiedOpeners"]);
  assert.deepEqual(posted.provider,{zdr:true,data_collection:"deny",require_parameters:true});
});
test("off-script, unsafe-looking or invented numbers fall back",async()=>{
  for(const sample of [{angle:"invented",title:"Nice work",punchline:"Wow."},{angle:"month",title:"Nice work",punchline:"You did 9 more reviews."},{angle:"month",title:"<b>Nice work</b>",punchline:"Wow."}]){
    const request=async()=>Response.json({choices:[{message:{content:JSON.stringify(sample)}}]});
    assert.deepEqual(await writeVoice(facts,choices[0],{key:"mock",model:"test",request}),choices[0]);
  }
});

test("four chapter notes are independently validated and don't carry numbers",async()=>{
  const request=async()=>Response.json({choices:[{message:{content:JSON.stringify({angle:"month",title:"April's Favourite Colleague",punchline:"The rest of the calendar seems to have delegated.",notes:{overview:"GitHub nearly started saving you a seat.",month:"April quietly did the heavy lifting.",streak:"You took Tuesday off.",peak:"This one day had plans."}})}}]});
  const details={overview:"total",month:"peak month",streak:"run",peak:"peak day"};
  const r=await writeVoice(facts,choices[0],{key:"mock",model:"test",request,details});
  assert.deepEqual(r.notes,{overview:"GitHub nearly started saving you a seat.",month:"April quietly did the heavy lifting.",peak:"This one day had plans."});
});

test("local notes react to consistency, monthly concentration, streak, and the day spike",()=>{
  const steady={total:1756,activeDays:262,calendarDays:341,leaders:1,busiestMonthTotal:346,longestStreak:33,busiestDay:62,medianActiveDay:4,peakDayCount:1};
  const notes=localStatNotes(steady);
  assert.match(notes.overview,/recurring invite/);
  assert.match(notes.month,/heavy lifting/);
  assert.match(notes.streak,/week four/);
  assert.match(notes.peak,/whole floor/);
  const other=localStatNotes({...steady,total:28,activeDays:5,leaders:2,busiestMonthTotal:10,longestStreak:2,busiestDay:8,medianActiveDay:5,peakDayCount:2});
  assert.match(other.overview,/short run/); assert.match(other.month,/trophy/);
  assert.match(other.streak,/few days/);assert.match(other.peak,/Several days/);
  assert.deepEqual(localStatNotes({...steady,total:0,activeDays:0}),{});
});
