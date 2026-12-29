/* DITTY-CORE03: shared, non-destructive current-song waveform desk. */
(function(root){"use strict";
const store=root.DittyActiveSong,codec=root.DittyProjectCodec,model=root.DittyTimelineModel;
if(!store||!codec||!model||!root.DittyTimelineAudio||!root.DittyWaveClips||!root.document||new URLSearchParams(location.search).get("embed")==="1")return;
const $=id=>document.getElementById(id),main=document.querySelector("main");
if(!main)return;
const panel=document.createElement("section");panel.className="active-song-desk";panel.id="ditty-current-song";
panel.setAttribute("aria-label","Current song and selectable audio tracks");
panel.innerHTML=`<div class="active-song-head"><div class="active-song-heading"><p class="active-song-eyebrow">SHARED CREATIVE SESSION · LOCAL ONLY</p><h2>Current song <span id="as-title">No song selected</span></h2></div><div class="active-song-actions active-song-topbar" role="toolbar" aria-label="Current song project actions"><label class="active-song-button" for="as-audio">Import music or audio</label><input type="file" id="as-audio" accept="audio/*,.wav,.mp3,.m4a,.aac,.mp4,.ogg,.oga,.flac,.webm,.aif,.aiff" hidden><label class="active-song-button" for="as-import">Open saved .ditty project</label><input type="file" id="as-import" accept=".ditty,application/json" hidden><label class="active-song-role" for="as-audio-role">Import as <select id="as-audio-role" aria-label="Audio track type"><option value="music">Instrumental / full song</option><option value="voice">Original vocal</option></select></label><button type="button" id="as-download" disabled>Download current song</button><button type="button" id="as-clear" disabled>Clear local session</button></div></div>
<p class="active-song-note">The current song automatically follows you between Ditty pages in this browser. No cloud uploads. Original recordings stay intact. Select a region of a track, audition it, split it into derived clips, or send that passage to the Samples &amp; Sound editor.</p>
<div class="active-song-transport" role="group" aria-label="Unified timeline transport"><button type="button" id="as-song-play">Play song</button><button type="button" id="as-song-pause">Pause</button><button type="button" id="as-song-stop">Stop</button><label>Song position <input type="range" id="as-song-seek" min="0" max="0" step="0.01" value="0" aria-label="Song playhead position"></label><output id="as-song-position">0:00 / 0:00</output></div><div class="active-song-tracks" id="as-tracks"><p class="active-song-note">Import a WAV, M4A, MP3 or other supported audio file here, or open an existing .ditty project.</p></div>
<div class="active-song-tools" id="as-tools" hidden><div class="active-song-fields"><label>Selected track <select id="as-track"><option value="voice">Original voice</option><option value="music">Instrumental</option></select></label><label>Start (seconds) <input type="number" id="as-start" step="0.01" min="0" value="0"></label><label>End (seconds) <input type="number" id="as-end" step="0.01" min="0" value="0"></label><label>Split point (seconds) <input type="number" id="as-split" step="0.01" min="0" value="0"></label></div><div class="active-song-actions"><button id="as-preview" type="button">Play selection</button><button id="as-export" type="button">Export selected WAV</button><button id="as-split-btn" type="button">Split into two clips</button><button id="as-send" type="button">Edit selection in Samples</button></div></div>
<section class="active-song-timeline" aria-label="Editable song clips"><h3>Positioned timeline clips</h3><p class="active-song-note">Every clip below controls song playback and exported mix. Original recordings remain untouched.</p><div class="as-visual-controls" role="group" aria-label="Visual timeline settings"><label for="as-visual-zoom">Timeline zoom <input id="as-visual-zoom" type="range" min="4" max="32" step="2" value="10"></label><output id="as-visual-zoom-label">10 pixels per second</output><label for="as-visual-snap">Snap (seconds) <select id="as-visual-snap"><option value="0">Off</option><option value="0.1">0.1</option><option value="0.5" selected>0.5</option><option value="1">1</option></select></label></div><div id="as-visual-viewport" class="as-visual-viewport" role="region" aria-label="Scroll through visually editable song clips" tabindex="0"><div id="as-visual-board" class="as-visual-board"><p class="active-song-note">Import a recording to edit regions here.</p></div></div><p class="active-song-note">Drag a clip to move it; drag its left or right edge to trim. Snap uses seconds, not detected beats. Select a clip to use the precise numeric controls below. Your source recording remains unchanged.</p><details class="as-legacy-clips"><summary>Show compact clip list</summary><div id="as-timeline-clips"></div></details><div class="active-song-fields"><label>Clip <select id="as-clip"></select></label><label>Timeline start (s) <input id="as-clip-at" type="number" min="0" step=".01" value="0"></label><label>Source in (s) <input id="as-clip-in" type="number" min="0" step=".01" value="0"></label><label>Source out (s) <input id="as-clip-out" type="number" min="0" step=".01" value="0"></label><label>Clip level (%) <input id="as-clip-gain" type="number" min="0" max="150" step="1" value="100"></label><label class="active-song-check"><input id="as-clip-mute" type="checkbox"> Mute clip</label></div><div class="active-song-actions"><button type="button" id="as-clip-apply">Apply clip changes</button><button type="button" id="as-undo">Undo</button><button type="button" id="as-redo">Redo</button><button type="button" id="as-clip-delete">Remove from song</button><button type="button" id="as-mix-export">Export timeline mix WAV</button></div></section><div class="active-song-clips" id="as-clips"></div><p id="as-status" role="status" aria-live="polite" class="active-song-status">Ready for a local project.</p>`;
/* The active song desk follows the page's identity hero, never precedes it.
   Preserve the single desk instance, its IDs and all audio/storage handlers. */
const hero=main.querySelector(":scope > .hero, :scope > .page-head");
if(hero)hero.insertAdjacentElement("afterend",panel);
else main.insertBefore(panel,main.firstChild);
let current=null,decoded=null,audioContext=null,buffers={},activeKind=null,renderToken=0,timeline=model.empty(),activeClipId=null;
const transport=root.DittySongTransport||(root.DittySongTransport=root.DittyTimelineAudio.create());
const decodedCache=new Map();
async function bufferedAudio(ctx,file,checksum){
 if(checksum&&decodedCache.has(checksum))return decodedCache.get(checksum);
 const buffer=await ctx.decodeAudioData((await file.arrayBuffer()).slice(0));
 if(checksum){decodedCache.set(checksum,buffer);while(decodedCache.size>4)decodedCache.delete(decodedCache.keys().next().value)}
 return buffer;
}
let previewUntil=null,undoStack=[],redoStack=[],undoSongId=null,localCommit=false;
const status=message=>$("as-status").textContent=message;
function elapsed(t){const n=Math.max(0,Number(t)||0);return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function context(){if(!audioContext)audioContext=new (root.AudioContext||root.webkitAudioContext)();return audioContext}
function stop(){transport.pause()}
function draw(canvas,buffer){
 const ctx=canvas.getContext("2d");if(!ctx)return;
 const {width:w,height:h}=canvas,source=buffer.getChannelData(0);
 ctx.fillStyle="#171817";ctx.fillRect(0,0,w,h);ctx.strokeStyle="#c7a66a";ctx.beginPath();
 for(let x=0;x<w;x++){
  const lo=Math.floor(x*source.length/w),hi=Math.max(lo+1,Math.floor((x+1)*source.length/w)),step=Math.max(1,Math.floor((hi-lo)/24));let mn=1,mx=-1;
  for(let i=lo;i<Math.min(hi,source.length);i+=step){const v=source[i];mn=Math.min(mn,v);mx=Math.max(mx,v)}
  if(mn>mx)mn=mx=0;
  ctx.moveTo(x,h/2+mn*h*.42);ctx.lineTo(x,h/2+mx*h*.42);
 }
 ctx.stroke();
}
function selectClip(id){
 const c=timeline.clips.find(x=>x.id===id);if(!c)return;
 activeClipId=id;activeKind=c.source;
 $("as-clip").value=id;$("as-clip-at").value=c.at.toFixed(2);$("as-clip-in").value=c.in.toFixed(2);$("as-clip-out").value=c.out.toFixed(2);
 $("as-clip-gain").value=String(Math.round(c.gain*100));$("as-clip-mute").checked=c.mute;
 if(["voice","music"].includes(activeKind)&&buffers[activeKind]){
  select(activeKind,false);$("as-start").value=c.in.toFixed(2);$("as-end").value=c.out.toFixed(2);
  $("as-split").value=((c.in+c.out)/2).toFixed(2);
 }
}
function select(kind,resetClip=true){
 if(!buffers[kind])return;activeKind=kind;const b=buffers[kind];
 $("as-track").value=kind;$("as-start").value="0";$("as-end").value=b.duration.toFixed(2);$("as-split").value=(b.duration/2).toFixed(2);
 for(const item of panel.querySelectorAll(".active-song-track"))item.classList.toggle("selected",item.dataset.kind===kind);
 if(resetClip){const first=timeline.clips.find(c=>c.source===kind);if(first)selectClip(first.id)}
 status("Selected "+kind+" track · "+elapsed(b.duration)+". Edit the clip placement or target a passage.");
}
/* CTRL01 visual timeline — the existing transport, codec and commitTimeline
 * remain the only audio authority. Pointer edits are validated in the model. */
function visualSettings(){
 return {scale:Number($("as-visual-zoom").value),grid:Number($("as-visual-snap").value)};
}
function renderVisualTimeline(){
 const board=$("as-visual-board"),viewport=$("as-visual-viewport");
 if(!board||!viewport)return;
 board.replaceChildren();
 const {scale}=visualSettings(),duration=Math.max(15,model.duration(timeline)+5);
 const width=Math.ceil(duration*scale);
 board.style.width=width+"px";
 $("as-visual-zoom-label").textContent=scale+" pixels per second";
 if(!timeline.clips.length){board.textContent="No clips yet. Import a recording into Current Song.";return}
 const ruler=document.createElement("div");ruler.className="as-visual-ruler";ruler.setAttribute("aria-hidden","true");
 const tick=Math.max(1,Math.ceil(65/scale));
 for(let sec=0;sec<=duration;sec+=tick){const mark=document.createElement("span");mark.style.left=(sec*scale)+"px";mark.textContent=elapsed(sec);ruler.append(mark)}
 board.append(ruler);
 for(const clip of timeline.clips){
  const row=document.createElement("div");row.className="as-visual-row";
  const label=document.createElement("span");label.className="as-visual-row-label";label.textContent=clip.source+" · "+clip.id;
  row.append(label);
  const region=document.createElement("div");region.className="as-visual-region"+(clip.id===activeClipId?" selected":"");
  region.style.left=(clip.at*scale)+"px";region.style.width=Math.max(12,(clip.out-clip.in)*scale)+"px";
  region.tabIndex=0;region.setAttribute("role","group");
  region.setAttribute("aria-label",clip.source+" clip, "+elapsed(clip.at)+" to "+elapsed(clip.at+clip.out-clip.in)+". Drag to move or use numeric fields for exact editing.");
  const left=document.createElement("span");left.className="as-visual-handle start";left.title="Trim clip beginning";
  const body=document.createElement("span");body.className="as-visual-region-name";body.textContent=clip.source+" · "+elapsed(clip.at);
  const right=document.createElement("span");right.className="as-visual-handle end";right.title="Trim clip ending";
  region.append(left,body,right);
  region.addEventListener("click",()=>{selectClip(clip.id)});
  region.addEventListener("pointerdown",event=>{
   if(event.button!==0||event.isPrimary===false)return;
   const mode=event.target===left?"trim-start":event.target===right?"trim-end":"move";
   event.preventDefault();selectClip(clip.id);
   const startX=event.clientX;let changed=false;
   region.setPointerCapture?.(event.pointerId);
   const onMove=e=>{const delta=e.clientX-startX;if(Math.abs(delta)<2)return;changed=true;region.style.transform="translateX("+delta+"px)";region.classList.add("dragging")};
   const onEnd=e=>{
    region.removeEventListener("pointermove",onMove);region.removeEventListener("pointerup",onEnd);
    region.removeEventListener("pointercancel",onCancel);
    region.style.transform="";region.classList.remove("dragging");
    if(!changed)return;
    const {grid}=visualSettings();
    const delta=(e.clientX-startX)/scale;
    try{
     const next=model.visualEdit(timeline,clip.id,mode,delta,grid);
     model.segments(next,buffers);
     void commitTimeline(next).catch(error=>status("Visual edit could not be saved: "+error.message));
    }catch(error){status("Visual edit rejected: "+error.message)}
   };
   const onCancel=()=>{region.removeEventListener("pointermove",onMove);region.removeEventListener("pointerup",onEnd);region.removeEventListener("pointercancel",onCancel);region.style.transform="";region.classList.remove("dragging")};
   region.addEventListener("pointermove",onMove);region.addEventListener("pointerup",onEnd);region.addEventListener("pointercancel",onCancel);
  });
  row.append(region);board.append(row);
 }
}
$("as-visual-zoom").addEventListener("input",renderVisualTimeline);
$("as-visual-snap").addEventListener("change",renderVisualTimeline);
function renderTimeline(){
 const area=$("as-timeline-clips"),choice=$("as-clip");area.replaceChildren();choice.replaceChildren();
 const d=Math.max(.001,model.duration(timeline));
 for(const c of timeline.clips){
  const button=document.createElement("button");button.type="button";button.className="active-song-positioned"+(c.id===activeClipId?" active":"");
  button.setAttribute("aria-label",c.source+" clip "+c.id+" starting at "+c.at.toFixed(2)+" seconds");
  button.style.marginLeft=(100*c.at/d)+"%";button.style.width=Math.max(2,100*(c.out-c.in)/d)+"%";
  button.textContent=c.source+" · "+elapsed(c.at)+"–"+elapsed(c.at+c.out-c.in)+(c.mute?" · muted":"");
  button.onclick=()=>{selectClip(c.id);renderTimeline()};
  area.append(button);
  const option=document.createElement("option");option.value=c.id;option.textContent=c.source+" · "+c.id;choice.append(option);
 }
 if(activeClipId&&!timeline.clips.some(c=>c.id===activeClipId))activeClipId=null;
 if(!activeClipId&&timeline.clips.length)activeClipId=timeline.clips[0].id;
 if(activeClipId){selectClip(activeClipId);choice.value=activeClipId}
 $("as-clip-apply").disabled=!activeClipId;$("as-clip-delete").disabled=!activeClipId;
 $("as-mix-export").disabled=!timeline.clips.length;
 renderVisualTimeline();
}
function range(){
 const b=buffers[activeKind];if(!b)throw Error("Select a track first.");
 const start=Number($("as-start").value),end=Number($("as-end").value);
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end> b.duration+.05||end-start<.01)throw Error("Start and end must define a non-empty passage within the track.");
 return {buffer:b,start,end:Math.min(b.duration,end)};
}
function positionForSource(kind,seconds){
 const clip=timeline.clips.find(c=>c.source===kind&&c.id===activeClipId&&seconds>=c.in&&seconds<=c.out)||timeline.clips.find(c=>c.source===kind&&seconds>=c.in&&seconds<=c.out);
 return clip?clip.at+seconds-clip.in:Math.min(seconds,model.duration(timeline));
}
function wav(buffer,start,end){return root.DittyWaveClips.wavRange(buffer,start,end)}
async function showClips(){
 const clips=await store.listClips();const area=$("as-clips");area.replaceChildren();if(!clips.length)return;
 const heading=document.createElement("h3");heading.textContent="Derived clips · original sources preserved";area.append(heading);
 for(const clip of clips.slice(0,12)){
  const row=document.createElement("div");row.className="active-song-clip";
  const name=document.createElement("span");name.textContent=clip.name;
  const button=document.createElement("button");button.textContent="Download WAV";button.type="button";button.onclick=()=>download(clip.blob,clip.name.replace(/[^a-zA-Z0-9._-]/g,"_")+".wav");
  const remove=document.createElement("button");remove.textContent="Delete clip";remove.type="button";
  remove.onclick=async()=>{if(!confirm("Delete this derived clip from browser storage? Original source recordings will not be affected."))return;try{await store.removeClip(clip.key);await showClips();status("Derived clip deleted. Original source unchanged.")}catch(e){status(e.message)}};
  row.append(name,button,remove);area.append(row);
 }
}
async function refresh(){
 const token=++renderToken;transport.pause();
 try{
  current=await store.loadProject();
  if(current?.songId!==undoSongId){undoStack=[];redoStack=[];undoSongId=current?.songId||null}
  $("as-title").textContent=current?.title||"No song selected";
  $("as-download").disabled=!current;$("as-clear").disabled=!current;
  const tracks=$("as-tracks");tracks.replaceChildren();buffers={};decoded=null;activeKind=null;
  $("as-tools").hidden=true;
  if(!current){timeline=model.empty();transport.setData(timeline,{});renderTimeline();const p=document.createElement("p");p.textContent="Import music or audio directly here, or open a saved .ditty project. Your current song will then appear across Ditty pages.";tracks.append(p);await showClips();return}
  decoded=await codec.decode(current.text);if(token!==renderToken)return;
  const serialized=JSON.parse(current.text);
  const ctx=context();const rows=[];
  for(const kind of ["voice","music"]){
   const file=decoded.tracks[kind].file;if(!file)continue;
   try{
    const buffer=await bufferedAudio(ctx,file,serialized.tracks?.[kind]?.asset?.sha256);
    if(token!==renderToken)return;
    buffers[kind]=buffer;
    const row=document.createElement("div");row.className="active-song-track";row.dataset.kind=kind;
    const label=document.createElement("button");label.type="button";label.textContent=(kind==="voice"?"Original voice":"Instrumental")+" · "+file.name+" · "+elapsed(buffer.duration);label.onclick=()=>select(kind);
    const canvas=document.createElement("canvas");canvas.width=900;canvas.height=80;canvas.setAttribute("aria-label",kind+" waveform for "+file.name+"; use numerical inputs for exact range.");
    canvas.addEventListener("pointerdown",event=>{select(kind);const rect=canvas.getBoundingClientRect();const sec=Math.max(0,Math.min(buffer.duration,(event.clientX-rect.left)/rect.width*buffer.duration));$("as-start").value=sec.toFixed(2);$("as-split").value=sec.toFixed(2);try{transport.seek(Math.min(positionForSource(kind,sec),transport.getState().duration))}catch{}});
    canvas.addEventListener("pointerup",event=>{const rect=canvas.getBoundingClientRect();const sec=Math.max(0,Math.min(buffer.duration,(event.clientX-rect.left)/rect.width*buffer.duration));$("as-end").value=sec.toFixed(2);if(Number($("as-start").value)>sec){const old=$("as-start").value;$("as-start").value=sec.toFixed(2);$("as-end").value=old}});
    row.append(label,canvas);rows.push(row);draw(canvas,buffer);
   }catch(e){status("Cannot decode "+kind+" in this browser: "+e.message)}
  }
  for(const [id,file] of Object.entries(decoded.edits||{})){
   try{buffers[id]=await bufferedAudio(ctx,file,serialized.edits?.[id]?.sha256)}
   catch(e){status("Derived take cannot be decoded: "+e.message)}
  }
  if(token!==renderToken)return;
  timeline=decoded.timeline||model.defaults({voice:buffers.voice?.duration,music:buffers.music?.duration});
  if(timeline.clips.some(c=>!buffers[c.source]&&c.source!=="synth"))throw Error("Timeline refers to unavailable audio source.");
  transport.setData(timeline,buffers,{voice:decoded.tracks.voice.gain/100*(decoded.tracks.voice.mute?0:1),music:decoded.tracks.music.gain/100*(decoded.tracks.music.mute?0:1)});
  for(const row of rows)tracks.append(row);
  renderTimeline();
  if(decoded.composition){const message=document.createElement("p");message.textContent="Editable synthesizer arrangement attached: "+decoded.composition.project.name+". Render its sound in Multitrack.";tracks.append(message)}
  $("as-tools").hidden=rows.length===0;
  if(rows.length)select(buffers.voice?"voice":"music");
  await showClips();
  status("Current song restored locally. "+rows.length+" audio tracks available for non-destructive selection.");
 }catch(e){status("Unable to restore current song: "+e.message)}
}
$("as-audio").addEventListener("change",async e=>{
 const file=e.target.files?.[0];e.target.value="";if(!file)return;
 const role=$("as-audio-role").value;let audioCtx;
 try{
  const info=window.DittyAudioImport.inspect(file,codec.MAX_TRACK_BYTES);
  const existing=await store.loadProject(),previous=existing?await codec.decode(existing.text):null;
  const original=previous?.tracks[role]?.file||null;
  if(role==="voice"&&original&&previous.voiceLocked)throw Error("The original vocal is locked. Open Multitrack and deliberately unlock it before replacing that source.");
  if(original&&!confirm("Replace the existing "+(role==="voice"?"vocal":"instrumental")+" source with "+info.name+"? Save a .ditty backup first. The other track and composer data will be preserved."))return;
  if(existing&&!original&&!confirm("Add "+info.name+" as the "+(role==="voice"?"original vocal":"instrumental")+" in the current song?"))return;
  status("Checking "+info.name+" for local browser audio playback…");
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)throw Error("This browser cannot decode audio.");
  audioCtx=new Context();
  const decoded=await audioCtx.decodeAudioData(await file.arrayBuffer());
  if(!decoded||!Number.isFinite(decoded.duration)||decoded.duration<=0)throw Error("Audio contains no playable samples.");
  const state=window.DittyAudioImport.assemble(previous,file,role);
  state.timeline=previous?.timeline||null;state.edits=previous?.edits||{};
  if(state.timeline){
   if(state.timeline.clips.some(c=>c.source===role&&c.out>decoded.duration+.01))throw Error("New recording is shorter than the existing positioned clip. Adjust its source range before replacement.");
   if(!state.timeline.clips.some(c=>c.source===role))state.timeline=model.add(state.timeline,{id:"source-"+role,source:role,at:0,in:0,out:decoded.duration,gain:1,mute:false});
  }else if(!previous)state.timeline=model.defaults({[role]:decoded.duration});
  if(!previous)state.title=info.name.replace(/\.[^.]+$/,"").slice(0,140);
  const text=await codec.encode(state);
  if(text.length>store.MAX_CHARS)throw Error("This song exceeds the browser project storage size limit.");
  await store.saveProjectText(text,existing?.revision||null);
  status("Imported "+info.name+" as "+role+". Original file unchanged; current song saved locally.");
  await refresh();
 }catch(error){
  status("Audio import failed: "+error.message+". Existing project was not replaced. If this format cannot be decoded, try exporting WAV or MP3 first.");
 }finally{try{await audioCtx?.close()}catch{}}
});
$("as-import").addEventListener("change",async e=>{
 const file=e.target.files?.[0];e.target.value="";if(!file)return;
 if(file.size>store.MAX_CHARS){status("Project exceeds the shared-session limit.");return}
 if(current&&!confirm("Set this as the current song for all Ditty pages? Existing source files remain in your downloaded project."))return;
 try{status("Verifying and saving original audio to this browser…");await store.saveProjectText(await file.text(),null,{newSong:true});await refresh()}catch(err){status("Project could not be opened: "+err.message)}
});
$("as-download").onclick=()=>{if(current)download(new Blob([current.text],{type:"application/json"}),"ditty-current-song.ditty")};
$("as-clear").onclick=async()=>{if(!confirm("Clear the current song from this browser? Your downloaded .ditty files and saved clips remain unchanged."))return;await store.clearProject();await refresh()};
$("as-track").onchange=e=>select(e.target.value);
transport.subscribe(state=>{
 if(previewUntil!==null&&state.playing&&state.position>=previewUntil){previewUntil=null;transport.pause()}
 $("as-song-seek").max=String(Math.max(.001,state.duration));
 $("as-song-seek").value=String(state.position);
 $("as-song-position").textContent=elapsed(state.position)+" / "+elapsed(state.duration);
 $("as-song-play").disabled=!state.duration;
 $("as-song-pause").disabled=!state.playing;
});
$("as-song-play").onclick=()=>{previewUntil=null;void transport.play().catch(e=>status("Playback: "+e.message))};
$("as-song-pause").onclick=()=>transport.pause();
$("as-song-stop").onclick=()=>{previewUntil=null;transport.stop()};
$("as-song-seek").oninput=e=>transport.seek(Number(e.target.value));
$("as-clip").onchange=e=>selectClip(e.target.value);
async function commitTimeline(next,recordHistory=true){
 const previous=model.clean(timeline);
 localCommit=true;
 let result;
 try{result=await store.publishTimeline(next)}finally{localCommit=false}
 if(recordHistory){undoStack.push(previous);if(undoStack.length>30)undoStack.shift();redoStack=[]}
 timeline=result;
 transport.setData(timeline,buffers,{voice:decoded?.tracks.voice.gain/100*(decoded?.tracks.voice.mute?0:1)||0,music:decoded?.tracks.music.gain/100*(decoded?.tracks.music.mute?0:1)||0});
 renderTimeline();$("as-undo").disabled=!undoStack.length;$("as-redo").disabled=!redoStack.length;status("Clip arrangement saved into your portable current song. Original audio untouched.");
}
$("as-clip-apply").onclick=async()=>{
 try{if(!activeClipId)throw Error("Select a clip first.");
  const at=Number($("as-clip-at").value),inside=Number($("as-clip-in").value),out=Number($("as-clip-out").value),gain=Number($("as-clip-gain").value)/100;
  let updated=model.trim(timeline,activeClipId,inside,out);updated=model.move(updated,activeClipId,at);
  updated=model.volume(updated,activeClipId,gain);updated=model.mute(updated,activeClipId,$("as-clip-mute").checked);
  model.segments(updated,buffers);await commitTimeline(updated);
 }catch(e){status("Clip edit rejected: "+e.message)}
};
$("as-undo").disabled=true;$("as-redo").disabled=true;
$("as-undo").onclick=async()=>{
 if(!undoStack.length)return;
 const previous=undoStack.pop(),next=model.clean(timeline);
 try{await commitTimeline(previous,false);redoStack.push(next)}catch(e){undoStack.push(previous);status("Undo failed: "+e.message)}
 $("as-undo").disabled=!undoStack.length;$("as-redo").disabled=!redoStack.length;
};
$("as-redo").onclick=async()=>{
 if(!redoStack.length)return;
 const next=redoStack.pop(),previous=model.clean(timeline);
 try{await commitTimeline(next,false);undoStack.push(previous)}catch(e){redoStack.push(next);status("Redo failed: "+e.message)}
 $("as-undo").disabled=!undoStack.length;$("as-redo").disabled=!redoStack.length;
};
$("as-clip-delete").onclick=async()=>{if(!activeClipId||!confirm("Remove this clip from the arrangement? Original source remains protected."))return;try{await commitTimeline(model.remove(timeline,activeClipId))}catch(e){status(e.message)}};
$("as-preview").onclick=async()=>{
 try{const {start,end}=range(),begin=positionForSource(activeKind,start),finish=positionForSource(activeKind,end);
  if(finish<=begin)throw Error("Selected source range is not in an audible timeline clip.");
  transport.seek(begin);previewUntil=finish;await transport.play();status("Previewing positioned passage from "+elapsed(begin)+" to "+elapsed(finish))}
 catch(e){status("Preview failed: "+e.message)}
};
$("as-export").onclick=()=>{try{const {buffer,start,end}=range();download(wav(buffer,start,end),activeKind+"-passage.wav");status("Selection exported; original source unchanged.")}catch(e){status(e.message)}};
$("as-split-btn").onclick=async()=>{
 try{
  if(!activeClipId)throw Error("Select a positioned clip.");
  const at=Number($("as-split").value),clip=timeline.clips.find(c=>c.id===activeClipId);
  const splitAt=clip.at+at-clip.in;
  const next=model.split(timeline,activeClipId,splitAt,"clip-"+Date.now().toString(36));
  await commitTimeline(next);
 }catch(e){status("Split rejected: "+e.message)}
};
$("as-mix-export").onclick=async()=>{
 try{
  status("Rendering positioned clips into a new WAV…");
  const mixed=await transport.render();download(root.DittyWaveClips.wavMix(mixed),"ditty-timeline-mix.wav");
  status("Timeline mix exported. Clip positions and source files preserved.");
 }catch(e){status("Timeline export failed: "+e.message)}
};
$("as-send").onclick=async()=>{
 try{const {start,end}=range();
  if(!decoded.timeline){await store.publishTimeline(timeline);const latest=await store.loadProject();if(latest)current=latest}
  await store.saveTarget(activeKind,start,end);status("Passage selected for Samples & Sound. Opening editor…");
  if(document.getElementById("samplesLabFrame")){location.hash="#page-samples";root.dispatchEvent(new HashChangeEvent("hashchange"));document.getElementById("samplesLabFrame").contentWindow?.postMessage({type:"ditty-load-target"},location.origin)}
  else location.href="sovereign-composer.html#page-samples";
 }catch(e){status(e.message)}
};
store.onChange(event=>{
 const kind=event?.detail?.kind||event?.data?.kind||"project";
 if(kind==="clip"){void showClips();return}
 if(kind==="target")return;
 if(!localCommit){undoStack=[];redoStack=[];$("as-undo").disabled=true;$("as-redo").disabled=true}
 void refresh();
});
root.addEventListener("pageshow",()=>{void refresh()});
void refresh();
})(typeof globalThis!=="undefined"?globalThis:this);
