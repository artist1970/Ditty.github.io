"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const m=require("../song-structure-model.js");
test("starter song has planned sections and finite timing",()=>{const p=m.clean(m.fresh());assert.equal(p.sections.length,4);assert.equal(m.lengthBars(p),32);assert.ok(m.estimateSeconds(p)>0)});
test("sections move without changing content",()=>{const p=m.fresh(),moved=m.move(p,1,1);assert.equal(moved.sections[2].id,p.sections[1].id);assert.equal(p.sections[1].type,"Verse")});
test("reject unsupported schema and duplicate ids",()=>{const p=m.fresh();assert.throws(()=>m.clean({...p,schema:"unknown"}));p.sections[1].id=p.sections[0].id;assert.throws(()=>m.clean(p),/Duplicate/)});
test("reject unsafe section counts, lengths and unusual time",()=>{const p=m.fresh();p.sections[0].bars=0;assert.throws(()=>m.clean(p),/Invalid section/);p.sections[0].bars=4;p.timeSignature="9/4";assert.throws(()=>m.clean(p),/time signature/)});
test("max section cap enforced",()=>{let p=m.fresh();while(p.sections.length<48)p=m.add(p,"Verse");assert.throws(()=>m.add(p,"Verse"),/Maximum/)});
