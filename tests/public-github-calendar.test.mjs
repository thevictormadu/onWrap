import test from "node:test";
import assert from "node:assert/strict";
import {parsePublicCalendar} from "../lib/public-github-calendar.ts";

const grid = `<td data-date="2026-01-01" id="contribution-day-component-a"></td>
<td id="contribution-day-component-b" data-date="2026-01-02"></td>
<td id="contribution-day-component-c" data-date="2026-01-03"></td>
<tool-tip for="contribution-day-component-a" class="sr-only">1 contribution on January 1st.</tool-tip>
<tool-tip class="sr-only" for="contribution-day-component-b">No contributions on January 2nd.</tool-tip>
<tool-tip for="contribution-day-component-c">1,005 contributions on January 3rd.</tool-tip>`;

test("reads the unauthenticated graph exactly, including zero and comma-separated counts", () => {
  assert.deepEqual(parsePublicCalendar(grid,"2026-01-01","2026-01-03"),[
    {date:"2026-01-01",contributionCount:1},
    {date:"2026-01-02",contributionCount:0},
    {date:"2026-01-03",contributionCount:1005},
  ]);
});

test("does not guess dates on an incomplete or duplicated calendar", () => {
  assert.equal(parsePublicCalendar(grid,"2026-01-01","2026-01-04"),null);
  assert.equal(parsePublicCalendar(grid.replace("No contributions","unknown"),"2026-01-01","2026-01-03"),null);
  assert.equal(parsePublicCalendar(grid.replace("2026-01-02","2026-01-01"),"2026-01-01","2026-01-03"),null);
});
