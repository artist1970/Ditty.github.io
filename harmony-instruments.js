/* DITTY-CORE02 — sourced from Harmony's Haven Studio 21-instrument map.
   FluidR3_GM sample files are fetched only on deliberate instrument use.
   Samples are not copied into Ditty's repo or embedded into project metadata. */
(function(root){"use strict";
const ROOT="https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/";
const MAP=Object.freeze({
 'hh-grand':{label:"Grand Piano",folder:"acoustic_grand_piano-mp3"},
 'hh-spinet':{label:"Spinet Piano",folder:"acoustic_grand_piano-mp3"},
 'hh-electric':{label:"Electric Piano",folder:"electric_piano_1-mp3"},
 'hh-organ':{label:"Organ",folder:"rock_organ-mp3"},
 'hh-classical':{label:"Classical Guitar",folder:"acoustic_guitar_nylon-mp3"},
 'hh-steelgtr':{label:"Steel Guitar",folder:"acoustic_guitar_steel-mp3"},
 'hh-bass':{label:"Upright Bass",folder:"acoustic_bass-mp3"},
 'hh-strings':{label:"String Ensemble",folder:"string_ensemble_1-mp3"},
 'hh-choir':{label:"Choir Aahs",folder:"choir_aahs-mp3"},
 'hh-flute':{label:"Flute",folder:"flute-mp3"},
 'hh-clarinet':{label:"Clarinet",folder:"clarinet-mp3"},
 'hh-sax':{label:"Alto Sax",folder:"alto_sax-mp3"},
 'hh-trumpet':{label:"Trumpet",folder:"trumpet-mp3"},
 'hh-trombone':{label:"Trombone",folder:"trombone-mp3"},
 'hh-horn':{label:"French Horn",folder:"french_horn-mp3"},
 'hh-xylophone':{label:"Xylophone",folder:"xylophone-mp3"},
 'hh-marimba':{label:"Marimba",folder:"marimba-mp3"},
 'hh-vibraphone':{label:"Vibraphone",folder:"vibraphone-mp3"},
 'hh-musicbox':{label:"Music Box",folder:"music_box-mp3"},
 'hh-bells':{label:"Tubular Bells",folder:"tubular_bells-mp3"},
 'hh-piccolo':{label:"Piccolo",folder:"piccolo-mp3"}
});
const KEYS=Object.freeze(Object.keys(MAP)),cache=new Map();
const MAX_CACHE=96;
function isHarmony(key){return Object.prototype.hasOwnProperty.call(MAP,key)}
function noteName(midi){
 if(!Number.isInteger(midi)||midi<21||midi>108)throw Error("Instrument note outside supported 88-key range.");
 const names=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"];
 return names[midi%12]+(Math.floor(midi/12)-1);
}
function url(key,midi){if(!isHarmony(key))throw Error("Unknown Harmony instrument.");return ROOT+MAP[key].folder+"/"+noteName(midi)+".mp3"}
async function getSample(ctx,key,midi){
 if(!isHarmony(key))return null;
 const href=url(key,midi),existing=cache.get(href);
 if(existing)return existing;
 if(!root.fetch)return null;
 if(cache.size>=MAX_CACHE){const oldest=cache.keys().next().value;cache.delete(oldest);resolved.delete(oldest)}
 const request=(async()=>{
  const controller=typeof root.AbortController==="function"?new root.AbortController():null;
  const abort=controller?setTimeout(()=>controller.abort(),6000):null;
  try{
   const response=await root.fetch(href,{mode:"cors",credentials:"omit",...(controller?{signal:controller.signal}:{})});
   if(!response.ok)throw Error("Soundfont sample unavailable.");
   const data=await response.arrayBuffer();
   if(data.byteLength>3*1024*1024)throw Error("Sample too large.");
   return ctx.decodeAudioData(data.slice(0));
  }finally{if(abort!==null)clearTimeout(abort)}
 })();
 cache.set(href,request);
 try{return await request}catch(e){cache.delete(href);throw e}
}
function fallbackType(key){return /organ|choir|strings|horn|trombone|trumpet|sax/.test(key)?"sawtooth":/bass/.test(key)?"sine":"triangle"}
function playCached(ctx,destination,key,midi,at,duration,velocity){
 if(!isHarmony(key))return false;
 const promise=cache.get(url(key,midi));
 if(!promise)return false;
 // A cached promise may still be pending; do not schedule playback unpredictably.
 if(!resolved.has(url(key,midi)))return false;
 const buffer=resolved.get(url(key,midi));
 const source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=buffer;gain.gain.value=Math.max(0,Math.min(1,velocity));
 source.connect(gain).connect(destination);
 const when=Math.max(ctx.currentTime,at??ctx.currentTime);
 source.start(when);source.stop(when+Math.max(.05,Math.min(duration||.6,buffer.duration)));
 return true;
}
const resolved=new Map();
async function prime(ctx,key,midi){
 if(!isHarmony(key))return false;
 try{const buffer=await getSample(ctx,key,midi);resolved.set(url(key,midi),buffer);return true}catch{return false}
}
const api=Object.freeze({ROOT,MAP,KEYS,isHarmony,noteName,url,prime,getSample,playCached,fallbackType});
root.DittyHarmonyInstruments=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
