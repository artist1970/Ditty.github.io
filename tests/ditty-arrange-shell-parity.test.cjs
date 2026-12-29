"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const arrange=read("multitrack.html"),structure=read("song-structure.html"),shell=read("ditty-vnv-shell.js"),css=read("ditty-vnv-shell.css");
test("Arrange uses canonical VNV ticker and header authority in existing Song Structure order",()=>{
 const scripts=["vnv-333-ticker.js","vnv-ticker-autopopulate.js","vnv-header-autopopulate.js","ditty-vnv-shell.js","vnv-class-tools-toolbar.js","vnv-ecosystem-toolbar.js","khaemenes-translator-loader.js","vnv-language.js","vnv-support.js"];
 let previous=-1;
 for(const file of scripts){
  const pos=arrange.indexOf(file);
  assert.ok(pos>=0,"Missing canonical "+file);
  assert.ok(pos>previous,"Order for "+file);previous=pos;
  assert.ok(structure.includes(file),"Verified source authority "+file);
  assert.equal(arrange.split(file).length-1,1,"Exactly one "+file);
 }
 assert.ok(!arrange.includes('<header class="site-header">'),"No competing old header");
 assert.match(arrange,/<body data-ditty-theme="refrain" data-ditty-page="arrange">/);
 assert.match(arrange,/class="ditty-breadcrumb"/);
 assert.match(shell,/arrange:"Ditty — Multitrack Arrange"/);
 assert.match(shell,/\/ditty.github.io\/multitrack.html/);
 assert.doesNotThrow(()=>new vm.Script(shell));
});
test("hero prioritizes DITTY as on Song Structure with 3 navigation buttons",()=>{
 assert.match(arrange,/<p class="ditty-hero-brand">DITTY<\/p>/);
 assert.match(arrange,/<p class="ditty-hero-kicker">MULTITRACK STUDIO<\/p>/);
 assert.match(arrange,/<h1>ARRANGE<\/h1>/);
 assert.ok(arrange.indexOf("ditty-hero-brand")<arrange.indexOf("ditty-hero-kicker"));
 assert.ok(arrange.indexOf("ditty-hero-kicker")<arrange.indexOf("<h1>ARRANGE</h1>"));
 assert.match(arrange,/class="ditty-hero-actions"/);
 assert.ok(!arrange.includes("DITTY-02 · MULTITRACK FOUNDATION"));
});
test("current song and arranger are fluid and compact without hiding native controls",()=>{
 for(const k of ["--ditty-section-width:1680px",'body[data-ditty-page="arrange"] main > #arranger','#ditty-current-song .active-song-topbar','input[hidden]','aside#vnvClassToolsToolbar']){
  assert.ok(css.includes(k),"Missing scoped presentation "+k);
 }
 for(const id of ["project-save","project-open","voice-file","music-file","synth-render","mix-play","mix-export","tempo-analyze","mix-position","anchor-start"]){
  assert.ok(arrange.includes('id="'+id+'"'),"Preserve audio control "+id);
 }
 assert.ok(arrange.includes('src="multitrack.js"'));
 assert.ok(arrange.includes('src="active-song-panel.js"'));
 assert.ok(arrange.indexOf('src="multitrack.js"')<arrange.indexOf('src="active-song-panel.js"'));
});
