"use strict";
/* FA02F: real Chromium smoke probe. Run with: npm install playwright && node tests/browser-smoke.cjs */
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"..");
const mime={".html":"text/html;charset=utf-8",".js":"application/javascript;charset=utf-8",".css":"text/css;charset=utf-8",".json":"application/json;charset=utf-8",".wav":"audio/wav"};
function wav(){
 const rate=22050,frames=rate*2,ab=Buffer.alloc(44+frames*2);
 ab.write("RIFF",0);ab.writeUInt32LE(ab.length-8,4);ab.write("WAVEfmt ",8);
 ab.writeUInt32LE(16,16);ab.writeUInt16LE(1,20);ab.writeUInt16LE(1,22);
 ab.writeUInt32LE(rate,24);ab.writeUInt32LE(rate*2,28);ab.writeUInt16LE(2,32);ab.writeUInt16LE(16,34);
 ab.write("data",36);ab.writeUInt32LE(frames*2,40);
 for(let i=0;i<frames;i++)ab.writeInt16LE(Math.round(Math.sin(2*Math.PI*220*i/rate)*7500),44+i*2);
 return ab;
}
async function main(){
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost"),requested=decodeURIComponent(u.pathname);
  const file=path.resolve(root,"."+requested);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end("Not found");return}
  res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream","cache-control":"no-store"});fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const origin="http://127.0.0.1:"+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:["--no-sandbox","--autoplay-policy=no-user-gesture-required"]});
  const ctx=await browser.newContext({acceptDownloads:true}),page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("dialog",dialog=>void dialog.accept());
  await page.goto(origin+"/index.html",{waitUntil:"load"});
  await page.locator("#as-audio").setInputFiles({name:"forensic-test.wav",mimeType:"audio/wav",buffer:wav()});
  await page.waitForFunction(()=>document.querySelector("#as-title")?.textContent.includes("forensic-test"),{timeout:30000});
  await page.locator("#as-song-play").waitFor({state:"visible"});
  await page.waitForFunction(()=>!document.querySelector("#as-song-play")?.disabled);
  const initial=await page.locator("#as-timeline-clips button").count();
  assert.equal(initial,1,"Original music should create exactly one scheduled clip.");
  await page.locator("#as-song-play").click();
  await page.waitForTimeout(300);
  assert.ok((await page.locator("#as-song-seek").inputValue())>0,"Audible transport should advance the graph playhead.");
  await page.locator("#as-song-stop").click();
  await page.locator("#as-clip-at").fill("0.5");
  await page.locator("#as-clip-apply").click();
  try{
   await page.waitForFunction(async()=>{
    const saved=await window.DittyActiveSong.loadProject();
    return saved&&JSON.parse(saved.text).timeline?.clips[0]?.at===.5;
   },null,{timeout:12000});
  }catch(e){throw Error("Clip not persisted: "+await page.locator("#as-status").textContent()+" · "+e.message)}
  assert.equal(Number(await page.locator("#as-clip-at").inputValue()),.5);
  await page.locator("#as-split").fill("1.00");
  await page.locator("#as-split-btn").click();
  await page.waitForFunction(async()=>{
   const current=await window.DittyActiveSong.loadProject();
   return current&&JSON.parse(current.text).timeline?.clips.length===2;
  },null,{timeout:12000});
  await page.waitForFunction(()=>document.querySelectorAll("#as-timeline-clips button").length===2,null,{timeout:12000});
  const download=page.waitForEvent("download");
  await page.locator("#as-mix-export").click();
  const saved=await download;
  assert.ok(saved.suggestedFilename().endsWith(".wav"));
  assert.equal(await page.locator("#as-mix-export").isDisabled(),false);
  await page.goto(origin+"/multitrack.html");
  await page.waitForFunction(()=>document.querySelector("#as-title")?.textContent.includes("forensic-test"));
  await page.waitForFunction(()=>Number(document.querySelector("#mix-position")?.max)>2.4);
  await page.goto(origin+"/sovereign-composer.html#page-samples");
  await page.waitForFunction(()=>document.querySelector("#as-title")?.textContent.includes("forensic-test"));
  assert.ok((await page.locator("#samplesLabFrame").getAttribute("src")).includes("samples-sound-design.html"));
  await page.locator("#as-song-play").click();
  await page.waitForTimeout(180);
  assert.ok(Number(await page.locator("#as-song-seek").inputValue())>0);
  await page.locator("#as-song-stop").click();
  await page.locator("#as-start").fill("0");
  await page.locator("#as-end").fill("0.75");
  await page.locator("#as-send").click();
  const sample=page.frameLocator("#samplesLabFrame");
  await sample.locator("#sampleLoadActive").click();
  await page.waitForFunction(()=>{
   const iframe=document.querySelector("#samplesLabFrame");
   return !!iframe?.contentDocument?.querySelector("#fileInfo")?.textContent?.includes("forensic-test");
  },null,{timeout:12000});
  await sample.locator("#normalize").click();
  await sample.locator("#sampleSaveTake").click();
  await page.waitForFunction(async()=>{
   const saved=await window.DittyActiveSong.loadProject();
   const state=saved?JSON.parse(saved.text):null;
   return Object.keys(state?.edits||{}).length===1&&state?.timeline?.clips.length===3;
  },null,{timeout:12000});
  assert.deepEqual(errors,[],"Unexpected browser page exceptions: "+errors.join("; "));
  console.log("PASS: Chromium audio import → playhead → clip move/split → WAV export → Multitrack → Composer → Samples edited take");
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
}
main().catch(e=>{console.error(e);process.exitCode=1});
