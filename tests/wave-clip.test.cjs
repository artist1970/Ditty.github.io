"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {wavRange}=require("../wave-clip.js");
function buffer(){
 const left=Float32Array.from([0,.5,-.5,1,-1,0,.25,-.25,0,.1]);
 const right=Float32Array.from([0,-.5,.5,-1,1,0,-.25,.25,0,-.1]);
 return {sampleRate:10,numberOfChannels:2,duration:1,length:10,getChannelData:c=>c?right:left};
}
test("selected stereo range is encoded with correct RIFF/WAVE boundaries",async()=>{
 const raw=buffer(),original=raw.getChannelData(0).slice();
 const wav=wavRange(raw,.2,.6),view=new DataView(await wav.arrayBuffer());
 assert.equal(view.getUint32(24,true),10);
 assert.equal(view.getUint16(22,true),2);
 assert.equal(view.getUint32(40,true),16);
 assert.equal(wav.size,60);
 assert.equal(view.getInt16(44,true),-16384);
 assert.deepEqual(raw.getChannelData(0),original);
});
test("two split halves preserve complete audio without modifying source",async()=>{
 const source=buffer();
 const left=wavRange(source,0,.5),right=wavRange(source,.5,1);
 assert.equal(left.size+right.size-88,source.length*source.numberOfChannels*2);
 assert.deepEqual(source.getChannelData(0),Float32Array.from([0,.5,-.5,1,-1,0,.25,-.25,0,.1]));
});
test("invalid selection or unsupported channels reject before encoding",()=>{
 const b=buffer();
 for(const range of [[-.1,.5],[.7,.7],[.9,1.2],[NaN,.5]])assert.throws(()=>wavRange(b,...range));
 assert.throws(()=>wavRange({...b,numberOfChannels:3},0,.5));
});
