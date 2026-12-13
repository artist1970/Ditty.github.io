"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const sample=read("samples-sound-design.html"),composer=read("sovereign-composer.html"),home=read("index.html");
test("the uploaded editor retains all core sample workspaces and controls",()=>{
 for(const id of ["wave","files","importBtn","sampleImportEmbedded","saveLibraryEmbedded","play","trim","delete","silence","normalize","fadeIn","fadeOut","reverse","removeDC","undo","redo","makeSlices","makeTransientSlices","exportSlices","exportWav","libraryPanel","clearLibrary"]){
  assert.ok(sample.includes('id="'+id+'"'),"Missing sample control "+id);
 }
});
test("the sample lab's two inline scripts compile and remain network-free by default",()=>{
 const scripts=[...sample.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!m[1].includes("src="));
 assert.equal(scripts.length,2);
 for(const [i,script] of scripts.entries())assert.doesNotThrow(()=>new vm.Script(script[2],{filename:"sample-lab-"+i+".js"}));
 assert.ok(!sample.includes("https://gleitz.github.io/"));
 assert.ok(!sample.includes("fetch("));
});
test("composer samples tab embeds the full lab and does not reference retired sample controls",()=>{
 assert.ok(composer.includes('id="page-samples"'));
 assert.ok(composer.includes('src="samples-sound-design.html?embed=1&v=core03"'));
 assert.ok(composer.includes('href="samples-sound-design.html"'));
 assert.ok(composer.includes('event.origin!==location.origin'));
 assert.ok(composer.includes('event.source!==frame.contentWindow'));
 for(const selector of ['#sampleFiles','#sampleRate','#sampleGain','#sampleList','#sampleWave'])assert.ok(!composer.includes(selector),"Retired control still used "+selector);
});
test("main dashboard exposes the working sample lab instead of the old placeholder",()=>{
 assert.ok(home.includes('href="sovereign-composer.html#page-samples"'));
 assert.ok(home.includes('href="samples-sound-design.html"'));
});
test("the lab keeps imported audio bounded, local and safely escapes user region names",()=>{
 assert.ok(sample.includes("f.size>32*1024*1024"));
 assert.ok(sample.includes("b.duration>180"));
 assert.ok(sample.includes("history.length>8"));
 assert.ok(sample.includes("${esc(r.name)}"));
 assert.ok(sample.includes("indexedDB.open"));
 assert.ok(sample.includes("ditty-samples-lab-height"));
});
