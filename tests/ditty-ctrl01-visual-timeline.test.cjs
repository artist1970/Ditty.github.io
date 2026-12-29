"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const model=require("../timeline-model.js");
function song(){return model.clean({schema:model.SCHEMA,version:1,clips:[{id:"music-1",source:"music",at:10,in:5,out:15,gain:.7,mute:false}]})}
test("moving visual clip is bounded, optionally snapped and preserves source ranges",()=>{
 const original=song(),next=model.visualEdit(original,"music-1","move",2.27,.5);
 assert.equal(next.clips[0].at,12.5);
 assert.equal(next.clips[0].in,5);
 assert.equal(next.clips[0].out,15);
 assert.equal(original.clips[0].at,10);
 assert.equal(next.clips[0].gain,.7);
 assert.equal(model.visualEdit(original,"music-1","move",-100,0).clips[0].at,0);
 assert.equal(model.visualEdit(original,"music-1","move",9000,0).clips[0].at,3590);
});
test("visual left-edge trim preserves clip right edge and source bytes",()=>{
 const original=song(),next=model.visualEdit(original,"music-1","trim-start",2,0);
 assert.equal(next.clips[0].in,7);assert.equal(next.clips[0].at,12);
 assert.equal(next.clips[0].out,15);
 assert.equal(next.clips[0].at+next.clips[0].out-next.clips[0].in,20);
 assert.equal(model.visualEdit(original,"music-1","trim-start",-200,0).clips[0].in,0);
});
test("visual right trim and invalid edits reject safely",()=>{
 const original=song(),next=model.visualEdit(original,"music-1","trim-end",-3,0);
 assert.equal(next.clips[0].out,12);
 assert.equal(next.clips[0].at,10);
 assert.throws(()=>model.visualEdit(original,"music-1","move",NaN,0),/Invalid visual/);
 assert.throws(()=>model.visualEdit(original,"music-1","resize",1,0),/Invalid visual/);
 assert.throws(()=>model.visualEdit(original,"bad","move",1,0),/Unknown clip/);
 assert.throws(()=>model.visualEdit(original,"music-1","move",1,-1),/Invalid visual/);
});
test("visual surface is connected to canonical playback, storage, source-safe undo and numeric fallback",()=>{
 const panel=read("active-song-panel.js"),styles=read("active-song.css");
 for(const marker of ["as-visual-viewport","as-visual-board","as-visual-zoom","as-visual-snap","as-clip-at","as-clip-in","as-clip-out","as-undo","as-redo"]){
  assert.ok(panel.includes('id="'+marker+'"'),"Missing "+marker);
 }
 for(const marker of ["model.visualEdit(timeline,clip.id,mode,delta,grid)","model.segments(next,buffers)","commitTimeline(next)","renderVisualTimeline()"]){
  assert.ok(panel.includes(marker),"Missing integrated model/commit path "+marker);
 }
 assert.ok(panel.includes("pointercancel"));
 assert.ok(styles.includes("touch-action:pan-y"));
 assert.doesNotThrow(()=>new vm.Script(panel));
 assert.doesNotThrow(()=>new vm.Script(read("timeline-model.js")));
});
