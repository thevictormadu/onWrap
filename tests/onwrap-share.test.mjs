import test from "node:test";
import assert from "node:assert/strict";
import {validateShareDate,recapSharePath} from "../lib/onwrap-share.ts";
test("canonical date-pinned sharing rejects rollover and future dates",()=>{
 const end="2026-12-07";
 assert.equal(validateShareDate("2026-02-28",end),"2026-02-28");
 for(const d of ["2026-02-29","2027-01-01","2026-12-08","2026-11-31","2026-00-10","2026-01-1"])assert.equal(validateShareDate(d,end),null);
 assert.equal(recapSharePath("TheVictorMadu",end),"/2026/share/thevictormadu/2026-12-07");
});
