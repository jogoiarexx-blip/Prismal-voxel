'use strict';
// Run: node tests/gpu-terrain.test.js
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../js/render.js'),'utf8');
const {solarVector,packLamps}=new Function(src.slice(src.indexOf('  function solarVector('),src.indexOf('  // Scalar emission'))+'\nreturn {solarVector,packLamps};')();
for(let i=0;i<=1440;i++){
  const day=i/1440,a=(day-.25)*6.283185,raw=[Math.cos(a)*.72,Math.sin(a),-.55];
  const len=Math.sqrt(raw.reduce((sum,x)=>sum+x*x,0)),v=solarVector(day);
  assert.ok(v.every((x,j)=>Math.abs(x-raw[j]/len)<1e-12));
  const lamps=[[10,65,-20],[0,80,1]],packed=packLamps(lamps,i/60,new Float32Array(32));
  for(let k=0;k<2;k++){
    const l=lamps[k];assert.ok(Math.abs(packed[k*4+3]-(.97+.03*Math.sin(i/60*5+l[0]*1.3+l[2]*.7)))<1e-7);
  }
}
for(const id of [13,25,29,30,67,93,94,95,96,136])for(let i=0;i<120;i++){
  const lamp=[1,64,2];lamp.block=id;
  const packed=packLamps([lamp],i/60,new Float32Array(32))[3];
  const kind=Math.floor(packed/2),strength=packed-kind*2;
  assert.equal(kind,[29,30].includes(id)?1:[13,67].includes(id)?2:id===136?3:0);
  assert.ok(strength>=.85999&&strength<=1.00001);
}
const GL=new Function(src.slice(src.indexOf('  class GLRender {'),src.indexOf('  // Back of the explorer'))+'\nreturn GLRender;')();
let next=0,created=0,deleted=0,sub=0;
const alive=new Set(),gl={ARRAY_BUFFER:1,STATIC_DRAW:2,
  createBuffer(){const id=++next;created++;alive.add(id);return id;},
  bindBuffer(t,b){assert.ok(alive.has(b));},bufferData(){},bufferSubData(){sub++;},
  deleteBuffer(b){assert.ok(alive.delete(b));deleted++;}};
const p=Object.create(GL.prototype);
Object.assign(p,{gl,meshes:new Map(),meshBytes:0,meshUploads:0,meshUploadedBytes:0});
const mesh=(n,m)=>({solid:new Float32Array(n*6),alpha:new Float32Array(m*6)});
p.install('0,0',{cx:0,cz:0,...mesh(6,6)});
let old=p.meshes.get('0,0');assert.equal(p.meshBytes,288);assert.equal(created,2);
p.install('0,0',{cx:0,cz:0,...mesh(6,6)});
assert.equal(p.meshes.get('0,0').s,old.s);assert.equal(sub,2);assert.equal(created,2);
p.install('0,0',{cx:0,cz:0,...mesh(12,0)});
assert.equal(p.meshBytes,288);assert.equal(deleted,1);
p.install('0,0',{cx:0,cz:0,sections:[{id:0,...mesh(6,0)},{id:1,...mesh(6,6)}]});
assert.equal(p.meshBytes,432);assert.equal(alive.size,3);
const keep=p.meshes.get('0,0').parts.get(1);
p.install('0,0',{cx:0,cz:0,sections:[{id:0,...mesh(0,0)}]});
assert.equal(p.meshBytes,288);assert.equal(p.meshes.get('0,0').parts.get(1),keep);
p.install('0,0',{cx:0,cz:0,sections:[{id:1,...mesh(12,6)}]});
assert.equal(p.meshBytes,432);assert.equal(p.meshes.get('0,0').parts.get(1).s,keep.s);
p.reset();assert.equal(p.meshBytes,0);assert.equal(alive.size,0);assert.equal(created,deleted);
console.log('Sun, lamp packing and GPU buffer lifecycle: passed');
