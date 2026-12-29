/* DITTY-SHELL01: mount the canonical VNV components, not local duplicates.
 * Shared engine scripts are loaded by HTML in dependency order.
 * This script owns only Ditty-specific mount options, not ticker/header DOM.
 */
(()=>{"use strict";
const page=document.body?.dataset.dittyPage||"studio";
const titles={studio:"Ditty — Sovereign Music Studio",structure:"Ditty — Song Structure"};
const actions=page==="structure"?
 [{label:"Studio",href:"index.html"},{label:"Multitrack",href:"multitrack.html"},{label:"Creative Circle",href:"creative-circle.html"}]:
 [{label:"Record",href:"original-studio.html"},{label:"Multitrack",href:"multitrack.html"},{label:"Song Structure",href:"song-structure.html"}];
/* This is configuration only; the toolbar engine is owned by Verve N Veda.
 * Without it the default learning-only route guard excludes music pages. */
window.KhaemenesClassToolsConfigV1=Object.freeze({
 id:"ditty-music-studio",
 match:()=>["/ditty.github.io/","/ditty.github.io/index.html","/ditty.github.io/song-structure.html"].includes(location.pathname.toLowerCase()),
 toggleLabel:"Tools",
 ariaLabel:"Ditty creative tools",
 tools:[
  {type:"link",label:"Record",sub:"Original audio",href:"original-studio.html"},
  {type:"link",label:"Arrange",sub:"Multitrack studio",href:"multitrack.html"},
  {type:"link",label:"Compose",sub:"Create music",href:"sovereign-composer.html"},
  {type:"link",label:"Song Map",sub:"Plan song sections",href:"song-structure.html"},
  {type:"link",label:"Review",sub:"Finished song analysis",href:"release-review.html"},
  {type:"help",label:"Guide",sub:"Using Ditty tools"}
 ],
 help:{
  title:"Ditty Creative Tools",
  paragraphs:[
   "Open Record to import original material, Arrange to mix, Compose for patterns, and Song Map to plan lyrics and structure.",
   "Finished Song Review supports local listening and clip notes. Files stay on your device unless you explicitly export or share them.",
   "These shortcuts navigate Ditty only. They do not upload audio, register accounts or modify masters."
  ]
 }
});
try{
 if(!window.VNV333Ticker?.mount||!window.VNV_TICKER?.autoPopulate||!window.VNV_HEADER?.mount){
  console.warn("Ditty canonical VNV shell components unavailable; no replacement header created.");
  return;
 }
 // The single canonical 333 engine mounts its own ticker. The AutoPopulate
 // engine is explicit on non-gateway pages; the header is inserted after both.
 window.VNV333Ticker.mount();
 window.VNV_TICKER.autoPopulate();
 window.VNV_HEADER.mount({
  title:titles[page]||titles.studio,
  subtitle:"The Refrain · Independent Music",
  home:"index.html",
  icon:"♫",
  actions,
  replaceLegacy:true,
  legacySelectors:["header.top","header.site-header"]
 });
}catch(err){console.error("Ditty canonical VNV shell failed to mount",err)}
})();
