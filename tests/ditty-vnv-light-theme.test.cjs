const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const pages=["index.html","sovereign-composer.html","original-studio.html","multitrack.html","samples-sound-design.html","song-structure.html","creative-circle.html"];
const css=fs.readFileSync(path.join(root,"ditty-vnv-light.css"),"utf8");
test("every Ditty page inherits light theme after existing cosmic CSS",()=>{
 for(const name of pages){
  const h=fs.readFileSync(path.join(root,name),"utf8");
  const cosmic=h.indexOf('href="refrain-ditty-theme.css"'),light=h.indexOf('href="ditty-vnv-light.css"');
  assert.ok(cosmic>=0&&light>cosmic&&light<h.indexOf("</head>"),name+" ordered stylesheet");
  assert.equal((h.match(/href="ditty-vnv-light\.css"/g)||[]).length,1,name+" one light stylesheet");
  assert.match(h,/<body\\s+[^>]*data-ditty-theme="refrain"(?:\\s+[^>]*)?>/,name+" themed body");
  assert.ok(!h.includes('src="ditty-vnv-light.js"'),"No new runtime theme scripts");
 }
});
test("approved Verve N Veda light palette with dark readable controls",()=>{
 for(const color of ["#FBF9F4","#FFFEFA","#252B2B","#080B0F","#B48B45"]){
  assert.ok(css.toLowerCase().includes(color.toLowerCase()),"Missing token "+color);
 }
 assert.ok(css.includes('background:#FBF9F4!important'),"Body must be light");
 assert.ok(css.includes('background:#FFFEFA!important'),"Cards must be cream");
 assert.ok(css.includes('color:#FFFEFA!important'),"Buttons must show off-white text");
 assert.ok(css.includes('color:#080B0F!important'),"Workspace content must show ink text");
 assert.ok(!css.includes("@import")&&!css.includes("url("),"No remote graphics or CSS imports");
});
test("audio project and arrangement engines remain linked",()=>{
 for(const name of ["sovereign-composer.html","multitrack.html","samples-sound-design.html"]){
  const h=fs.readFileSync(path.join(root,name),"utf8");
  assert.ok(h.includes('src="active-song-store.js"'),name+" shared song engine present");
  assert.ok(h.includes('src="ditty-project.js"'),name+" portable project codec present");
 }
});
