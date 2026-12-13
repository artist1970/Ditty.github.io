/* DITTY-CORE03: shared, non-destructive current-song waveform desk. */
(function(root){"use strict";
const store=root.DittyActiveSong,codec=root.DittyProjectCodec;
if(!store||!codec||!root.DittyWaveClips||!root.document||new URLSearchParams(location.search).get("embed")==="1")return;
const $=id=>document.getElementById(id),main=document.querySelector("main");
if(!main)return;
const panel=document.createElement("section");panel.className="active-song-desk";panel.id="ditty-current-song";
panel.setAttribute("aria-label","Current song and selectable audio tracks");
panel.innerHTML=`<div class="active-song-head"><div><p class="active-song-eyebrow">SHARED CREATIVE SESSION · LOCAL ONLY</p><h2>Current song <span id="as-title">No song selected</span></h2></div><div class="active-song-actions"><label class="active-song-button" for="as-audio">Import music or audio</label><input type="file" id="as-audio" accept="audio/*,.wav,.mp3,.m4a,.aac,.mp4,.ogg,.oga,.flac,.webm,.aif,.aiff" hidden><label class="active-song-role" for="as-audio-role">Import as <select id="as-audio-role" aria-label="Audio track type"><option value="music">Instrumental / full song</option><option value="voice">Original vocal</option></select></label><label class="active-song-button" for="as-import">Open saved .ditty project</label><input type="file" id="as-import" accept=".ditty,application/json" hidden><button type="button" id="as-download" disabled>Download current song</button><button type="button" id="as-clear" disabled>Clear local session</button></div></div>
<p class="active-song-note">The current song automatically follows you between Ditty pages in this browser. No cloud uploads. Original recordings stay intact. Select a region of a track, audition it, split it into derived clips, or send that passage to the Samples &amp; Sound editor.</p>
<div class="active-song-tracks" id="as-tracks"><p class="active-song-note">Import a WAV, M4A, MP3 or other supported audio file here, or open an existing .ditty project.</p></div>
<div class="active-song-tools" id="as-tools" hidden><div class="active-song-fields"><label>Selected track <select id="as-track"><option value="voice">Original voice</option><option value="music">Instrumental</option></select></label><label>Start (seconds) <input type="number" id="as-start" step="0.01" min="0" value="0"></label><label>End (seconds) <input type="number" id="as-end" step="0.01" min="0" value="0"></label><label>Split point (seconds) <input type="number" id="as-split" step="0.01" min="0" value="0"></label></div><div class="active-song-actions"><button id="as-preview" type="button">Play selection</button><button id="as-export" type="button">Export selected WAV</button><button id="as-split-btn" type="button">Split into two clips</button><button id="as-send" type="button">Edit selection in Samples</button></div></div>
<div class="active-song-clips" id="as-clips"></div><p id="as-status" role="status" aria-live="polite" class="active-song-status">Ready for a local project.</p>`;
main.insertBefore(panel,main.firstChild);
let current=null,decoded=null,audioContext=null,buffers={},activeKind=null,player=null,renderToken=0;
const status=message=>$("as-status").textContent=message;
function elapsed(t){const n=Math.max(0,Number(t)||0);return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function context(){if(!audioContext)audioContext=new (root.AudioContext||root.webkitAudioContext)();return audioContext}
function stop(){if(player){try{player.stop()}catch{}player=null}}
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
function select(kind){
 if(!buffers[kind])return;activeKind=kind;const b=buffers[kind];
 $("as-track").value=kind;$("as-start").value="0";$("as-end").value=b.duration.toFixed(2);$("as-split").value=(b.duration/2).toFixed(2);
 for(const item of panel.querySelectorAll(".active-song-track"))item.classList.toggle("selected",item.dataset.kind===kind);
 status("Selected "+kind+" track · "+elapsed(b.duration)+". Edit start/end for a specific passage.");
}
function range(){
 const b=buffers[activeKind];if(!b)throw Error("Select a track first.");
 const start=Number($("as-start").value),end=Number($("as-end").value);
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end> b.duration+.05||end-start<.01)throw Error("Start and end must define a non-empty passage within the track.");
 return {buffer:b,start,end:Math.min(b.duration,end)};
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
 const token=++renderToken;stop();
 try{
  current=await store.loadProject();
  $("as-title").textContent=current?.title||"No song selected";
  $("as-download").disabled=!current;$("as-clear").disabled=!current;
  const tracks=$("as-tracks");tracks.replaceChildren();buffers={};decoded=null;activeKind=null;
  $("as-tools").hidden=true;
  if(!current){const p=document.createElement("p");p.textContent="Import music or audio directly here, or open a saved .ditty project. Your current song will then appear across Ditty pages.";tracks.append(p);await showClips();return}
  decoded=await codec.decode(current.text);if(token!==renderToken)return;
  const ctx=context();const rows=[];
  for(const kind of ["voice","music"]){
   const file=decoded.tracks[kind].file;if(!file)continue;
   try{
    const buffer=await ctx.decodeAudioData((await file.arrayBuffer()).slice(0));
    if(token!==renderToken)return;
    buffers[kind]=buffer;
    const row=document.createElement("div");row.className="active-song-track";row.dataset.kind=kind;
    const label=document.createElement("button");label.type="button";label.textContent=(kind==="voice"?"Original voice":"Instrumental")+" · "+file.name+" · "+elapsed(buffer.duration);label.onclick=()=>select(kind);
    const canvas=document.createElement("canvas");canvas.width=900;canvas.height=80;canvas.setAttribute("aria-label",kind+" waveform for "+file.name+"; use numerical inputs for exact range.");
    canvas.addEventListener("pointerdown",event=>{select(kind);const rect=canvas.getBoundingClientRect();const sec=Math.max(0,Math.min(buffer.duration,(event.clientX-rect.left)/rect.width*buffer.duration));$("as-start").value=sec.toFixed(2);$("as-split").value=sec.toFixed(2)});
    canvas.addEventListener("pointerup",event=>{const rect=canvas.getBoundingClientRect();const sec=Math.max(0,Math.min(buffer.duration,(event.clientX-rect.left)/rect.width*buffer.duration));$("as-end").value=sec.toFixed(2);if(Number($("as-start").value)>sec){const old=$("as-start").value;$("as-start").value=sec.toFixed(2);$("as-end").value=old}});
    row.append(label,canvas);rows.push(row);draw(canvas,buffer);
   }catch(e){status("Cannot decode "+kind+" in this browser: "+e.message)}
  }
  for(const row of rows)tracks.append(row);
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
  if(!previous)state.title=info.name.replace(/\.[^.]+$/,"").slice(0,140);
  const text=await codec.encode(state);
  if(text.length>store.MAX_CHARS)throw Error("This song exceeds the browser project storage size limit.");
  await store.saveProjectText(text);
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
 try{status("Verifying and saving original audio to this browser…");await store.saveProjectText(await file.text());await refresh()}catch(err){status("Project could not be opened: "+err.message)}
});
$("as-download").onclick=()=>{if(current)download(new Blob([current.text],{type:"application/json"}),"ditty-current-song.ditty")};
$("as-clear").onclick=async()=>{if(!confirm("Clear the current song from this browser? Your downloaded .ditty files and saved clips remain unchanged."))return;await store.clearProject();await refresh()};
$("as-track").onchange=e=>select(e.target.value);
$("as-preview").onclick=async()=>{try{const {buffer,start,end}=range(),ctx=context();stop();await ctx.resume();const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);source.start(0,start,end-start);player=source;source.onended=()=>{if(player===source)player=null};status("Playing passage "+elapsed(start)+"–"+elapsed(end))}catch(e){status(e.message)}};
$("as-export").onclick=()=>{try{const {buffer,start,end}=range();download(wav(buffer,start,end),activeKind+"-passage.wav");status("Selected WAV downloaded. Original recording unchanged.")}catch(e){status(e.message)}};
$("as-split-btn").onclick=async()=>{
 try{
  const buffer=buffers[activeKind],at=Number($("as-split").value);
  if(!buffer||!Number.isFinite(at)||at<.02||at>buffer.duration-.02)throw Error("Choose a split point inside the selected track.");
  const left=wav(buffer,0,at),right=wav(buffer,at,buffer.duration);
  await store.saveClip({name:activeKind+"-part-1",blob:left,kind:activeKind,start:0,end:at});
  await store.saveClip({name:activeKind+"-part-2",blob:right,kind:activeKind,start:at,end:buffer.duration});
  await showClips();status("Split created two non-destructive clips. Original audio is preserved.");
 }catch(e){status("Cannot split: "+e.message)}
};
$("as-send").onclick=async()=>{
 try{const {start,end}=range();await store.saveTarget(activeKind,start,end);status("Passage selected for Samples & Sound. Opening editor…");
  if(document.getElementById("samplesLabFrame")){location.hash="#page-samples";root.dispatchEvent(new HashChangeEvent("hashchange"));document.getElementById("samplesLabFrame").contentWindow?.postMessage({type:"ditty-load-target"},location.origin)}
  else location.href="sovereign-composer.html#page-samples";
 }catch(e){status(e.message)}
};
store.onChange(event=>{
 const kind=event?.detail?.kind||event?.data?.kind||"project";
 if(kind==="clip"){void showClips();return}
 if(kind==="target")return;
 void refresh();
});
root.addEventListener("pageshow",()=>{void refresh()});
void refresh();
})(typeof globalThis!=="undefined"?globalThis:this);
