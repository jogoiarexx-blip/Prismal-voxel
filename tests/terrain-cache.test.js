'use strict';
// Run: node tests/terrain-cache.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['world.js','game.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file),'utf8'),context,{filename:file});
}
vm.runInContext(`
  globalThis.results = (() => {
    let cases = 0, values = 0;
    const eq = (a,b) => {
      if (a.length !== b.length) throw Error('length mismatch');
      for (let i=0;i<a.length;i++) if(a[i]!==b[i]) throw Error('value mismatch at '+i);
      values += a.length;
    };
    for (const gen of [1,2,3,4,5]) {
      const cache=new Map(), seed=Voxel.seedHash('regression-'+gen), sites=Voxel.planRuins(seed,{},null,gen);
      const edits={};
      for (const [cx,cz,changed] of [[0,0,false],[1,0,false],[0,0,true],[1,0,true],[0,0,false]]) {
        if (changed) {
          edits['0,0']={[Voxel.idx(15,65,7)]:0,[Voxel.idx(15,110,7)]:53,[Voxel.idx(4,90,4)]:78};
          edits['1,0']={[Voxel.idx(0,80,7)]:16};
        } else { delete edits['0,0']; delete edits['1,0']; }
        const job={cx,cz,seed,sites,generator:gen,rev:cases,edits};
        const a=Voxel.makeJob(job,cache), b=Voxel.makeJob(job,new Map());
        for (const k of ['a','solid','alpha']) eq(a[k],b[k]);
        cases++;
      }
    }
    const session=Object.create(Game.Session.prototype);
    const lit=new Map();
    for(let k=0;k<12;k++){
      const arr=[];
      for(let i=0;i<40;i++){
        const p=[Math.sin(i*4+k)*60,65+(i%9),Math.cos(k*3+i)*60];
        p.block=i%3===0?30:25;arr.push(p);
      }
      lit.set(''+k,arr);
    }
    Object.assign(session,{lit,lightCache:new Map()});
    let lightCases=0;
    for(let i=0;i<100;i++){
      session.p={x:Math.sin(i)*20,y:65+i%4,z:Math.cos(i)*20};
      for(const id of [null,30,25,99]){
        const {x,y,z}=session.p;
        const expected=[...lit.values()].flat().filter(v=>id===null||v.block===id)
          .map(v=>[(v[0]-x)**2+(v[1]-y)**2+(v[2]-z)**2,v])
          .filter(v=>v[0]<42**2).sort((a,b)=>a[0]-b[0]).slice(0,8).map(v=>v[1]);
        const actual=session.lights(id);
        if(expected.length!==actual.length||expected.some((v,j)=>v!==actual[j]))throw Error('light mismatch');
        if(session.lights(id)!==actual)throw Error('cache miss');
        lightCases++;
      }
    }
    const s=Object.create(Game.Session.prototype);
    Object.assign(s,{p:{x:0,z:0},settings:{quality:0},pending:new Set(),chunks:new Map(),revs:new Map(),
      lit:new Map(),lightCache:new Map(),renderer:{remove(){},install(){}},chunkSlots:[{job:{cx:0,cz:0,rev:0}}],
      alive:true,ready:true,pump(){},relight(){}});
    s.stream(true);
    if(s.pending.has('0,0'))throw Error('duplicate job');
    s.pending.add('0,0');s.received({cx:0,cz:0,rev:0,a:new Uint8Array(1)},s.chunkSlots[0]);
    if(s.pending.has('0,0'))throw Error('duplicate remains');
    s.revs.set('0,0',1);s.received({cx:0,cz:0,rev:0,a:new Uint8Array(1)},s.chunkSlots[0]);
    if(!s.pending.has('0,0'))throw Error('stale revision not retried');
    return {cases,values,lightCases,streamTests:3};
  })();
`,context);
assert.equal(context.results.cases,25);
assert.equal(context.results.lightCases,400);
console.log(context.results);
