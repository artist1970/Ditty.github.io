/* DITTY-CORE03: non-destructive PCM WAV extraction from a decoded source. */
(function(root){"use strict";
const MAX_BYTES=32*1024*1024,MAX_MIX_BYTES=160*1024*1024;
function wavRange(buffer,start,end,limit=MAX_BYTES){
 if(!buffer||!Number.isFinite(buffer.sampleRate)||buffer.sampleRate<=0||!Number.isInteger(buffer.numberOfChannels)||buffer.numberOfChannels<1||buffer.numberOfChannels>2)throw Error("Unsupported source audio.");
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||end>buffer.duration+.011)throw Error("Invalid waveform selection.");
 const rate=buffer.sampleRate,first=Math.floor(start*rate),last=Math.min(buffer.length,Math.ceil(end*rate)),frames=last-first;
 if(frames<=0)throw Error("Empty audio selection.");
 const bytes=44+frames*buffer.numberOfChannels*2;
 if(bytes>limit)throw Error("WAV exceeds the permitted memory limit. Select a shorter region or song.");
 const raw=new ArrayBuffer(bytes),view=new DataView(raw),write=(at,str)=>{for(let i=0;i<str.length;i++)view.setUint8(at+i,str.charCodeAt(i))};
 write(0,"RIFF");view.setUint32(4,bytes-8,true);write(8,"WAVE");write(12,"fmt ");
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,buffer.numberOfChannels,true);
 view.setUint32(24,rate,true);view.setUint32(28,rate*buffer.numberOfChannels*2,true);
 view.setUint16(32,buffer.numberOfChannels*2,true);view.setUint16(34,16,true);
 write(36,"data");view.setUint32(40,bytes-44,true);
 const channels=Array.from({length:buffer.numberOfChannels},(_,c)=>buffer.getChannelData(c));
 let pos=44;
 for(let i=first;i<last;i++)for(const data of channels){
  const sample=Math.max(-1,Math.min(1,data[i]||0));
  view.setInt16(pos,sample<0?Math.round(sample*32768):Math.round(sample*32767),true);pos+=2;
 }
 return new Blob([raw],{type:"audio/wav"});
}
function wavMix(buffer){return wavRange(buffer,0,buffer.duration,MAX_MIX_BYTES)}
const api=Object.freeze({wavRange,wavMix,MAX_BYTES,MAX_MIX_BYTES});
root.DittyWaveClips=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
