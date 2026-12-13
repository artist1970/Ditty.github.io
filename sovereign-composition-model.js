/* DITTY-CORE01 — validated, bounded local composition metadata. */
(function(root){"use strict";
const SCHEMA="ditty-composition-v1",MAX_CHARS=250000;
const harmony=root.DittyHarmonyInstruments||(typeof require==="function"?require("./harmony-instruments.js"):null);
const sounds=new Set(["piano","synth","bass","pluck","drum","strings",...(harmony?.KEYS||[])]);
function fail(message){throw Error(message)}
function validId(id){return typeof id==="string"&&/^[A-Za-z0-9_-]{1,40}$/.test(id)}
function range(value,min,max){return typeof value==="number"&&Number.isFinite(value)&&value>=min&&value<=max}
function validate(input){
 if(!input||typeof input!=="object"||Array.isArray(input))fail("Invalid composition.");
 const source=input.schema===SCHEMA&&input.version===1&&input.project?input.project:input;
 if(typeof source.name!=="string"||source.name.length>140||!Number.isInteger(source.tempo)||!range(source.tempo,40,220)||!["4/4","3/4","6/8"].includes(source.meter)||!["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"].includes(source.key)||!range(source.master,0,1))fail("Invalid composition settings.");
 if(!Array.isArray(source.sections)||source.sections.length<1||source.sections.length>48||!Array.isArray(source.tracks)||source.tracks.length<1||source.tracks.length>24)fail("Invalid composition track or section count.");
 const sections=[],seenSections=new Set(),seenTracks=new Set();
 for(const section of source.sections){
  if(!section||!validId(section.id)||seenSections.has(section.id)||typeof section.name!=="string"||section.name.length>80||!Number.isInteger(section.bars)||!range(section.bars,1,128))fail("Invalid composition section.");
  seenSections.add(section.id);sections.push({id:section.id,name:section.name,bars:section.bars});
 }
 const tracks=[];
 for(const track of source.tracks){
  if(!track||!validId(track.id)||seenTracks.has(track.id)||typeof track.name!=="string"||track.name.length>80||!sounds.has(track.sound)||!range(track.volume,0,1)||!range(track.pan,-1,1)||typeof track.muted!=="boolean"||typeof track.solo!=="boolean"||!track.patterns||typeof track.patterns!=="object"||Array.isArray(track.patterns))fail("Invalid composition instrument.");
  seenTracks.add(track.id);const patterns={};
  for(const [sid,p] of Object.entries(track.patterns)){
   if(!seenSections.has(sid)||!p||![8,16].includes(p.steps)||!Array.isArray(p.notes)||p.notes.length>512)fail("Invalid pattern.");
   const notes=p.notes.map(n=>{
    if(!n||!Number.isInteger(n.step)||n.step<0||n.step>=p.steps||!Number.isInteger(n.midi)||!range(n.midi,24,108)||!range(n.len,0.01,16)||!range(n.vel,0,1))fail("Invalid composition note.");
    return {step:n.step,midi:n.midi,len:n.len,vel:n.vel};
   });patterns[sid]={steps:p.steps,notes};
  }
  tracks.push({id:track.id,name:track.name,sound:track.sound,volume:track.volume,pan:track.pan,muted:track.muted,solo:track.solo,patterns});
 }
 const project={name:source.name,tempo:source.tempo,key:source.key,meter:source.meter,master:source.master,sections,tracks,takes:[]};
 if(Array.isArray(source.takes)){
  if(source.takes.length>20)fail("Too many snapshots.");
  project.takes=source.takes.map(t=>{
   if(!t||typeof t.name!=="string"||t.name.length>100||typeof t.created!=="string"||!t.snapshot||typeof t.snapshot!=="object")fail("Invalid snapshot.");
   const snapshot=validate({...t.snapshot,takes:[]}).project;
   return {name:t.name,created:t.created.slice(0,60),snapshot};
  });
 }else if(source.takes!==undefined)fail("Invalid snapshot list.");
 const wrapped={schema:SCHEMA,version:1,project};
 if(JSON.stringify(wrapped).length>MAX_CHARS)fail("Composition exceeds 250 KB limit.");
 return wrapped;
}
function toLegacy(value){return validate(value).project}
const api=Object.freeze({SCHEMA,MAX_CHARS,validate,toLegacy});
root.DittyCompositionModel=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
