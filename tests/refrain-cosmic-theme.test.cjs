const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const base=path.resolve(__dirname,"..");
const pages=["index.html","sovereign-composer.html","original-studio.html","multitrack.html","samples-sound-design.html","song-structure.html","creative-circle.html"];
const css=fs.readFileSync(path.join(base,"refrain-ditty-theme.css"),"utf8");

test("all seven existing Ditty pages load one Refrain theme last",()=>{
 for(const page of pages){
   const html=fs.readFileSync(path.join(base,page),"utf8");
   const head=html.slice(0,html.indexOf("</head>"));
   assert.equal((html.match(/data-ditty-theme="refrain"/g)||[]).length,1,page+" has one scoped body marker");
   assert.equal((head.match(/href="refrain-ditty-theme\.css"/g)||[]).length,1,page+" has one theme link");
   assert.ok(head.lastIndexOf('href="refrain-ditty-theme.css"')>head.lastIndexOf("</style>"),page+" theme follows inline CSS");
   assert.ok(head.lastIndexOf('href="refrain-ditty-theme.css"')>head.lastIndexOf('href="active-song.css"') || !head.includes('href="active-song.css"'),page+" theme follows active-song");
 }
});
test("the palette matches Refrain contrast and layout contracts",()=>{
 for(const color of ["#041027","#0c2246","#103260","#f6f8ff","#65aef0"])assert.ok(css.includes(color),"Missing expected color "+color);
 for(const selector of ['body[data-ditty-theme="refrain"]','.active-song-desk','#as-timeline-clips','.sidebar','.panel','.page-head','.transport','.step.on'])assert.ok(css.includes(selector),"Missing visual selector "+selector);
 assert.ok(!css.includes("display:none"),"Theme should not hide studio tools or audio layers");
 assert.ok(!css.includes("@import"),"No additional remote imports");
 assert.ok(!/url\s*\(/.test(css),"No remotely fetched background images");
 const light="#f6f8ff";
 const luminance=hex=>{
  let rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
 };
 for(const dark of ["#041027","#0c2246","#103260","#081c3d"]){
   const contrast=(luminance(light)+.05)/(luminance(dark)+.05);
   assert.ok(contrast>=7,light+" on "+dark+" contrast "+contrast.toFixed(2));
 }
});
test("Sovereign Composer keeps original controls and gains roomier layout",()=>{
 const html=fs.readFileSync(path.join(base,"sovereign-composer.html"),"utf8");
 for(const id of ["page-studio","page-compose","tracks","sections","newProject","saveProject"]){
  assert.ok(html.includes('id="'+id+'"'),"Missing original composer control "+id);
 }
 for(const token of [".app > aside",".page .panel-title",".page .transport",".page .field",".page .track-list","@media(max-width:900px)"]){
  assert.ok(css.includes(token),"Missing composer spacing rule "+token);
 }
});
test("embedded Samples lab remains embedded",()=>{
 const html=fs.readFileSync(path.join(base,"samples-sound-design.html"),"utf8");
 assert.ok(html.includes('get("embed")==="1"')||html.includes('get("embed")===\'1\'')||html.includes('get("embed")==="1"')||html.includes('get("embed")==="1"')||html.includes('get("embed")=== "1"'),"Embedded mode query parsing preserved");
 assert.ok(css.includes("html.embedded"),"Embedded page has scoped spacing rule");
});
