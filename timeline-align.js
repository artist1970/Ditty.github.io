/* DITTY-FA02D — common section/bar time projection for song and synth views.
   The mapping is an estimate until an artist aligns the source recording. */
(function(root){"use strict";
function secondsPerBar(tempo,meter){
 if(!Number.isFinite(tempo)||tempo<=0)throw Error("Invalid tempo.");
 const match=/^(\d+)\/(\d+)$/.exec(meter||"");
 if(!match)throw Error("Invalid meter.");
 const numerator=+match[1],denominator=+match[2];
 if(numerator<1||denominator<1)throw Error("Invalid meter.");
 return (numerator*4/denominator)*(60/tempo);
}
function sections(structure){
 if(!structure||!Array.isArray(structure.sections))return [];
 const tempo=structure.tempo,meter=structure.timeSignature||structure.meter;
 const bar=secondsPerBar(tempo,meter);let at=0;
 return structure.sections.map(s=>{
  if(!Number.isInteger(s.bars)||s.bars<1||s.bars>128)throw Error("Invalid section length.");
  const item={id:s.id,label:s.label||s.name||"Section",start:at,end:at+s.bars*bar,bars:s.bars};
  at=item.end;return item;
 });
}
const api=Object.freeze({secondsPerBar,sections});
root.DittyTimelineAlign=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
