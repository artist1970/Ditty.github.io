"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("structure page exposes connected song identity and explicit attachment",()=>{
 const html=read("song-structure.html");
 for(const id of ["song-active-bridge-status","song-active-bridge-detail","song-attach-current","song-refresh-current"])
  assert.ok(html.includes('id="'+id+'"'),"Missing control "+id);
 assert.match(html,/not automatically detected from the recording/);
 assert.match(html,/id="song-attach-current" type="button" disabled/);
});
test("bridge is local read-only unless user explicitly attaches plan",()=>{
 const js=read("song-structure.js");
 assert.match(js,/DittyActiveSong\.loadProject\(\)/);
 assert.match(js,/DittyProjectCodec\.decode\(active\.text\)/);
 assert.match(js,/DittyActiveSong\.publishStructure\(safe\)/);
 assert.match(js,/song-attach-current"\)\.addEventListener\("click"/);
 assert.match(js,/onChange\?\.\(/);
 assert.match(js,/if\(hasStructure&&!dirty/);
 assert.match(js,/else if\(changed&&dirty\)/);
 assert.match(js,/confirm\("Replace the arrangement/);
 assert.ok(!js.includes("fetch("),"Do not upload audio");
 assert.ok(!js.includes("AudioContext"),"Do not implement a competing audio decoder");
 assert.ok(!js.includes("saveProjectText("),"Use existing revision-controlled publisher");
 assert.doesNotThrow(()=>new vm.Script(js));
});
test("the structure remains honest about estimated timestamps and original safety",()=>{
 const js=read("song-structure.js"),css=read("ditty-vnv-shell.css");
 assert.match(js,/Section boundaries remain estimates/);
 assert.match(js,/Original recording unchanged/);
 assert.ok(css.includes("song-active-bridge-actions"));
 assert.ok(css.includes("max-width:100%"));
});
