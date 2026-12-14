"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const model=require("../timeline-model.js"),audio=require("../timeline-audio.js"),align=require("../timeline-align.js"),codec=require("../ditty-project.js");
const raw={schema:model.SCHEMA,version:1,clips:[{id:"source-voice",source:"voice",at:0,in:0,out:6,gain:1,mute:false},{id:"source-music",source:"music",at:2,in:1,out:4,gain:.6,mute:false}]};
test("source-preserving timeline split, move, trim and mute",()=>{
 const original=JSON.stringify(raw),cut=model.split(raw,"source-voice",2,"voice-part-2");
 assert.equal(cut.clips.length,3);
 assert.deepEqual(cut.clips.filter(x=>x.source==="voice").map(c=>[c.at,c.in,c.out]),[[0,0,2],[2,2,6]]);
 const moved=model.move(cut,"voice-part-2",8),trimmed=model.trim(moved,"voice-part-2",3,5),muted=model.mute(trimmed,"voice-part-2",true);
 assert.equal(model.duration(muted),10);
 assert.deepEqual(model.visible(muted,8).map(c=>c.id),[]);
 assert.equal(raw.clips[0].out,6);
 assert.equal(JSON.stringify(raw),original);
 assert.throws(()=>model.split(raw,"source-voice",6,"invalid-cut"));
 assert.throws(()=>model.move(raw,"source-voice",-2));
 assert.throws(()=>model.trim(raw,"source-voice",5,4));
});
test("invalid clip topology rejected before it can reach mixer",()=>{
 assert.throws(()=>model.add(raw,{id:"source-voice",source:"voice",at:5,in:0,out:1,gain:1,mute:false}));
 assert.throws(()=>model.add(raw,{id:"untrusted",source:"https://invalid",at:0,in:0,out:1,gain:1,mute:false}));
 const b={duration:4};assert.throws(()=>model.segments(raw,{voice:b,music:b}),/exceeds recording/);
});
function mockContext(){
 const starts=[],gains=[],ctx={currentTime:0,destination:{},starts,gains};
 ctx.createGain=()=>{const gain={gain:{value:0},connect(){return gain}};gains.push(gain);return gain};
 ctx.createBufferSource=()=>{const node={connect(){return node},start(...values){starts.push(values)},stop(){},disconnect(){}};return node};
 return ctx;
}
test("shared live scheduler uses clip placement, source offsets and exact gain",()=>{
 const ctx=mockContext();
 const scheduled=audio.schedule(ctx,raw,{voice:{duration:6},music:{duration:5}},1,{voice:.5,music:.75});
 assert.equal(scheduled.nodes.length,2);
 assert.deepEqual(ctx.starts,[[0,1,5],[1,1,3]]);
 assert.ok(Math.abs(ctx.gains[0].gain.value-.5)<1e-9);
 assert.ok(Math.abs(ctx.gains[1].gain.value-.45)<1e-9);
});
test("offline renderer follows same clip schedule as live playback",async()=>{
 const live=mockContext(),buffer={duration:8};
 audio.schedule(live,raw,{voice:buffer,music:buffer});
 let captured;
 function Offline(){captured=mockContext();return {...captured,startRendering:async()=>({length:123,duration:8})}}
 const mixer=audio.create({AudioContext:class {}});mixer.setData(raw,{voice:buffer,music:buffer});
 const rendered=await mixer.render({OfflineAudioContext:Offline,sampleRate:44100});
 assert.equal(rendered.duration,8);
 assert.deepEqual(captured.starts,live.starts);
});
test("time-signature alignment is explicit and deterministic",()=>{
 assert.equal(align.secondsPerBar(120,"4/4"),2);
 assert.equal(align.secondsPerBar(120,"3/4"),1.5);
 assert.equal(align.secondsPerBar(120,"6/8"),1.5);
 const sections=align.sections({tempo:120,timeSignature:"4/4",sections:[{id:"s1",name:"Verse",bars:4},{id:"s2",name:"Chorus",bars:8}]});
 assert.deepEqual(sections.map(x=>[x.start,x.end]),[[0,8],[8,24]]);
});
test("portable source audio and derived take both survive a validated .ditty roundtrip",async()=>{
 const source=new File([new Uint8Array([11,22,33,44])],"original.wav",{type:"audio/wav"});
 const edited=new File([new Uint8Array([82,73,70,70,1,2,3])],"edited.wav",{type:"audio/wav"});
 const timeline=model.add(model.defaults({voice:4}),{id:"clip-edit",source:"take-abc123",at:2,in:0,out:1,gain:1,mute:false});
 const text=await codec.encode({title:"Song",timeline,edits:{"take-abc123":edited},voiceLocked:true,tracks:{voice:{file:source,gain:100,mute:false},music:{file:null,gain:100,mute:false}}});
 const decoded=await codec.decode(text);
 assert.equal(decoded.timeline.clips.length,2);
 assert.equal(decoded.edits["take-abc123"].name,"edited.wav");
 assert.deepEqual(Array.from(new Uint8Array(await decoded.tracks.voice.file.arrayBuffer())),[11,22,33,44]);
 assert.deepEqual(Array.from(new Uint8Array(await decoded.edits["take-abc123"].arrayBuffer())),[82,73,70,70,1,2,3]);
 const tampered=JSON.parse(text);tampered.edits["take-abc123"].sha256="0".repeat(64);
 await assert.rejects(codec.decode(JSON.stringify(tampered)),/Edited clip integrity mismatch/);
});
test("older .ditty archives remain readable with no timeline or edits",async()=>{
 const txt=await codec.encode({title:"Legacy",tracks:{voice:{file:null,gain:100,mute:false},music:{file:null,gain:100,mute:false}}});
 const old=JSON.parse(txt);delete old.timeline;delete old.edits;
 const parsed=await codec.decode(JSON.stringify(old));
 assert.equal(parsed.timeline,null);assert.deepEqual(parsed.edits,{});
});
