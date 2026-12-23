"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const pages=["index.html","sovereign-composer.html","original-studio.html","multitrack.html","samples-sound-design.html","song-structure.html","creative-circle.html"];
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("all seven Ditty pages mount one appearance controller after both palettes",()=>{
 for(const page of pages){
  const s=read(page),head=s.slice(0,s.indexOf("</head>"));
  assert.equal((s.match(/src="ditty-appearance-toggle\.js"/g)||[]).length,1,page);
  assert.equal((s.match(/href="ditty-appearance-toggle\.css"/g)||[]).length,1,page);
  assert.ok(head.indexOf("refrain-ditty-theme.css")<head.indexOf("ditty-vnv-light.css"),page+" dark before light");
  assert.ok(head.indexOf("ditty-vnv-light.css")<head.indexOf("ditty-appearance-toggle.js"),page+" controller follows palette");
  assert.match(s,/data-ditty-theme="refrain"/);
 }
});
test("toggle is a real, accessible, reversible click action using the established dark CSS",()=>{
 const js=read("ditty-appearance-toggle.js");
 assert.match(js,/const KEY="refrain\.music\.workspace\.appearance\.v1"/);
 assert.match(js,/light\.disabled=mode==="dark"/);
 assert.match(js,/mode==="dark"\?"#041027":"#FBF9F4"/);
 assert.match(js,/localStorage\.setItem\(KEY,mode\)/);
 assert.match(js,/aria-pressed/);
 assert.match(js,/addEventListener\("click"/);
 assert.match(js,/addEventListener\("storage"/);
 assert.match(js,/type="button"/);
 assert.ok(!/saveProjectText|clearProject|MediaRecorder|\.ditty\b/.test(js),"Toggle must not modify music engines");
 assert.doesNotThrow(()=>new Function(js));
});
test("theme switch is not hidden and has keyboard focus",()=>{
 const css=read("ditty-appearance-toggle.css");
 assert.match(css,/min-height:44px/);
 assert.match(css,/focus-visible/);
 assert.ok(!css.includes("display:none"));
 assert.ok(read("refrain-ditty-theme.css").includes("#041027"),"Existing cosmic blue retained");
 assert.ok(read("ditty-vnv-light.css").includes("#FFFEFA"),"Existing cream retained");
});
