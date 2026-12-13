"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
const composer=fs.readFileSync(path.join(root,"sovereign-composer.html"),"utf8");
const multitrack=fs.readFileSync(path.join(root,"multitrack.html"),"utf8");
const mixer=fs.readFileSync(path.join(root,"multitrack.js"),"utf8");
test("Harmony catalog is loaded before validation and composer code",()=>{
 const palette=composer.indexOf('<script src="harmony-instruments.js"></script>');
 const model=composer.indexOf('<script src="sovereign-composition-model.js"></script>');
 const inline=composer.lastIndexOf("<script>");
 assert.ok(palette>=0&&palette<model&&model<inline);
 assert.ok(composer.includes('id="harmonySamples"'));
 assert.ok(composer.includes('id="instrumentGrid"'));
 assert.ok(composer.includes('href="https://vervenveda.com/the_refrain.github.io/apps/pro-keyboard_index.html"'));
});
test("original synths still exist and Harmony cards assign a track",()=>{
 for(const name of ["piano","synth","bass","pluck","drum","strings"]){
  assert.ok(composer.includes(',"'+name+'"'),"Missing legacy sound "+name);
 }
 assert.ok(composer.includes("track.sound=id;select.value=id;renderTracks()"));
 assert.ok(composer.includes("harmony.KEYS"));
});
test("sampling is opt-in in both composer and multitrack",()=>{
 assert.ok(multitrack.includes('id="synth-harmony-samples"'));
 assert.ok(multitrack.includes('src="harmony-instruments.js"'));
 assert.ok(mixer.includes('useHarmonySamples:$("synth-harmony-samples").checked'));
 assert.ok(composer.includes('useHarmonySamples=$("#harmonySamples").checked'));
});
