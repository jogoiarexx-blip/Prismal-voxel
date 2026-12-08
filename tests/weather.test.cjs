'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),V=require('../js/world.js');
const src=fs.readFileSync('js/render.js','utf8');
const {weatherAt,rainVertices,rainRoof}=new Function('Voxel',src.slice(src.indexOf('  function weatherAt('),src.indexOf('  function solarVector('))+'\nreturn {weatherAt,rainVertices,rainRoof};')(V);
let samples=0,storms=0;
for(let seed=1;seed<=10;seed++)for(let elapsed=0;elapsed<=1800;elapsed+=3){
 const g={seed,elapsed};const w=weatherAt(g,{});assert(w.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 assert.deepEqual(w,weatherAt(g,{}));assert.deepEqual(weatherAt(g,{weatherEffects:false}),[0,0,0,0]);
 assert.equal(weatherAt(g,{motion:false})[2],0);
 const next=weatherAt({...g,elapsed:elapsed+.01},{});
 assert(Math.abs(w[0]-next[0])<.001&&Math.abs(w[1]-next[1])<.001);
 if(w[0]>.82)storms++;
 samples++;
}
assert(storms>0);
const g={seed:12,elapsed:25,get:()=>0},eye=[8,70,8],out=new Float32Array(720);
for(let q=0;q<3;q++){
 const n=rainVertices(g,eye,q,[1,1,0,1],out);
 assert.equal(n,[32,72,120][q]*6);assert(out.subarray(0,n).every(Number.isFinite));
 const a=Array.from(out.subarray(0,n));rainVertices(g,eye,q,[1,1,0,1],out);assert.deepEqual(a,Array.from(out.subarray(0,n)));
 assert.equal(rainVertices({...g,get:(x,y,z)=>y===80?3:0},eye,q,[1,1,0,1],out),0);
 assert.equal(rainVertices(g,eye,q,[0,0,0,0],out),0);
 assert.equal(rainVertices({...g,get:()=>-1},eye,q,[1,1,0,1],out),0);
}
const chunk={a:new Uint8Array(V.H*256)},cache=new WeakMap(),revs=new Map(),chunks=new Map([['0,0',chunk]]);
const world={chunks,revs,get(x,y,z){return chunk.a[V.idx(x&15,y,z&15)]||0}};
assert.equal(rainRoof(world,8,8,cache),-1);
chunk.a[V.idx(8,80,8)]=3;revs.set('0,0',1);
assert.equal(rainRoof(world,8,8,cache),80);
assert.equal(rainVertices({...world,seed:12,elapsed:25},eye,2,[1,1,0,1],out,cache),0);
chunk.a[V.idx(8,80,8)]=0;revs.set('0,0',2);
assert.equal(rainRoof(world,8,8,cache),-1);
console.log('PASS weather:',samples,'samples,',storms,'storm samples, quality limits, roof exclusion and disabled mode');
