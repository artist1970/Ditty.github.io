"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const api=require("../public-knowledge.js");
const fixture=(schema,records)=>({schema,records});
test("reject wrong schema and unknown source",()=>{
 assert.throws(()=>api.normalize(fixture("bad",[]),"eiren"));
 assert.throws(()=>api.normalize(fixture("vnv-mentor-public-qa-v1",[]),"unknown"));
});
test("Eiren approvals are enforced",()=>{
 const data=fixture("vnv-mentor-public-qa-v1",[
 {id:"one",reviewStatus:"approved",question:"How do I improve lyric imagery?",answer:"Choose a concrete image.",topic:"lyrics"},
 {id:"two",reviewStatus:"draft",question:"Not public?",answer:"Hidden"}
 ]);
 assert.equal(api.normalize(data,"eiren").length,1);
});
test("Moirai response schema and Zelle response variants",()=>{
 const music=api.normalize(fixture("moirai-public-qa-v1",[{id:"m",status:"approved",question:"How can I explore harmony?",response:"Try new chord colors.",topic:"harmony"}]),"moirai");
 assert.equal(music[0].answer,"Try new chord colors.");
 const art=api.normalize(fixture("zelle-question-collection-v1",[{id:"z",status:"approved",question:"How do I design cover artwork?",responses:[{text:"Start with the song's central symbol."}],topic:"design"}]),"zelle");
 assert.match(art[0].answer,/central symbol/);
});
test("local match needs a relevant question and never invents an answer",()=>{
 const records=api.normalize(fixture("moirai-public-qa-v1",[{id:"m",status:"approved",question:"How can I explore harmony?",response:"Try chord choices.",topic:"harmony"}]),"moirai");
 assert.equal(api.lookup(records,"explore harmony").length,1);
 assert.equal(api.lookup(records,"electrical engineering quantum").length,0);
});
test("all libraries use hard-coded public references",()=>{
 assert.deepEqual(Object.keys(api.sources).sort(),["eiren","moirai","zelle"]);
 for(const source of Object.values(api.sources))assert.match(source.url,/^https:\/\/artist1970\.github\.io\//);
});
