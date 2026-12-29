"use strict";
// Ditty-01 is intentionally local-only: no fetch, telemetry, cloud endpoint, or AI voice conversion.
const byId=id=>document.getElementById(id);
const player=byId("player"),wave=byId("wave"),ctx=wave.getContext("2d");
const fields={start:byId("start"),end:byId("end")};
let sourceFile=null,sourceURL=null,decoded=null,recorder=null,recordChunks=[],stream=null,audioContext=null;
let previewing=false,toneSource=null,toneBusy=false;
const tone=rootTone();
function rootTone(){return window.DittyRecordingTone}
function toneValues(){return {bass:byId("tone-bass").value,mid:byId("tone-mid").value,treble:byId("tone-treble").value,compress:byId("tone-compress").checked,bypass:byId("tone-bypass").checked}}
function toneStatus(message){byId("tone-status").textContent=message}
function toneControls(active){for(const id of ["tone-audition","tone-export"])byId(id).disabled=!active}
function stopTone(){if(toneSource){try{toneSource.stop()}catch{}try{toneSource.disconnect()}catch{}toneSource=null}byId("tone-stop").disabled=true}
for(const name of ["bass","mid","treble"]){const input=byId("tone-"+name);input.addEventListener("input",()=>{byId("tone-"+name+"-value").textContent=(Number(input.value)>0?"+":"")+input.value+" dB"})}
byId("tone-reset").addEventListener("click",()=>{stopTone();for(const name of ["bass","mid","treble"]){byId("tone-"+name).value="0";byId("tone-"+name+"-value").textContent="0 dB"}byId("tone-compress").checked=false;byId("tone-bypass").checked=false;toneStatus("Tone restored to neutral. Original audio unchanged.")});
byId("tone-stop").addEventListener("click",()=>{stopTone();toneStatus("Audition stopped.")});
byId("tone-audition").addEventListener("click",async()=>{try{
 const [start,end]=bounds(),length=tone.validateRange(decoded,start,end);
 if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();
 player.pause();stopTone();await audioContext.resume();
 const source=audioContext.createBufferSource();source.buffer=decoded;
 tone.connect(audioContext,source,toneValues());toneSource=source;
 source.onended=()=>{if(toneSource===source){toneSource=null;byId("tone-stop").disabled=true}};
 source.start(0,start,length);byId("tone-stop").disabled=false;
 toneStatus("Auditioning processed selection. Current Song and original are unchanged.");
}catch(e){stopTone();toneStatus("Cannot audition tone: "+e.message)}});
byId("tone-export").addEventListener("click",async()=>{
 if(toneBusy)return;toneBusy=true;byId("tone-export").disabled=true;
 try{const [start,end]=bounds(),Audio=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  toneStatus("Rendering your processed WAV locally…");
  const processed=await tone.render(decoded,start,end,toneValues(),Audio);
  const blob=window.DittyWaveClips.wavMix(processed);
  const name=(sourceFile?.name||"ditty").replace(/\\.[^.]+$/,"").replace(/[^a-z0-9_-]/gi,"_");
  saveBlob(blob,name+"-ditty-tone.wav");toneStatus("Processed WAV exported separately. Original recording unchanged.");
 }catch(e){toneStatus("Processed export unavailable: "+e.message)}
 finally{toneBusy=false;byId("tone-export").disabled=!decoded}
});
const buttons=["mark-start","mark-end","preview","export-wav","download-original","clear"];
function announce(message){byId("status").textContent=message}
function controls(active){buttons.forEach(id=>byId(id).disabled=!active)}
function release(){stopTone();toneControls(false);player.pause();player.removeAttribute("src");player.load();if(sourceURL)URL.revokeObjectURL(sourceURL);sourceURL=null;sourceFile=null;decoded=null;previewing=false;draw()}
function draw(){const dpr=window.devicePixelRatio||1;const width=Math.max(1,Math.round(wave.clientWidth*dpr));const height=160*dpr;if(wave.width!==width||wave.height!==height){wave.width=width;wave.height=height}ctx.fillStyle="#FFFEFA";ctx.fillRect(0,0,width,height);ctx.strokeStyle="#806a40";ctx.lineWidth=Math.max(1,dpr);ctx.beginPath();if(decoded){const channel=decoded.getChannelData(0);const columns=Math.max(1,Math.floor(width/2));for(let x=0;x<columns;x++){const lo=Math.floor(x*channel.length/columns),hi=Math.min(channel.length,Math.floor((x+1)*channel.length/columns));let max=0;const stride=Math.max(1,Math.floor((hi-lo)/100));for(let i=lo;i<hi;i+=stride)max=Math.max(max,Math.abs(channel[i]));const px=x*width/columns;ctx.moveTo(px,height/2-max*height*.43);ctx.lineTo(px,height/2+max*height*.43)}}else{ctx.moveTo(0,height/2);ctx.lineTo(width,height/2)}ctx.stroke()}
async function loadFile(file){if(!file)return;release();controls(false);byId("file-note").textContent="Decoding "+file.name+"…";try{const data=await file.arrayBuffer();audioContext??=new (window.AudioContext||window.webkitAudioContext)();const buffer=await audioContext.decodeAudioData(data.slice(0));sourceFile=file;decoded=buffer;sourceURL=URL.createObjectURL(file);player.src=sourceURL;fields.start.value="0";fields.end.value=buffer.duration.toFixed(2);byId("file-note").textContent=file.name+" · "+buffer.duration.toFixed(1)+" s · "+buffer.numberOfChannels+" channel(s)";controls(true);toneControls(true);toneStatus("Tone controls ready. Audition or export a separate processed WAV.");draw();announce("Loaded locally. Your original recording has not been modified.")}catch(err){release();byId("file-note").textContent="Unable to decode the file.";announce("This browser could not decode that audio format: "+err.message)}}
function bounds(){if(!decoded)throw new Error("Import or record audio first.");const start=Number(fields.start.value),end=Number(fields.end.value);if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>decoded.duration+.011||end<=start)throw new Error("Choose a valid trim range between 0 and "+decoded.duration.toFixed(2)+" seconds.");return [start,Math.min(end,decoded.duration)]}
function saveBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function wavFromRange(buffer,start,end){const rate=buffer.sampleRate,channels=buffer.numberOfChannels,begin=Math.floor(start*rate),frames=Math.max(1,Math.floor(end*rate)-begin),bytes=44+frames*channels*2;const raw=new ArrayBuffer(bytes),view=new DataView(raw);let p=0;function str(s){for(const c of s)view.setUint8(p++,c.charCodeAt(0))}function u16(x){view.setUint16(p,x,true);p+=2}function u32(x){view.setUint32(p,x,true);p+=4}str("RIFF");u32(bytes-8);str("WAVEfmt ");u32(16);u16(1);u16(channels);u32(rate);u32(rate*channels*2);u16(channels*2);u16(16);str("data");u32(frames*channels*2);const data=Array.from({length:channels},(_,c)=>buffer.getChannelData(c));for(let i=0;i<frames;i++)for(let c=0;c<channels;c++){const s=Math.max(-1,Math.min(1,data[c][begin+i]||0));view.setInt16(p,s<0?s*32768:s*32767,true);p+=2}return new Blob([raw],{type:"audio/wav"})}
byId("audio-file").addEventListener("change",e=>loadFile(e.target.files[0]));
byId("mark-start").addEventListener("click",()=>{fields.start.value=player.currentTime.toFixed(2)});
byId("mark-end").addEventListener("click",()=>{fields.end.value=player.currentTime.toFixed(2)});
byId("preview").addEventListener("click",()=>{try{const [s]=bounds();player.currentTime=s;previewing=true;const task=player.play();if(task)task.catch(e=>announce("Playback unavailable: "+e.message));}catch(e){announce(e.message)}});
player.addEventListener("timeupdate",()=>{if(previewing&&player.currentTime>=Number(fields.end.value)){player.pause();previewing=false}});
player.addEventListener("ended",()=>{previewing=false});
byId("export-wav").addEventListener("click",()=>{try{const [s,e]=bounds();const blob=wavFromRange(decoded,s,e);const name=(sourceFile?.name||"ditty").replace(/\.[^.]+$/,"").replace(/[^a-z0-9_-]/gi,"_");saveBlob(blob,name+"-ditty-trim.wav");announce("Trimmed WAV downloaded. Original preserved.")}catch(e){announce(e.message)}});
byId("download-original").addEventListener("click",()=>{if(sourceFile)saveBlob(sourceFile,sourceFile.name||"ditty-original.audio")});
byId("clear").addEventListener("click",()=>{release();controls(false);fields.start.value="0";fields.end.value="0";byId("audio-file").value="";byId("file-note").textContent="No recording loaded.";announce("Session cleared. Previously downloaded files are not affected.")});
byId("record").addEventListener("click",async()=>{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){announce("Microphone recording is not supported in this browser or context.");return}try{stream=await navigator.mediaDevices.getUserMedia({audio:true});recordChunks=[];const types=["audio/webm;codecs=opus","audio/mp4","audio/webm"];const mime=types.find(t=>MediaRecorder.isTypeSupported(t));recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);recorder.ondataavailable=e=>{if(e.data.size)recordChunks.push(e.data)};recorder.onstop=async()=>{const type=recorder.mimeType||"audio/webm";const ext=type.includes("mp4")?"m4a":"webm";const blob=new Blob(recordChunks,{type});stream?.getTracks().forEach(t=>t.stop());stream=null;byId("record").disabled=false;byId("stop-record").disabled=true;await loadFile(new File([blob],"ditty-recording."+ext,{type}));
 try{
  const session=await window.DittyActiveSong?.loadProject();
  if(session&&decoded){
   await window.DittyActiveSong.saveClip({name:"Recorded vocal take",blob:wavFromRange(decoded,0,decoded.duration),kind:"voice",start:0,end:decoded.duration});
   announce("Recording preserved as a separate vocal take in Current Song. Original tracks unchanged.");
  }
 }catch(e){announce("Recording loaded; automatic take preservation unavailable: "+e.message+". Export it to keep a copy.")}};recorder.start();byId("record").disabled=true;byId("stop-record").disabled=false;announce("Recording… microphone stays local to this browser session.")}catch(e){stream?.getTracks().forEach(t=>t.stop());stream=null;announce("Microphone could not start: "+e.message)}});
byId("stop-record").addEventListener("click",()=>{if(recorder?.state==="recording")recorder.stop()});
window.addEventListener("resize",draw);
draw();
/* DITTY-CORE03: restore the original voice from this browser's active song. */
window.addEventListener("DOMContentLoaded",()=>{void (async()=>{
 try{
  const current=await window.DittyActiveSong?.loadProject();if(!current||sourceFile)return;
  const decodedProject=await window.DittyProjectCodec.decode(current.text);
  const original=decodedProject.tracks.voice.file||decodedProject.tracks.music.file;
  if(original&&!sourceFile){await loadFile(original);announce("Current song source automatically loaded for non-destructive voice editing.")}
 }catch(e){announce("Current song could not be loaded in recorder: "+e.message)}
})();
});
