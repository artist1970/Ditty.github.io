/* DITTY-CORE03: current song across same-origin pages. Browser-only IndexedDB.
   Original recordings remain unmodified; clips are separate derived WAV files. */
(function(root){"use strict";
const DB="ditty_active_song_v1",STORE="records",CHANGE="ditty-active-song-changed",MAX_CHARS=336*1024*1024,MAX_CLIP=32*1024*1024;
let dbPromise=null;
function open(){
 if(!root.indexedDB)return Promise.reject(Error("Browser project storage is unavailable."));
 if(dbPromise)return dbPromise;
 dbPromise=new Promise((resolve,reject)=>{
  const req=root.indexedDB.open(DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:"key"})};
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error||Error("Cannot open local song storage."));
 });
 return dbPromise;
}
async function operation(mode,key,record){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,mode),store=tx.objectStore(STORE);
  const request=mode==="readonly"?store.get(key):record===null?store.delete(key):store.put(record);
  let value;
  request.onsuccess=()=>{value=request.result};
  request.onerror=()=>reject(request.error||Error("Browser storage failed."));
  tx.oncomplete=()=>resolve(value);
  tx.onerror=()=>reject(tx.error||Error("Browser storage transaction failed."));
  tx.onabort=()=>reject(tx.error||Error("Browser storage transaction aborted."));
 });
}
const get=key=>operation("readonly",key);
const set=(key,value)=>operation("readwrite",key,{key,...value});
function signal(kind="project"){try{root.dispatchEvent(new CustomEvent(CHANGE,{detail:{kind}}));if(root.BroadcastChannel){const channel=new BroadcastChannel(CHANGE);channel.postMessage({kind,updated:true});channel.close()}}catch{}}
function limitedText(value){if(typeof value!=="string"||value.length>MAX_CHARS)throw Error("Project exceeds local session limit.");return value}
function songIdentity(text){const raw=JSON.parse(text),a=raw.tracks||{};const voice=a.voice?.asset?.sha256||"",music=a.music?.asset?.sha256||"";return (voice||music)?("audio:"+voice+":"+music):("composition:"+String(raw.title||raw.composition?.project?.name||"Untitled").toLowerCase().slice(0,140));}
async function saveProjectText(text,expectedRevision=null,options={}){
 limitedText(text);
 if(!root.DittyProjectCodec)throw Error("Project verification module unavailable.");
 const parsed=await root.DittyProjectCodec.decode(text);
 const db=await open(),revision=Date.now()+"-"+Math.random().toString(36).slice(2);
 await new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,"readwrite"),object=tx.objectStore(STORE),request=object.get("project");
  request.onsuccess=()=>{
   const old=request.result||null;
   if(expectedRevision!==null&&old?.revision!==expectedRevision){tx.abort();return}
   const id=options.newSong||!old?"song-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10):(old.songId||"song-"+Date.now().toString(36));
   object.put({key:"project",text,revision,songId:id,title:parsed.title||"Untitled",updatedAt:new Date().toISOString()});
  };
  tx.oncomplete=resolve;
  tx.onerror=()=>reject(tx.error||Error("Local project transaction failed."));
  tx.onabort=()=>reject(Error("Current song changed during editing. Reload before saving."));
 });
 signal("project");return parsed;
}
async function loadProject(){const value=await get("project");return value?{text:value.text,revision:value.revision,songId:value.songId||songIdentity(value.text),title:value.title}:null}
async function clearProject(){await operation("readwrite","project",null);await operation("readwrite","target",null);signal()}
async function saveTarget(kind,start,end){
 if(!["voice","music"].includes(kind)||!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start)throw Error("Choose a valid original audio track and time selection.");
 const project=await loadProject();if(!project)throw Error("Choose a song first.");
 const validated=await root.DittyProjectCodec.decode(project.text);
 if(!validated.tracks[kind].file)throw Error("The selected recording is missing.");
 await set("target",{kind,start,end,revision:project.revision,updatedAt:Date.now()});signal("target")
}
async function loadTarget(){const [target,project]=await Promise.all([get("target"),loadProject()]);return target&&project&&target.revision===project.revision?target:null}
async function saveClip({name,blob,kind,start,end}){
 if(!(blob instanceof Blob)||!blob.size||blob.size>MAX_CLIP)throw Error("Edited WAV clip exceeds 32 MiB storage limit.");
 const current=await loadProject();if(!current)throw Error("No current song selected.");
 const existing=await listClips();if(existing.length>=20)throw Error("Current song has 20 derived clips. Delete an old clip before saving another.");
 const id="clip-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);
 await set(id,{name:String(name||"Edited passage").slice(0,140),blob,kind:kind||"edited",start:Number(start)||0,end:Number(end)||0,projectRevision:current.revision,songId:current.songId,createdAt:new Date().toISOString()});
 signal("clip");return id;
}
async function listClips(){
 const current=await loadProject();if(!current)return [];
 const db=await open();return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,"readonly"),q=tx.objectStore(STORE).getAll();
  q.onsuccess=()=>resolve((q.result||[]).filter(v=>v.key.startsWith("clip-")&&v.songId===current.songId).map(({key,name,blob,kind,createdAt,start,end,projectRevision})=>({key,name,blob,kind,createdAt,start,end,projectRevision})).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,20));
  q.onerror=()=>reject(q.error);
 });
}
async function removeClip(key){
 if(typeof key!=="string"||!/^clip-[a-z0-9-]{6,80}$/.test(key))throw Error("Invalid clip ID.");
 await operation("readwrite",key,null);signal("clip");
}
async function publishTimeline(input){
 const current=await loadProject();if(!current)throw Error("Open a current song first.");
 const codec=root.DittyProjectCodec,decoded=await codec.decode(current.text);
 if(!root.DittyTimelineModel)throw Error("Timeline model unavailable.");
 const timeline=root.DittyTimelineModel.clean(input);
 const next=await codec.encode({...decoded,timeline});
 await saveProjectText(next,current.revision);return timeline;
}
async function publishEditedTake({name,blob,kind,start,end,duration}){
 if(!(blob instanceof Blob)||!blob.size||blob.size>root.DittyProjectCodec.MAX_EDIT_SINGLE)throw Error("Edited take exceeds the 16 MiB portable limit.");
 const current=await loadProject();if(!current)throw Error("No song selected.");
 const decoded=await root.DittyProjectCodec.decode(current.text);
 if(Object.keys(decoded.edits||{}).length>=12)throw Error("Maximum 12 portable edited takes.");
 const id="take-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);
 const file=new File([blob],String(name||"Edited take").slice(0,120)+".wav",{type:"audio/wav"});
 const edits={...(decoded.edits||{}),[id]:file};
 const model=root.DittyTimelineModel;
 let timeline=decoded.timeline||model.empty();
 const length=Number(duration);
 if(!Number.isFinite(length)||length<=.001||length>1200)throw Error("Edited take requires its exact decoded duration.");
 // Edited audio is inserted as an independent, non-destructive clip.
 timeline=model.add(timeline,{id:"clip-"+id,source:id,at:Math.max(0,Number(start)||0),in:0,out:length,gain:1,mute:false});
 const text=await root.DittyProjectCodec.encode({...decoded,edits,timeline});
 await saveProjectText(text,current.revision);return id;
}
async function publishStructure(input){
 const current=await loadProject();if(!current)return false;
 const codec=root.DittyProjectCodec,decoded=await codec.decode(current.text);
 if(!root.DittySongStructureModel)throw Error("Song structure validator unavailable.");
 const structure=root.DittySongStructureModel.clean(input);
 const text=await codec.encode({...decoded,structure});
 const recent=await loadProject();
 if(!recent||recent.revision!==current.revision)throw Error("Current song changed during structure save; reopen it before retrying.");
 await saveProjectText(text,current.revision);return true;
}
async function publishComposition(input){
 const current=await loadProject();if(!current)return false;
 const codec=root.DittyProjectCodec,decoded=await codec.decode(current.text);
 if(!root.DittyCompositionModel)throw Error("Composition validator unavailable.");
 const next=root.DittyCompositionModel.validate(input);
 const text=await codec.encode({...decoded,composition:next});
 const mostRecent=await loadProject();
 if(!mostRecent||mostRecent.revision!==current.revision)throw Error("Active song changed during composition save; reopen the current project before retrying.");
 await saveProjectText(text);return true;
}
function onChange(fn){
 root.addEventListener(CHANGE,fn);
 const bc=typeof root.BroadcastChannel==="function"?new BroadcastChannel(CHANGE):null;
 if(bc)bc.onmessage=fn;
 return ()=>{root.removeEventListener(CHANGE,fn);bc?.close()};
}
const api=Object.freeze({DB,MAX_CHARS,MAX_CLIP,open,loadProject,saveProjectText,clearProject,saveTarget,loadTarget,saveClip,listClips,removeClip,publishComposition,publishStructure,publishTimeline,publishEditedTake,onChange});
root.DittyActiveSong=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
