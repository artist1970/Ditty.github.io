/* DT-THEME03 — one appearance preference for Ditty pages.
   Presentation only; never touches project/song storage, audio, transport or exports.
   Browser-origin localStorage is separate from the Refrain website's origin. */
(()=>{"use strict";
 const KEY="refrain.music.workspace.appearance.v1";
 const light=document.querySelector('link[href="ditty-vnv-light.css"]');
 if(!light)return;
 let mode="light";
 try{const saved=localStorage.getItem(KEY);if(saved==="dark"||saved==="light")mode=saved}catch(_){}
 function apply(next,persist){
   mode=next==="dark"?"dark":"light";
   light.disabled=mode==="dark";
   document.documentElement.dataset.musicAppearance=mode;
   document.documentElement.style.colorScheme=mode;
   const meta=document.querySelector('meta[name="theme-color"]');
   if(meta)meta.content=mode==="dark"?"#041027":"#FBF9F4";
   const btn=document.getElementById("ditty-appearance-toggle");
   if(btn){btn.textContent=mode==="dark"?"☀ Light mode":"☾ Dark mode";
     btn.setAttribute("aria-label",mode==="dark"?"Switch to light studio theme":"Switch to dark studio theme");
     btn.setAttribute("aria-pressed",String(mode==="dark"));
     btn.title="Change studio appearance (does not affect song data)";
   }
   if(persist)try{localStorage.setItem(KEY,mode)}catch(_){}
 }
 apply(mode,false);
 function mount(){
   if(document.getElementById("ditty-appearance-toggle"))return;
   // Prefer the canonical VNV page-shortcuts row when available. All other
   // Ditty pages retain their established header placement.
   const host=document.querySelector("#vnvHeaderAutoPopulate .vnv-header-actions")||
     document.querySelector("header.top .header-actions,header.site-header nav,header.top,header.site-header,body > header");
   if(!host)return;
   const button=document.createElement("button");
   button.id="ditty-appearance-toggle";
   button.type="button";
   button.className="ditty-appearance-toggle";
   button.addEventListener("click",()=>apply(mode==="light"?"dark":"light",true));
   host.appendChild(button);
   apply(mode,false);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});
 else mount();
 window.addEventListener("storage",e=>{if(e.key===KEY&&(e.newValue==="dark"||e.newValue==="light"))apply(e.newValue,false)});
})();