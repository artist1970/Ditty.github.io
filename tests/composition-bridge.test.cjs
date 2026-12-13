"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const bridge=require("../composition-bridge.js"),structure=require("../song-structure-model.js");
const source={name:"Original composition",tempo:120,key:"C",meter:"4/4",master:.7,sections:[{id:"s1",name:"Intro",bars:4},{id:"s2",name:"Verse One",bars:8},{id:"s3",name:"Chorus",bars:8}],tracks:[{id:"t1",name:"Piano",sound:"piano",volume:.7,pan:0,muted:false,solo:false,patterns:{}}],takes:[]};
test("composer section names and bars become validated song map",()=>{
 const before=JSON.stringify(source),mapped=bridge.toStructure(source);
 assert.equal(mapped.title,source.name);
 assert.deepEqual(mapped.sections.map(s=>s.type),["Intro","Verse","Chorus"]);
 assert.deepEqual(mapped.sections.map(s=>s.bars),[4,8,8]);
 assert.equal(structure.lengthBars(mapped),20);
 assert.equal(JSON.stringify(source),before);
});
test("composer notes never leak into the map and original is unchanged",()=>{
 const mapped=bridge.toStructure(source);assert.ok(mapped.sections.every(s=>s.notes===""));
 assert.equal(mapped.tempo,120);
});
test("incorrect composer data is rejected before conversion",()=>{
 assert.throws(()=>bridge.toStructure({...source,tempo:0}),/Invalid composition/);
});
