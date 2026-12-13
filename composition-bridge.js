/* DITTY-CORE01: explicit, non-destructive mapping of synth composition sections to song planning. */
(function(root){"use strict";
const comp=root.DittyCompositionModel||(typeof require==="function"?require("./sovereign-composition-model.js"):null);
const structure=root.DittySongStructureModel||(typeof require==="function"?require("./song-structure-model.js"):null);
function sectionType(name){
 const text=name.trim().toLowerCase();
 for(const [match,type] of [["pre-chorus","Pre-Chorus"],["pre chorus","Pre-Chorus"],["post-chorus","Post-Chorus"],["post chorus","Post-Chorus"],["intro","Intro"],["verse","Verse"],["chorus","Chorus"],["bridge","Bridge"],["instrumental","Instrumental"],["solo","Solo"],["break","Break"],["outro","Outro"]])if(text.includes(match))return type;
 return "Custom";
}
function toStructure(composition){
 const p=comp.validate(composition).project;
 const plan={schema:structure.SCHEMA,version:1,title:p.name,tempo:p.tempo,timeSignature:p.meter,sections:p.sections.map((s,i)=>({id:"section-"+(i+1),type:sectionType(s.name),label:s.name,bars:s.bars,notes:""}))};
 return structure.clean(plan);
}
const api=Object.freeze({toStructure,sectionType});
root.DittyCompositionBridge=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
