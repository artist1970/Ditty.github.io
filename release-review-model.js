/* Ditty Review 01: local signal measurements, not lyric, mood or viral prediction.
 * Analysis uses decoded browser AudioBuffer and never changes source samples.
 */
(function(root){"use strict";
const WINDOW_SECONDS=12,STEP_SECONDS=3,MAX_DURATION=900,MAX_FILE_BYTES=128*1024*1024;
function validateFile(file){
 if(!file||typeof file.name!=="string"||!Number.isFinite(file.size)||file.size<=0)throw Error("Choose a nonempty audio recording.");
 const extension=file.name.split(".").pop().toLowerCase();
 if(!["wav","wave","mp3","m4a","aac","ogg","oga","flac","webm","aif","aiff"].includes(extension)&&!String(file.type||"").startsWith("audio/"))throw Error("Please select an audio recording, not a project archive.");
 if(file.size>MAX_FILE_BYTES)throw Error("This first review workspace accepts files up to 128 MiB. Your recording remains unchanged.");
 return {name:file.name,size:file.size};
}
function analyze(buffer,options={}){
 if(!buffer||!Number.isFinite(buffer.duration)||buffer.duration<=0||!Number.isFinite(buffer.sampleRate)||buffer.numberOfChannels<1||typeof buffer.getChannelData!=="function")throw Error("Could not analyze the decoded recording.");
 if(buffer.duration>MAX_DURATION)throw Error("This analysis is limited to 15 minutes to protect device memory.");
 const duration=buffer.duration,rate=buffer.sampleRate,channels=Array.from({length:Math.min(buffer.numberOfChannels,2)},(_,i)=>buffer.getChannelData(i));
 const windowSeconds=options.windowSeconds||WINDOW_SECONDS,stepSeconds=options.stepSeconds||STEP_SECONDS;
 if(!Number.isFinite(windowSeconds)||!Number.isFinite(stepSeconds)||windowSeconds<=0||stepSeconds<=0)throw Error("Invalid review window.");
 const points=[],sampleStride=Math.max(1,Math.floor(rate/2000));
 for(let start=0;start<duration;start+=stepSeconds){
  const end=Math.min(duration,start+windowSeconds);
  if(end-start<Math.min(3,duration*.6))break;
  let sum=0,peak=0,n=0;
  for(let sample=Math.floor(start*rate);sample<Math.min(channels[0].length,Math.floor(end*rate));sample+=sampleStride){
   let value=0;
   for(const channel of channels)value+=channel[sample]||0;
   value/=channels.length;sum+=value*value;peak=Math.max(peak,Math.abs(value));n++;
  }
  const rms=n?Math.sqrt(sum/n):0;
  points.push({start:Math.round(start*100)/100,end:Math.round(end*100)/100,
   rms:Math.round(rms*10000)/10000,peak:Math.round(peak*10000)/10000});
  if(end===duration)break;
 }
 return {duration:Math.round(duration*100)/100,channels:buffer.numberOfChannels,
   sampleRate:rate,windows:points};
}
function strongest(windows,count=5){
 if(!Array.isArray(windows))throw Error("Invalid windows.");
 return [...windows].filter(x=>Number.isFinite(x.rms)&&Number.isFinite(x.start)&&Number.isFinite(x.end))
 .sort((a,b)=>b.rms-a.rms||a.start-b.start)
 .reduce((a,x)=>{if(a.length<count&&!a.some(y=>Math.abs(y.start-x.start)<(y.end-y.start)*.6))a.push(x);return a},[]);
}
const api=Object.freeze({validateFile,analyze,strongest,WINDOW_SECONDS,STEP_SECONDS,MAX_DURATION,MAX_FILE_BYTES});
root.DittyReleaseReview=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
