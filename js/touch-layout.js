'use strict';
// Layout preferences use proportions of the available travel, not device pixels.
const TouchLayout=(()=>{
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const read=(n,def,min,max)=>Number.isFinite(n)?clamp(n,min,max):def;
  function clean(v){
    return {inset:read(v?.inset,0,0,1),lift:read(v?.lift,0,0,1),
      size:read(v?.size,1,.85,1.35),opacity:read(v?.opacity,1,.45,1)};
  }
  function fit(box,view,right,pref){
    const p=clean(pref);
    const gap=view.width>=520?24:3;
    const edge=Math.max(4,right?view.width-box.x-box.w:box.x);
    const bottom=Math.max(0,view.height-box.y-box.h);
    const roomX=Math.max(1,view.width/2-edge-gap);
    const roomY=Math.max(1,view.height-bottom-view.top);
    const scale=Math.min(p.size,roomX/box.w,roomY/box.h);
    const w=scale*box.w,h=scale*box.h;
    const dx=Math.max(0,roomX-w),dy=Math.max(0,roomY-h);
    const margin=edge+dx*p.inset;
    return {x:right?view.width-margin-w:margin,y:view.height-bottom-h-dy*p.lift,
      w,h,dx,dy,scale,right,opacity:p.opacity};
  }
  function move(p,fit,x,y){
    return {...p,inset:fit.dx>1?clamp(p.inset+(fit.right?-x:x)/fit.dx,0,1):p.inset,
      lift:fit.dy>1?clamp(p.lift-y/fit.dy,0,1):p.lift};
  }
  return {clean,fit,move};
})();
if(typeof module!=='undefined')module.exports=TouchLayout;
