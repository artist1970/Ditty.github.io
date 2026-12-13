"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.join(__dirname,".."),source=fs.readFileSync(path.join(root,"sovereign-composer.html"),"utf8");
test("artist-provided composer is present and retains main creative workspaces",()=>{
 for(const id of ["page-studio","page-compose","page-instruments","page-samples","page-mix","page-takes","page-assistant","page-export","pianoGrid","exportWav","saveProject"]){
  assert.ok(source.includes('id="'+id+'"'),"Missing artist-supplied workspace "+id);
 }
});
test("all in-document JavaScript compiles",()=>{
 const scripts=[...source.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(x=>!x[1].includes("src="));
 assert.equal(scripts.length,1);
 assert.doesNotThrow(()=>new vm.Script(scripts[0][2],{filename:"sovereign-composer-inline.js"}));
});
test("import is guarded before loading untrusted project JSON",()=>{
 assert.ok(source.includes("function validateProject(p)"));
 assert.ok(source.includes("project=validateProject(p)"));
 assert.ok(source.includes("f.size>250000"));
 assert.ok(source.includes("project=validateProject(JSON.parse(JSON.stringify(take.snapshot)))"));
});
test("standalone composition projects are clearly distinguished from source-protected audio",()=>{
 assert.ok(source.includes("validated editable patterns"));
 assert.ok(source.includes("source-preserving .ditty audio archives"));
 assert.ok(source.includes("does not embed imported audio samples"));
});
