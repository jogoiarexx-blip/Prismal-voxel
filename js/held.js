'use strict';
// Local first-person viewmodel. Geometry is rasterized only when the hotbar item
// changes; movement uses a compositor transform, not extra WebGL draw calls.
const PrismaHeld = (() => {
  const PICK = new Set([22,42,43,44,45]);
  const W=240,H=260;
  const atlas=typeof Image==='undefined'?null:new Image();
  if(atlas)atlas.src='art/items.png';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function kind(id,blocks){
    if(!id || !blocks[id])return 'empty';
    if(PICK.has(id))return 'pick';
    if(id===47)return 'sword';
    if(id===89)return 'axe';
    if(id===90)return 'shovel';
    if(id===25)return 'torch';
    if(blocks[id].placeable)return 'block';
    return 'item';
  }
  const shade=(hex,f)=>'#'+hex.replace('#','').match(/../g).map(c=>Math.round(clamp(parseInt(c,16)*f,0,255)).toString(16).padStart(2,'0')).join('');
  function poly(c,pts,color){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();}
  // A polygon with three-dimensional thickness, using the same pixel-block style.
  function prism(c,p,hex,dx=7,dy=-5){
    const q=p.map(([x,y])=>[x+dx,y+dy]);
    poly(c,q,shade(hex,.74));
    for(let i=0;i<p.length;i++){const j=(i+1)%p.length;poly(c,[p[i],p[j],q[j],q[i]],shade(hex,i%2?.69:1.16));}
    poly(c,p,shade(hex,1));
  }
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  // Repaint one small scratch tile only when a full block is equipped.
  // Map it onto the existing three projected faces, never onto the HUD loop.
  let tile;
  function textureFace(c, points, id, side, voxel, materials) {
    const { detail, detailSize, pixelsPerBlock: n, pattern } = materials;
    if (!tile) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = n;
      const ctx = canvas.getContext('2d');
      tile = { canvas, ctx, image: ctx.createImageData(n, n) };
    }
    const pixels = tile.image.data;
    const color = parseInt(voxel.blocks[id].hex, 16);
    const turf = id === 1 || id === 17;
    const earth = parseInt(voxel.blocks[2].hex, 16), stone = parseInt(voxel.blocks[3].hex, 16);
    const log = id === 5 || id === 27 || id === 91;
    const ore = id === 9 || id === 10 || id === 11 || id === 34;
    const code = pattern[id];
    const shade = [1.10, .75, .92][side];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x + side * n, v = n - 1 - y;
      const i = (code & 4 ? u * detailSize + v : v * detailSize + u) * 4;
      const soil = turf && side && y > 2 + (detail[(u >> 1) * 4] & 3);
      let rgb = soil ? earth : color;
      const grain = detail[i + (soil ? 2 : code & 3)] / 255;
      let light = shade * (.66 + .68 * grain);
      if (ore && detail[((v >> 2) * detailSize + (u >> 2)) * 4] < 158) rgb = stone;
      if (log && !side) {
        const center = (n - 1) / 2;
        const ring = Math.max(Math.abs(x - center), Math.abs(y - center));
        light = ring > center - 1 ? .74 : ring % 2 < 1 ? 1.31 : 1.13;
      }
      if ((code & 4) && (y === 5 || y === 10)) light *= .61;
      if (id === 20 || id === 48 || id === 66) {
        const rows = id === 66 ? 4 : 3, row = Math.floor(y * rows / n);
        if ((y * rows) % n < rows || (x + (row % 2) * n / 4) % (n / 2) === 0) light *= .63;
      }
      if (id === 74 && !side && (x % (n / 2) === 0 || y % (n / 2) === 0)) light *= .64;
      const j = (y * n + x) * 4;
      pixels[j] = (rgb >> 16) * light;
      pixels[j + 1] = ((rgb >> 8) & 255) * light;
      pixels[j + 2] = (rgb & 255) * light;
      pixels[j + 3] = 255;
    }
    tile.ctx.putImageData(tile.image, 0, 0);
    const a = points[side ? 3 : 0], b = points[side ? 2 : 1], d = points[side ? 0 : 3];
    c.save();
    c.imageSmoothingEnabled = false;
    c.transform(b[0]-a[0], b[1]-a[1], d[0]-a[0], d[1]-a[1], a[0], a[1]);
    c.drawImage(tile.canvas, 0, 0, 1, 1);
    c.restore();
  }
  function miniature(c,id,voxel,materials){
    const shape=voxel.shapeParts?.(id);
    const textured=!shape && materials?.pattern[id] && c.drawImage;
    const parts=shape||[[0,0,0,1,1,1,id]];
    const faces=[];const size=57,ox=102,oy=150;
    const pr=([x,y,z])=>[ox+(x-z)*size*.84,oy+(x+z)*size*.36-y*size];
    for(const [x,y,z,w,h,d,mat=id] of parts){
      const X=x+w,Y=y+h,Z=z+d;
      const color=voxel.blocks[mat]?.hex||'a39172';
      const face=(points,f,top=false)=>faces.push({side:faces.length,points:points.map(pr),depth:points.reduce((a,p)=>a+p[0]+p[1]+p[2],0)/4,color:shade(top&&[1,17].includes(mat)?(mat===1?'85a94f':'608971'):[1,17].includes(mat)?'93663e':color,f)});
      face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],1.12,true);
      face([[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],.76);
      face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],.92);
    }
    faces.sort((a,b)=>a.depth-b.depth).forEach(f=>{
      poly(c,f.points,f.color);
      if(textured)textureFace(c,f.points,id,f.side,voxel,materials);
    });
  }
  function paint(c,id,voxel,materials){
    c.clearRect(0,0,W,H);
    const k=kind(id,voxel.blocks);
    // Sleeve, cuff and forearm are intentionally long enough to enter from the
    // lower-right edge, so the equipped object is not a floating inventory icon.
    // Faceted sleeve, stitched leather cuff and a brass set prism.
    prism(c,[[117,167],[151,140],[249,220],[249,282],[175,274]],'204c50',11,-8);
    poly(c,[[145,146],[153,140],[243,215],[233,227]],'#498d83');
    poly(c,[[120,168],[132,168],[199,270],[175,270]],'#13343d');
    prism(c,[[112,164],[150,137],[175,159],[132,192]],'784328',8,-5);
    prism(c,[[114,167],[151,140],[158,146],[119,174]],'d0994e',5,-3);
    prism(c,[[130,188],[172,156],[178,161],[136,195]],'bd793b',5,-3);
    prism(c,[[142,163],[153,155],[164,165],[152,174]],'edb95e',3,-2);
    poly(c,[[147,163],[153,159],[159,165],[152,170]],'#5ff2c7');
    prism(c,[[97,144],[113,126],[139,129],[152,143],[122,167],[105,162]],'915035',6,-4);
    if(k==='item'&&atlas?.naturalWidth&&c.drawImage){
      const ref=voxel.itemId(id);
      c.imageSmoothingEnabled=false;
      c.drawImage(atlas,ref%16*40,Math.floor(ref/16)*40,40,40,58,69,87,87);
    }
    else if(k==='block')miniature(c,id,voxel,materials);
    else if(k!=='empty'){
      c.save();c.translate(132,164);c.rotate(k==='sword'?-.47:k==='torch'?-.18:-.33);
      const metal=voxel.blocks[id]?.hex||'a39172';
      if(['pick','axe','shovel','torch','sword'].includes(k)){
        prism(c,rect(-5,-100,10,108),k==='sword'?'584035':'98663b',4,-3);
        prism(c,rect(-5,-27,10,29),'5e4331',4,-2);
      }
      if(k==='pick'){
        prism(c,[[-47,-89],[-47,-98],[-35,-98],[-35,-105],[-19,-105],[-19,-111],[21,-111],[21,-105],[38,-105],[38,-98],[47,-98],[47,-83],[38,-83],[38,-92],[19,-92],[19,-98],[-17,-98],[-17,-91],[-36,-91],[-36,-81],[-47,-81]],metal,6,-5);
        prism(c,rect(-6,-108,12,16),'b38b58',3,-2);
      }else if(k==='axe'){
        prism(c,[[-4,-104],[25,-104],[25,-115],[44,-115],[44,-107],[51,-107],[51,-77],[43,-77],[43,-69],[23,-69],[23,-81],[-4,-81]],metal,6,-5);
        prism(c,rect(43,-106,8,27),'dbe2df',3,-2);
      }else if(k==='shovel'){
        prism(c,[[-8,-92],[-8,-111],[-24,-111],[-24,-139],[-15,-139],[-15,-147],[15,-147],[15,-139],[24,-139],[24,-111],[8,-111],[8,-92]],metal,5,-4);
      }else if(k==='sword'){
        prism(c,[[-9,-29],[-9,-124],[-5,-124],[-5,-139],[0,-149],[5,-139],[5,-124],[9,-124],[9,-29]],'bfcfd1',5,-3);
        prism(c,rect(-22,-37,44,9),'ad8652',5,-3);
        prism(c,rect(-8,1,16,9),'ad8652',4,-3);
      }else if(k==='torch'){
        // A layered ember and flame: no world light or extra gameplay effects.
        prism(c,rect(-10,-102,20,14),'6e492b',4,-3);
        prism(c,[[-15,-102],[-15,-123],[-9,-123],[-9,-135],[-2,-135],[-2,-143],[5,-143],[5,-129],[12,-129],[12,-118],[17,-118],[17,-102]],'ef9136',5,-4);
        prism(c,[[-8,-104],[-8,-118],[-2,-118],[-2,-130],[5,-130],[5,-117],[10,-117],[10,-104]],'ffdf68',3,-2);
      }else if(id===23){
        prism(c,rect(-13,-48,10,10),'a83243',4,-3);prism(c,rect(0,-42,13,13),'c74b57',4,-3);prism(c,rect(-11,-32,13,13),'d77665',4,-3);prism(c,rect(-4,-57,17,7),'638d4e',4,-3);
      }else if(id===41){prism(c,[[-25,-44],[-20,-57],[22,-57],[29,-44],[29,-25],[-25,-25]],'c78e50',5,-4);}
      else {prism(c,[[-19,-32],[-19,-57],[-10,-66],[17,-66],[25,-54],[25,-32]],metal,6,-5);}
      c.restore();
    }
    // Fingers overlap the grip rather than appearing behind it.
    c.save();c.translate(118,155);c.rotate(-.55);
    for(let i=0;i<3;i++){
      const w=[29,34,30][i],y=-10+i*9;
      prism(c,rect(-10,y,w,8),['d89b67','c78450','af643e'][i],3,-3);
      poly(c,rect(-9,y,w-7,2),'#f7c58a');
    }
    prism(c,[[-15,-9],[-10,-19],[6,-19],[9,-9],[-3,-3],[-4,9],[-14,6]],'e9ac77',3,-3);
    poly(c,rect(-8,-17,11,5),'#ffdaab');
    c.restore();
  }
  function motionPose({kind:k='empty',speed=0,walk=0,phase=0,action='',age=1,motion=true,left=false}={}){
    if(!motion)return {x:0,y:0,angle:0,flip:left?-1:1};
    const amount=clamp((Number.isFinite(speed)?speed:0)/4.3,0,1.3);
    const stride=Number.isFinite(walk)?walk:0;
    let x=Math.sin(stride)*4*amount,y=Math.abs(Math.cos(stride))*5*amount,angle=Math.sin(stride)*2*amount;
    const p=clamp(Number.isFinite(phase)?phase:0,0,1);
    if(action==='mine') {const s=Math.sin(Math.PI*p);x-=s*17;y-=s*13;angle-=s*(k==='sword'?28:21);}
    else if(action==='place'||action==='attack'||action==='use'){
      const duration=action==='attack'?.34:.25;
      const q=clamp((Number.isFinite(age)?age:1)/duration,0,1),s=Math.sin(q*Math.PI);
      x-=s*(action==='attack'?24:11);y-=s*(action==='attack'?16:18);angle-=s*(action==='attack'?35:11);
    }
    return {x:left?-x:x,y,angle:left?-angle:angle,flip:left?-1:1};
  }
  class View {
    constructor(canvas,voxel,materials){this.materials=materials;this.canvas=canvas;this.voxel=voxel;this.ctx=canvas.getContext('2d');this.item=-1;this.session=null;this.age=1;this.action='';this.phase=0;canvas.width=W;canvas.height=H;}
    hide(){this.canvas.hidden=true;this.action='';this.age=1;this.phase=0;}
    pulse(action){this.action=action;this.age=0;}
    update(g,settings,dt,playing){
      if(!this.ctx||!g||!playing||g.paused||(g.p?.riding?!g.rideFirst:settings.thirdPerson)){this.hide();return;}
      if(this.session!==g){this.session=g;this.item=-1;this.hide();}
      const item=g.inv[g.selected]?.b||0,k=kind(item,this.voxel.blocks);
      const atlasReady=!!atlas?.naturalWidth;
      if(item!==this.item||this.atlasReady!==atlasReady){this.atlasReady=atlasReady;paint(this.ctx,item,this.voxel,this.materials);this.item=item;}
      this.canvas.hidden=false;
      const step=clamp(Number.isFinite(dt)?dt:0,0,.1);
      this.age+=step;
      const holding=!!g.holding;
      this.phase=holding?(this.phase+step*(k==='sword'?2.8:2.3))%1:0;
      const action=this.age<.34?this.action:holding?'mine':'';
      const pose=motionPose({kind:k,speed:g.moveSpeed,walk:g.walkCycle,phase:this.phase,action,age:this.age,motion:settings.motion!==false,left:!!settings.leftHanded});
      this.canvas.classList.toggle('left-held',pose.flip<0);
      this.canvas.style.transform=`translate(${pose.x.toFixed(2)}px,${pose.y.toFixed(2)}px) rotate(${pose.angle.toFixed(2)}deg) scaleX(${pose.flip})`;
    }
  }
  return {kind,paint,motionPose,View};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=PrismaHeld;
