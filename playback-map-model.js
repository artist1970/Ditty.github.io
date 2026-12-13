/* DITTY-DEV05: proportional projection only; not beat detection or audio editing. */
(function(root){"use strict";
const model=root.DittySongStructureModel||(typeof require==="function"?require("./song-structure-model.js"):null);
function validateRange(duration,start,end){
 if(!Number.isFinite(duration)||duration<=0)throw Error("A decoded recording is required.");
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>duration||end<=start)throw Error("Choose a start before the end, both inside the recording.");
 return Object.freeze({start,end});
}
function project(plan,duration,range=null){
 const validated=model.clean(plan);
 if(!Number.isFinite(duration)||duration<=0)return [];
 const selected=range?validateRange(duration,range.start,range.end):validateRange(duration,0,duration);
 const span=selected.end-selected.start;
 const bars=model.lengthBars(validated);
 if(!bars)return [];
 return model.timeline(validated).map(s=>Object.freeze({
  id:s.id,label:s.label,type:s.type,bars:s.bars,
  startSeconds:selected.start+s.startOffsetBars/bars*span,
  endSeconds:selected.start+s.endBar/bars*span,
  fraction:s.bars/bars
 }));
}
function findAt(segments,seconds){
 if(!Number.isFinite(seconds)||seconds<0||!segments.length)return null;
 return segments.find((s,i)=>seconds>=s.startSeconds&&(seconds<s.endSeconds||(i===segments.length-1&&seconds<=s.endSeconds)))||null;
}
const api=Object.freeze({project,findAt,validateRange});root.DittyPlaybackMapModel=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
