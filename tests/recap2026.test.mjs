import test from "node:test";
import assert from "node:assert/strict";
import { activityStats, buildPublicGraphRecap, buildRecap, cleanHandle, gridOffset, sampleRecap, windowFor } from "../lib/recap2026.ts";

test("edition ends at last completed UTC day and never rolls into 2027", () => {
  assert.deepEqual(windowFor(new Date("2026-12-08T18:00:00-08:00")), {from:"2026-01-01",through:"2026-12-08",ready:true});
  assert.equal(windowFor(new Date("2026-01-01T10:00:00Z")).ready,false);
  assert.equal(windowFor(new Date("2027-02-01T12:00:00Z")).through,"2026-12-31");
});
test("counts only the edition window, preserves ties and fills blank days", () => {
  const r=buildRecap("test", "2026-01-01","2026-03-01", [
    {date:"2025-12-31",contributionCount:100}, {date:"2026-01-31",contributionCount:5},
    {date:"2026-02-01",contributionCount:5},{date:"2026-03-02",contributionCount:15},
  ]);
  assert.equal(r.days.length,60);
  assert.equal(r.days[0].contributionCount,0);
  assert.equal(r.total,10);
  assert.deepEqual(r.leaders,[0,1]);
  assert.equal(gridOffset(r),3);
});
test("empty activity has no winning month; demo has one and is labelled", () => {
  assert.deepEqual(buildRecap("test","2026-01-01","2026-02-01",[]).leaders,[]);
  assert.deepEqual(sampleRecap().leaders,[9]);
  assert.equal(sampleRecap().demo,true);
});
test("validates GitHub handles without accepting URLs", () => {
  assert.equal(cleanHandle(" @octo-cat "),"octo-cat");
  for (const x of ["https://github.com/octocat","a--b","-ends","A".repeat(40),"foo/bar",42]) assert.equal(cleanHandle(x),null);
});

test("streaks end across missing or zero days, and busiest days preserve ties", () => {
  const result=activityStats([{date:"2026-02-01",contributionCount:4},{date:"2026-02-02",contributionCount:1},{date:"2026-02-04",contributionCount:4},{date:"2026-02-05",contributionCount:0}]);
  assert.deepEqual([result.longest,result.activeDays,result.bestStart,result.bestEnd,result.highest,result.peakDays.length],[2,3,"2026-02-01","2026-02-02",4,2]);
});

test("public graph labels anonymous activity without counting it twice or returning a separate private total", () => {
  const days = [{date:"2026-01-01", contributionCount:6}];
  const included=buildPublicGraphRecap("test","2026-01-01","2026-01-02",days,4);
  assert.equal(included.includesAnonymousPrivateActivity,true);
  assert.equal(included.total,6);
  assert.equal(included.days[0].contributionCount,6);
  assert.equal("restrictedContributionsCount" in included,false);
  assert.equal(buildPublicGraphRecap("test","2026-01-01","2026-01-02",days,0).includesAnonymousPrivateActivity,false);
});
