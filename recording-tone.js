/* DITTY-PRO01: native Web Audio tone chain for audition and separate WAV export.
   No remote calls, no audio mutations, no changes to portable .ditty schema. */
(function(root){"use strict";
function settings(values){
 const v=values||{},number=(x,min,max,name)=>{
  const n=Number(x);
  if(!Number.isFinite(n)||n<min||n>max)throw Error("Invalid "+name+" setting.");
  return n;
 };
 return Object.freeze({
  bass:number(v.bass??0,-12,12,"bass"),
  mid:number(v.mid??0,-12,12,"mid"),
  treble:number(v.treble??0,-12,12,"treble"),
  compress:Boolean(v.compress),
  bypass:Boolean(v.bypass)
 });
}
function connect(ctx,source,values){
 const v=settings(values);if(v.bypass){source.connect(ctx.destination);return {last:source,nodes:[]}}
 const nodes=[];
 const bass=ctx.createBiquadFilter();bass.type="lowshelf";bass.frequency.value=180;bass.gain.value=v.bass;
 const mid=ctx.createBiquadFilter();mid.type="peaking";mid.frequency.value=1200;mid.Q.value=.8;mid.gain.value=v.mid;
 const treble=ctx.createBiquadFilter();treble.type="highshelf";treble.frequency.value=4200;treble.gain.value=v.treble;
 nodes.push(bass,mid,treble);let last=source;
 for(const node of nodes){last.connect(node);last=node}
 if(v.compress){
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-22;comp.knee.value=12;
  comp.ratio.value=3;comp.attack.value=.008;comp.release.value=.22;
  last.connect(comp);last=comp;nodes.push(comp);
 }
 last.connect(ctx.destination);
 return {last,nodes};
}
function validateRange(buffer,start,end,limit=180){
 if(!buffer||!Number.isFinite(buffer.duration)||buffer.duration<=0)throw Error("Load a recording first.");
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||end>buffer.duration+.011)throw Error("Choose a valid audio range.");
 if(end-start>limit)throw Error("Tone-processed export is limited to 3 minutes per excerpt to protect memory.");
 return Math.min(end,buffer.duration)-start;
}
async function render(buffer,start,end,values,OfflineAudio){
 const duration=validateRange(buffer,start,end),rate=buffer.sampleRate;
 if(typeof OfflineAudio!=="function")throw Error("Offline audio processing is not available in this browser.");
 const channels=Math.min(2,buffer.numberOfChannels);
 const frames=Math.ceil(duration*rate);
 if(frames*channels*4>160*1024*1024)throw Error("This excerpt exceeds the protected audio memory limit.");
 const ctx=new OfflineAudio(channels,frames,rate),source=ctx.createBufferSource();
 source.buffer=buffer;connect(ctx,source,values);source.start(0,start,duration);
 return ctx.startRendering();
}
const api=Object.freeze({settings,connect,validateRange,render});
root.DittyRecordingTone=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
