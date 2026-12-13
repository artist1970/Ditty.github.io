"use strict";
/* Read-only proportional plan overlay; audio seeks use the existing transport slider. */
(function(){
const $=id=>document.getElementById(id),engine=window.DittyPlaybackMapModel;
let current=[],playingDuration=0;
const fmt=s=>{const n=Math.max(0,Math.floor(s));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")};
function render(plan,duration){
 const track=$("playback-map-track"),message=$("playback-map-status");
 track.replaceChildren();current=[];playingDuration=duration;
 if(!plan||!duration||duration<=0){message.textContent=plan?"Load a voice or instrumental recording to view the proportional map.":"Attach a song structure and load audio to see its estimated sections.";return}
 try{current=engine.project(plan,duration)}catch(e){message.textContent="Song structure cannot be mapped: "+e.message;return}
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
 message.textContent="Approximate section positions scaled across the entire "+fmt(duration)+" recording. No beat detection or edit to audio.";
 update(Number($("mix-position").value),duration);
}
function update(seconds,duration){
 if(!current.length||!duration||duration!==playingDuration)return;
 const found=engine.findAt(current,seconds);
 for(let i=0;i<current.length;i++){const tile=$("playback-map-track").querySelectorAll(".playback-map-tile")[i];if(tile){const active=!!found&&current[i].id===found.id;tile.classList.toggle("map-current",active);if(active)tile.setAttribute("aria-current","true");else tile.removeAttribute("aria-current")}}
 const info=$("playback-map-now");
 info.textContent=found?"Estimated section at "+fmt(seconds)+": "+(found.label||found.type):"No estimated section at this position.";
}
window.DittyPlaybackMap=Object.freeze({render,update});
render(null,0);
})();
