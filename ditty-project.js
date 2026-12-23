/* DITTY-DEV01: portable project codec, local only. No network, cloud or secret storage. */
(function(root){
"use strict";
const SCHEMA="ditty-project-v1", MAX_TRACK_BYTES=128*1024*1024, MAX_TOTAL_BYTES=192*1024*1024;
const kinds=["voice","music"];
const structureModel=root.DittySongStructureModel||(typeof require==="function"?require("./song-structure-model.js"):null);
const MAX_STRUCTURE_CHARS=125000;
const compositionModel=root.DittyCompositionModel||(typeof require==="function"?require("./sovereign-composition-model.js"):null);
const MAX_COMPOSITION_CHARS=250000;
const timelineModel=root.DittyTimelineModel||(typeof require==="function"?require("./timeline-model.js"):null);
const MAX_EDIT_BYTES=48*1024*1024,MAX_EDIT_SINGLE=16*1024*1024;
function verifyTimeline(value){if(value==null)return null;check(!!timelineModel,"Timeline validator unavailable.");return timelineModel.clean(value)}
function verifyComposition(value){if(value==null)return null;check(!!compositionModel,"Composition validator unavailable.");const clean=compositionModel.validate(value);check(JSON.stringify(clean).length<=MAX_COMPOSITION_CHARS,"Composition exceeds project limit.");return clean;}
function verifyStructure(value){if(value==null)return null;check(!!structureModel,"Song structure validator unavailable.");const clean=structureModel.clean(value);check(JSON.stringify(clean).length<=MAX_STRUCTURE_CHARS,"Song structure exceeds portable project size limit.");return clean;}
function check(condition,message){if(!condition)throw new Error(message)}
function verifySynthMix(value){if(value==null)return {gain:100,mute:false};check(value&&typeof value==="object"&&Number.isInteger(value.gain)&&value.gain>=0&&value.gain<=150&&typeof value.mute==="boolean","Invalid synthesized layer mix settings.");return {gain:value.gain,mute:value.mute}}
function validateMeta(project){
 check(project&&typeof project==="object"&&project.schema===SCHEMA&&project.version===1,"Unsupported Ditty project format.");
 check(project.tracks&&typeof project.tracks==="object","Missing project tracks.");
 check(typeof project.title==="string"&&project.title.length<=140,"Invalid project title.");
 check(typeof project.voiceLocked==="boolean","Missing voice protection setting.");
 for(const kind of kinds){
  const track=project.tracks[kind];
  check(track&&typeof track==="object"&&typeof track.mute==="boolean"&&Number.isInteger(track.gain)&&track.gain>=0&&track.gain<=150,"Invalid "+kind+" mix settings.");
  check(track.asset===null||(track.asset&&typeof track.asset==="object"),"Invalid "+kind+" asset.");
 }
}
function bytesToBase64(bytes){
 let out="";for(let i=0;i<bytes.length;i+=16384)out+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(out);
}
function base64ToBytes(s,length){
 check(typeof s==="string"&&s.length===4*Math.ceil(length/3)&&/^[A-Za-z0-9+/]*={0,2}$/.test(s),"Malformed embedded audio.");
 const raw=atob(s);check(raw.length===length,"Embedded audio length mismatch.");
 const bytes=new Uint8Array(length);for(let i=0;i<length;i++)bytes[i]=raw.charCodeAt(i);return bytes;
}
async function digest(bytes){
 check(root.crypto&&root.crypto.subtle,"Secure browser context required for SHA-256 project verification.");
 const buffer=await root.crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(buffer),x=>x.toString(16).padStart(2,"0")).join("");
}
async function encode({title="",voiceLocked=true,tracks={},structure=null,composition=null,synthMix=null,timeline=null,edits={}}){
 const project={schema:SCHEMA,version:1,title:String(title).slice(0,140),voiceLocked:!!voiceLocked,createdAt:new Date().toISOString(),tracks:{},structure:verifyStructure(structure),composition:verifyComposition(composition),synthMix:verifySynthMix(synthMix),timeline:verifyTimeline(timeline),edits:{}};
 let total=0;
 for(const kind of kinds){
  const track=tracks[kind]||{},file=track.file||null,gain=Math.round(Number(track.gain??100)),mute=!!track.mute;
  check(gain>=0&&gain<=150,"Invalid gain setting.");
  let asset=null;
  if(file){
   check(typeof file.arrayBuffer==="function"&&typeof file.name==="string","Invalid source file.");
   check(file.size>0&&file.size<=MAX_TRACK_BYTES,"A source track exceeds the 128 MiB project limit.");
   total+=file.size;check(total<=MAX_TOTAL_BYTES,"Tracks exceed the 192 MiB portable project limit.");
   const bytes=new Uint8Array(await file.arrayBuffer());
   check(bytes.length===file.size,"Source changed while saving.");
   asset={name:file.name.slice(0,180),type:(file.type||"application/octet-stream").slice(0,100),length:bytes.length,sha256:await digest(bytes),base64:bytesToBase64(bytes)};
  }
  project.tracks[kind]={gain,mute,asset};
 }
 let editTotal=0;
 for(const [id,file] of Object.entries(edits||{})){
  check(/^take-[A-Za-z0-9_-]{1,64}$/.test(id),"Invalid edited asset ID.");
  check(file&&typeof file.arrayBuffer==="function"&&typeof file.name==="string"&&file.size>0&&file.size<=MAX_EDIT_SINGLE,"Edited asset exceeds 16 MiB.");
  editTotal+=file.size;check(editTotal<=MAX_EDIT_BYTES,"Edited assets exceed 48 MiB.");
  const bytes=new Uint8Array(await file.arrayBuffer());
  check(bytes.length===file.size,"Edited asset changed while saving.");
  project.edits[id]={name:file.name.slice(0,180),type:(file.type||"audio/wav").slice(0,100),length:bytes.length,sha256:await digest(bytes),base64:bytesToBase64(bytes)};
 }
 if(project.timeline)for(const clip of project.timeline.clips)if(clip.source.startsWith("take-"))check(!!project.edits[clip.source],"Clip references missing edited audio.");
 validateMeta(project);return JSON.stringify(project);
}
async function decode(input){
 check(typeof input==="string"&&input.length<=Math.ceil((MAX_TOTAL_BYTES+MAX_EDIT_BYTES)*4/3)+MAX_STRUCTURE_CHARS+MAX_COMPOSITION_CHARS+16000,"Project file is too large.");
 const project=JSON.parse(input);validateMeta(project);
 const structure=verifyStructure(project.structure);
 const composition=verifyComposition(project.composition);
 const synthMix=verifySynthMix(project.synthMix);
 const timeline=verifyTimeline(project.timeline);
 let total=0;const tracks={};
 for(const kind of kinds){
  const item=project.tracks[kind],asset=item.asset;let file=null;
  if(asset){
   check(typeof asset.name==="string"&&asset.name.length<=180&&typeof asset.type==="string"&&asset.type.length<=100,"Invalid embedded source metadata.");
   check(Number.isInteger(asset.length)&&asset.length>0&&asset.length<=MAX_TRACK_BYTES,"Track exceeds portable limit.");
   check(typeof asset.sha256==="string"&&/^[a-f0-9]{64}$/.test(asset.sha256),"Missing source integrity checksum.");
   total+=asset.length;check(total<=MAX_TOTAL_BYTES,"Embedded tracks exceed portable limit.");
   const bytes=base64ToBytes(asset.base64,asset.length);
   check(await digest(bytes)===asset.sha256,"Source integrity check failed for "+kind+".");
   file=new File([bytes],asset.name,{type:asset.type});
  }
  tracks[kind]={file,gain:item.gain,mute:item.mute};
 }
 const edits={};let editTotal=0;
 for(const [id,asset] of Object.entries(project.edits||{})){
  check(/^take-[A-Za-z0-9_-]{1,64}$/.test(id)&&asset&&typeof asset.name==="string"&&asset.name.length<=180&&typeof asset.type==="string"&&asset.type.length<=100,"Invalid edited asset.");
  check(Number.isInteger(asset.length)&&asset.length>0&&asset.length<=MAX_EDIT_SINGLE,"Edited asset exceeds 16 MiB.");
  editTotal+=asset.length;check(editTotal<=MAX_EDIT_BYTES,"Edited assets exceed 48 MiB.");
  check(typeof asset.sha256==="string"&&/^[a-f0-9]{64}$/.test(asset.sha256),"Missing edited asset hash.");
  const bytes=base64ToBytes(asset.base64,asset.length);check(await digest(bytes)===asset.sha256,"Edited clip integrity mismatch.");
  edits[id]=new File([bytes],asset.name,{type:asset.type});
 }
 if(timeline)for(const clip of timeline.clips)if(clip.source.startsWith("take-"))check(!!edits[clip.source],"Clip references missing edited audio.");
 return {title:project.title,voiceLocked:project.voiceLocked,tracks,structure,composition,synthMix,timeline,edits};
}
const api=Object.freeze({SCHEMA,MAX_TRACK_BYTES,MAX_TOTAL_BYTES,MAX_STRUCTURE_CHARS,MAX_COMPOSITION_CHARS,MAX_EDIT_BYTES,MAX_EDIT_SINGLE,encode,decode});
root.DittyProjectCodec=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
