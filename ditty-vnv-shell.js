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
