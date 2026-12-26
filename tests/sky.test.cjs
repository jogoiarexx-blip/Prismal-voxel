'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const V=require('../js/world.js');
const {Game,Navigation}=new Function('Voxel','Sound','View',fs.readFileSync('js/navigation.js','utf8')+'\n'+
  fs.readFileSync('js/game.js','utf8')+'\nreturn {Game,Navigation};')(V,{play(){}},{basis:()=>({f:[0,0,-1]})});
const P=Game.Session.prototype;
P.startWorker=P.stream=P.changed=()=>{};
const load=rec=>new Game.Session(rec,null,{motion:true},()=>{},()=>{});
const rec=Game.fresh('Céu','voo','survival','normal',5);
const seed=V.seedHash(rec.seed),first=V.skyPlan(seed,{},rec.p)[0];
const k=V.key(first.x>>4,first.z>>4);
rec.edits[k]={[V.idx(first.x&15,first.y,first.z&15)]:12};
const g=load(rec);
assert.equal(g.islands.length,3);
assert.notEqual(g.islands[0].k,first.k);
for(const i of g.islands){
  g.navMode='sky:'+i.id;
  assert.equal(Navigation.target(g).label,i.label);
  const job={cx:i.x>>4,cz:i.z>>4,seed,edits:g.edits,sites:g.sites,generator:5,islands:g.islands};
  const mesh=V.makeJob(job,new Map());
  assert.equal(mesh.a[V.idx(i.x&15,i.y+1,i.z&15)],15);
  assert.ok(mesh.solid.length);
  const old=V.generate(job.cx,job.cz,seed,g.sites,5);
  assert.deepEqual(mesh.a.slice(0,256*98),old.a.slice(0,256*98));
  const chest=[i.x,i.y+1,i.z].join(',');
  assert.ok(g.chests[chest].some(Boolean));
  delete g.chests[chest];
  assert.equal(load(g.snapshot()).chests[chest],undefined);
}
const i=g.islands[0];
Object.assign(g.p,{x:i.x+.5,y:i.y+6.7,z:i.z+.5,riding:true});
g.get=()=>0;g.skyPatrol();g.skyPatrol();
assert.equal(g.mobs.length,1);
const m=g.mobs[0];
function charge(){m.cool=0;g.flyDraco(m,.01);assert.ok(m.wind>0)}
charge();g.p.x+=3;g.flyDraco(m,1.3);assert.equal(g.p.life,100);
g.p.x-=3;charge();g.get=()=>3;g.flyDraco(m,1.3);assert.equal(g.p.life,100);
g.get=()=>0;charge();g.flyDraco(m,1.3);assert.equal(g.p.life,91);
g.eye=()=>[g.p.x,m.y+1.1,g.p.z];
for(let n=0;n<2;n++){g.elapsed+=3;assert.ok(g.dragonBreath());}
assert.equal(m.hp,0);assert.equal(g.skyWins,1);
g.mobs=[];const restored=load(g.snapshot());restored.get=()=>0;restored.skyPatrol();
assert.deepEqual(restored.skyLayout,g.skyLayout);assert.equal(restored.mobs.length,0);
console.log('PASS islands, saved construction, mesh, navigation, loot, dodge, cover and victory');
