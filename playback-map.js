"use strict";
/* Read-only proportional plan overlay; audio seeks use the existing transport slider. */
(function(){
const $=id=>document.getElementById(id),engine=window.DittyPlaybackMapModel;
let current=[],playingDuration=0,lastPlan=null,anchorStart=null,anchorEnd=null;
function anchorButtons(){const ready=!!lastPlan&&playingDuration>0;for(const id of ["anchor-start","anchor-end"])$(id).disabled=!ready;$("anchor-reset").disabled=anchorStart===null&&anchorEnd===null}
function describeAnchors(){const fmtTime=n=>n===null?"not set":fmt(n);$("anchor-state").textContent=anchorStart===null&&anchorEnd===null?"Using proportional full-recording estimate.":anchorStart!==null&&anchorEnd!==null?"Manually aligned from "+fmtTime(anchorStart)+" to "+fmtTime(anchorEnd)+". No beat detection.":"Anchor in progress: start "+fmtTime(anchorStart)+", end "+fmtTime(anchorEnd)+". Set the other marker to activate alignment.";anchorButtons()}
function reset(){anchorStart=null;anchorEnd=null;render(lastPlan,playingDuration)}
const fmt=s=>{const n=Math.max(0,Math.floor(s));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")};
function render(plan,duration){
 const track=$("playback-map-track"),message=$("playback-map-status");
 track.replaceChildren();current=[];playingDuration=duration;lastPlan=plan;
 if(anchorStart!==null&&anchorEnd!==null&&(anchorEnd>duration||anchorStart>=duration)){anchorStart=null;anchorEnd=null}
 describeAnchors();
 if(!plan||!duration||duration<=0){message.textContent=plan?"Load a voice or instrumental recording to view the proportional map.":"Attach a song structure and load audio to see its estimated sections.";return}
 try{current=engine.project(plan,duration,anchorStart!==null&&anchorEnd!==null?{start:anchorStart,end:anchorEnd}:null)}catch(e){message.textContent="Song structure cannot be mapped: "+e.message;return}
 if(!current.length){message.textContent="This arrangement has no sections.";return}
 const strip=document.createElement("div");strip.className="playback-map-strip";
 for(const segment of current){
  const tile=document.createElement("button");tile.type="button";tile.className="playback-map-tile";tile.style.flexGrow=String(segment.bars);tile.style.flexBasis="0";
  const name=document.createElement("span");name.textContent=segment.label||segment.type;
  const time=document.createElement("span");time.className="map-time";time.textContent=fmt(segment.startSeconds)+"–"+fmt(segment.endSeconds);
  tile.title="Estimated "+segment.label+" from "+fmt(segment.startSeconds)+" to "+fmt(segment.endSeconds)+". Seek recording.";
  tile.setAttribute("aria-label",tile.title);
  tile.addEventListener("click",()=>{const seek=$("mix-position");if(seek.disabled)return;seek.value=String(segment.startSeconds);seek.dispatchEvent(new Event("input",{bubbles:true}));update(Number(seek.value),duration)});
  tile.append(name,time);strip.append(tile);
 }
 track.append(strip);
 message.textContent=anchorStart!==null&&anchorEnd!==null?"Artist-aligned section estimate between the two marked times. No beat detection or edits.":"Approximate section positions scaled across the entire "+fmt(duration)+" recording. No beat detection or edit to audio.";
 update(Number($("mix-position").value),duration);
}
function update(seconds,duration){
 if(!current.length||!duration||duration!==playingDuration)return;
 const found=engine.findAt(current,seconds);
 for(let i=0;i<current.length;i++){const tile=$("playback-map-track").querySelectorAll(".playback-map-tile")[i];if(tile){const active=!!found&&current[i].id===found.id;tile.classList.toggle("map-current",active);if(active)tile.setAttribute("aria-current","true");else tile.removeAttribute("aria-current")}}
 const info=$("playback-map-now");
 info.textContent=found?"Estimated section at "+fmt(seconds)+": "+(found.label||found.type):"No estimated section at this position.";
}
function mark(which){
 if(!lastPlan||playingDuration<=0)return;
 const time=Number($("mix-position").value);
 if(!Number.isFinite(time)||time<0||time>playingDuration)return;
 const start=which==="start"?time:anchorStart,end=which==="end"?time:anchorEnd;
 if(start!==null&&end!==null){try{engine.validateRange(playingDuration,start,end)}catch(e){$("anchor-state").textContent=e.message+" Existing anchors unchanged.";return}}
 anchorStart=start;anchorEnd=end;render(lastPlan,playingDuration);
}
$("anchor-start").addEventListener("click",()=>mark("start"));
$("anchor-end").addEventListener("click",()=>mark("end"));
$("anchor-reset").addEventListener("click",reset);
window.DittyPlaybackMap=Object.freeze({render,update,reset});
render(null,0);
})();
