"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const codec=require("../ditty-project.js"),model=require("../song-structure-model.js");
const audio=()=>new File([new Uint8Array([82,73,70,70,1,2,3,4])],"voice.wav",{type:"audio/wav"});
const state=(structure=null)=>({title:"Together",voiceLocked:true,structure,tracks:{voice:{file:audio(),gain:83,mute:false},music:{file:null,gain:100,mute:false}}});
test("audio and song plan round-trip together without changing source bytes",async()=>{
 const plan=model.fresh();plan.sections[1].notes="Preserve original lyric phrasing.";
 const decoded=await codec.decode(await codec.encode(state(plan)));
 assert.deepEqual(decoded.structure,model.clean(plan));
 assert.equal(decoded.voiceLocked,true);assert.equal(decoded.tracks.voice.gain,83);
 assert.deepEqual(Array.from(new Uint8Array(await decoded.tracks.voice.file.arrayBuffer())),[82,73,70,70,1,2,3,4]);
});
test("older version 1 projects without a song plan remain readable",async()=>{
 const raw=JSON.parse(await codec.encode(state()));
 delete raw.structure;
 const decoded=await codec.decode(JSON.stringify(raw));
 assert.equal(decoded.structure,null);
 assert.equal(decoded.tracks.voice.file.name,"voice.wav");
});
test("bad song structure prevents complete project import",async()=>{
 const raw=JSON.parse(await codec.encode(state(model.fresh())));
 raw.structure.sections[0].bars=0;
 await assert.rejects(codec.decode(JSON.stringify(raw)),/Invalid section/);
});
test("oversized or invalid plans fail closed before project export",async()=>{
 const p=model.fresh();p.sections[0].notes="x".repeat(2001);
 await assert.rejects(codec.encode(state(p)),/Invalid section/);
});
