"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const css=read("ditty-vnv-shell.css"),song=read("song-structure.html");
const shell=read("ditty-vnv-shell.js"),panel=read("active-song-panel.js");
assert.match(song,/<p class="ditty-hero-brand">DITTY<\/p>/);
assert.match(song,/<h1>SONG STRUCTURE<\/h1>/);
assert.ok(css.includes("--ditty-section-width:1100px"));
for(const selector of ["main > .hero","main > #ditty-current-song","main > #song-workspace"]){
 assert.ok(css.includes(selector),"Shared page-width selector "+selector);
}
assert.match(css,/width:min\(calc\(100% - 2 \* var\(--ditty-section-gutter\)\),var\(--ditty-section-width\)\)/);
assert.ok(css.includes('main > #song-workspace .panel'),"Nested panels responsive");
assert.ok(css.includes("#vnv-global-support"),"Support card aligned");
assert.ok(css.includes("font:400 clamp(44px,6vw,66px)"),"DITTY large Cinzel");
assert.ok(css.includes("font:400 clamp(30px,4vw,42px)"),"SONG STRUCTURE smaller");
assert.ok(css.includes("aside#vnvClassToolsToolbar"),"Override overly broad 'aside' theme rule");
assert.ok(css.includes("background:transparent!important"),"Remove white dock background");
assert.ok(css.includes("#vnvClassToolsToggle"),"Retain independent Tools button");
assert.ok(!css.includes("display:none!important;\n}\nbody[data-ditty-page=\"structure\"] aside#vnvClassToolsToolbar"),"Dock not hidden");
assert.ok(shell.includes("VNV_HEADER.mount("),"VNV header unchanged");
assert.ok(panel.includes("hero.insertAdjacentElement"),"Audio desk still follows hero");
console.log("PASS DITTY-SHELL04 title hierarchy, shared width and transparent dock regression");
