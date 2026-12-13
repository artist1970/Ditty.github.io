/* DITTY-DEV02: local-only arrangement plan, without access to source audio. */
(function(root){"use strict";
const TYPES=Object.freeze(["Intro","Verse","Pre-Chorus","Chorus","Post-Chorus","Bridge","Instrumental","Solo","Break","Outro","Custom"]);
const SCHEMA="ditty-song-structure-v1",MAX_SECTIONS=48;
function fresh(){return {schema:SCHEMA,version:1,title:"Untitled Song",tempo:100,timeSignature:"4/4",sections:[{id:"section-1",type:"Intro",label:"Intro",bars:4,notes:""},{id:"section-2",type:"Verse",label:"Verse 1",bars:16,notes:""},{id:"section-3",type:"Chorus",label:"Chorus",bars:8,notes:""},{id:"section-4",type:"Outro",label:"Outro",bars:4,notes:""}]}}
function clean(raw){
 if(!raw||raw.schema!==SCHEMA||raw.version!==1||!Array.isArray(raw.sections)||raw.sections.length>MAX_SECTIONS)throw Error("Invalid song structure format.");
 if(typeof raw.title!=="string"||raw.title.length>140)throw Error("Invalid song title.");
 if(!Number.isInteger(raw.tempo)||raw.tempo<40||raw.tempo>240)throw Error("Tempo must be between 40 and 240 BPM.");
 if(!["2/4","3/4","4/4","6/8","7/8"].includes(raw.timeSignature))throw Error("Unsupported time signature.");
 const seen=new Set();
 const sections=raw.sections.map((s,index)=>{
  if(!s||typeof s.id!=="string"||!/^[a-zA-Z0-9_-]{1,64}$/.test(s.id)||seen.has(s.id))throw Error("Duplicate or invalid section ID.");
  seen.add(s.id);
  if(!TYPES.includes(s.type)||typeof s.label!=="string"||s.label.length>80||typeof s.notes!=="string"||s.notes.length>2000||!Number.isInteger(s.bars)||s.bars<1||s.bars>128)throw Error("Invalid section "+(index+1)+".");
  return {id:s.id,type:s.type,label:s.label,bars:s.bars,notes:s.notes};
 });
 return {schema:SCHEMA,version:1,title:raw.title,tempo:raw.tempo,timeSignature:raw.timeSignature,sections};
}
function lengthBars(plan){return plan.sections.reduce((sum,s)=>sum+s.bars,0)}
function estimateSeconds(plan){const beatsPerBar=Number(plan.timeSignature.split("/")[0]);return lengthBars(plan)*beatsPerBar*60/plan.tempo}
function timeline(plan){
 const cleanPlan=clean(plan);let cursor=0;
 return cleanPlan.sections.map(section=>{
  const startBar=cursor+1;
  const endBar=cursor+section.bars;
  cursor=endBar;
  return Object.freeze({id:section.id,type:section.type,label:section.label,bars:section.bars,startBar,endBar,startOffsetBars:startBar-1,notes:section.notes});
 });
}
function move(plan,at,direction){const copy=clean(plan),dest=at+direction;if(!Number.isInteger(at)||at<0||dest<0||dest>=copy.sections.length)return copy;[copy.sections[at],copy.sections[dest]]=[copy.sections[dest],copy.sections[at]];return copy}
function add(plan,type){const copy=clean(plan);if(copy.sections.length>=MAX_SECTIONS)throw Error("Maximum of 48 sections reached.");if(!TYPES.includes(type))throw Error("Unsupported section type.");
 let n=1;const ids=new Set(copy.sections.map(x=>x.id));while(ids.has("section-"+n))n++;
 copy.sections.push({id:"section-"+n,type,label:type,bars:8,notes:""});return copy}
const api=Object.freeze({SCHEMA,TYPES,MAX_SECTIONS,fresh,clean,move,add,lengthBars,estimateSeconds,timeline});
root.DittySongStructureModel=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
