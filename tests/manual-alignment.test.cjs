"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const model=require("../playback-map-model.js"),song=require("../song-structure-model.js");
test("artist-selected boundaries map sections without changing original plan",()=>{
 const p=song.fresh(),before=JSON.stringify(p),sections=model.project(p,200,{start:15,end:175});
 assert.equal(sections[0].startSeconds,15);
 assert.equal(sections[0].endSeconds,35);
 assert.equal(sections.at(-1).endSeconds,175);
 assert.equal(model.findAt(sections,10),null);
 assert.equal(model.findAt(sections,16).type,"Intro");
 assert.equal(JSON.stringify(p),before);
});
test("invalid anchor order or out-of-range fails closed",()=>{
 const plan=song.fresh();
 for(const anchors of [{start:20,end:20},{start:80,end:30},{start:-1,end:100},{start:0,end:201},{start:NaN,end:100}]){
  assert.throws(()=>model.project(plan,200,anchors));
 }
});
test("legacy proportional projection remains unchanged",()=>{
 const p=song.fresh();
 assert.deepEqual(model.project(p,160),model.project(p,160,{start:0,end:160}));
 assert.equal(model.project(p,160)[0].endSeconds,20);
});
test("manual anchor end beyond audio duration is rejected",()=>{
 assert.throws(()=>model.validateRange(45,10,50));
});
