/* DITTY-FA02B/C: one audio scheduler for on-screen song playback and offline mix.
   No original AudioBuffer mutation, no remote calls. */
(function(root){"use strict";
const model=root.DittyTimelineModel||(typeof require==="function"?require("./timeline-model.js"):null);
function schedule(ctx,timeline,buffers,seek=0,gains={}){
 const segments=model.segments(timeline,buffers),nodes=[],duration=model.duration(timeline),base=ctx.currentTime;
 if(!Number.isFinite(seek)||seek<0||seek>duration)throw Error("Invalid song seek position.");
 for(const clip of segments){
  const end=clip.at+clip.out-clip.in;
  if(end<=seek)continue;
  const when=base+Math.max(0,clip.at-seek);
  const offset=clip.in+Math.max(0,seek-clip.at);
  const length=clip.out-offset;
  if(length<=0)continue;
  const source=ctx.createBufferSource(),volume=ctx.createGain();
  source.buffer=clip.buffer;volume.gain.value=clip.gain*(gains[clip.source]??1);
  source.connect(volume).connect(ctx.destination);
  source.start(when,offset,length);nodes.push({source,volume,clip});
 }
 return {nodes,duration};
}
function create(opts={}){
 const Audio=opts.AudioContext||root.AudioContext||root.webkitAudioContext;
 let ctx=null,timeline=model.empty(),buffers={},gains={},nodes=[],started=0,paused=0,playing=false,ticker=null,subs=new Set();
 const now=()=>playing&&ctx?Math.min(model.duration(timeline),Math.max(0,ctx.currentTime-started)):paused;
 function snapshot(){return Object.freeze({position:now(),duration:model.duration(timeline),playing})}
 function emit(){const state=snapshot();for(const cb of subs)cb(state);return state}
 function teardown(){if(ticker!==null){clearInterval(ticker);ticker=null}for(const n of nodes){try{n.source.stop()}catch{}try{n.source.disconnect()}catch{}try{n.volume.disconnect()}catch{}}nodes=[];playing=false}
 function pause(){if(playing)paused=now();teardown();return emit()}
 function stop(){teardown();paused=0;return emit()}
 function seek(position){const d=model.duration(timeline);if(!Number.isFinite(position)||position<0||position>d)throw Error("Invalid seek.");const was=playing;pause();paused=position;emit();if(was)void play();return emit()}
 async function play(){
  if(!Audio)throw Error("Web Audio unavailable.");
  if(playing)return emit();
  const d=model.duration(timeline);if(!d)return emit();
  ctx??=new Audio();await ctx.resume();if(paused>=d)paused=0;
  const result=schedule(ctx,timeline,buffers,paused,gains);
  nodes=result.nodes;if(!nodes.length)return emit();
  started=ctx.currentTime-paused;playing=true;
  ticker=setInterval(()=>{if(now()>=d-.001){stop();return}emit()},70);
  return emit();
 }
 function setData(next,b,levels={}){
  pause();
  const valid=model.clean(next);
  model.segments(valid,b); // fail before overwriting an existing validated session
  timeline=valid;buffers={...b};gains={...levels};paused=Math.min(paused,model.duration(timeline));emit();
 }
 function setGains(next){gains={...next};for(const n of nodes)n.volume.gain.value=n.clip.gain*(gains[n.clip.source]??1);emit()}
 function subscribe(fn){subs.add(fn);fn(snapshot());return ()=>subs.delete(fn)}
 async function render(options={}){
  const d=model.duration(timeline),rate=options.sampleRate||44100;
  if(!d)throw Error("No clip duration to render.");
  if(d>900)throw Error("Offline render limited to 15 minutes for memory safety.");
  if(!Number.isInteger(rate)||rate<8000||rate>96000)throw Error("Invalid render sample rate.");
  const Offline=options.OfflineAudioContext||root.OfflineAudioContext||root.webkitOfflineAudioContext;
  if(!Offline)throw Error("OfflineAudioContext unavailable.");
  const offline=new Offline(2,Math.ceil(d*rate),rate);
  schedule(offline,timeline,buffers,0,gains);
  return offline.startRendering();
 }
 return Object.freeze({play,pause,stop,seek,setData,setGains,subscribe,render,getState:snapshot,dispose(){stop();subs.clear();if(ctx){void ctx.close();ctx=null}}});
}
const api=Object.freeze({schedule,create});
root.DittyTimelineAudio=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
