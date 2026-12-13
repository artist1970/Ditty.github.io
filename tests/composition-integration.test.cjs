"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const model=require("../sovereign-composition-model.js"),renderer=require("../composition-render.js"),codec=require("../ditty-project.js");
function composition(){
 return {name:"Artist song",tempo:120,key:"C",meter:"4/4",master:.8,sections:[{id:"s1",name:"Intro",bars:2},{id:"s2",name:"Verse",bars:2}],tracks:[{id:"t1",name:"Piano",sound:"piano",volume:.8,pan:0,muted:false,solo:false,patterns:{s1:{steps:16,notes:[{step:0,midi:60,len:1,vel:.7}]},s2:{steps:16,notes:[{step:8,midi:64,len:1,vel:.7}]}}}],takes:[]};
}
test("editable composition survives model conversion without changing notes",()=>{
 const raw=composition(),copy=JSON.stringify(raw),result=model.validate(raw);
 assert.equal(result.schema,model.SCHEMA);assert.equal(result.project.tracks[0].patterns.s2.notes[0].midi,64);
 assert.equal(JSON.stringify(raw),copy);
});
test("synth sequence repeats each pattern over section bars, preserving start timing",()=>{
 const seq=renderer.sequence(model.validate(composition()));
 assert.equal(seq.events.length,4);
 assert.deepEqual(seq.events.map(e=>e.start),[0,2,5,7]);
 assert.equal(seq.duration,9);
});
test("mute and solo influence only generated instrument layer",()=>{
 const p=composition();p.tracks[0].muted=true;
 assert.throws(()=>renderer.sequence(p),/No notes/);
});
test("old v1 projects still decode without composition and synth settings",async()=>{
 const audio=new File([new Uint8Array([1,2,3,4])],"original.wav",{type:"audio/wav"});
 const raw=JSON.parse(await codec.encode({title:"Old",tracks:{voice:{file:audio,gain:100,mute:false},music:{gain:100,mute:false,file:null}}}));
 delete raw.composition;delete raw.synthMix;
 const decoded=await codec.decode(JSON.stringify(raw));
 assert.equal(decoded.composition,null);assert.deepEqual(decoded.synthMix,{gain:100,mute:false});
 assert.deepEqual(Array.from(new Uint8Array(await decoded.tracks.voice.file.arrayBuffer())),[1,2,3,4]);
});
test("unified archive retains protected voice, editable notes and synth mix",async()=>{
 const voice=new File([new Uint8Array([82,73,70,70])],"voice.wav",{type:"audio/wav"});
 const raw=await codec.encode({title:"Unified",voiceLocked:true,composition:composition(),synthMix:{gain:73,mute:true},tracks:{voice:{file:voice,gain:92,mute:false},music:{file:null,gain:100,mute:false}}});
 const restored=await codec.decode(raw);
 assert.equal(restored.voiceLocked,true);assert.equal(restored.synthMix.gain,73);assert.equal(restored.synthMix.mute,true);
 assert.equal(restored.composition.project.tracks[0].patterns.s1.notes.length,1);
 assert.deepEqual(Array.from(new Uint8Array(await restored.tracks.voice.file.arrayBuffer())),[82,73,70,70]);
});
test("malformed composition or mix fails closed",async()=>{
 const broken=composition();broken.tracks[0].patterns.s1.notes[0].midi=999;
 assert.throws(()=>model.validate(broken),/Invalid composition note/);
 await assert.rejects(codec.encode({composition:broken}),/Invalid composition note/);
 await assert.rejects(codec.encode({composition:composition(),synthMix:{gain:200,mute:false}}),/Invalid synthesized layer/);
});
test("synthesis event budget and 4 minute limit prevent huge offline renders",()=>{
 const p=composition();p.sections[0].bars=128;p.sections[1].bars=128;
 assert.throws(()=>renderer.sequence(p),/4-minute/);
});
