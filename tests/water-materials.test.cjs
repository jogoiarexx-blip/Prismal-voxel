'use strict';
const assert=require('node:assert/strict'),V=require('../js/world.js');
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
for(let depth=1;depth<=9;depth++)for(let banks=0;banks<16;banks++){
  const at=(x,y,z)=>x===0&&z===0&&y<=70&&y>70-depth?7:
    y===70&&dirs.some(([a,b],i)=>a===x&&b===z&&(banks&(1<<i)))?3:0;
  const band=depth===1?0:depth<=3?1:depth<=6?2:3;
  assert.equal(V.waterSurfaceCode(at,0,70,0),band|(banks<<2));
}
function cache(){
  const c=new Map();
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)c.set(V.key(x,z),{a:new Uint8Array(V.H*256),top:80});
  return c;
}
const c=cache(),a=c.get('0,0').a,b=c.get('1,0').a;
// Deep surface at a seam, with a solid bank in the neighboring chunk.
for(let y=64;y<=70;y++)a[V.idx(15,y,8)]=7;
b[V.idx(0,70,8)]=3;
a[V.idx(4,70,4)]=7;
a[V.idx(4,69,4)]=3;
const job={cx:0,cz:0,seed:1,sites:[],generator:5,rev:0,edits:{}};
const mesh=V.makeJob(job,c);
function codes(alpha,x,z){
  const out=[];
  for(let i=0;i<alpha.length;i+=6)
    if(alpha[i+3]===7&&alpha[i+4]===2&&alpha[i]>=x&&alpha[i]<=x+1&&alpha[i+2]>=z&&alpha[i+2]<=z+1){
      const value=alpha[i+5],code=Math.floor(value-.1),ao=value-code;
      assert([.46,.74,1].some(v=>Math.abs(v-ao)<1e-5));out.push(code);
    }
  assert(out.length);return out;
}
assert(codes(mesh.alpha,15,8).every(code=>code===7));
assert(codes(mesh.alpha,4,4).every(code=>code===0));
assert.deepEqual(mesh.a,a);
const edited={...job,rev:1,edits:{'1,0':{[V.idx(0,70,8)]:0}}};
assert(codes(V.makeJob(edited,c).alpha,15,8).every(code=>code===3));
const section=V.makeJob({...job,sections:[4]},c).sections[0];
assert(codes(section.alpha,15,8).every(code=>code===7));
assert.equal(V.meshEditMask(63,0,7),V.allSections);
assert.equal(V.meshEditMask(63,7,0),V.allSections);
console.log('PASS water: 144 depth/bank combinations, real meshes, cross-chunk shores, edits and subchunks');
