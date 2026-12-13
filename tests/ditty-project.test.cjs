"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const codec=require("../ditty-project.js");
test("codec round-trips source audio bytes, settings and vocal lock",async()=>{
 const source=new File([new Uint8Array([82,73,70,70,1,2,3,4])],"original.wav",{type:"audio/wav"});
 const data=await codec.encode({title:"My song",voiceLocked:true,tracks:{voice:{file:source,gain:92,mute:false},music:{file:null,gain:65,mute:true}}});
 const parsed=await codec.decode(data);
 assert.equal(parsed.title,"My song");assert.equal(parsed.voiceLocked,true);
 assert.equal(parsed.tracks.voice.file.name,"original.wav");
 assert.deepEqual(Array.from(new Uint8Array(await parsed.tracks.voice.file.arrayBuffer())),[82,73,70,70,1,2,3,4]);
 assert.equal(parsed.tracks.music.mute,true);assert.equal(parsed.tracks.music.file,null);
});
test("source tampering fails before import",async()=>{
 const source=new File([new Uint8Array([1,2,3])],"test.wav",{type:"audio/wav"});
 const raw=await codec.encode({tracks:{voice:{file:source,gain:100,mute:false},music:{file:null,gain:100,mute:false}}});
 const p=JSON.parse(raw);p.tracks.voice.asset.base64="AQIE";
 await assert.rejects(codec.decode(JSON.stringify(p)),/integrity check failed/);
});
test("invalid schema or settings fail closed",async()=>{
 await assert.rejects(codec.decode(JSON.stringify({schema:"wrong",version:1})),/Unsupported/);
 await assert.rejects(codec.decode(JSON.stringify({schema:codec.SCHEMA,version:1,title:"x",voiceLocked:true,tracks:{voice:{gain:999,mute:false,asset:null},music:{gain:100,mute:false,asset:null}}})),/Invalid voice mix settings/);
});
