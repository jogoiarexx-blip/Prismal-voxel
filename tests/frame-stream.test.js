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
let frames=[],timers=[],workers=[],installed=[];
class FakeWorker {
  constructor(){workers.push(this);this.jobs=[];}
  postMessage(job){this.jobs.push(job);}
  terminate(){this.dead=true;}
}
const Game=new Function('Voxel','Worker','navigator','document','location','requestAnimationFrame',
  'cancelAnimationFrame','setTimeout','clearTimeout',src+'\nreturn Game;')(
  {key:(x,z)=>x+','+z},FakeWorker,{hardwareConcurrency:8},
  {body:{classList:{contains:()=>false}},hidden:false},{protocol:'https:'},
  cb=>{frames.push(cb);return frames.length;},()=>{},cb=>{timers.push(cb);return timers.length;},()=>{});
const s=Object.create(Game.Session.prototype);
Object.assign(s,{chunkSlots:[],chunkResults:[],chunkSchedule:null,chunkFrame:null,chunkTimer:null,
  alive:true,ready:false,renderer:{type:'WebGL',install(k,r){installed.push([k,r.rev]);}},
  pending:new Set(['1,0','0,0','-1,0','2,0']),chunks:new Map(),revs:new Map(),edits:{},
  cx:0,cz:0,radius:3,seed:1,sites:[],generator:1,relight(){},signal(){}});
const emit=w=>{const j=w.jobs.at(-1);w.onmessage({data:{cx:j.cx,cz:j.cz,rev:j.rev,a:new Uint8Array(1)}});};
s.startWorker();assert.equal(workers.length,2);assert.equal(s.chunkCacheLimit,87);
s.pump();assert.equal(workers[0].jobs[0].cx,0);assert.equal(workers[1].jobs.length,0);
emit(workers[0]);assert.ok(s.ready && workers.every(w=>w.jobs.length>=1));
const a=workers[0].jobs.at(-1),b=workers[1].jobs.at(-1);
assert.notEqual(a.cx+','+a.cz,b.cx+','+b.cz);
emit(workers[1]);emit(workers[0]);assert.equal(s.chunkResults.length,2);assert.equal(installed.length,1);
const old=frames.at(-1);old();assert.equal(installed.length,2);assert.equal(s.chunkResults.length,1);
old();assert.equal(installed.length,2);frames.at(-1)();assert.equal(installed.length,3);
let active=s.chunkSlots.find(x=>x.job&&!x.completed&&x.worker);
const k=active.job.cx+','+active.job.cz;s.revs.set(k,1);emit(active.worker);frames.at(-1)();
assert.ok(!installed.some(([key,rev])=>key===k&&rev===0));
assert.ok(s.chunkSlots.some(x=>x.job?.rev===1));
active=s.chunkSlots.find(x=>x.job&&!x.completed&&x.worker);const failed=active.worker;
failed.onerror();assert.ok(failed.dead);assert.ok(s.chunkSlots.some(x=>x.worker&&!x.worker.dead));
console.log('Parallel frame pacing and adaptive resolution: passed');
