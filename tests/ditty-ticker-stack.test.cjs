"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const shell=read("ditty-vnv-shell.js");
const style=read("ditty-vnv-shell.css");
for(const page of ["index.html","song-structure.html"]){
 const html=read(page);
 assert.equal((html.match(/vnv-333-ticker\.js/g)||[]).length,1,"Exactly one 333 engine");
 assert.equal((html.match(/vnv-ticker-autopopulate\.js/g)||[]).length,1,"Exactly one AutoPopulate engine");
 assert.equal((html.match(/vnv-header-autopopulate\.js/g)||[]).length,1,"Exactly one header engine");
 assert.ok(html.indexOf("vnv-333-ticker.js")<html.indexOf("vnv-ticker-autopopulate.js"));
 assert.ok(html.indexOf("vnv-ticker-autopopulate.js")<html.indexOf("vnv-header-autopopulate.js"));
}
assert.match(shell,/function enforceTickerStack\(\)/);
assert.match(shell,/first\.nextElementSibling!==second/);
assert.match(shell,/second\.nextElementSibling!==header/);
assert.match(shell,/document\.addEventListener\("DOMContentLoaded",enforceTickerStack/);
assert.ok(!shell.includes("cloneNode")&&!shell.includes("removeChild"),"No ticker replacement");
assert.match(style,/top:var\(--vnv-333-ticker-height,33px\)!important/);
assert.doesNotThrow(()=>new Function(shell));
console.log("PASS Ditty canonical ticker adjacency, load order and sticky spacing");
