/* DITTY-FA02A: authoritative, pure, non-destructive clip-timeline model.
   Source buffers are immutable; every edit returns a new validated timeline. */
(function(root){"use strict";
const SCHEMA="ditty-timeline-v1",MAX_CLIPS=128,MAX_DURATION=3600;
function fail(t){throw Error(t)}
const finite=(v,a,b)=>typeof v==="number"&&Number.isFinite(v)&&v>=a&&v<=b;
const validId=x=>typeof x==="string"&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);
const validSource=x=>["voice","music","synth"].includes(x)||/^take-[A-Za-z0-9_-]{1,64}$/.test(x);
function clean(raw){
 if(!raw||raw.schema!==SCHEMA||raw.version!==1||!Array.isArray(raw.clips)||raw.clips.length>MAX_CLIPS)fail("Invalid timeline schema.");
 const seen=new Set(),clips=raw.clips.map(c=>{
  if(!c||!validId(c.id)||seen.has(c.id)||!validSource(c.source)||!finite(c.at,0,MAX_DURATION)||!finite(c.in,0,MAX_DURATION)||!finite(c.out,0,MAX_DURATION)||c.out-c.in<.001||c.at+c.out-c.in>MAX_DURATION||!finite(c.gain,0,1.5)||typeof c.mute!=="boolean")fail("Invalid timeline clip.");
  seen.add(c.id);return {id:c.id,source:c.source,at:c.at,in:c.in,out:c.out,gain:c.gain,mute:c.mute};
 });
 return {schema:SCHEMA,version:1,clips};
}
function empty(){return clean({schema:SCHEMA,version:1,clips:[]})}
function defaults(durations){
 const clips=[];
 for(const kind of ["voice","music"]){
  const d=durations?.[kind];
  if(finite(d,.001,MAX_DURATION))clips.push({id:"source-"+kind,source:kind,at:0,in:0,out:d,gain:1,mute:false});
 }
 return clean({schema:SCHEMA,version:1,clips});
}
function duration(t){return Math.max(0,...clean(t).clips.map(c=>c.at+c.out-c.in))}
function replace(t,id,fields){
 const v=clean(t),i=v.clips.findIndex(c=>c.id===id);
 if(i<0)fail("Unknown clip.");
 v.clips[i]={...v.clips[i],...fields,id,source:v.clips[i].source};
 return clean(v);
}
function split(t,id,time,newId){
 const v=clean(t),i=v.clips.findIndex(c=>c.id===id);
 if(i<0||!validId(newId)||v.clips.some(c=>c.id===newId))fail("Invalid split clip ID.");
 const c=v.clips[i],local=time-c.at;
 if(!finite(time,0,MAX_DURATION)||local<.001||local>=c.out-c.in-.001)fail("Split marker must be inside the clip.");
 const atSource=c.in+local;
 v.clips.splice(i,1,{...c,out:atSource},{...c,id:newId,at:time,in:atSource});
 return clean(v);
}
function move(t,id,at){return replace(t,id,{at})}
function trim(t,id,sourceIn,sourceOut){return replace(t,id,{in:sourceIn,out:sourceOut})}
function volume(t,id,gain){return replace(t,id,{gain})}
function mute(t,id,muted){return replace(t,id,{mute:muted})}
function remove(t,id){const v=clean(t);if(!v.clips.some(c=>c.id===id))fail("Unknown clip.");return clean({...v,clips:v.clips.filter(c=>c.id!==id)})}
function add(t,clip){const v=clean(t);if(v.clips.length>=MAX_CLIPS)fail("Timeline clip limit reached.");return clean({...v,clips:[...v.clips,clip]})}
/* CTRL01: pure, source-preserving pointer edits. A drag changes the
 * positioned clip only; trim-start advances the source IN and timeline AT
 * equally so its right edge stays still. Snap is optional and bounded. */
function visualEdit(t,id,mode,delta,grid=0){
 if(!["move","trim-start","trim-end"].includes(mode)||!Number.isFinite(delta)||!Number.isFinite(grid)||grid<0||grid>60)fail("Invalid visual editing gesture.");
 const v=clean(t),c=v.clips.find(x=>x.id===id);
 if(!c)fail("Unknown clip.");
 const snapped=n=>grid?Math.round(n/grid)*grid:n;
 const rounded=n=>Math.round(n*1000)/1000;
 let at=c.at,sourceIn=c.in,sourceOut=c.out;
 if(mode==="move"){
  at=rounded(Math.max(0,Math.min(MAX_DURATION-(c.out-c.in),snapped(c.at+delta))));
 }else if(mode==="trim-start"){
  const maximum=c.out-c.in-.001;
  const shift=rounded(Math.max(-Math.min(c.in,c.at),Math.min(maximum,snapped(delta))));
  at=rounded(c.at+shift);sourceIn=rounded(c.in+shift);
 }else{
  const maxEnd=MAX_DURATION-c.at+c.in;
  sourceOut=rounded(Math.max(c.in+.001,Math.min(maxEnd,snapped(c.out+delta))));
 }
 return replace(v,id,{at,in:sourceIn,out:sourceOut});
}
function visible(t,position){return clean(t).clips.filter(c=>!c.mute&&c.at<=position&&c.at+c.out-c.in>position)}
function segments(t,buffers){
 const clips=clean(t).clips;
 return clips.filter(c=>!c.mute&&buffers[c.source]).map(c=>{
  const b=buffers[c.source];
  if(c.out>b.duration+.01)fail("Clip source range exceeds recording duration.");
  return {id:c.id,source:c.source,buffer:b,at:c.at,in:c.in,out:Math.min(c.out,b.duration),gain:c.gain};
 });
}
const api=Object.freeze({SCHEMA,MAX_CLIPS,MAX_DURATION,clean,empty,defaults,duration,split,move,trim,volume,mute,remove,add,visualEdit,visible,segments});
root.DittyTimelineModel=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
