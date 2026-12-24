'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const V = require('../js/world.js');
const render = fs.readFileSync(require.resolve('../js/render.js'),'utf8');
const View = new Function('Voxel',render+'\nreturn View;')(V);
const job = {cx:0,cz:0,seed:55,sites:[],generator:5,rev:0,edits:{},meshFormat:'quad16-shore'};
const cache = new Map();
for (let x=-1; x<=1; x++) for (let z=-1; z<=1; z++)
  cache.set(V.key(x,z),{a:new Uint8Array(V.H*256),top:90});
// A single long bank at the X seam. The foam coordinate grows across
// the channel even if the greedy mesher joins many faces along its length.
for (let z=2; z<14; z++) {
  cache.get('0,0').a[V.idx(15,63,z)]=7;
  cache.get('1,0').a[V.idx(0,63,z)]=4;
}
const river=V.makeJob(job,cache);
const prior=V.makeJob({...job,meshFormat:'quad16'},cache);
assert.equal(river.alpha.byteLength,prior.alpha.byteLength);
assert.equal(river.solidBounds,undefined);
let shores=0, vertices=0;
function check(part) {
  for (const key of ['solid','alpha']) {
    const data=part[key];
    if (!data.length) continue;
    const box=part[key+'Bounds'];
    assert.equal(box.length,6);
    const coords=new Float32Array(data.buffer), words=new Uint16Array(data.buffer);
    for(let i=0;i<data.length;i+=16){
      const id=data[i+12], face=data[i+13]&7, tag=data[i+13]>>3;
      const bank=id===7 && face===2 && words[(i+14)>>1]>4000;
      assert.equal(tag,bank?1+((i>>4)&3):0);
      if(bank){
        shores++;
        // A quad with a bank in X must have width one in X, likewise Z.
        const flags=Math.floor((words[(i+14)>>1]/1000-.1)/4);
        const q=(i>>6)*16;
        if(flags&3)assert.equal(coords[q+4]-coords[q],1);
        if(flags&12)assert.equal(coords[q+10]-coords[q+2],1);
      }
      for(let k=0;k<3;k++){
        const extra=k===0 && [6,18,80,81,82].includes(id)?.067:0;
        assert.ok(Math.abs(coords[(i>>2)+k]-box[k])+extra<=box[k+3]);
      }
      vertices++;
    }
  }
}
check(river);
assert.equal(shores,4);
const beach={...job,cx:1};
const wet=V.makeJob(beach,cache);
const dry=V.makeJob({...beach,edits:{'0,0':Object.fromEntries(
  Array.from({length:12},(_,i)=>[V.idx(15,63,i+2),0]))}},cache);
function edgeLight(mesh){
  const data=mesh.solid, xyz=new Float32Array(data.buffer), words=new Uint16Array(data.buffer);
  for(let i=0;i<data.length;i+=16)
    if(data[i+12]===4 && data[i+13]===2 && xyz[i>>2]===16)return words[(i+14)>>1];
  throw Error('Missing sand at seam');
}
assert.ok(edgeLight(wet)<edgeLight(dry));
assert.deepEqual(wet.a,dry.a);
assert.deepEqual(V.makeJob(beach,cache).solid,wet.solid);
for(const generator of [1,3,5]){
  const terrain=new Map();
  for(const cx of [-2,0,1]){
    const args={...job,generator,cx,cz:-1};
    check(V.makeJob(args,terrain));
    const sections=Array.from({length:V.sectionCount},(_,i)=>i);
    for(const part of V.makeJob({...args,sections},terrain).sections)check(part);
  }
}
// Exercise the CPU raycaster above shallow and deep water, with motion off/on.
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}};
const c={style:{},clientWidth:256,clientHeight:144,getContext:k=>k==='2d'?ctx:null};
const cpu=View.create(c), a=new Uint8Array(V.H*256);
a.fill(7,64*256,65*256);
const g={eye:()=>[-8,66,-8],get:()=>0,chunks:new Map([['-1,-1',{a}]]),lights:()=>[],
  time:.5,elapsed:0,p:{yaw:0,pitch:-1.45},mobs:[],drops:[],fragments:[]};
function frame(motion){
  cpu.last=-100;
  cpu.draw(g,{quality:0,motion,fov:70});
  return cpu.im.data.slice();
}
const shallow=frame(false);
g.elapsed=8;
assert.deepEqual(frame(false),shallow);
assert.ok(frame(true).some((v,i)=>v!==shallow[i]));
a.fill(7,60*256,64*256);
const deep=frame(false), center=(Math.floor(c.height/2)*c.width+Math.floor(c.width/2))*4;
assert.ok(shallow[center+1]>deep[center+1]);
assert.strictEqual(cpu.detail,View.materials.detail);
assert.equal(View.materials.pattern[7],View.materials.pattern[8]);
console.log('PASS river, packed shores, seams, wind bounds, CPU water:',{vertices,shores});
