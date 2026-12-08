'use strict';
// Run: node tests/subchunks.test.js
const assert=require('node:assert/strict');
const V=require('../js/world.js');
const all=Array.from({length:V.sectionCount},(_,i)=>i);
function same(a,b){assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)assert.equal(a[i],b[i]);}
function areas(arrs){
  const out=new Map();
  for(const a of arrs)for(let i=0;i<a.length;i+=18){
    const x=a[i+6]-a[i],y=a[i+7]-a[i+1],z=a[i+8]-a[i+2];
    const u=a[i+12]-a[i],v=a[i+13]-a[i+1],w=a[i+14]-a[i+2];
    const key=[a[i+3],a[i+4],a[i+5]].join(',');
    const area=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/2;
    out.set(key,(out.get(key)||0)+area);
  }
  return out;
}
let surfaces=0,partial=0;
for(const generator of [1,2,3,4,5]){
  const seed=V.seedHash('section-regression-'+generator),sites=V.planRuins(seed,{},null,generator);
  const edits={'0,0':{[V.idx(4,79,4)]:3,[V.idx(4,80,4)]:3,[V.idx(5,80,4)]:16,[V.idx(15,95,7)]:25},
    '1,0':{[V.idx(0,95,7)]:7}};
  const job={cx:0,cz:0,seed,sites,generator,rev:1,edits};
  for(const cx of [0,1]){
    const j={...job,cx},legacy=V.makeJob(j,new Map()),sectioned=V.makeJob({...j,sections:all},new Map());
    same(legacy.a,sectioned.a);
    for(const key of ['solid','alpha']){
      const a=areas([legacy[key]]),b=areas(sectioned.sections.map(s=>s[key]));
      assert.equal(a.size,b.size);
      for(const [k,v] of a)assert.ok(Math.abs(v-(b.get(k)??-100))<1e-4);
    }
    surfaces++;
  }
  const before=V.makeJob({...job,sections:all},new Map());
  edits['0,0'][V.idx(4,79,4)]=8;
  const mask=V.meshEditMask(79,3,8),selected=all.filter(i=>mask&(1<<i));
  assert.deepEqual(selected,[4,5]);
  const after=V.makeJob({...job,sections:all},new Map()),changed=V.makeJob({...job,sections:selected},new Map());
  const merged=new Map(before.sections.map(s=>[s.id,s]));
  for(const s of changed.sections)merged.set(s.id,s);
  for(const s of after.sections)for(const key of ['solid','alpha'])same(s[key],merged.get(s.id)[key]);
  assert.equal(V.meshEditMask(80,0,3),V.allSections);
  partial++;
}
console.log({surfaces,partial});
