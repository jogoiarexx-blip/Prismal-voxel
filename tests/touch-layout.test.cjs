'use strict';
const {fit,move,clean}=require('../js/touch-layout.js');
const assert=require('node:assert/strict');
assert.deepEqual(clean({lift:NaN,size:Infinity,inset:-5,opacity:0}),{lift:0,inset:0,size:1,opacity:.45});
let n=0;
for(const [width,height] of [[320,568],[390,844],[568,320],[740,360],[844,390],[768,1024]]){
  const view={width,height,top:width>height?94:175};
  for(const right of [true,false])for(const size of [.85,1,1.35])for(const lift of [0,.5,1])for(const inset of [0,.5,1]){
    const box={x:right?width-182:12,y:height-272,w:170,h:170};
    const p={inset,lift,size,opacity:.85};
    const r=fit(box,view,right,p);
    assert.ok(r.y>=view.top-1e-6&&r.y+r.h<=height-102+.001);
    assert.ok(right?r.x>=width/2&&r.x+r.w<=width-11.99:r.x>=11.99&&r.x+r.w<=width/2);
    const next=move(p,r,right?-3000:3000,-3000);
    if(r.dx>1)assert.equal(next.inset,1);
    if(r.dy>1)assert.equal(next.lift,1);
    n++;
  }
}
console.log('PASS',n,'touch layouts, both orientations and mirrored drags');
