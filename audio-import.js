/* DITTY-AUDIO01: allow actual audio imports separately from .ditty archives. */
(function(root){"use strict";
const EXTENSIONS=Object.freeze(["wav","wave","mp3","m4a","aac","mp4","ogg","oga","flac","webm","aif","aiff"]);
const ACCEPT="audio/*,"+EXTENSIONS.map(ext=>"."+ext).join(",");
function inspect(file,limit){
 if(!file||typeof file.name!=="string"||typeof file.size!=="number"||!Number.isFinite(file.size))throw Error("Select an audio recording.");
 const name=file.name.trim(),extension=name.split(".").pop().toLowerCase();
 if(!EXTENSIONS.includes(extension)&&!String(file.type||"").toLowerCase().startsWith("audio/"))throw Error("Choose an audio file (WAV, MP3, M4A, FLAC, OGG, WebM or AIFF), not a .ditty project.");
 if(file.size<=0)throw Error("The selected audio file is empty.");
 if(file.size>limit)throw Error("This file is larger than the "+Math.floor(limit/(1024*1024))+" MiB original-audio limit.");
 return {name,extension,size:file.size};
}
function assemble(decoded,file,kind){
 if(kind!=="voice"&&kind!=="music")throw Error("Choose whether this audio is a vocal or instrumental.");
 const base=decoded||{title:file.name.replace(/\.[^.]+$/,""),voiceLocked:true,structure:null,composition:null,synthMix:{gain:100,mute:false},tracks:{voice:{file:null,gain:100,mute:false},music:{file:null,gain:100,mute:false}}};
 if(!base.tracks?.voice||!base.tracks?.music)throw Error("Project is missing its audio tracks.");
 return {title:base.title,voiceLocked:base.voiceLocked,structure:base.structure||null,composition:base.composition||null,synthMix:base.synthMix||{gain:100,mute:false},tracks:{
  voice:{...base.tracks.voice,...(kind==="voice"?{file}:{})},
  music:{...base.tracks.music,...(kind==="music"?{file}:{})}
 }};
}
const api=Object.freeze({EXTENSIONS,ACCEPT,inspect,assemble});
root.DittyAudioImport=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
