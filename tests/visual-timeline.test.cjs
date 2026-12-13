"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const model=require("../song-structure-model.js");
test("timeline bar spans follow the edited arrangement in order",()=>{
 const plan=model.fresh(),sections=model.timeline(plan);
 assert.deepEqual(sections.map(x=>[x.startBar,x.endBar]),[[1,4],[5,20],[21,28],[29,32]]);
 assert.equal(sections.reduce((n,x)=>n+x.bars,0),model.lengthBars(plan));
});
test("moving sections rebuilds visual positions without modifying notes",()=>{
 const original=model.fresh();original.sections[1].notes="Original lyric line";
 const moved=model.move(original,1,1),spans=model.timeline(moved);
 assert.equal(spans[1].type,"Chorus");
 assert.equal(spans[2].type,"Verse");
 assert.equal(spans[2].notes,"Original lyric line");
 assert.equal(original.sections[1].type,"Verse");
});
test("timeline is descriptive, does not mutate plan or audio",()=>{
 const plan=model.fresh(),before=JSON.stringify(plan);
 const result=model.timeline(plan);
 assert.equal(JSON.stringify(plan),before);
 assert.equal(result[0].startOffsetBars,0);
 assert.equal(result.at(-1).endBar,32);
});
test("empty structure has zero bars and no visual blocks",()=>{
 const plan=model.fresh();plan.sections=[];
 assert.deepEqual(model.timeline(plan),[]);
 assert.equal(model.lengthBars(plan),0);
});
