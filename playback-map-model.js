/* DITTY-DEV05: proportional projection only; not beat detection or audio editing. */
(function(root){"use strict";
const model=root.DittySongStructureModel||(typeof require==="function"?require("./song-structure-model.js"):null);
function project(plan,duration){
 const validated=model.clean(plan);
 if(!Number.isFinite(duration)||duration<=0)return [];
 const bars=model.lengthBars(validated);
 if(!bars)return [];
 return model.timeline(validated).map(s=>Object.freeze({
  id:s.id,label:s.label,type:s.type,bars:s.bars,
  startSeconds:s.startOffsetBars/bars*duration,
  endSeconds:s.endBar/bars*duration,
  fraction:s.bars/bars
 }));
}
function findAt(segments,seconds){
 if(!Number.isFinite(seconds)||seconds<0||!segments.length)return null;
 return segments.find((s,i)=>seconds>=s.startSeconds&&(seconds<s.endSeconds||(i===segments.length-1&&seconds<=s.endSeconds)))||null;
}
const api=Object.freeze({project,findAt});root.DittyPlaybackMapModel=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
