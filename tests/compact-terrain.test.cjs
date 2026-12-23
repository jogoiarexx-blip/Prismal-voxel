'use strict';
const assert = require('node:assert/strict');
const V = require('../js/world.js');
const job = {cx:0,cz:0,seed:V.seedHash('compact-terrain'),sites:[],generator:5,edits:{},rev:1};
function empty() {
  const cache = new Map();
  for (let x=-1; x<=1; x++) for (let z=-1; z<=1; z++)
    cache.set(V.key(x,z), {a:new Uint8Array(V.H*256),top:90});
  return cache;
}
function compare(raw, packed) {
  if (!raw.length) return assert.equal(packed.length,0);
  assert.ok(packed instanceof Uint8Array);
  assert.equal(packed.byteLength*9,raw.byteLength*4);
  const pos = new Float32Array(packed.buffer), ao = new Uint16Array(packed.buffer);
  let i = 0;
  for (let off=0; off<packed.length; off+=64) for (const corner of [0,1,2,0,2,3]) {
    const at = off+16*corner;
    for (let j=0; j<3; j++) assert.equal(pos[(at>>2)+j],raw[i++]);
    assert.equal(packed[at+12],raw[i++]);
    assert.equal(packed[at+13],raw[i++]);
    const light=ao[(at+14)>>1];
    assert.ok(light>64 && light<=64000);
    assert.ok(Math.abs(light*.001-raw[i++])<.00001);
  }
  assert.equal(i,raw.length);
}
function check(params,cache) {
  const raw = V.makeJob(params,cache);
  const packed = V.makeJob({...params,meshFormat:'quad16'},cache);
  assert.deepEqual(packed.a,raw.a);
  for (const type of ['solid','alpha']) {
    compare(raw[type],packed[type]);
    for (const section of raw.sections||[])
      compare(section[type],packed.sections.find(s=>s.id===section.id)[type]);
  }
  return raw;
}
const edits={'-2,1':{[V.idx(1,115,1)]:175,[V.idx(3,115,5)]:25,[V.idx(5,115,5)]:92,
  [V.idx(6,115,5)]:16,[V.idx(7,114,5)]:0,[V.idx(8,115,5)]:7}};
const params={...job,cx:-2,cz:1,edits}, cache=new Map();
const reference=check(params,cache);
check({...params,sections:[0,3,4,7]},cache);
// CPU workers return only a private central volume; mutations cannot reach the terrain cache.
const cpuCache=new Map();
const cpu=V.makeJob({...params,meshFormat:'voxels'},cpuCache);
assert.equal(cpuCache.size,1);
assert.deepEqual(cpu.a,reference.a);
assert.equal(cpu.solid.byteLength+cpu.alpha.byteLength,0);
cpu.a.fill(0);
assert.deepEqual(V.makeJob({...params,meshFormat:'voxels'},cpuCache).a,reference.a);

// Maximum water metadata remains distinct from the light value.
const pond=empty(), water=pond.get('0,0').a;
for(let y=64;y<=70;y++)water[V.idx(8,y,8)]=7;
for(const [x,z] of [[7,8],[9,8],[8,7],[8,9]])water[V.idx(x,70,z)]=3;
const wet=check(job,pond);
assert.ok(wet.alpha.some((v,i)=>i%6===5&&v===64));

// Contact shading across the X and Z seams, including diagonal-only edits.
const seam=empty();
seam.get('0,0').a[V.idx(15,63,15)]=74;
function top(edits) {
  const raw=check({...job,edits,sections:[3]},seam).sections[0].solid;
  const samples=[];
  for(let i=0;i<raw.length;i+=6)
    if(raw[i+3]===74&&raw[i+4]===2)samples.push(Math.round(raw[i+5]*1000));
  return samples;
}
const open=[1000,1000,1000,1000,1000,1000];
assert.deepEqual(top({}),open);
assert.deepEqual(top({'1,0':{[V.idx(0,64,15)]:16}}),open);
assert.deepEqual(top({'1,0':{[V.idx(0,64,15)]:3}}),[1000,850,850,1000,850,1000]);
assert.deepEqual(top({'1,1':{[V.idx(0,64,0)]:3}}),[1000,1000,925,1000,925,1000]);
assert.deepEqual(top({}),open);

// Checkerboard exceeds the 16-bit index limit even with greedy merging.
const large=empty(), a=large.get('0,0').a;
for(let y=20;y<44;y++)for(let x=0;x<16;x++)for(let z=0;z<16;z++)
  if((x+y+z)%2)a[V.idx(x,y,z)]=3;
const overflow=V.makeJob({...job,meshFormat:'quad16'},large);
assert.ok(overflow.solid instanceof Float32Array);
assert.ok(overflow.solid.length>16384*36);
assert.deepEqual(overflow.solid,V.makeJob(job,large).solid);
console.log('PASS indexed terrain: corners, sections, CPU edits, water, seams and oversized chunks');
