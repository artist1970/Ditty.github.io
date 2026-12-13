"use strict";
// DITTY-CIRCLE-01: local handoff drafting, never a simulated AI response.
const $=id=>document.getElementById(id);
const mentors=[
 {id:"eiren",label:"Eiren — Poetry and Songwriting",scope:"Explore lyric clarity, poetic imagery, emotional meaning, song structure, and original storytelling. Preserve the artist's words and intent."},
 {id:"moirai",label:"Moirai — Music and Arrangement",scope:"Explore melody, chord choices, rhythm, instrumentation, vocal arrangement, and production options. Do not replace or synthesize the original voice."},
 {id:"zelle",label:"Zelle — Art and Visual Storytelling",scope:"Explore cover artwork, visual symbolism, typography, photography, and music video concepts, while preserving the artist's visual identity."}
];
let prepared="";
function getMentors(){return mentors.filter(m=>$("invite-"+m.id).checked)}
function clearPrepared(){prepared="";$("circle-result").value="";$("save").disabled=true;$("copy").disabled=true;$("circle-status").textContent="Selections changed. Prepare a fresh handoff."}
for(const m of mentors)$("invite-"+m.id).addEventListener("change",clearPrepared);
for(const el of ["song-title","song-stage","song-intention"])$(el).addEventListener("input",clearPrepared);
function formatHandoff(){const selected=getMentors();if(!selected.length)throw Error("Invite at least one mentor.");const title=$("song-title").value.trim()||"Untitled song";const intention=$("song-intention").value.trim();if(!intention)throw Error("Describe what you would like to explore.");return [
"DITTY — CREATIVE CIRCLE HANDOFF","",
"Song: "+title,"Stage: "+$("song-stage").value,"",
"Artist's request:",""+intention,"",
"Invited mentors:",...selected.map(m=>"- "+m.label),"",
"Suggested authorized scope:",...selected.map(m=>"- "+m.label+": "+m.scope),"",
"Artist authority: Preserve original creative intent and authorship. Ask before modifying lyrics, arrangements, visuals, or recordings. No publication, voice modification, third-party upload, or AI training is authorized.","",
"STATUS: Prepared locally for manual review. No mentor or AI service has been contacted."
].join("\n")}
$("prepare").addEventListener("click",()=>{try{prepared=formatHandoff();$("circle-result").value=prepared;$("save").disabled=false;$("copy").disabled=false;$("circle-status").textContent="Handoff prepared locally. Review it before copying or downloading."}catch(e){clearPrepared();$("circle-status").textContent=e.message}});
$("save").addEventListener("click",()=>{if(!prepared)return;const blob=new Blob([prepared],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ditty-creative-circle-handoff.txt";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);$("circle-status").textContent="Handoff download requested. No mentor contacted."});
$("copy").addEventListener("click",async()=>{if(!prepared)return;try{await navigator.clipboard.writeText(prepared);$("circle-status").textContent="Handoff copied to clipboard. No mentor contacted."}catch{$("circle-result").focus();$("circle-result").select();$("circle-status").textContent="Clipboard unavailable. Select and copy the handoff text manually."}});
