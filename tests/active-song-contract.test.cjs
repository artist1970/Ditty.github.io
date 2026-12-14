"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=name=>fs.readFileSync(path.join(root,name),"utf8");
const pages=["index.html","original-studio.html","multitrack.html","sovereign-composer.html","samples-sound-design.html","song-structure.html","creative-circle.html"];
test("all seven Ditty pages share the current-song waveform desk in dependency order",()=>{
 for(const page of pages){
  const text=read(page),before=name=>text.indexOf('src="'+name+'"');
  for(const file of ["ditty-project.js","active-song-store.js","wave-clip.js","active-song-panel.js"]){
   assert.ok(before(file)>=0,page+" missing "+file);
   assert.ok(fs.existsSync(path.join(root,file)));
  }
  assert.ok(before("ditty-project.js")<before("active-song-store.js"),page+" loads storage before codec");
  assert.ok(before("active-song-store.js")<before("active-song-panel.js"),page+" loads UI before store");
  assert.ok(before("wave-clip.js")<before("active-song-panel.js"),page+" loads UI before WAV module");
  assert.ok(text.includes('active-song.css'),page+" missing track desk styles");
 }
});
test("all current-song scripts pass source syntax checks",()=>{
 for(const file of ["active-song-store.js","active-song-panel.js","wave-clip.js"]){
  assert.doesNotThrow(()=>new vm.Script(read(file),{filename:file}));
 }
});
test("local shared store exposes persistence, project and clip operations",()=>{
 const store=require("../active-song-store.js");
 for(const key of ["loadProject","saveProjectText","publishComposition","publishStructure","saveTarget","loadTarget","saveClip","listClips","removeClip","onChange"])assert.equal(typeof store[key],"function");
 assert.equal(store.DB,"ditty_active_song_v1");
 assert.ok(read("active-song-store.js").includes("indexedDB"));
 assert.ok(!read("active-song-store.js").includes("fetch("));
});
test("track views preserve original recordings while allowing passage editing",()=>{
 const desk=read("active-song-panel.js"),lab=read("samples-sound-design.html");
 assert.ok(desk.includes("wavRange"));
 assert.ok(desk.includes("saveTarget"));
 assert.ok(desk.includes("publishTimeline"));
 assert.ok(lab.includes("sampleLoadActive"));
 assert.ok(lab.includes("sampleSaveTake"));
 assert.ok(lab.includes("Current song passage loaded"));
 assert.ok(read("multitrack.js").includes("Current song automatically reopened"));
 assert.ok(read("app.js").includes("Current song source automatically loaded"));
});
test("the reported stale sample hash still navigates to actual new lab",()=>{
 const page=read("sovereign-composer.html");
 assert.ok(page.includes('src="samples-sound-design.html?embed=1&v=core03"'));
 assert.ok(page.includes('if(target.startsWith("page-samples"))showPage("samples")'));
 assert.ok(read("index.html").includes('href="sovereign-composer.html#page-samples"'));
});
test("store rejects invalid target markers without needing browser persistence",async()=>{
 const store=require("../active-song-store.js");
 await assert.rejects(store.saveTarget("invalid",0,5));
 await assert.rejects(store.saveTarget("voice",-1,5));
 await assert.rejects(store.removeClip("not-a-clip"));
});
