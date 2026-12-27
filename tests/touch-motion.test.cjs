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
g.get=(x,y,z)=>y<66?3:0;
g.touchMove={forward:1,side:1};
tick(60);
assert.ok(Math.abs(Math.hypot(g.p.x-.5,g.p.z-.5)-4.3)<1e-6);
g.touchMove={forward:0,side:0};
g.p.y=66.04;g.vy=-1;g.grounded=false;
g.jumpBuffer=.14;
tick(5);
assert.ok(g.vy>0&&g.p.y>66&&g.jumpBuffer===0);
g.jumpBuffer=.14;
tick(12);
assert.ok(g.vy<4&&g.jumpBuffer===0,'no air jump');
Object.assign(g.p,{x:.5,y:66,z:.5});
g.grounded=true;g.vy=0;g.touchCrouch=true;
g.get=(x,y,z)=>y<66&&z>=0?3:0;
g.touchMove.forward=1;
tick(60);
assert.ok(g.grounded&&g.p.z>-.28&&g.p.z<0);
g.touchCrouch=false;
tick(2);
assert.ok(!g.grounded);
g.jumpBuffer=.14;
tick(1);
assert.ok(g.vy>6,'jump immediately after leaving ledge');
g.p.riding=true;
g.jumpBuffer=.14;
tick(1);
assert.equal(g.jumpBuffer,0);
assert.equal(g.vy,0);
console.log('PASS touch jump timing, diagonal movement, safe crouch and mounted reset');
