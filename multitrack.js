"use strict";
// DITTY-02: local, non-destructive two-track arrangement. No network calls or source mutation.
const $=id=>document.getElementById(id);
const tracks={voice:{buffer:null,file:null},music:{buffer:null,file:null},synth:{buffer:null,file:null}};
const timelineModel=window.DittyTimelineModel;
const timelineTransport=window.DittySongTransport||(window.DittySongTransport=window.DittyTimelineAudio.create());
let arrangement=null,editedAssets={},editedBuffers={};
let context=null,startedAt=0,pausedAt=0,playing=false,nodes=[],tick=0,endTimer=0;
const status=text=>$("mix-status").textContent=text;
function duration(){return timelineTransport.getState().duration||Math.max(0,...Object.values(tracks).map(t=>t.buffer?.duration||0))}
function timelineBuffers(){return {...editedBuffers,...Object.fromEntries(["voice","music","synth"].map(k=>[k,tracks[k].buffer]))}}
function syncRuntime(){
 const source=timelineBuffers();
 const plan=arrangement||timelineModel.defaults({voice:tracks.voice.buffer?.duration,music:tracks.music.buffer?.duration});
 const runtime={...plan,clips:[...plan.clips]};
 if(tracks.synth.buffer&&!runtime.clips.some(c=>c.source==="synth"))runtime.clips.push({id:"runtime-synth",source:"synth",at:0,in:0,out:tracks.synth.buffer.duration,gain:1,mute:false});
 const valid=timelineModel.clean(runtime);timelineModel.segments(valid,source);
 timelineTransport.setData(valid,source,Object.fromEntries(["voice","music","synth"].map(k=>[k,gain(k)])));
}
function loaded(){return Object.values(tracks).some(t=>t.buffer)}
function format(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function gain(kind){return $(kind+"-mute").checked?0:Number($(kind+"-gain").value)/100}
function refresh(){const d=duration();$("mix-play").disabled=!loaded();$("mix-export").disabled=!loaded();$("mix-stop").disabled=!playing;$("mix-position").disabled=!loaded();$("mix-position").max=String(Math.max(d,.01));$("mix-position").value=String(Math.min(pausedAt,d));$("mix-time").textContent=format(pausedAt)+" / "+format(d);window.DittyPlaybackMap?.update(pausedAt,d)}
function position(){return playing&&context?Math.min(duration(),Math.max(0,context.currentTime-startedAt)):pausedAt}
function teardown(){clearInterval(tick);clearTimeout(endTimer);for(const item of nodes){try{item.source.stop()}catch{}try{item.source.disconnect();item.gain.disconnect()}catch{}}nodes=[];playing=false}
function stop(reset=true){if(reset)timelineTransport.stop();else timelineTransport.pause();pausedAt=timelineTransport.getState().position;playing=false;refresh()}
async function getContext(){context??=new (window.AudioContext||window.webkitAudioContext)();await context.resume();return context}
function renderLevels(){for(const kind of ["voice","music","synth"]){$(kind+"-level").textContent=Math.round(gain(kind)*100)+"%"+($(kind+"-mute").checked?" (muted)":"");for(const n of nodes)if(n.kind===kind)n.gain.gain.value=gain(kind)}timelineTransport.setGains(Object.fromEntries(["voice","music","synth"].map(k=>[k,gain(k)])))}
async function load(kind,file){if(!file)return;if(kind==="voice"&&tracks.voice.file&&$("voice-lock").checked){status("Original vocal is protected. Uncheck the voice source lock before replacing it.");return}stop();status("Decoding "+file.name+" locally…");try{const ctx=await getContext();const bytes=await file.arrayBuffer();const buffer=await ctx.decodeAudioData(bytes.slice(0));
 if(arrangement){
  if(arrangement.clips.some(c=>c.source===kind&&c.out>buffer.duration+.01))throw Error("New recording is shorter than existing positioned clips; change the clip range before replacing this source.");
  if(!arrangement.clips.some(c=>c.source===kind))arrangement=timelineModel.add(arrangement,{id:"source-"+kind,source:kind,at:0,in:0,out:buffer.duration,gain:1,mute:false});
 }
 tracks[kind]={file,buffer};$(kind+"-info").textContent=file.name+" · "+format(buffer.duration)+" · "+buffer.numberOfChannels+" channel(s)";status("Track ready. Source preserved in browser memory.");window.DittyTempoUI?.clear();refresh();updateVoiceLock();window.DittyPlaybackMap?.reset();window.DittyPlaybackMap?.render(attachedStructure,duration());try{syncRuntime()}catch(err){status("Timeline needs review: "+err.message)}scheduleCurrentSong()}catch(e){status("Cannot decode this file in your browser: "+e.message)}}
async function play(){
 try{syncRuntime();timelineTransport.seek(pausedAt);await timelineTransport.play();status("Playing the shared editable clip arrangement locally.")}
 catch(e){status("Timeline play failed: "+e.message)}
}
function wav(buffer){const n=buffer.length,ch=buffer.numberOfChannels,rate=buffer.sampleRate,bytes=44+n*ch*2;const out=new ArrayBuffer(bytes),d=new DataView(out);let o=0;function s(v){for(let i=0;i<v.length;i++)d.setUint8(o++,v.charCodeAt(i))}function u16(n){d.setUint16(o,n,true);o+=2}function u32(n){d.setUint32(o,n,true);o+=4}s("RIFF");u32(bytes-8);s("WAVEfmt ");u32(16);u16(1);u16(ch);u32(rate);u32(rate*ch*2);u16(ch*2);u16(16);s("data");u32(bytes-44);const arrays=Array.from({length:ch},(_,i)=>buffer.getChannelData(i));for(let i=0;i<n;i++)for(let j=0;j<ch;j++){const v=Math.max(-1,Math.min(1,arrays[j][i]));d.setInt16(o,v<0?v*32768:v*32767,true);o+=2}return new Blob([out],{type:"audio/wav"})}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
async function exportMix(){
 if(!loaded())return;const button=$("mix-export");button.disabled=true;
 status("Rendering the same positioned clips used for live playback…");
 try{syncRuntime();const mixed=await timelineTransport.render({sampleRate:44100});download(window.DittyWaveClips.wavMix(mixed),"ditty-timeline-mix.wav");status("Shared timeline mix exported. Original audio unchanged.")}
 catch(e){status("Timeline export failed: "+e.message)}
 finally{button.disabled=!loaded()}
}
for(const kind of ["voice","music"]){$(kind+"-file").addEventListener("change",e=>{void load(kind,e.target.files[0]);e.target.value=""});$(kind+"-gain").addEventListener("input",renderLevels);$(kind+"-mute").addEventListener("change",renderLevels)}
$("mix-play").addEventListener("click",play);
$("mix-stop").addEventListener("click",()=>{stop();status("Playback stopped.")});
$("mix-export").addEventListener("click",exportMix);
$("mix-position").addEventListener("input",e=>{const p=Number(e.target.value);if(playing)stop(false);timelineTransport.seek(Math.min(duration(),Math.max(0,p)));pausedAt=timelineTransport.getState().position;refresh()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing){stop(false);status("Playback paused when the page became hidden.")}});
window.addEventListener("pagehide",()=>{stop();context?.close()});
timelineTransport.subscribe(state=>{pausedAt=state.position;playing=state.playing;refresh()});
renderLevels();refresh();

