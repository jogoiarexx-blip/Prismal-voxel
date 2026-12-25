'use strict';
const assert=require('node:assert/strict');
const Voxel=require('../js/world.js');
const source=require('node:fs').readFileSync(require.resolve('../js/game.js'),'utf8');
const Game=new Function('Voxel','Sound',source+'\nreturn Game;')(Voxel,{play(){}});
const g=Object.assign(Object.create(Game.Session.prototype),{
  p:{x:.5,z:.5,y:66,yaw:0},keys:new Set(),creative:true,notify(){},
  eyeHeight:1.62,moveSpeed:0,walkCycle:0,vy:0,stepTick:1,autoJumpCool:0,
  touchMove:{forward:0,side:0},get:(x,y,z)=>y<66||x===2?3:0
});
const tick=n=>{for(let i=0;i<n;i++)g.physics(1/60)};
g.touchMove.forward=.25;
tick(60);
assert.ok(Math.abs(.5-g.p.z-4.3*.25)<1e-6);
g.touchMove.forward=0;
const get=g.get;
g.get=(x,y,z)=>y===68?3:get(x,y,z);
assert.equal(g.toggleRide(),false);
g.get=get;
assert.equal(g.toggleRide(),true);
g.keys.add('Space');g.touchMove.side=1;
tick(60);
assert.ok(g.p.x<=1.73 && g.p.x>1.5);
assert.ok(Math.abs(g.p.y-71)<1e-6);
g.keys.clear();g.touchMove.side=0;
const y=g.p.y;tick(10);
assert.equal(g.p.y,y);
assert.equal(g.toggleRide(),false);
g.touchDown=true;tick(70);
assert.equal(g.p.y,66);
assert.equal(g.toggleRide(),true);
assert.ok(!g.p.riding&&!g.touchDown);
assert.ok(g.toggleRide());
g.p.y=Voxel.H-3;
g.keys.add('Space');tick(5);
assert.equal(g.p.y,Voxel.H-3);
console.log('PASS analog speed, ceiling, wall, flight, hover, safe landing and height cap');
