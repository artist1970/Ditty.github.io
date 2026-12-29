"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const pages=["index.html","original-studio.html","multitrack.html","sovereign-composer.html","samples-sound-design.html","song-structure.html","creative-circle.html","release-review.html"];
const destination=p=>p.split("#")[0].split("?")[0];
test("landing exposes every commissioned Ditty workspace",()=>{
 const home=read("index.html");
 for(const page of pages.slice(1))assert.ok(home.includes('href="'+page+'"')||home.includes('href="'+page+"#"),"Missing dashboard route "+page);
});
test("Ditty's authored same-repository hyperlinks point to real files and page hash anchors",()=>{
 for(const page of pages){
  const s=read(page);
  for(const match of s.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)){
   const href=match[1];
   if(/^(?:https?:|mailto:|tel:|javascript:|data:)/i.test(href))continue;
   const dest=destination(href),hash=href.split("#")[1];
   const target=dest||page;
   if(dest)assert.ok(fs.existsSync(path.join(root,target)),page+" links to missing "+dest);
   if(hash&&dest!==""&&["page-instruments","page-samples","page-takes","page-compose","page-export"].includes(hash)){
    assert.equal(dest,"sovereign-composer.html",page+" named composer deep link");
    assert.ok(read("sovereign-composer.html").includes('target.startsWith("page-")')||read("sovereign-composer.html").includes('startsWith("page-samples")'),"Composer dynamic deep-link handler");
   }
  }
 }
});
test("shared current-song engine and original-source timeline remain present on existing seven pages",()=>{
 for(const p of pages.filter(x=>x!=="release-review.html")){
  const s=read(p);
  for(const name of ["timeline-model.js","timeline-audio.js","ditty-project.js","active-song-store.js","active-song-panel.js"])
   assert.ok(s.includes('src="'+name+'"'),p+" missing "+name);
 }
});
test("Finished Song Review is honest about scope and independently reachable",()=>{
 const home=read("index.html"),review=read("release-review.html"),script=read("release-review.js");
 assert.match(home,/href="release-review\.html"/);
 assert.match(review,/release-review-model\.js/);
 assert.match(review,/No uploads, external analysis or source changes/);
 assert.ok(!script.includes("fetch("),"No unexpected remote analysis");
});
test("the current canonical VNV shell is explicitly a two-route pilot",()=>{
 const shell=read("ditty-vnv-shell.js");
 for(const p of ["index.html","song-structure.html"])assert.match(read(p),/src="ditty-vnv-shell\.js"/);
 for(const p of pages.slice(1).filter(p=>p!=="song-structure.html"))
  assert.ok(!read(p).includes('src="ditty-vnv-shell.js"'),"Unexpected unreviewed migration "+p);
 assert.match(shell,/vnvHeaderAutoPopulate/);
});
