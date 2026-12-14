"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("each source-preview graph controls canonical transport, not its former private player",()=>{
 const graph=read("active-song-panel.js");
 for(const x of ['const transport=root.DittySongTransport','DittyTimelineAudio.create()','transport.seek','transport.play()','publishTimeline(next)','id="as-clip-at"','id="as-clip-in"','id="as-clip-out"','id="as-undo"','id="as-redo"','wavMix(mixed)'])assert.ok(graph.includes(x),"Disconnected graph: "+x);
 assert.ok(!graph.includes("player=source"),"Graph must not schedule private preview source");
});
test("Multitrack connects original, synthesizer and derived clips to the same scheduler",()=>{
 const m=read("multitrack.js");
 for(const term of ["timelineTransport=window.DittySongTransport","timelineTransport.play()","timelineTransport.render","syncRuntime()","arrangement=decoded.timeline","editedAssets=decoded.edits","lastRevision=session.revision","activeSong.onChange"])assert.ok(m.includes(term),"Missing connection: "+term);
 assert.ok(!m.includes("source.start(now,seek)"),"Old independent playback path must not remain active");
 assert.ok(!m.includes("source.start(0)}const mixed"),"Old start-at-zero mix exporter must not remain active");
});
test("song structure and composer expose shared section/transport links without removing preview",()=>{
 const song=read("song-structure.js"),composer=read("sovereign-composer.html");
 assert.ok(song.includes("window.DittyTimelineAlign.sections(plan)"));
 assert.ok(song.includes("audio.seek("));
 for(const id of ["playSongBtn","seekComposerSection","playBtn"])assert.ok(composer.includes('id="'+id+'"'));
 assert.ok(composer.includes('window.DittySongTransport'));
 assert.ok(composer.includes("Preview selected pattern"));
});
test("sample edited WAV becomes a protected portable take, never mutates original",()=>{
 const sample=read("samples-sound-design.html"),store=read("active-song-store.js"),codec=read("ditty-project.js");
 assert.ok(sample.includes("publishEditedTake"));
 assert.ok(sample.includes("confirm("));
 assert.ok(store.includes('const edits={...(decoded.edits||{}),[id]:file}'));
 assert.ok(store.includes('await saveProjectText(text,current.revision)'));
 assert.ok(codec.includes('Clip references missing edited audio'));
 assert.ok(codec.includes('Edited clip integrity mismatch'));
});
test("atomic project compare and swap prevents stale tab from writing in another transaction",()=>{
 const store=read("active-song-store.js");
 assert.ok(store.includes('db.transaction(STORE,"readwrite")'));
 assert.ok(store.includes('if(expectedRevision!==null&&old?.revision!==expectedRevision){tx.abort();return}'));
 assert.ok(store.includes('await saveProjectText(text,current.revision)'));
 assert.ok(read("app.js").includes('window.addEventListener("DOMContentLoaded"'));
});
test("common audio scheduler and timeline modules load before project/UI scripts on all seven pages",()=>{
 const pages=["index.html","original-studio.html","multitrack.html","song-structure.html","creative-circle.html","sovereign-composer.html","samples-sound-design.html"];
 for(const page of pages){
  const s=read(page),at=x=>s.indexOf('src="'+x+'"');
  for(const x of ["timeline-model.js","timeline-align.js","timeline-audio.js","ditty-project.js","active-song-panel.js"])assert.ok(at(x)>=0,page+": missing "+x);
  assert.ok(at("timeline-model.js")<at("ditty-project.js"),page+": old codec before model");
  assert.ok(at("timeline-audio.js")<at("active-song-panel.js"),page+": UI before transport");
 }
});
