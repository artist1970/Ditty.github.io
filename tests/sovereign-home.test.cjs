"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),home=fs.readFileSync(path.join(root,"index.html"),"utf8"),legacy=fs.readFileSync(path.join(root,"original-studio.html"),"utf8");
test("new sovereign homepage includes real routes to all core workspaces",()=>{
 for(const item of ["original-studio.html","multitrack.html","song-structure.html","creative-circle.html","sovereign-home.css"]){
  assert.ok(home.includes('href="'+item+'"'),"Missing homepage route to "+item);
  assert.ok(fs.existsSync(path.join(root,item)),"Missing target file "+item);
 }
});
test("original microphone recording and waveform studio remains intact",()=>{
 for(const marker of ['id="record"','id="audio-file"','id="wave"','id="export-wav"','src="app.js"']){
  assert.ok(legacy.includes(marker),"Missing preserved original studio marker "+marker);
 }
});
test("dashboard does not pretend to operate a different audio engine",()=>{
 assert.ok(home.includes("Illustrative workspace preview"));
 assert.ok(home.includes("not live project statistics"));
 assert.ok(!/<script(?![^>]*src=)[^>]*>[\\s\\S]*?<\\/script>/.test(home),"Dashboard must not attach inline replacement audio engines");
 assert.ok(home.includes('src="active-song-panel.js"'),"Dashboard must expose approved current-song waveform desk");
});
test("anchor targets and accessibility entry point remain valid",()=>{
 for(const anchor of ["main","studio","mentors","tools","instrument-tools","sound-tools","production-tools","project-tools"]){
  assert.ok(home.includes('id="'+anchor+'"'),"Missing anchor "+anchor);
 }
 assert.ok(home.includes('class="skip"'));
});
