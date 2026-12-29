/* Ditty Review 01 — local finished-audio audition, never saves or uploads the source. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
const model=window.DittyReleaseReview;
const file=$("review-file"),player=$("review-player"),status=$("review-status"),meta=$("review-meta");
const candidates=$("review-candidates"),start=$("review-start"),end=$("review-end");
const preview=$("review-preview"),stop=$("review-stop"),exportButton=$("review-export");
const title=$("review-title"),hook=$("review-hook"),caption=$("review-caption");
if(!file||!player||!model)return;
let currentFile=null,currentUrl=null,context=null,previewEnd=null,task=0,duration=0,measurements=null;
const format=s=>{const whole=Math.floor(s);return Math.floor(whole/60)+":"+String(whole%60).padStart(2,"0")};
function reset(){
 previewEnd=null;stop.disabled=true;preview.disabled=true;exportButton.disabled=true;
 player.pause();player.removeAttribute("src");player.load();
 if(currentUrl){URL.revokeObjectURL(currentUrl);currentUrl=null}
 candidates.replaceChildren();candidates.append(document.createTextNode("Analyze a recording to view possible excerpts."));
 meta.textContent="";duration=0;measurements=null;currentFile=null;
}
function bounds(){
 const a=Number(start.value),b=Number(end.value);
 if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<=a||b>duration+.001)throw Error("Choose a range inside the recording, with end after start.");
 return {start:a,end:b};
}
async function seekAndPlay(from,to){
 previewEnd=to;player.pause();player.currentTime=from;
 await player.play();stop.disabled=false;
}
function updatePreview(s,e){start.value=String(s);end.value=String(e);try{bounds();preview.disabled=false}catch{preview.disabled=true}}
function makeCandidate(segment,i){
 const card=document.createElement("div");card.className="review-candidate";
 const name=document.createElement("strong");name.textContent="Candidate "+(i+1)+" · "+format(segment.start)+"–"+format(segment.end);
 const detail=document.createElement("p");detail.textContent="Measured RMS "+segment.rms.toFixed(3)+" · peak "+segment.peak.toFixed(3);
 const btn=document.createElement("button");btn.type="button";btn.textContent="Listen to this range";
 btn.addEventListener("click",()=>{updatePreview(segment.start,segment.end);seekAndPlay(segment.start,segment.end).catch(e=>{status.textContent="Audio preview unavailable: "+e.message})});
 card.append(name,detail,btn);return card;
}
player.addEventListener("timeupdate",()=>{if(previewEnd!==null&&player.currentTime>=previewEnd-.04){player.pause();previewEnd=null;stop.disabled=true}});
player.addEventListener("ended",()=>{previewEnd=null;stop.disabled=true});
preview.addEventListener("click",()=>{try{const b=bounds();seekAndPlay(b.start,b.end).catch(e=>status.textContent="Could not preview: "+e.message)}catch(e){status.textContent=e.message}});
stop.addEventListener("click",()=>{player.pause();previewEnd=null;stop.disabled=true});
for(const input of [start,end])input.addEventListener("input",()=>{try{bounds();preview.disabled=false}catch{preview.disabled=true}});
file.addEventListener("change",async()=>{
 const selected=file.files?.[0];const thisTask=++task;reset();
 if(!selected){status.textContent="No recording selected.";return}
 try{
  model.validateFile(selected);
  status.textContent="Decoding locally… this may use significant memory for uncompressed WAV recordings.";
  const bytes=await selected.arrayBuffer();
  if(thisTask!==task)return;
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext)throw Error("Web Audio is unavailable in this browser.");
  context??=new AudioContext();
  const decoded=await context.decodeAudioData(bytes);
  if(thisTask!==task)return;
  const result=model.analyze(decoded);
  if(thisTask!==task)return;
  currentFile=selected;measurements=result;duration=result.duration;
  currentUrl=URL.createObjectURL(selected);player.src=currentUrl;
  title.value=selected.name.replace(/\.[^.]+$/,"");
  const windows=model.strongest(result.windows,5);
  candidates.replaceChildren();
  if(!windows.length)candidates.textContent="No candidate windows were detected. You can still select a range manually.";
  else for(let i=0;i<windows.length;i++)candidates.append(makeCandidate(windows[i],i));
  updatePreview(0,Math.min(15,duration));
  meta.textContent="Duration "+format(duration)+" · "+result.channels+" channel(s) · "+result.sampleRate+" Hz · "+result.windows.length+" measured windows";
  status.textContent="Ready to review. Energy ranks are approximate; the artist chooses the hook.";
  exportButton.disabled=false;
 }catch(e){if(thisTask!==task)return;reset();status.textContent="Could not analyze: "+e.message}
});
exportButton.addEventListener("click",()=>{
 if(!currentFile||!measurements)return;
 try{
  const selected=bounds();
  const notes={schema:"ditty-release-review-v1",title:title.value.trim().slice(0,140),sourceName:currentFile.name,
   durationSeconds:duration,sampleRate:measurements.sampleRate,channels:measurements.channels,
   selectedClip:selected,memorableMoment:hook.value.slice(0,1000),socialCaption:caption.value.slice(0,2000),
   analysisMethod:"RMS short-window signal measurement only, not AI transcription, hook verification or viral prediction"};
  const blob=new Blob([JSON.stringify(notes,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=(notes.title.replace(/[^a-z0-9-_]+/gi,"-").slice(0,70)||"ditty-song")+"-review.json";
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  status.textContent="Downloaded clip selection and release notes; original audio unchanged.";
 }catch(e){status.textContent="Cannot export notes: "+e.message}
});
window.addEventListener("pagehide",()=>{player.pause();if(currentUrl)URL.revokeObjectURL(currentUrl);if(context)void context.close()});
})();