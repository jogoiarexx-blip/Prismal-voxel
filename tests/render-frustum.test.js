'use strict';
// Run with: node tests/render-frustum.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = fs.readFileSync(path.join(__dirname, '../js/render.js'), 'utf8');
const start = src.indexOf('function chunkVisible(');
const end = src.indexOf('class GLRender {', start);
assert.ok(start >= 0 && end > start);
const visible = vm.runInNewContext(src.slice(start, end) + '\nchunkVisible');
let tested = 0;
const eye = [8.3, 65.4, 7.5];
for (const yaw of [0,.5,1,2,3,-2]) for (const pitch of [-1,-.4,0,.4,1]) {
  const s=Math.sin(yaw), c=Math.cos(yaw), t=Math.sin(pitch), d=Math.cos(pitch);
  const R=[c,0,s], U=[-s*t,d,c*t], F=[s*d,t,-c*d];
  for (const aspect of [.55,1,1.8,2.4]) {
    const py=1.3, px=py/aspect;
    for (let cx=-5;cx<=5;cx++) for (let cz=-5;cz<=5;cz++) {
      const keep = visible(cx,cz,160,eye,R,U,F,px,py);
      for (const x of [cx*16-1,cx*16+8,cx*16+17])
      for (const y of [-1,40,65,100,161])
      for (const z of [cz*16-1,cz*16+8,cz*16+17]) {
        const a=[x-eye[0],y-eye[1],z-eye[2]];
        const dot=v=>v.reduce((sum,q,i)=>sum+q*a[i],0);
        const depth=dot(F);
        if (depth>0 && Math.abs(dot(R)*px)<=depth && Math.abs(dot(U)*py)<=depth) {
          assert.ok(keep, 'Visible point rejected: '+[cx,cz,x,y,z,yaw,pitch,aspect]);
          tested++;
        }
      }
    }
  }
}
assert.equal(visible(0,10,160,[8,65,8],[1,0,0],[0,1,0],[0,0,-1],1,1),false);
assert.equal(visible(0,-10,160,[8,65,8],[1,0,0],[0,1,0],[0,0,-1],1,1),true);
assert.ok(tested>80000);
console.log('Frustum: '+tested+' visible samples passed.');
