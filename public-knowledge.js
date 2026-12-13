/* DITTY-AI03 — explicitly initiated, public-only mentor Q&A reference pilot.
 * No user-entered words are sent in requests. Fetches only fixed public JSON URLs
 * after explicit user click. This is NOT a generative AI or live mentor chat.
 */
(function(root){
"use strict";
const SOURCES=Object.freeze({
 eiren:Object.freeze({name:"Eiren",label:"Poetry & Lyrics",url:"https://artist1970.github.io/Eiren.github.io/knowledge/public-qa.v1.json",schema:"vnv-mentor-public-qa-v1"}),
 moirai:Object.freeze({name:"Moirai",label:"Music & Arrangement",url:"https://artist1970.github.io/Moirai.github.io/knowledge/question-records.v1.json",schema:"moirai-public-qa-v1"}),
 zelle:Object.freeze({name:"Zelle",label:"Visual Arts",url:"https://artist1970.github.io/Zelle.github.io/knowledge/question-records.json",schema:"zelle-question-collection-v1"})
});
const LIMIT=550;
const word=s=>String(s||"").normalize("NFKC").toLowerCase().match(/[a-z0-9]{3,}/g)||[];
const stop=new Set(["the","and","for","with","what","how","can","could","would","should","please","your","from","this","that","into","about","have","want","like","song","help","make","create","start"]);
function normalize(data,id){
 const source=SOURCES[id];if(!source||!data||data.schema!==source.schema||!Array.isArray(data.records)||data.records.length>LIMIT)throw Error("Unsupported public knowledge schema or size.");
 const seen=new Set(),accepted=[];
 for(const r of data.records){
  if(!r||typeof r!=="object"||typeof r.id!=="string"||seen.has(r.id))continue;
  const approved=id==="eiren"?r.reviewStatus==="approved":r.status==="approved";
  if(!approved)continue;
  const answer=id==="moirai"?r.response:id==="zelle"?r.responses?.[0]?.text:r.answer;
  if(typeof answer!=="string"||typeof r.question!=="string"||!answer.trim()||!r.question.trim()||answer.length>2500||r.question.length>500)continue;
  seen.add(r.id);accepted.push(Object.freeze({id:r.id,mentorId:id,topic:String(r.topic||"").slice(0,100),question:r.question,answer,keywords:Array.isArray(r.keywords)?r.keywords.filter(x=>typeof x==="string").slice(0,25):[],source:source.url}))
 }
 return accepted;
}
function lookup(records,query){
 const tokens=new Set(word(query).filter(x=>!stop.has(x)));if(!tokens.size)return [];
 const matches=records.map(r=>{
  const questionTokens=new Set([...word(r.question),...word(r.topic),...r.keywords.flatMap(word)]);
  const hits=[...tokens].filter(x=>questionTokens.has(x)).length;
  const score=hits/Math.max(1,tokens.size);
  return {record:r,hits,score}
 }).filter(x=>x.hits>=1&&x.score>=0.34).sort((a,b)=>b.score-a.score||b.hits-a.hits||a.record.id.localeCompare(b.record.id));
 if(!matches.length)return [];
 const top=matches[0];if(top.hits<2&&tokens.size>1)return [];
 return matches.slice(0,3).map(x=>x.record);
}
const api=Object.freeze({sources:SOURCES,normalize,lookup});root.DittyPublicKnowledge=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
const loaded=new Map();let active=null,controller=null;
function say(message){$("knowledge-status").textContent=message}
function render(records,{emptyMessage=true}={}){
 const area=$("knowledge-results");area.replaceChildren();
 if(!records.length){if(emptyMessage){const p=document.createElement("p");p.textContent="No sufficiently close approved public reference was found. Try a more specific question or use Creative Circle's manual handoff.";area.append(p)}return}
 for(const r of records){
  const card=document.createElement("article");card.className="panel knowledge-result";
  const h=document.createElement("h3");h.textContent=r.question;
  const label=document.createElement("p");label.className="note";label.textContent=SOURCES[r.mentorId].name+" · Approved public reference · "+(r.topic||"General");
  const answer=document.createElement("p");answer.textContent=r.answer;
  const source=document.createElement("a");source.href=r.source;source.rel="noopener noreferrer";source.target="_blank";source.textContent="View published source";
  card.append(h,label,answer,source);area.append(card)
 }
}
$("knowledge-source").addEventListener("change",()=>{controller?.abort();controller=null;active=null;$("knowledge-load").disabled=false;render([],{emptyMessage:false});say("Choose Load public library to access the selected mentor's approved reference records.")});
$("knowledge-load").addEventListener("click",async()=>{
 const id=$("knowledge-source").value,source=SOURCES[id];if(!source){say("Unknown mentor library.");return}
 controller?.abort();const request=new AbortController();controller=request;active=null;render([],{emptyMessage:false});
 $("knowledge-load").disabled=true;say("Loading "+source.name+"'s approved public library. No artist text is transmitted.");
 try{
  if(!loaded.has(id)){
   const timeout=setTimeout(()=>request.abort(),15000);let response;
   try{response=await fetch(source.url,{method:"GET",credentials:"omit",mode:"cors",cache:"no-store",signal:request.signal})}finally{clearTimeout(timeout)}
   if(!response.ok)throw Error("HTTP "+response.status);
   const length=Number(response.headers.get("content-length")||0);if(length>1024*1024)throw Error("Library exceeds 1 MB limit.");
   const text=await response.text();if(text.length>1024*1024)throw Error("Library exceeds 1 MB limit.");
   loaded.set(id,normalize(JSON.parse(text),id));
  }
  if(controller!==request||$("knowledge-source").value!==id)return;
  active=id;say("Loaded "+loaded.get(id).length+" approved "+source.name+" references. Matching runs locally in this browser. These are not live AI replies.");
 }catch(e){if(controller===request&&$("knowledge-source").value===id){active=null;say("Public library unavailable ("+(e.name==="AbortError"?"timeout or cancellation":"network, CORS or schema error")+"). No artist data was sent; the local studio remains usable.")}}finally{if(controller===request)$("knowledge-load").disabled=false}
});
$("knowledge-search").addEventListener("click",()=>{
 if(!active){say("Load a public library first, using the button above.");return}
 const question=$("knowledge-question").value.trim().slice(0,500);if(!question){say("Enter a topic or question to match locally.");return}
 const records=lookup(loaded.get(active),question);render(records);
 say(records.length?"Showing "+records.length+" attributed public reference(s), not generated mentor responses.":"No close match in this reviewed reference library.");
});
$("knowledge-clear").addEventListener("click",()=>{$("knowledge-question").value="";render([],{emptyMessage:false});say("Question cleared locally. No content was uploaded.")});
})(typeof globalThis!=="undefined"?globalThis:this);
