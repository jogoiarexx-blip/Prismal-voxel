'use strict';
// Run: node tests/frame-stream.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const perf = require('../js/performance.js');
for (const [c,f,m,e] of [[1,20,true,.92],[1,40,false,.92],[.72,20,false,.72],
  [.8,50,false,.8],[.8,60,false,.84],[.98,60,false,1],[1,30,true,1],[1,NaN,false,1]]) {
  assert.ok(Math.abs(perf.nextRenderScale(c,f,m)-e)<1e-9);
}
const src=fs.readFileSync(path.join(__dirname,'../js/game.js'),'utf8');
let frame,timer,received=[],cancelled=0,cleared=0;
const Game=new Function('Voxel','requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout','document',
  src+'\nreturn Game;')({key:(x,z)=>x+','+z},cb=>{frame=cb;return 1},
  ()=>{cancelled++},cb=>{timer=cb;return 2},()=>{cleared++},{hidden:false});
const s=Object.create(Game.Session.prototype);
Object.assign(s,{ready:true,alive:true,renderer:{type:'WebGL'},chunkResult:null,chunkFrame:null,chunkTimer:null,
  received:r=>received.push(r)});
s.queueChunkResult({rev:1});assert.equal(received.length,0);
const oldFrame=frame;frame();timer();assert.equal(received.length,1);
assert.equal(cancelled,1);assert.equal(cleared,1);
s.queueChunkResult({rev:2});oldFrame();assert.equal(received.length,1);
timer();frame();assert.equal(received.length,2);
s.ready=false;s.queueChunkResult({rev:3});assert.equal(received.length,3);
s.ready=true;s.renderer.type='CPU';s.queueChunkResult({rev:4});assert.equal(received.length,4);
s.alive=false;s.queueChunkResult({rev:5});assert.equal(received.length,4);
console.log('Frame pacing and adaptive resolution: passed');
