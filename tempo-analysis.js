/* DITTY-DEV07: local rhythm periodicity estimate. Not beat transcription. */
(function(root){"use strict";
const FRAME_SECONDS=0.02,MIN_BPM=60,MAX_BPM=180,MAX_SECONDS=120;
function analyzeEnvelope(envelope,step){
 if(!Array.isArray(envelope)&&!(envelope instanceof Float32Array))throw Error("Invalid rhythm envelope.");
 if(!Number.isFinite(step)||step<=0||envelope.length<150)throw Error("Not enough usable audio.");
 const events=new Float64Array(envelope.length);
 for(let i=1;i<envelope.length;i++){
  const prev=Number(envelope[i-1]),now=Number(envelope[i]);
  if(!Number.isFinite(prev)||!Number.isFinite(now))throw Error("Invalid audio data.");
  events[i]=Math.max(0,now-prev);
 }
 const minLag=Math.ceil(60/(MAX_BPM*step)),maxLag=Math.min(Math.floor(60/(MIN_BPM*step)),Math.floor(events.length/3));
 if(maxLag<=minLag)throw Error("Audio is too short for a useful estimate.");
 let bestScore=0,bestLag=0,bestCount=0;
 let energy=0;for(const e of events)energy+=e*e;
 if(energy<1e-10)return {bpm:null,confidence:0,reason:"No measurable rhythmic transients."};
 for(let lag=minLag;lag<=maxLag;lag++){
  let sum=0,denomA=0,denomB=0,coincidences=0;
  for(let i=lag;i<events.length;i++){const a=events[i],b=events[i-lag];sum+=a*b;denomA+=a*a;denomB+=b*b;if(a>0&&b>0)coincidences++}
  const score=denomA>0&&denomB>0?sum/Math.sqrt(denomA*denomB):0;
  if(score>bestScore){bestScore=score;bestLag=lag;bestCount=coincidences}
 }
 if(bestScore<0.17||bestCount<3)return {bpm:null,confidence:bestScore,reason:"No reliable periodic rhythm found."};
 return {bpm:Math.round(60/(bestLag*step)),confidence:Math.round(bestScore*100)/100,reason:"Transient periodicity estimate; half/double-time ambiguity possible."};
}
function fromBuffer(buffer){
 if(!buffer||!Number.isFinite(buffer.sampleRate)||!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.numberOfChannels<1)throw Error("Load a decodable recording.");
 const rate=buffer.sampleRate,stepSamples=Math.max(1,Math.round(rate*FRAME_SECONDS)),count=Math.floor(Math.min(buffer.duration,MAX_SECONDS)*rate/stepSamples);
 if(count<150)throw Error("Recording is too short for a useful rhythm estimate.");
 const channels=Array.from({length:Math.min(2,buffer.numberOfChannels)},(_,i)=>buffer.getChannelData(i));
 const envelope=new Float32Array(count);
 for(let frame=0;frame<count;frame++){
  const start=frame*stepSamples,end=Math.min(channels[0].length,start+stepSamples);
  let peak=0;
  for(let i=start;i<end;i++){let v=0;for(const data of channels)v+=Math.abs(data[i]||0);peak=Math.max(peak,v/channels.length)}
  envelope[frame]=peak;
 }
 return {...analyzeEnvelope(envelope,stepSamples/rate),sampleSeconds:Math.min(buffer.duration,MAX_SECONDS)};
}
const api=Object.freeze({analyzeEnvelope,fromBuffer,MIN_BPM,MAX_BPM,MAX_SECONDS,FRAME_SECONDS});
root.DittyTempoAnalysis=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
