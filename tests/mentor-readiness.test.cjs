/* Run with: node --test tests/mentor-readiness.test.cjs
   Static contract tests; these do not exercise browsers or remote services. */
"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const readiness=require("../mentor-readiness.js");
test("readiness claims are restricted to observed static evidence",()=>{
  assert.equal(readiness.sourceKind,"static-source-audit");
  assert.equal(readiness.list().length,6);
  for(const record of readiness.list()){
    assert.equal(record.liveConnected,false);
    assert.equal(record.requestsUserContent,false);
    assert.ok(["handoff-only","review-required","unverified"].includes(record.status));
    assert.match(record.source,/^https:\/\/github\.com\//);
  }
});
test("mentor roles remain distinct and non-executing",()=>{
  assert.equal(readiness.getStatus("eiren").role,"Poetry & Songwriting");
  assert.equal(readiness.getStatus("moirai").role,"Music & Arrangement");
  assert.equal(readiness.getStatus("zelle").role,"Visual Art & Design");
  assert.equal(readiness.getStatus("eiren").status,"handoff-only");
  assert.equal(readiness.getStatus("moirai").status,"handoff-only");
  assert.equal(readiness.getStatus("zelle").status,"handoff-only");
});
test("unknown mentor status fails closed",()=>{
  assert.equal(readiness.getStatus("unknown"),null);
  assert.equal(readiness.getStatus("__proto__"),null);
});
