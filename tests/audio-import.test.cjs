"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const imp=require("../audio-import.js"),codec=require("../ditty-project.js");
const root=path.join(__dirname,"..");
const file=(name,size=100,type="audio/wav")=>({name,size,type,arrayBuffer:async()=>new ArrayBuffer(size)});
test("ordinary music recordings are accepted, portable project files are not mistaken for music",()=>{
 for(const name of ["refrain-edited-mix.wav","Beneath the Olive Branches.m4a","song.mp3","song.FLAC","song.ogg","song.webm","song.aiff"]){
  assert.equal(imp.inspect(file(name),codec.MAX_TRACK_BYTES).name,name);
 }
 assert.match(imp.ACCEPT,/\.m4a/);
 assert.match(imp.ACCEPT,/\.wav/);
 assert.throws(()=>imp.inspect(file("album.ditty",40,"application/json"),codec.MAX_TRACK_BYTES),/audio file/);
});
test("larger source files visible in user music library remain below limit",()=>{
 const sample=file("refrain-edited-mix (4).wav",Math.round(39.4*1024*1024));
 assert.ok(imp.inspect(sample,codec.MAX_TRACK_BYTES));
 assert.equal(codec.MAX_TRACK_BYTES,128*1024*1024);
 assert.equal(codec.MAX_TOTAL_BYTES,192*1024*1024);
 assert.throws(()=>imp.inspect(file("too-large.wav",129*1024*1024),codec.MAX_TRACK_BYTES),/128 MiB/);
});
test("existing vocal, arrangement and composer remain untouched when adding an instrumental",()=>{
 const voice=file("original-vocal.wav"),backing=file("new-music.m4a"),composition={schema:"ditty-composition-v1"},structure={schema:"ditty-song-structure-v1"};
 const original={title:"Our song",voiceLocked:true,structure,composition,synthMix:{gain:80,mute:false},tracks:{voice:{file:voice,gain:92,mute:false},music:{file:null,gain:55,mute:true}}};
 const result=imp.assemble(original,backing,"music");
 assert.equal(result.tracks.voice.file,voice);
 assert.equal(result.tracks.music.file,backing);
 assert.equal(result.tracks.music.gain,55);
 assert.equal(result.tracks.music.mute,true);
 assert.equal(result.composition,composition);
 assert.equal(result.structure,structure);
 assert.equal(result.voiceLocked,true);
 assert.equal(original.tracks.music.file,null);
});
test("fresh import becomes a new instrumental song without overwriting artist voice",()=>{
 const sound=file("my ballad.mp3");
 const result=imp.assemble(null,sound,"music");
 assert.equal(result.tracks.music.file,sound);
 assert.equal(result.tracks.voice.file,null);
 assert.equal(result.voiceLocked,true);
 assert.equal(result.title,"my ballad");
 assert.throws(()=>imp.assemble(null,sound,"invalid"));
});
test("current song UI provides separate pickers and checks audio decoding before writing project",()=>{
 const source=fs.readFileSync(path.join(root,"active-song-panel.js"),"utf8");
 assert.ok(source.includes('id="as-import" accept=".ditty,application/json"'));
 assert.ok(source.includes('id="as-audio" accept="audio/*,'));
 assert.ok(source.includes('id="as-audio-role"'));
 assert.ok(source.includes("DittyAudioImport.inspect"));
 assert.ok(source.includes("await audioCtx.decodeAudioData"));
 assert.ok(source.indexOf("await audioCtx.decodeAudioData")<source.indexOf("const text=await codec.encode(state)"));
 assert.ok(source.includes("original&&previous.voiceLocked"));
 assert.ok(source.includes('role==="music"')||source.includes('role==="voice"'));
 for(const page of ["index.html","original-studio.html","multitrack.html","song-structure.html","creative-circle.html","sovereign-composer.html","samples-sound-design.html"]){
  const html=fs.readFileSync(path.join(root,page),"utf8");
  assert.ok(html.includes('src="audio-import.js"'),page+" missing direct audio importer");
  assert.ok(html.indexOf('src="audio-import.js"')<html.indexOf('src="active-song-panel.js"'),page+" imports audio module after UI");
 }
});