/* DITTY-DEV01 project layer. Never alters the source file bytes. */
const codec=window.DittyProjectCodec;
const projectStatus=message=>$("project-status").textContent=message;
let projectBusy=false;
let attachedStructure=null;
let attachedComposition=null;
function showComposition(){const c=attachedComposition; $("composition-status").textContent=c?("Attached "+c.project.name+" · "+c.project.tracks.length+" synth tracks · "+c.project.sections.length+" sections. Source audio is separate."):"No editable composition attached.";$("composition-download").disabled=!c;$("composition-map").disabled=!c;$("composition-remove").disabled=!c;$("synth-render").disabled=!c;$("synth-clear").disabled=!tracks.synth.buffer;}
function showStructure(){const plan=attachedStructure; $("structure-status").textContent=plan?("Attached: "+plan.title+" · "+plan.sections.length+" sections · "+plan.tempo+" BPM. This plan is descriptive and does not edit the audio."):"No song structure attached."; $("structure-remove").disabled=!plan;$("structure-download").disabled=!plan;window.DittyPlaybackMap?.reset();window.DittyPlaybackMap?.render(plan,duration());}
function updateVoiceLock(){const locked=$("voice-lock").checked&&!!tracks.voice.file;$("voice-file").disabled=locked;$("voice-file").title=locked?"Uncheck the source lock to replace the original vocal file.":""}
$("voice-lock").addEventListener("change",updateVoiceLock);
const snapshots=[],redone=[];
function settings(){return Object.fromEntries(["voice","music","synth"].map(k=>[k,{gain:Number($(k+"-gain").value),mute:$(k+"-mute").checked}]))}
function applySettings(snapshot){for(const k of ["voice","music","synth"]){$(k+"-gain").value=String(snapshot[k].gain);$(k+"-mute").checked=snapshot[k].mute}renderLevels()}
function historyButtons(){$("mix-undo").disabled=!snapshots.length;$("mix-redo").disabled=!redone.length}
function remember(before){snapshots.push(before);if(snapshots.length>50)snapshots.shift();redone.length=0;historyButtons()}
for(const k of ["voice","music","synth"]){
 const slider=$(k+"-gain"),mute=$(k+"-mute");
 let starting=null;
 slider.addEventListener("pointerdown",()=>{starting=settings()});
 slider.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(e.key)&&starting===null)starting=settings()});
 slider.addEventListener("change",()=>{if(starting){if(JSON.stringify(starting)!==JSON.stringify(settings()))remember(starting);starting=null}});
 slider.addEventListener("blur",()=>{if(starting){if(JSON.stringify(starting)!==JSON.stringify(settings()))remember(starting);starting=null}});
 mute.addEventListener("change",()=>{const after=settings(),before=JSON.parse(JSON.stringify(after));before[k].mute=!after[k].mute;remember(before)});
}
$("mix-undo").addEventListener("click",()=>{if(!snapshots.length)return;const current=settings();const old=snapshots.pop();redone.push(current);applySettings(old);historyButtons();projectStatus("Mix setting restored. Source audio unchanged.")});
$("mix-redo").addEventListener("click",()=>{if(!redone.length)return;const current=settings();const next=redone.pop();snapshots.push(current);applySettings(next);historyButtons();projectStatus("Mix change reapplied. Source audio unchanged.")});
function downloadProject(content){
 const blob=new Blob([content],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="ditty-project.ditty";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
$("project-save").addEventListener("click",async()=>{
 if(projectBusy||synthBusy)return;if(!loaded()){projectStatus("Import at least one original recording before saving a portable audio project.");return}
 projectBusy=true;$("project-save").disabled=true;projectStatus("Encoding original recordings and checking integrity locally…");
 try{
  const state={timeline:arrangement,edits:editedAssets,title:$("project-title").value,voiceLocked:$("voice-lock").checked,structure:attachedStructure,composition:attachedComposition,synthMix:settings().synth,tracks:Object.fromEntries(["voice","music"].map(k=>[k,{file:tracks[k].file,...settings()[k]}]))};
  const text=await codec.encode(state);await activeSong.saveProjectText(text,lastRevision);lastRevision=(await activeSong.loadProject()).revision;downloadProject(text);projectStatus("Portable project download requested. Keep the .ditty file safely; it includes your original recordings.")
 }catch(e){projectStatus("Project save failed: "+e.message)}
 finally{projectBusy=false;$("project-save").disabled=false}
});
async function restoreSessionProject(decoded){
 const ctx=await getContext(),next={},nextEdits={};
 for(const k of ["voice","music"]){
  const original=decoded.tracks[k].file;
  next[k]={file:original,buffer:original?await ctx.decodeAudioData((await original.arrayBuffer()).slice(0)):null};
 }
 for(const [id,file] of Object.entries(decoded.edits||{})){
  nextEdits[id]=await ctx.decodeAudioData((await file.arrayBuffer()).slice(0));
 }
 stop();
 for(const k of ["voice","music"]){
  tracks[k]=next[k];$(k+"-gain").value=String(decoded.tracks[k].gain);$(k+"-mute").checked=decoded.tracks[k].mute;
  $(k+"-info").textContent=next[k].file?next[k].file.name+" · "+format(next[k].buffer.duration)+" · "+next[k].buffer.numberOfChannels+" channel(s)":"No recording loaded.";
 }
 $("project-title").value=decoded.title;$("voice-lock").checked=decoded.voiceLocked;
 attachedStructure=decoded.structure;showStructure();attachedComposition=decoded.composition;
 arrangement=decoded.timeline||timelineModel.defaults({voice:next.voice.buffer?.duration,music:next.music.buffer?.duration});editedAssets=decoded.edits||{};editedBuffers=nextEdits;
 tracks.synth={buffer:null,file:null};
 $("synth-info").textContent=decoded.composition?"Editable composition restored. Render synth layer to hear it.":"No synthesized layer loaded.";
 $("synth-gain").value=String(decoded.synthMix.gain);$("synth-mute").checked=decoded.synthMix.mute;showComposition();
 window.DittyTempoUI?.clear();snapshots.length=0;redone.length=0;historyButtons();renderLevels();updateVoiceLock();refresh();
 syncRuntime();window.DittyPlaybackMap?.render(attachedStructure,duration());
}
const activeSong=window.DittyActiveSong;
let autoTimer=0,sessionQueue=Promise.resolve(),restoring=false,lastRevision=null,committing=false;
function scheduleCurrentSong(){
 if(restoring||projectBusy||synthBusy||!loaded())return;
 clearTimeout(autoTimer);
 autoTimer=setTimeout(()=>{
  const expectedRevision=lastRevision;
  const state={timeline:arrangement,edits:editedAssets,title:$("project-title").value,voiceLocked:$("voice-lock").checked,structure:attachedStructure,composition:attachedComposition,synthMix:settings().synth,tracks:Object.fromEntries(["voice","music"].map(k=>[k,{file:tracks[k].file,...settings()[k]}]))};
  sessionQueue=sessionQueue.catch(()=>{}).then(async()=>{
   const text=await codec.encode(state);
   committing=true;try{await activeSong.saveProjectText(text,expectedRevision);lastRevision=(await activeSong.loadProject()).revision}finally{committing=false}
  }).catch(e=>projectStatus("Local current-song save unavailable: "+e.message+". Download your .ditty project to preserve work."));
 },900);
}
$("project-open").addEventListener("change",async e=>{
 const file=e.target.files?.[0];e.target.value="";if(!file||projectBusy||synthBusy)return;
 if(tracks.voice.file&&$("voice-lock").checked){projectStatus("Original vocal is protected. Uncheck its source lock before replacing it.");return}
 if(loaded()&&!window.confirm("Open a different song and replace this session? Save your current project first."))return;
 projectBusy=true;$("project-save").disabled=true;projectStatus("Verifying portable song and restoring source tracks locally…");
 try{
  if(file.size>Math.ceil((codec.MAX_TOTAL_BYTES+codec.MAX_EDIT_BYTES)*4/3)+codec.MAX_STRUCTURE_CHARS+codec.MAX_COMPOSITION_CHARS+16000)throw Error("Project file exceeds supported limit.");
  const text=await file.text(),decoded=await codec.decode(text);
  restoring=true;
  await restoreSessionProject(decoded);
  await activeSong.saveProjectText(text,null,{newSong:true});lastRevision=(await activeSong.loadProject()).revision;
  projectStatus("Original tracks, composition and song plan restored. Current song is available across Ditty pages.");
 }catch(err){projectStatus("Song import failed: "+err.message)}
 finally{restoring=false;projectBusy=false;$("project-save").disabled=false}
});
for(const id of ["voice-gain","music-gain","synth-gain","voice-mute","music-mute","synth-mute","voice-lock","project-title"]){
 $(id).addEventListener("change",scheduleCurrentSong);
}
void (async()=>{
 try{
  const session=await activeSong.loadProject();
  if(!session||loaded())return;
  restoring=true;
  await restoreSessionProject(await codec.decode(session.text));lastRevision=session.revision;
  projectStatus("Current song automatically reopened from local browser storage.");
 }catch(err){projectStatus("Could not automatically reopen current song: "+err.message)}
 finally{restoring=false}
})();
activeSong.onChange(event=>{
 const kind=event?.detail?.kind||event?.data?.kind;
 if(kind!=="project"||restoring||projectBusy||committing)return;
 void (async()=>{
  try{
   const session=await activeSong.loadProject();
   if(!session||session.revision===lastRevision||restoring)return;
   restoring=true;clearTimeout(autoTimer);
   await restoreSessionProject(await codec.decode(session.text));lastRevision=session.revision;
   projectStatus("Current song refreshed from another Ditty workspace.");
  }catch(e){projectStatus("Unable to synchronize song: "+e.message)}
  finally{restoring=false}
 })();
});
updateVoiceLock();historyButtons();
$("structure-attach").addEventListener("change",async event=>{
 const file=event.target.files?.[0];event.target.value="";if(!file||projectBusy)return;
 try{if(file.size>130000)throw Error("Song structure file is too large.");const value=window.DittySongStructureModel.clean(JSON.parse(await file.text()));attachedStructure=value;showStructure();scheduleCurrentSong();projectStatus("Song structure attached locally. Download your .ditty project to preserve this attachment.")}
 catch(e){projectStatus("Structure not attached: "+e.message+". Existing plan preserved.")}
});
$("structure-remove").addEventListener("click",()=>{if(projectBusy||!attachedStructure)return;attachedStructure=null;showStructure();scheduleCurrentSong();projectStatus("Song structure removed from this session. Download your project to save this change.")});
$("structure-download").addEventListener("click",()=>{if(!attachedStructure||projectBusy)return;const blob=new Blob([JSON.stringify(attachedStructure,null,2)],{type:"application/json"});download(blob,"ditty-attached-structure.ditty-structure");projectStatus("Attached song structure download requested.")});
showStructure();
$("composition-attach").addEventListener("change",async event=>{
 const file=event.target.files?.[0];event.target.value="";if(!file||projectBusy)return;
 try{if(file.size>270000)throw Error("Composition JSON exceeds import limit.");const valid=window.DittyCompositionModel.validate(JSON.parse(await file.text()));attachedComposition=valid;scheduleCurrentSong();stop();tracks.synth={buffer:null,file:null};showComposition();$("synth-info").textContent="Composition attached. Render synth to hear it alongside original audio.";refresh();projectStatus("Editable composition attached. Download the .ditty project to preserve it.")}catch(e){projectStatus("Composition attachment rejected: "+e.message+". Existing composition unchanged.")}
});
$("composition-map").addEventListener("click",()=>{
 if(!attachedComposition||projectBusy||synthBusy)return;
 if(attachedStructure&&!window.confirm("Replace the current song map with section names and bar counts from your attached Sovereign Composer? Your previous song-map notes will not be carried into the new map."))return;
 try{const structure=window.DittyCompositionBridge.toStructure(attachedComposition);attachedStructure=structure;showStructure();scheduleCurrentSong();projectStatus("Song map updated from Sovereign Composer. Download your .ditty project to preserve the new map. Audio remains untouched.")}
 catch(e){projectStatus("Song map conversion rejected: "+e.message)}
});
$("composition-remove").addEventListener("click",()=>{if(projectBusy||synthBusy||!attachedComposition)return;attachedComposition=null;scheduleCurrentSong();stop();tracks.synth={buffer:null,file:null};showComposition();$("synth-info").textContent="No synthesized layer loaded.";refresh();projectStatus("Composition detached locally. Download project to save this change.")});
$("composition-download").addEventListener("click",()=>{if(!attachedComposition||projectBusy||synthBusy)return;download(new Blob([JSON.stringify(attachedComposition,null,2)],{type:"application/json"}),"ditty-composition.ditty-composition");projectStatus("Editable composition downloaded for Sovereign Composer.")});
showComposition();
let synthBusy=false;
$("synth-render").addEventListener("click",async()=>{
 if(synthBusy||projectBusy||!attachedComposition)return;
 synthBusy=true;$("synth-render").disabled=true;$("synth-info").textContent="Rendering editable notes locally. Original audio will remain untouched.";
 try{
  const rendered=await window.DittyCompositionRenderer.render(attachedComposition,{useHarmonySamples:$("synth-harmony-samples").checked});
  stop();tracks.synth={file:null,buffer:rendered};
  $("synth-info").textContent=($("synth-harmony-samples").checked?"Harmony sample-enabled render (local fallback where unavailable). ":"Local synthesis render. ")+"Synth arrangement: "+format(rendered.duration)+" · "+rendered.numberOfChannels+" channels. Mix and export with the original tracks.";
  refresh();window.DittyPlaybackMap?.reset();syncRuntime();window.DittyPlaybackMap?.render(attachedStructure,duration());
 }catch(e){$("synth-info").textContent="Synth render failed: "+e.message+". Existing layer remains unchanged."}
 finally{synthBusy=false;showComposition()}
});
$("synth-gain").addEventListener("input",renderLevels);
$("synth-mute").addEventListener("change",renderLevels);
$("synth-clear").addEventListener("click",()=>{
 if(synthBusy||projectBusy)return;stop();tracks.synth={file:null,buffer:null};$("synth-info").textContent="Synth layer cleared. Editable composition preserved.";syncRuntime();refresh();showComposition();
});

/* DITTY-DEV07 — read-only, artist-initiated tempo estimation. */
(function(){
 let last=null;
 const result=$("tempo-result"),analyze=$("tempo-analyze"),clear=$("tempo-clear");
 function reset(){last=null;result.textContent="No analysis performed. Your recordings and manual timing markers are unchanged.";clear.disabled=true}
 analyze.addEventListener("click",()=>{
  const kind=$("tempo-track").value;
  if(!["music","voice"].includes(kind)||!tracks[kind]?.buffer){result.textContent="Load a "+(kind==="voice"?"vocal":"instrumental")+" recording before requesting an estimate.";return}
  analyze.disabled=true;result.textContent="Analyzing rhythmic transients locally. No audio is uploaded.";
  try{
   const summary=window.DittyTempoAnalysis.fromBuffer(tracks[kind].buffer);last=summary;clear.disabled=false;
   result.textContent=summary.bpm===null?"No reliable estimate: "+summary.reason:"Estimated "+summary.bpm+" BPM from "+kind+" (similarity "+Math.round(summary.confidence*100)+"%, sample "+Math.round(summary.sampleSeconds)+" seconds). "+summary.reason+" This is not a verified beat grid.";
  }catch(e){last=null;result.textContent="Tempo analysis unavailable: "+e.message;clear.disabled=true}
  finally{analyze.disabled=false}
 });
 clear.addEventListener("click",reset);
 window.DittyTempoUI=Object.freeze({clear:reset});
})();
