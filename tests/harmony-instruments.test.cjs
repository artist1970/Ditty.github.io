"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const harmony=require("../harmony-instruments.js"),model=require("../sovereign-composition-model.js"),renderer=require("../composition-render.js"),codec=require("../ditty-project.js");
function project(sound="hh-grand"){return {name:"Harmony study",tempo:110,key:"C",meter:"4/4",master:.7,sections:[{id:"s1",name:"Intro",bars:2}],tracks:[{id:"t1",name:"Harmony solo",sound,volume:.7,pan:0,muted:false,solo:false,patterns:{s1:{steps:16,notes:[{step:0,midi:60,len:1,vel:.7}]}}}],takes:[]}}
test("catalog matches 21 Harmony's Haven instrument choices",()=>{
 assert.equal(harmony.KEYS.length,21);
 assert.equal(new Set(harmony.KEYS).size,21);
 assert.deepEqual(harmony.KEYS.filter(x=>!x.startsWith("hh-")),[]);
 assert.equal(harmony.MAP["hh-flute"].label,"Flute");
 assert.equal(harmony.MAP["hh-musicbox"].folder,"music_box-mp3");
});
test("sharp pitches use the same flat sample filenames as Harmony Haven",()=>{
 assert.equal(harmony.noteName(60),"C4");
 assert.equal(harmony.noteName(61),"Db4");
 assert.equal(harmony.noteName(70),"Bb4");
 assert.equal(harmony.url("hh-flute",61),"https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/flute-mp3/Db4.mp3");
 assert.throws(()=>harmony.url("unapproved",60));
 assert.throws(()=>harmony.noteName(200));
});
test("both legacy and 21 Harmony sounds remain valid in editable projects",()=>{
 for(const sound of ["piano","synth","bass","pluck","drum","strings",...harmony.KEYS]){
  const result=model.validate(project(sound));assert.equal(result.project.tracks[0].sound,sound);
  const events=renderer.sequence(result);assert.equal(events[0].sound,sound);
 }
 assert.throws(()=>model.validate(project("random-brand-preset")),/Invalid composition instrument/);
});
test("portable Ditty project preserves Harmony timbre names without changing source files",async()=>{
 const file=new File([new Uint8Array([21,22,23])],"voice.wav",{type:"audio/wav"});
 const archive=await codec.encode({title:"Harmony project",composition:project("hh-vi"==="hh-vi"?"hh-vibraphone":"hh-grand"),tracks:{voice:{file,gain:100,mute:false},music:{file:null,gain:100,mute:false}}});
 const restored=await codec.decode(archive);
 assert.equal(restored.composition.project.tracks[0].sound,"hh-vibraphone");
 assert.deepEqual(Array.from(new Uint8Array(await restored.tracks.voice.file.arrayBuffer())),[21,22,23]);
});
test("remote sample decoding occurs only after an explicit sample request",async()=>{
 const previous=globalThis.fetch;
 let calls=0,last="";
 globalThis.fetch=async(url)=>{calls++;last=url;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(512)}};
 try{
  const buffer=await harmony.getSample({decodeAudioData:async()=>({duration:1.25})},"hh-piccolo",72);
  assert.equal(buffer.duration,1.25);assert.equal(calls,1);
  assert.ok(last.endsWith("/piccolo-mp3/C5.mp3"));
 }finally{globalThis.fetch=previous}
});
