"use strict";
/* DITTY-DEV02 — manual song arrangement planning; no audio or network access. */
const model=window.DittySongStructureModel, $=id=>document.getElementById(id);
let plan=model.fresh(),dirty=false;
function status(message){$("song-status").textContent=message}
function syncHeader(){plan.title=$("song-name").value.slice(0,140);const tempo=Number($("song-tempo").value);if(Number.isInteger(tempo)&&tempo>=40&&tempo<=240)plan.tempo=tempo;plan.timeSignature=$("song-meter").value}
function estimate(){const seconds=model.estimateSeconds(plan),m=Math.floor(seconds/60),s=String(Math.floor(seconds%60)).padStart(2,"0");$("song-bars").textContent=model.lengthBars(plan)+" bars";$("song-duration").textContent="Estimated: "+m+":"+s}
function clear(node){node.replaceChildren()}
function renderTimeline(){
 const ruler=$("timeline-ruler"),track=$("timeline-track");clear(ruler);clear(track);
 const sections=model.timeline(plan),total=model.lengthBars(plan);
 if(!sections.length){const p=document.createElement("p");p.textContent="Add a section to begin the song map.";track.append(p);ruler.textContent="No sections";return}
 const minWidth=Math.max(720,total*14);
 ruler.style.minWidth=minWidth+"px";track.style.minWidth=minWidth+"px";
 const markers=document.createElement("div");markers.className="ruler-markers";
 const ticks=new Set([1,...sections.map(x=>x.startBar),total+1]);
 for(const bar of [...ticks].sort((a,b)=>a-b)){const tick=document.createElement("span");tick.className="ruler-tick";tick.textContent=bar===total+1?"End":String(bar);tick.style.left=((bar-1)/total*100)+"%";markers.append(tick)}
 ruler.append(markers);
 const strip=document.createElement("div");strip.className="timeline-strip";
 for(const section of sections){
  const tile=document.createElement("button");tile.type="button";tile.className="timeline-tile";
  tile.style.flexGrow=String(section.bars);tile.style.flexBasis="0";
  const type=document.createElement("span");type.className="timeline-type";type.textContent=section.type;
  const label=document.createElement("span");label.className="timeline-name";label.textContent=section.label||section.type;
  const bars=document.createElement("span");bars.className="timeline-bars";bars.textContent=section.bars+" bars";
  tile.title=section.label+" · Bars "+section.startBar+"–"+section.endBar;
  tile.setAttribute("aria-label",section.label+"; bars "+section.startBar+" to "+section.endBar+". Jump to section editor.");
  tile.addEventListener("click",()=>{
   $("timeline-selection").textContent=section.label+" · Bars "+section.startBar+"–"+section.endBar+" · "+section.bars+" bars.";
   const audio=window.DittySongTransport,position=window.DittyTimelineAlign.sections(plan).find(x=>x.id===section.id)?.start;
   if(audio&&Number.isFinite(position)&&audio.getState().duration>0){
    audio.seek(Math.min(position,audio.getState().duration));
    status("Shared song playhead moved to estimated "+section.label+" boundary. Source beat alignment is not verified.");
   }
   const editor=document.getElementById("editor-"+section.id);
   if(editor){editor.scrollIntoView({behavior:"smooth",block:"center"});editor.querySelector("input,select,textarea")?.focus({preventScroll:true})}
  });
  tile.append(type,label,bars);strip.append(tile)
 }
 track.append(strip);
}
function control(tag,label,value,onInput,options){
 const field=document.createElement("div"),l=document.createElement("label"),id="field-"+Math.random().toString(36).slice(2);
 l.htmlFor=id;l.textContent=label;const el=document.createElement(tag);el.id=id;
 if(tag==="select"){for(const name of options){const o=document.createElement("option");o.textContent=name;o.value=name;el.append(o)}el.value=value}
 else{el.value=value;if(tag==="textarea")el.rows=3;else if(label==="Bars"){el.type="number";el.min="1";el.max="128";el.step="1"}else el.maxLength=80}
 el.addEventListener("change",()=>onInput(el.value));if(tag!=="select")el.addEventListener("input",()=>{if(tag!=="input"||label!=="Bars")onInput(el.value)});
 field.append(l,el);return field;
}
function render(){
 const area=$("song-sections");clear(area);
 plan.sections.forEach((s,i)=>{
 const card=document.createElement("article");card.className="panel song-section";card.id="editor-"+s.id;
 const type=control("select","Type",s.type,value=>{s.type=value;renderTimeline();dirty=true;status("Arrangement changed. Download to preserve it.")},model.TYPES);
 const name=control("input","Section name",s.label,value=>{s.label=value.slice(0,80);renderTimeline();dirty=true;status("Arrangement changed. Download to preserve it.")});
 const bars=control("input","Bars",s.bars,value=>{const n=Number(value);if(Number.isInteger(n)&&n>=1&&n<=128){s.bars=n;estimate();renderTimeline();dirty=true;status("Section length updated.")}});
 const notes=control("textarea","Creative notes",s.notes,value=>{s.notes=value.slice(0,2000);dirty=true;status("Notes updated. Download to preserve them.")});
 notes.className="notes-cell";notes.querySelector("textarea").maxLength=2000;
 const buttons=document.createElement("div");buttons.className="section-buttons";
 const order=document.createElement("span");order.className="section-no";order.textContent="Section "+(i+1);buttons.append(order);
 function btn(label,action,disabled=false){const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=disabled;b.addEventListener("click",action);buttons.append(b)}
 btn("Up",()=>{plan=model.move(plan,i,-1);render();dirty=true;status("Section moved up.")},i===0);
 btn("Down",()=>{plan=model.move(plan,i,1);render();dirty=true;status("Section moved down.")},i===plan.sections.length-1);
 btn("Duplicate",()=>{if(plan.sections.length>=model.MAX_SECTIONS){status("Maximum of 48 sections.");return}const added=model.add(plan,s.type);const copy=added.sections.pop();copy.label=(s.label+" copy").slice(0,80);copy.bars=s.bars;copy.notes=s.notes;added.sections.splice(i+1,0,copy);plan=added;render();dirty=true;status("Section duplicated.")});
 btn("Remove",()=>{plan.sections.splice(i,1);render();dirty=true;status("Section removed.")});
 card.append(type,name,bars,notes,buttons);area.append(card)
 });
 estimate();renderTimeline();
}
$("song-name").addEventListener("input",()=>{syncHeader();dirty=true;status("Title updated.")});
$("song-tempo").addEventListener("change",()=>{const x=Number($("song-tempo").value);if(!Number.isInteger(x)||x<40||x>240){$("song-tempo").value=String(plan.tempo);status("Choose a tempo from 40 to 240 BPM.");return}syncHeader();estimate();dirty=true;status("Tempo updated.")});
$("song-meter").addEventListener("change",()=>{syncHeader();estimate();dirty=true;status("Time signature updated.")});
$("section-add").addEventListener("click",()=>{try{plan=model.add(plan,$("section-type").value);render();dirty=true;status("Section added.")}catch(e){status(e.message)}});
$("song-save").addEventListener("click",()=>{try{syncHeader();const safe=model.clean(plan),blob=new Blob([JSON.stringify(safe,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ditty-song-structure.ditty-structure";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);dirty=false;status("Structure downloaded. Updating your shared current-song project locally…");void window.DittyActiveSong.publishStructure(safe).then(updated=>status(updated?"Song structure saved to Current Song and downloaded.":"Structure downloaded. Open a .ditty song to share it across workspaces.")).catch(e=>status("Structure downloaded, but shared song save failed: "+e.message))}catch(e){status("Cannot save: "+e.message)}});
$("song-open").addEventListener("change",async event=>{const file=event.target.files?.[0];event.target.value="";if(!file)return;if(file.size>150000){status("Structure file too large.");return}if(dirty&&!confirm("Replace unsaved structure edits?"))return;try{const loaded=model.clean(JSON.parse(await file.text()));plan=loaded;$("song-name").value=plan.title;$("song-tempo").value=plan.tempo;$("song-meter").value=plan.timeSignature;render();dirty=false;status("Song structure reopened locally.")}catch(e){status("Could not open structure: "+e.message)}});
$("song-reset").addEventListener("click",()=>{if(dirty&&!confirm("Discard unsaved structure edits?"))return;plan=model.fresh();$("song-name").value=plan.title;$("song-tempo").value=plan.tempo;$("song-meter").value=plan.timeSignature;render();dirty=false;status("New structure started. No files were changed.")});
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});
render();
/* DITTY-STRUCTURE01 — deliberate, source-preserving link to Current Song.
   A recording does not identify verses or beats, so only metadata and an
   explicitly published manual plan are connected. Unsaved edits are protected. */
let observedSongRevision=null, bridgeRequest=0;
function bridgeTime(seconds){
 const n=Math.max(0,Number(seconds)||0);
 return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
}
async function refreshSongConnection({initial=false}={}){
 const request=++bridgeRequest;
 const label=$("song-active-bridge-status"),detail=$("song-active-bridge-detail"),attach=$("song-attach-current");
 try{
  const active=await window.DittyActiveSong.loadProject();
  if(request!==bridgeRequest)return;
  if(!active){
   observedSongRevision=null;attach.disabled=true;
   label.textContent="No Current Song is loaded in this browser.";
   detail.textContent="Import an audio recording in Current Song above. You can keep editing a separate arrangement until then.";
   return;
  }
  const song=await window.DittyProjectCodec.decode(active.text);
  if(request!==bridgeRequest)return;
  const changed=observedSongRevision!==null&&observedSongRevision!==active.revision;
  observedSongRevision=active.revision;
  const duration=Number(song.timeline?.clips?.reduce((end,clip)=>Math.max(end,clip.at+clip.out-clip.in),0))||0;
  const sourceNames=[song.tracks?.voice?.file?.name,song.tracks?.music?.file?.name].filter(Boolean);
  const displayName=String(active.title||song.title||"Untitled Song").slice(0,140);
  const hasStructure=!!song.structure;
  attach.disabled=false;
  label.textContent="Current Song: "+displayName+(sourceNames.length?" · "+sourceNames.join(" + "):"")+" · "+(duration?bridgeTime(duration)+" playing timeline":"no playable audio timeline");
  detail.textContent=(hasStructure?"An arrangement is stored in this song. ":"No arrangement has been attached to this recording yet. ")+
   "The current plan estimates "+bridgeTime(model.estimateSeconds(plan))+"; the "+
   (duration?"audio timeline lasts "+bridgeTime(duration):"audio duration is unavailable")+
   ". Section boundaries remain estimates until you manually align them.";
  if(hasStructure&&!dirty&&(initial||changed)){
   plan=model.clean(song.structure);
   $("song-name").value=plan.title;$("song-tempo").value=plan.tempo;$("song-meter").value=plan.timeSignature;
   render();dirty=false;
   status("Stored arrangement loaded from your Current Song. Edit and attach again to save changes.");
  }else if(changed&&dirty){
   status("Current Song changed while your arrangement has unsaved edits. Save or export the plan before replacing it.");
  }else if(changed&&!hasStructure){
   status("A new recording is available. Choose Attach this arrangement when it matches the song; no sections are detected automatically.");
  }
 }catch(e){
  if(request!==bridgeRequest)return;
  attach.disabled=true;label.textContent="Could not read Current Song.";
  detail.textContent="The existing arrangement has not been changed: "+e.message;
 }
}
$("song-refresh-current").addEventListener("click",()=>void refreshSongConnection());
$("song-attach-current").addEventListener("click",async()=>{
 const button=$("song-attach-current");
 if(button.disabled)return;
 button.disabled=true;
 try{
  syncHeader();
  const safe=model.clean(plan),current=await window.DittyActiveSong.loadProject();
  if(!current)throw Error("No Current Song loaded.");
  const decoded=await window.DittyProjectCodec.decode(current.text);
  if(decoded.structure&&!confirm("Replace the arrangement currently attached to this song with the plan shown below? Original audio will be preserved."))return;
  await window.DittyActiveSong.publishStructure(safe);
  dirty=false;status("Arrangement attached to Current Song. Original recording unchanged.");
  await refreshSongConnection();
 }catch(e){status("Could not attach arrangement: "+e.message)}
 finally{button.disabled=false}
});
window.DittyActiveSong?.onChange?.(()=>void refreshSongConnection());
window.addEventListener("pageshow",()=>void refreshSongConnection());
render();
void refreshSongConnection({initial:true});
