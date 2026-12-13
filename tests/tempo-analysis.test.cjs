"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const analysis=require("../tempo-analysis.js");
function pulses(bpm,seconds=18,step=.02){
 const data=new Float32Array(Math.round(seconds/step)),period=Math.round(60/bpm/step);
 for(let i=0;i<data.length;i+=period)data[i]=1;
 return data;
}
test("repeating 120 BPM transients yield a tempo-range estimate",()=>{
 const result=analysis.analyzeEnvelope(pulses(120),.02);
 assert.ok(result.bpm!==null);
 assert.ok(Math.abs(result.bpm-120)<=3,JSON.stringify(result));
});
test("silent recording does not invent a tempo",()=>{
 assert.equal(analysis.analyzeEnvelope(new Float32Array(900),.02).bpm,null);
});
test("invalid inputs fail closed",()=>{
 assert.throws(()=>analysis.analyzeEnvelope(new Float32Array(10),.02));
 assert.throws(()=>analysis.analyzeEnvelope(new Float32Array(200),0));
});
test("browser-decoded buffer can be analyzed without mutation",()=>{
 const sampleRate=1000,source=new Float32Array(sampleRate*18);
 for(let i=0;i<source.length;i+=500)source[i]=1;
 const before=source.slice();
 const result=analysis.fromBuffer({sampleRate,duration:18,numberOfChannels:1,getChannelData:()=>source});
 assert.ok(result.bpm!==null,JSON.stringify(result));
 assert.deepEqual(source,before);
});
