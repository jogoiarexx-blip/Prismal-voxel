'use strict';
const assert=require('node:assert/strict');
const V=require('../js/world.js');
function chamber(roof=true,water=false){
  const c=new Map();
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
    const a=new Uint8Array(V.H*256);
    if(!x&&!z)for(let i=0;i<256;i++){
      a[40*256+i]=3;
      if(roof)a[48*256+i]=3;
      if(water)a[41*256+i]=7;
    }
    c.set(V.key(x,z),{a,top:48});
  }
  return c;
}
function details(mesh){
  let n=0;
  for(let i=0;i<mesh.solid.length;i+=6){
    const a=mesh.solid;
    if(a[i+1]>41&&a[i+1]<42&&a[i+3]===3){
      assert(a[i]>=0&&a[i]<=16&&a[i+2]>=0&&a[i+2]<=16);
      n++;
    }
  }
  return n;
}
let total=0;
for(let seed=1;seed<=12;seed++){
  const job={cx:0,cz:0,seed,edits:{},sites:[],generator:5,rev:1},cache=chamber();
  const a=V.makeJob(job,cache),b=V.makeJob(job,chamber());
  assert.deepEqual(a.solid,b.solid);
  assert.deepEqual(a.a,cache.get('0,0').a);
  const n=details(a);
  assert(n<=256*72);
  total+=n;
  assert.equal(details(V.makeJob(job,chamber(false))),0);
  assert.equal(details(V.makeJob(job,chamber(true,true))),0);
  const parts=V.makeJob({...job,sections:[2,3]},cache).sections;
  assert.equal(parts.reduce((n,p)=>n+details(p),0),n);
  assert.equal(parts.reduce((n,p)=>n+p.solid.length,0),a.solid.length);
  const edits={'0,0':{}};
  for(let i=0;i<256;i++)edits['0,0'][48*256+i]=0;
  assert.equal(details(V.makeJob({...job,edits},cache)),0);
}
assert(total>0);
console.log('PASS cave decoration: 12 seeds, deterministic, dry covered stone, roof edits, subchunks, unchanged saved voxels; detail vertices:',total);
