"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const home=read("index.html"),song=read("song-structure.html"),shell=read("ditty-vnv-shell.js");
const css=read("ditty-vnv-shell.css"),panel=read("active-song-panel.js");
const scripts=["vnv-333-ticker.js","vnv-ticker-autopopulate.js","vnv-header-autopopulate.js","ditty-vnv-shell.js","vnv-class-tools-toolbar.js","vnv-ecosystem-toolbar.js","khaemenes-translator-loader.js","vnv-language.js","vnv-support.js"];
for(const [name,page] of [["Ditty landing",home],["Song Structure",song]]){
 let last=-1;
 for(const script of scripts){
  const at=page.indexOf(script);
  assert.ok(at>=0,name+": "+script+" is present");
  assert.ok(at>last,name+": "+script+" follows canonical order");last=at;
 }
 assert.equal((page.match(/vnv-333-ticker\.js/g)||[]).length,1,name+": single 333 authority");
 assert.equal((page.match(/vnv-header-autopopulate\.js/g)||[]).length,1,name+": single header authority");
 assert.equal((page.match(/vnv-ecosystem-toolbar\.js/g)||[]).length,1,name+": single ecosystem toolbar");
 assert.equal((page.match(/ditty-vnv-shell\.css/g)||[]).length,1,name+": scoped shell style");
 assert.ok(!page.includes('<header class="top">')&&!page.includes('<header class="site-header">'),name+": no competing native header");
 assert.match(page,/class="ditty-breadcrumb"/);
 assert.match(page,/data-ditty-page="/);
}
assert.ok(shell.includes("VNV_HEADER.mount("),"Canonical header mounted");
assert.ok(shell.includes("VNV_TICKER.autoPopulate()"),"Canonical AutoPopulate ticker mounted");
assert.ok(shell.includes("VNV333Ticker.mount()"),"Canonical 333 ticker mounted");
assert.ok(shell.includes("KhaemenesClassToolsConfigV1"),"Music-specific lower-left toolbar configured");
assert.ok(shell.includes("replaceLegacy:true"),"Previous headers explicitly retired");
assert.ok(shell.includes("legacySelectors"),"Retire only Ditty's known headers");
assert.ok(!shell.includes("innerHTML")&&!shell.includes("document.createElement"),"No duplicate chrome created");
assert.ok(panel.includes('main.querySelector(":scope > .hero, :scope > .page-head")'),"Song desk looks for hero");
assert.ok(panel.includes('hero.insertAdjacentElement("afterend",panel)'),"Song desk follows hero");
assert.ok(panel.indexOf('hero.insertAdjacentElement("afterend",panel)') < panel.indexOf("else main.insertBefore(panel,main.firstChild)"),"Fallback only when hero is missing");
assert.ok(css.includes("#vnvHeaderAutoPopulate"),"Canon header contrast");
assert.ok(css.includes("66px"),"66px hero hierarchy");
assert.doesNotThrow(()=>new Function(shell),"Shell syntax");
assert.doesNotThrow(()=>new Function(panel),"Active song syntax");
console.log("PASS DITTY-SHELL01 canonical chrome owner, ordering, hero priority, scope and scripts");
