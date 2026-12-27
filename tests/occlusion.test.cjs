'use strict';
const assert=require('node:assert/strict');
const V=require('../js/world.js');
const src=require('node:fs').readFileSync(require.resolve('../js/render.js'),'utf8');
const {covered,GLRender}=new Function(src.slice(src.indexOf('  function covered('),
  src.indexOf('  // Back of the explorer'))+'\nreturn {covered,GLRender}')();
const renderer=Object.create(GLRender.prototype);
renderer.visibilityHits=0;
let checked=0,hidden=0;
for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
  const u=axis===0?2:0,v=axis===1?2:1;
  const face={axis,sign,u,v,plane:0,left:-4,right:5,bottom:-2,top:4,area:54};
  renderer.meshes=new Map([['0,0',{cx:0,cz:0,covers:[face]}]]);
  renderer.visibilityCache=null;
  for(let i=0;i<2000;i++){
    const eye=[0,0,0];eye[axis]=-sign*(.5+V.hash(i,1,45)*6);
    eye[u]=V.hash(i,2,45)*16-8;eye[v]=V.hash(i,3,45)*12-6;
    const planes=renderer.blockers(eye,.72,1.4,6);
    const box=Array.from({length:6},(_,n)=>V.hash(n,i,18)*(n<3?26:4)-(n<3?13:0));
    box[axis]=sign*(V.hash(i,4,45)*29-4);
    // Independent oracle: intersect all eight camera-to-corner segments.
    const actual=covered(box,planes,eye);
    if(actual)hidden++;
    let inside=true;
    for(let c=0;c<8;c++){
      const corner=k=>box[k]+(c&(1<<k)?1:-1)*box[k+3];
      const t=-eye[axis]/(corner(axis)-eye[axis]);
      const a=eye[u]+(corner(u)-eye[u])*t,b=eye[v]+(corner(v)-eye[v])*t;
      if(corner(axis)*sign<=.04||a<=-3.965||a>=4.965||b<=-1.965||b>=3.965)inside=false;
    }
    assert.equal(actual,inside);checked++;
  }
  const close=[0,0,0];close[axis]=-sign*.02;
  assert.equal(renderer.blockers(close,.4,1,6).length,0);
}
assert.ok(hidden>500&&hidden<checked);
let checkedBands=0;
for(const generator of [1,2,3,4,5]){
  const a=V.makeJob({cx:-1,cz:0,generator,seed:251,edits:{},sites:[],meshFormat:'quad16-shore'},new Map());
  if(!a.bands)continue;
  let offset=0;
  const f=new Float32Array(a.solid.buffer);
  for(const {first,count,box} of a.bands){
    assert.equal(first,offset);offset+=count;checkedBands++;
    for(let q=first/6;q<offset/6;q++)for(let j=0;j<4;j++)for(let k=0;k<3;k++)
      assert.ok(Math.abs(f[q*16+j*4+k]-box[k])<=box[k+3]);
  }
  assert.equal(offset*64/6,a.solid.byteLength);
}
assert.ok(checkedBands>=2);
console.log('PASS occlusion', {checked,hidden,checkedBands});
