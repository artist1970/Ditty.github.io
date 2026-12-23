const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const codec=require("../ditty-project.js");
const timeline=require("../timeline-model.js");
const imp=require("../audio-import.js");
test("portable project has bounded 128 MiB / 192 MiB source caps",()=>{
  assert.equal(codec.MAX_TRACK_BYTES,128*1024*1024);
  assert.equal(codec.MAX_TOTAL_BYTES,192*1024*1024);
  assert.doesNotThrow(()=>imp.inspect({name:"long-form.mp3",type:"audio/mpeg",size:110*1024*1024},codec.MAX_TRACK_BYTES));
  assert.throws(()=>imp.inspect({name:"oversize.wav",type:"audio/wav",size:129*1024*1024},codec.MAX_TRACK_BYTES),/128 MiB/);
  assert.equal(codec.MAX_EDIT_SINGLE,16*1024*1024,"Derived edit cap unchanged");
});
test("Ditty active-song local cap accounts for base64 and edits",()=>{
  const store=require("../active-song-store.js");
  assert.equal(store.MAX_CHARS,336*1024*1024);
});
test("Ditty 60-minute timeline remains unchanged",()=>{
  assert.equal(timeline.MAX_DURATION,3600);
  const full=timeline.defaults({voice:1800,music:0});
  assert.equal(timeline.duration(full),1800);
  const tooLong={...full,clips:[{...full.clips[0],out:3601}]};
  assert.throws(()=>timeline.clean(tooLong),/Invalid timeline clip/);
});
test("Original files and data-revision safeguards remain",()=>{
 const project=fs.readFileSync(path.join(root,"ditty-project.js"),"utf8");
 const store=fs.readFileSync(path.join(root,"active-song-store.js"),"utf8");
 assert.match(project,/sha256:await digest\(bytes\)/);
 assert.match(project,/check\(await digest\(bytes\)===asset.sha256/);
 assert.match(store,/expectedRevision!==null&&old\?\.revision!==expectedRevision/);
 assert.match(store,/const DB="ditty_active_song_v1"/);
});
