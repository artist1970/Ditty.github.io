/* DITTY-CORE01: offline synth arrangement rendered from editable patterns. */
(function(root){"use strict";
const compositionModel=root.DittyCompositionModel||(typeof require==="function"?require("./sovereign-composition-model.js"):null);
const harmony=root.DittyHarmonyInstruments||(typeof require==="function"?require("./harmony-instruments.js"):null);
const MAX_SECONDS=240,MAX_EVENTS=12000,SAMPLE_RATE=44100;
function sequence(input){
 const composition=compositionModel.validate(input).project,beat=60/composition.tempo;
 let position=0;const events=[],anySolo=composition.tracks.some(t=>t.solo);
 for(const section of composition.sections){
  for(const track of composition.tracks){
   if(track.muted||(anySolo&&!track.solo))continue;
   const pattern=track.patterns[section.id];if(!pattern)continue;
   for(let bar=0;bar<section.bars;bar++){
    for(const note of pattern.notes){
     if(events.length>=MAX_EVENTS)throw Error("Too many synthesis events (12,000 limit).");
     const start=position+bar*4*beat+note.step*beat/4;
     const duration=Math.max(.08,Math.min(2,(note.len||1)*beat/4));
     events.push({start,duration,midi:note.midi,sound:track.sound,velocity:note.vel*track.volume,pan:track.pan});
    }
   }
  }
  position+=section.bars*4*beat;
  if(position>MAX_SECONDS)throw Error("Synth arrangement exceeds 4-minute local render limit.");
 }
 if(!events.length)throw Error("No notes in active instrument tracks.");
 return {events,duration:position+1,tempo:composition.tempo};
}
async function render(input,options={}){
 const plan=sequence(input);
 const Offline=root.OfflineAudioContext||root.webkitOfflineAudioContext;
 if(!Offline)throw Error("OfflineAudioContext not supported in this browser.");
 const context=new Offline(2,Math.ceil(plan.duration*SAMPLE_RATE),SAMPLE_RATE);
 const samples=new Map();
 if(options.useHarmonySamples===true&&harmony){
  const distinct=[...new Set(plan.events.filter(n=>harmony.isHarmony(n.sound)).map(n=>n.sound+"|"+n.midi))].slice(0,64);
  // Bounded batches, only after the artist explicitly selects remote soundfont mode.
  for(let i=0;i<distinct.length;i+=4){
   await Promise.all(distinct.slice(i,i+4).map(async id=>{
    const [key,midi]=id.split("|");
    try{samples.set(id,await harmony.getSample(context,key,Number(midi)))}catch{samples.set(id,null)}
   }));
  }
 }
 for(const note of plan.events){
  const start=note.start,stop=start+note.duration+.18;
  const amp=context.createGain();
  const sample=samples.get(note.sound+"|"+note.midi);
  const osc=sample?context.createBufferSource():context.createOscillator();
  const map={piano:"triangle",bass:"sawtooth",synth:"sawtooth",pluck:"triangle",drum:"sine",strings:"sawtooth"};
  if(sample)osc.buffer=sample;else osc.type=map[note.sound]||(harmony?.fallbackType(note.sound)||"triangle");
  let frequency=440*Math.pow(2,(note.midi-69)/12);
  if(note.sound==="bass")frequency*=.5;
  if(note.sound==="drum")frequency=note.midi<40?65:note.midi<48?180:800;
  if(!sample)osc.frequency.setValueAtTime(frequency,start);
  if(note.sound==="drum"&&!sample)osc.frequency.exponentialRampToValueAtTime(45,start+.12);
  const vol=Math.max(.0001,Math.min(.5,note.velocity*.38));
  amp.gain.setValueAtTime(.0001,start);
  amp.gain.linearRampToValueAtTime(vol,start+.015);
  amp.gain.exponentialRampToValueAtTime(.0001,Math.min(stop-.01,start+note.duration+.12));
  osc.connect(amp);
  if(typeof context.createStereoPanner==="function"){
   const pan=context.createStereoPanner();pan.pan.value=note.pan;amp.connect(pan);pan.connect(context.destination);
  }else amp.connect(context.destination);
  osc.start(start);osc.stop(sample?Math.min(stop,start+sample.duration):stop);
 }
 return context.startRendering();
}
const api=Object.freeze({sequence,render,MAX_SECONDS,MAX_EVENTS});
root.DittyCompositionRenderer=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
