'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const Voxel=require('../js/world.js');
const Game=new Function('Voxel','Sound','View',fs.readFileSync('js/navigation.js','utf8')+'\n'+
  fs.readFileSync('js/game.js','utf8')+'\nreturn Game;')(Voxel,{play(){}},{basis:()=>({f:[0,0,-1]})});
const P=Game.Session.prototype;
P.startWorker=P.stream=P.changed=()=>{};
const load=rec=>new Game.Session(rec,null,{motion:true},()=>{},()=>{});
const Coop=require('../js/coop.js');
const host=load(Game.fresh('Host','42','creative','peaceful',5));
host.flightMeters=[800,500];
host.energy=.12;
host.tired=true;
host.nest={selected:true,stage:4,ready:0};
function visit(profile){
  const rec=structuredClone(host.snapshot());
  Coop.restoreFlight(rec,profile);
  const g=load(rec);
  g.networkGuest=true;
  return g;
}
const guest=visit();
assert.deepEqual(guest.flightMeters,[0,0]);
assert.equal(guest.energy,1);
assert.equal(guest.dragonIndex,0);
assert.ok(guest.careDragon());
assert.equal(guest.dragonIndex,1);
guest.flightMeters=[155,800];
guest.energy=.24;
guest.tired=true;
const profile=Coop.guestFlight(guest);
guest.flightMeters[1]=0;
const back=visit(profile);
assert.deepEqual(back.flightMeters,[155,800]);
assert.ok(back.tired&&back.energy===.24&&back.dragonIndex===1);
assert.deepEqual(host.flightMeters,[800,500]);
back.get=()=>0;
back.p.riding=true;
back.energy=.5;
back.flightStep(1,0,0,false,false,false);
assert.equal(back.energy,.74);
assert.equal(back.flightStep(.01,1,0,true,false,false),19);
assert.ok(!back.careDragon()&&!back.dragonBreath());
const peer={moving:true};
Coop.readMount(peer,JSON.parse(JSON.stringify(Coop.mountPose(back))));
Coop.animateMount(peer,1/60);
assert.ok(peer.riding&&peer.solar&&peer.boostPose>0&&peer.wingPhase>0);
Coop.readMount(peer,[0,99,-9,20]);
assert.deepEqual([peer.targetBank,peer.targetDive,peer.targetBoost],[.54,0,1]);
for(const m of [undefined,null,[1,NaN,1,1],[2,0,0,0],[0,0,0,'1']]){
  Coop.readMount(peer,m);
  assert.ok(!peer.riding);
}
host.nest.stage=2;
const locked=visit(profile);
assert.ok(!locked.careDragon()&&!locked.nest.selected);
console.log('PASS guest flight isolation, resume, perks and remote poses');
