/* DITTY-AI02 — evidence-based, offline-only readiness register.
 * This module never fetches, invokes, or uploads content to a mentor.
 * "Verified source" means repository code reviewed, not service availability.
 */
(function (root) {
  "use strict";
  const entries = Object.freeze([
    Object.freeze({id:"eiren",name:"Eiren",role:"Poetry & Songwriting",status:"handoff-only",summary:"Public specialist adapter can prepare a songwriting handoff. No live AI service is connected to Ditty.",source:"https://github.com/artist1970/Eiren.github.io/blob/main/eiren-adapter.js"}),
    Object.freeze({id:"moirai",name:"Moirai",role:"Music & Arrangement",status:"handoff-only",summary:"Public music adapter can prepare guidance and resource hints. It does not generate or mix recordings.",source:"https://github.com/artist1970/Moirai.github.io/blob/main/moirai-adapter.js"}),
    Object.freeze({id:"zelle",name:"Zelle",role:"Visual Art & Design",status:"handoff-only",summary:"Public creative adapter can prepare visual direction handoffs. It does not create cover art in Ditty.",source:"https://github.com/artist1970/Zelle.github.io/blob/main/zelle-adapter.js"}),
    Object.freeze({id:"creative-spark",name:"Creative Spark",role:"Reviewed Public Knowledge",status:"review-required",summary:"A public reviewed-Q&A mechanism was identified. Its runtime and Ditty consent integration remain unverified.",source:"https://github.com/artist1970/Moirai.github.io/blob/main/creative-spark-mentor-qa-v1.js"}),
    Object.freeze({id:"aipcore",name:"AIPCore",role:"Language & Knowledge Resources",status:"review-required",summary:"Source repository was located. No approved Ditty consumer endpoint was established.",source:"https://github.com/artist1970/AIPCore"}),
    Object.freeze({id:"pidcore",name:"PIDCore",role:"Orchestration Interface",status:"unverified",summary:"No specific callable Ditty-facing contract was verified in this audit.",source:"https://github.com/artist1970/Ditty.github.io/blob/main/docs/ditty-ai01-mentor-connectivity-audit.md"})
  ]);
  const statuses=Object.freeze({
    "handoff-only":"Handoff only",
    "review-required":"Integration review required",
    "unverified":"Interface unverified"
  });
  function publicSummary(entry){return {id:entry.id,name:entry.name,role:entry.role,status:entry.status,statusLabel:statuses[entry.status],summary:entry.summary,source:entry.source,liveConnected:false,requestsUserContent:false}}
  function getStatus(id){const entry=entries.find(x=>x.id===id);return entry?publicSummary(entry):null}
  const api=Object.freeze({version:"1.0.0",evidenceDate:"2026-12-12",sourceKind:"static-source-audit",getStatus,list:()=>entries.map(publicSummary)});
  root.DittyMentorReadiness=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(typeof document==="undefined")return;
  function render(){
    const target=document.getElementById("mentor-readiness-list");
    const disclosure=document.getElementById("readiness-overview");
    if(!target||!disclosure)return;
    target.replaceChildren();
    for(const record of api.list()){
      const card=document.createElement("article");card.className="panel readiness-card";
      const h=document.createElement("h3");h.textContent=record.name+" · "+record.role;
      const status=document.createElement("p");status.className="readiness-status";status.textContent=record.statusLabel;
      const description=document.createElement("p");description.textContent=record.summary;
      const source=document.createElement("a");source.href=record.source;source.textContent="View public evidence";source.rel="noopener noreferrer";source.target="_blank";
      card.append(h,status,description,source);target.append(card);
    }
    disclosure.textContent="Source audit: "+api.evidenceDate+". This is an offline static report, not a live connectivity check. No artist content was sent.";
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render,{once:true});else render();
})(typeof globalThis!=="undefined"?globalThis:this);
