"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const map=require("../playback-map-model.js"),song=require("../song-structure-model.js");
test("project plan proportionally onto real recording duration",()=>{
 const segments=map.project(song.fresh(),160);
 assert.equal(segments.length,4);assert.equal(segments[0].startSeconds,0);
 assert.equal(segments[0].endSeconds,20);assert.equal(segments[1].endSeconds,100);
 assert.equal(segments.at(-1).endSeconds,160);
});
test("map selection follows playback position and section boundaries",()=>{
 const segments=map.project(song.fresh(),160);
 assert.equal(map.findAt(segments,0).type,"Intro");
 assert.equal(map.findAt(segments,20).type,"Verse");
 assert.equal(map.findAt(segments,110).type,"Chorus");
 assert.equal(map.findAt(segments,160).type,"Outro");
});
test("missing audio or empty sections produce no mapped segments",()=>{
 assert.deepEqual(map.project(song.fresh(),0),[]);
 const empty=song.fresh();empty.sections=[];
 assert.deepEqual(map.project(empty,60),[]);
 assert.equal(map.findAt([],2),null);
});
test("mapping does not mutate artist-authored plan",()=>{
 const plan=song.fresh(),before=JSON.stringify(plan);
 map.project(plan,150);assert.equal(JSON.stringify(plan),before);
});
