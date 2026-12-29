"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const tone=require("../recording-tone.js");
test("tone parameters clamp by rejection and default neutral",()=>{
 assert.deepEqual({...tone.settings({})},{bass:0,mid:0,treble:0,compress:false,bypass:false});
 assert.equal(tone.settings({bass:-12,mid:7,treble:12,compress:true}).compress,true);
 assert.throws(()=>tone.settings({bass:16}),/Invalid bass/);
 assert.throws(()=>tone.settings({mid:Infinity}),/Invalid mid/);
 assert.throws(()=>tone.settings({treble:-14}),/Invalid treble/);
});
test("audio effect chain wires bass mid treble and optional compressor",()=>{
 const trace=[],node=(name)=>({name,type:"",frequency:{value:0},gain:{value:0},Q:{value:0},
  threshold:{value:0},knee:{value:0},ratio:{value:0},attack:{value:0},release:{value:0},
  connect(to){trace.push(this.name+" > "+to.name);return to}});
 const ctx={destination:node("out"),createBiquadFilter(){return node("eq"+trace.length)},createDynamicsCompressor(){return node("comp")}};
 const source=node("src");tone.connect(ctx,source,{bass:3,mid:-1,treble:4,compress:true});
 assert.equal(trace.length,5);
 assert.ok(trace.at(-1).endsWith("> out"));
 trace.length=0;tone.connect(ctx,source,{bypass:true});
 assert.deepEqual(trace,["src > out"]);
});
test("processed render rejects unsafe selections without browser audio",async()=>{
 const buffer={duration:200,sampleRate:48000,numberOfChannels:2};
 assert.throws(()=>tone.validateRange(buffer,0,185),/3 minutes/);
 assert.throws(()=>tone.validateRange(buffer,2,1),/valid audio/);
 await assert.rejects(tone.render(buffer,0,10,{},null),/Offline audio/);
});
test("recording studio includes processor and uses separate WAV export",()=>{
 const page=read("original-studio.html"),app=read("app.js"),css=read("recording-tone.css");
 for(const id of ["tone-bass","tone-mid","tone-treble","tone-compress","tone-bypass","tone-audition","tone-stop","tone-export","tone-reset"]){
  assert.ok(page.includes('id="'+id+'"'),"Missing "+id);
 }
 assert.ok(page.indexOf('src="recording-tone.js"')<page.indexOf('src="app.js"'));
 assert.match(app,/tone\.connect\(audioContext,source,toneValues\(\)\)/);
 assert.match(app,/tone\.render\(decoded,start,end,toneValues\(\),Audio\)/);
 assert.match(app,/window\.DittyWaveClips\.wavMix\(processed\)/);
 assert.match(app,/Original recording unchanged/);
 assert.ok(!app.includes("fetch("));
 assert.ok(css.includes("min-height:44px"));
 assert.doesNotThrow(()=>new vm.Script(app));
});
test("Song Structure fluid width and compact section rhythm",()=>{
 const css=read("ditty-vnv-shell.css");
 assert.match(css,/--ditty-section-width:1680px/);
 assert.match(css,/main > #song-workspace/);
 assert.match(css,/#song-workspace \.song-sections\{gap:10px/);
 assert.match(css,/#vnv-global-support/);
});
