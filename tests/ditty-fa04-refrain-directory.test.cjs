"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const files=[
 "apps/recording-booth.html","apps/audio-editing-desk.html","apps/studio-highway.html",
 "apps/vocal-transcription.html","apps/pro-keyboard_index.html","apps/the-staff_index.html",
 "apps/composer_studio_index.html","apps/song-project.html","apps/music-cloud.html",
 "education/Music 101 Workshop_index.html","education/Music 201 Workshop_index.html",
 "apps/ARSHIF_Music_Hall_Resources_Updated_index.html"
];
const prefix="https://vervenveda.com/the_refrain.github.io/";
test("Ditty dashboard exposes all 12 evidenced Refrain tools via stable source paths",()=>{
 const home=read("index.html");
 assert.match(home,/id="refrain-bridge"/);
 assert.match(home,/href="#refrain-bridge"/);
 for(const f of files)assert.ok(home.includes('href="'+prefix+encodeURI(f)+'"'),"Missing explicit Refrain route "+f);
});
test("navigation explains cross-origin safety rather than promising sync",()=>{
 const home=read("index.html"),arrange=read("multitrack.html");
 assert.match(home,/does not<\/strong> transfer your Ditty Current Song/);
 assert.match(home,/direct project sync/);
 assert.match(arrange,/index\.html#refrain-bridge/);
 assert.match(arrange,/does not automatically transfer between websites/);
 for(const s of [home,arrange])assert.ok(!s.includes("postMessage("),"No unverified cross-origin transfer");
});
test("existing Ditty engines and project anchors survive the directory integration",()=>{
 const home=read("index.html"),arrange=read("multitrack.html");
 for(const id of ["project-tools","sound-tools","production-tools","refrain-bridge"])assert.ok(home.includes('id="'+id+'"'));
 for(const file of ["active-song-panel.js","timeline-audio.js","ditty-project.js"])assert.ok(home.includes('src="'+file+'"'));
 for(const id of ["mix-play","mix-export","voice-file","music-file","project-save"])assert.ok(arrange.includes('id="'+id+'"'));
});
