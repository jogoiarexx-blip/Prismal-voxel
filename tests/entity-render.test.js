'use strict';
// Run: node tests/entity-render.test.js
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../js/render.js'),'utf8');
const start=src.indexOf('  function box(buf,'),end=src.indexOf('  function tint(',start);
assert.ok(start>=0&&end>start);
const {box,entityVisible,mobDetailDistance}=new Function(src.slice(start,end)+'\nreturn {box,entityVisible,mobDetailDistance};')();
function reference(buf,x,y,z,sx,sy,sz,id){
  const dims=[sx,sy,sz];
  for(let f=0;f<6;f++){
    const ax=f>>1,u=ax===0?2:0,v=ax===1?2:1;
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const p=[x,y,z];
      if(f%2===0)p[ax]+=dims[ax];
      p[u]+=i*dims[u];p[v]+=j*dims[v];
      buf.push(...p,id,f,1);
    }
  }
}
for(let i=0;i<1000;i++){
  const a=[],b=[],v=[Math.sin(i)*100,Math.cos(i)*10,i/9,.01+i%7/9,.2+i%3,.3+i%11/4,i%176];
  reference(a,...v);box(b,...v);assert.deepEqual(a,b);
}
let samples=0;
for(const yaw of [0,.4,1,2,3])for(const pitch of [-.8,0,.8])for(const aspect of [.6,1,1.8]){
  const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(pitch),d=Math.cos(pitch);
  const R=[c,0,s],U=[-s*t,d,c*t],F=[s*d,t,-c*d],eye=[0,65,0],py=1.3,px=py/aspect;
  for(let x=-30;x<=30;x+=5)for(let z=-30;z<=30;z+=5){
    const keep=entityVisible(x,60,z,eye,R,U,F,px,py);
    for(const ox of [-2,0,2])for(const oy of [0,2,4])for(const oz of [-2,0,2]){
      const a=[x+ox,60+oy-65,z+oz],dot=v=>v.reduce((s,q,i)=>s+q*a[i],0),depth=dot(F);
      if(depth>0&&Math.abs(dot(R)*px)<=depth&&Math.abs(dot(U)*py)<=depth){assert.ok(keep);samples++;}
    }
  }
}
for(const [m,q,en,e] of [[{x:2,y:0,z:0},0,true,0],[{x:20,y:0,z:0},0,true,1],
  [{x:20,y:0,z:0},2,true,0],[{x:40,y:0,z:0,kind:'Guardião Prisma'},0,true,0],
  [{x:40,y:0,z:0,hurt:1},0,true,0],[{x:40,y:0,z:0},0,false,0]]){
  assert.equal(mobDetailDistance(m,[0,0,0],q,en),e);
}
assert.ok(samples>20000);
console.log({cuboids:1000,visibleSamples:samples,lodChecks:6});
