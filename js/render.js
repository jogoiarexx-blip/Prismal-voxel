'use strict';
const View = (() => {
  const palette = Voxel.blocks.map((b) =>
    [0, 2, 4].map((i) => parseInt(b.hex.slice(i, i + 2), 16) / 255),
  );
  // One repeatable 4 × 4 block swatch, packed as independent grayscale
  // patterns. The masks have no block colors, so different biomes, ores and
  // building pieces can share them. Generate the source once on first use.
  const detailSize = 64, pixelsPerBlock = 16, paletteWidth = 256;
  // The software renderer and the equipped block read the same source
  // pixels uploaded to WebGL. No canvases or texture copies per material.
  let detailPixels;
  const pattern = new Uint8Array(paletteWidth);
  for (const id of [1, 6, 17, 18, 19, 80]) pattern[id] = 1;
  for (const id of [2, 3, 4, 9, 10, 11, 20, 32, 33, 34, 48, 54, 66, 69, 70, 71, 72, 74]) pattern[id] = 2;
  for (const id of [5, 27, 91]) pattern[id] = 3;
  // Bit 2 transposes the grain for both sawn timber and flowing water.
  for (const id of [7, 8, 12, 49, 50, 51, 52, 53, 68, 83, 84]) pattern[id] = 3 | 4;
  const materials = {
    detailSize, pixelsPerBlock, pattern,
    get detail() { return detailPixels || (detailPixels = makeDetail()); },
  };
  function makeDetail() {
    const size = detailSize, mask = size - 1;
    const data = new Uint8Array(size * size * 4);
    const at = (x, y) => ((y & mask) * size + (x & mask)) * 4;
    const hash = Voxel.hash;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = at(x, y);
        const grit = hash(x, y, 810);
        // Jitter the outlines of patches by a texel, wrapping at the edges.
        const u = (x + Math.floor(grit * 3) - 1) & mask;
        const v = (y + Math.floor(hash(x, y, 811) * 3) - 1) & mask;
        data[i] = grit * 256;
        data[i + 1] = 46 + 86 * hash(u >> 3, v >> 3, 812) +
          70 * hash(u >> 2, v >> 2, 813) + 48 * hash(x >> 1, y >> 1, 814);
        data[i + 2] = 52 + 100 * hash(u >> 2, v >> 1, 815) + 55 * hash(x >> 1, y >> 1, 816);
        const shaft = (x + Math.round(Math.sin(y * Math.PI / 16 + (x >> 3)))) & mask;
        data[i + 3] = 20 + 95 * hash(shaft, y >> 4, 817) + 75 * hash(shaft >> 1, y >> 3, 818) + 45 * grit;
      }
    }
    // Lit tips, recessed leaves and split stones. Stamps crossing a tile
    // boundary continue on the other side, including at negative world UVs.
    for (let i = 0; i < 180; i++) {
      const x = Math.floor(hash(i, 1, 819) * size), y = Math.floor(hash(i, 2, 819) * size);
      const sign = i % 2 ? 1 : -1;
      data[at(x, y) + 1] = 55;
      data[at(x + sign, y + 1) + 1] = 194;
      data[at(x + sign, y + 2) + 1] = 231;
      if (i % 3) continue;
      data[at(x, y) + 2] = 28;
      data[at(x + sign, y) + 2] = 45;
      data[at(x, y + 1) + 2] = 230;
      data[at(x + sign, y + 1) + 2] = 185;
    }
    return data;
  }
  function makePalette() {
    const data = new Uint8Array(paletteWidth * 4);
    palette.forEach((rgb, i) => {
      for (let j = 0; j < 3; j++) data[i * 4 + j] = Math.round(rgb[j] * 255);
      // Alpha is unused by the base color. Store grain orientation here.
      data[i * 4 + 3] = pattern[i] & 4 ? 255 : 0;
    });
    return data;
  }
  function uploadMaterials(gl, program) {
    // These units belong to this WebGL renderer for its whole lifetime.
    // Changing worlds, rebuilding a chunk or switching quality keeps both.
    let bytes = 0;
    function upload(unit, name, width, height, data, repeat) {
      const texture = gl.createTexture();
      if (!texture) throw Error('WebGL: ' + name);
      gl.activeTexture(gl.TEXTURE0 + unit);
      const target = gl.TEXTURE_2D;
      gl.bindTexture(target, texture);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, repeat ? gl.NEAREST_MIPMAP_LINEAR : gl.NEAREST);
      gl.texImage2D(target, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
      bytes += data.byteLength;
      if (repeat) {
        gl.generateMipmap(target);
        for (let n = width >> 1; n; n >>= 1) bytes += 4 * n * n;
      }
      return texture;
    }
    gl.useProgram(program);
    const colors = upload(0, 'colors', paletteWidth, 1, makePalette(), false);
    const detail = upload(1, 'detail', detailSize, detailSize, materials.detail, true);
    gl.activeTexture(gl.TEXTURE0);
    return { colors, detail, bytes };
  }
  const basis = (p) => {
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw),
      t = Math.sin(p.pitch),
      d = Math.cos(p.pitch);
    return { r: [c, 0, s], u: [-s * t, d, c * t], f: [s * d, t, -c * d] };
  };
  function camera(g, settings, alpha = 1, aspect = 1) {
    const axes = basis(g.p),
      now = g.eye(),
      prev = g.previousEye || now;
    const eye = now.map((v, i) => prev[i] + (v - prev[i]) * alpha);
    if (g.p.riding ? g.rideFirst : !settings.thirdPerson) return { ...axes, eye, third: false };
    // Sweep the near plane as well as its center. A ray through the center
    // alone lets the corners of the camera slip inside a wall.
    const chase=7.4*Math.min(1.65,Math.max(1,.76/aspect));
    const offset = axes.f.map(
      (n, i) => g.p.riding ? -chase*n+1.02*axes.u[i]+Math.min(1,aspect)*axes.r[i] :
        -(settings.recuo || 3.7) * n + 0.82 * axes.r[i] + 0.5 * axes.u[i],
    );
    const max = Math.hypot(...offset),
      dir = offset.map((v) => v / max);
    let reach = max;
    const read = (x, y, z) => {
      const b = g.get(x, y, z, true);
      return b < 0 ? 3 : b;
    };
    for (const [rx, uy] of [
      [0, 0],
      [-0.2, -0.15],
      [-0.2, 0.15],
      [0.2, -0.15],
      [0.2, 0.15],
    ]) {
      const start = eye.map((n, i) => n + rx * axes.r[i] + uy * axes.u[i]);
      const hit = Voxel.ray(read, start, dir, max, true);
      if (hit) reach = Math.min(reach, Math.max(0, hit.dist - 0.22));
    }
    if (reach < (g.p.riding ? 2.6 : .75)) return { ...axes, eye, third: false };
    const pos = eye.map((n, i) => n + dir[i] * reach);
    // Align the reticle with the breath ray at the flying target's depth.
    // This only corrects camera parallax, leaving yaw and pitch to the player.
    let distance = g.p.riding ? 6 : Math.max(0.25, g.hit?.dist ?? 6);
    if(g.p.riding)for(const m of g.mobs){
      if(m.kind!=='Draco Rubro'||m.hp<=0)continue;
      const depth=(m.x-now[0])*axes.f[0]+(m.y+1.1-now[1])*axes.f[1]+(m.z-now[2])*axes.f[2];
      if(depth>0)distance=Math.max(4,Math.min(16,depth));
      break;
    }
    const aim = now.map((n, i) => n + axes.f[i] * distance - pos[i]);
    const yaw = Math.atan2(aim[0], -aim[2]),
      pitch = Math.atan2(aim[1], Math.hypot(aim[0], aim[2]));
    return { ...basis({ yaw, pitch }), eye: pos, third: true };
  }
  const common =
    'uniform vec3 eye,R,U,F; uniform vec2 proj; uniform float time,day,light,quality,mist,beacon,immersed; uniform vec3 sky,solarDir; uniform float terrainLOD,waterDepth; uniform vec4 weather; ';
  const vs =
    `attribute vec3 pos;attribute float id,face,ao;varying vec3 w;varying float mat,side,amb,deep;` +
    common +
    `
#ifdef TRANSLUCENT
 varying vec2 shoreUV;
#endif
 void main(){w=pos;vec3 p=pos;if((id==6.||id==18.||id>=80.&&id<=82.)&&quality>0.){
 float wind=terrainLOD>.5?1.-smoothstep(36.,60.,length(pos-eye)):1.;
 if(wind>0.)p.x+=(id>=80.?.045*smoothstep(0.,.18,fract(pos.y)):.018)*sin(time*(1.6+weather.x*.8)+p.z*.5+p.x*.37)*wind*(1.+weather.x*.45);
 }
 // Packed ambient ranges from 340 to 64000. Raw actors and legacy meshes use 0..64.
 vec3 d=p-eye;
 // All four corners of a rigid block share the same distance to its face
 // plane. Reject backs before rasterization. Keep moving foliage and water
 // two-sided, along with world props, actors and legacy geometry.
 if(ao>64. && (id<=5.||id==17.||id==19.||id==32.||id==33.)){
   float offset=face<2.?d.x:(face<4.?d.y:d.z);
   if((mod(face,2.)<1.?offset:-offset)>.001){gl_Position=vec4(2.,2.,2.,1.);return;}
 }
 float z=dot(d,F);gl_Position=vec4(dot(d,R)*proj.x,dot(d,U)*proj.y,1.0005*z-.12,z);
 mat=id;side=face;amb=ao>64.?ao*.001:ao;deep=z;
#ifdef TRANSLUCENT
 shoreUV=vec2(-1.);
 if(id==7.&&face>=8.){
   float corner=floor(face*.125)-1.;
   side=2.;
   shoreUV=vec2((corner==1.||corner==2.)?1.:0.,step(1.5,corner));
 }
#endif
 }`;
  const fs =
    `precision highp float; varying vec3 w;varying float mat,side,amb,deep;` +
    common +
    `
 uniform vec4 lamps[8];uniform float numLamps;
 float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 uniform sampler2D colors,detail;
#ifdef TRANSLUCENT
 varying vec2 shoreUV;
#endif
 uniform float fogRange;
 vec4 material(float id){return texture2D(colors,vec2((id+.5)/${paletteWidth}.,.5));}
 // World-space bands span multiple repeats of the detail mask. Keep the
 // field continuous at chunk edges, including negative world positions.
 float grove(vec2 xz){
   vec2 q=abs(fract(vec2(dot(xz,vec2(.042,.019)),dot(xz,vec2(-.026,.067)))+vec2(.17,.43))-.5);
   return smoothstep(.24,.77,q.x+q.y);
 }
 void main(){
 float m=floor(mat+.5),f=(m>=80.&&m<=82.)?2.:floor(side+.5);
 vec2 uv=f<2.?w.zy:(f<4.?w.xz:w.xy);
 // Sample before branching. Texture derivatives remain valid for mip selection
 // across large greedy quads. Grain runs along boards and up tree trunks.
 vec4 swatch=material(m);
 bool boards=swatch.a>.5;
 vec2 sampleUV=boards?uv.yx:uv;
#ifdef TRANSLUCENT
 // Stretch the existing grain across the current. No additional texture lookup.
 if(m==7.)sampleUV=uv.yx*vec2(.86,.49)+uv*vec2(.12,-.06)+vec2(.16,-.105)*time;
#endif
 vec4 tex=texture2D(detail,sampleUV*${pixelsPerBlock / detailSize});
 float pix=tex.r,large=tex.b,cell=rnd(floor(uv));
 vec3 normal=f==0.?vec3(1.,0.,0.):f==1.?vec3(-1.,0.,0.):f==2.?vec3(0.,1.,0.):f==3.?vec3(0.,-1.,0.):f==4.?vec3(0.,0.,1.):vec3(0.,0.,-1.);
 vec3 base=swatch.rgb,col=base;
 float pat=(pix-.5)*.084+(large-.5)*.10+(cell-.5)*.055;
 float alpha=1.,surfaceAO=amb,mineralGlow=0.;
 // Fine features blend into the material color on distant slopes.
 float nearDetail=1.-smoothstep(8.,32.,deep);
#ifdef TRANSLUCENT
   if(m==7.){
     // Depth and the four bank flags are constant across each surface quad.
     float code=f==2.?floor(amb-.1):0.;
     surfaceAO=amb-code;
     float banks=floor(code*.25);
     float depthMix=f==2.?mod(code,4.)/3.:.65;
     vec3 V=normalize(eye-w);
     vec3 N=normal;
     // Use the same grain and leaf channels for broken ripple highlights.
     float detailFade=terrainLOD>.5?1.-smoothstep(18.,40.,deep):1.-smoothstep(26.,54.,deep);
     float ripple=(tex.a-.5)*detailFade;
     float wave=0.;
     if(quality>0.&&f==2.&&detailFade>0.){
       vec2 swell=sin(vec2(w.x*1.65+w.z*.74+time*1.24,w.z*2.58-w.x*.48-time*.96))*detailFade;
       wave=swell.x+swell.y;
       vec2 slope=swell*vec2(.057,.082)+vec2(ripple,(tex.g-.5)*detailFade)*.105;
       slope*=1.+weather.x*.48;
       N=normalize(vec3(slope.x,1.,slope.y));
     }
     float flecks=smoothstep(.62,.86,tex.a+.18*(tex.g-.5));
     float crest=smoothstep(.78,1.78,wave+2.*ripple)*(.18+.82*flecks);
     pat=0.;
     if(immersed>.5 && f==2.){
       // Looking out of the river, the ceiling is lit by the sky. Ignore
       // the depth of the bed below the viewer to avoid rectangular patches.
       float opening=smoothstep(.34,.83,-dot(N,V));
       float transmitted=(.30+.70*light)*(1.-.45*weather.y)*surfaceAO;
       col=mix(vec3(.045,.42,.50),vec3(.69,.95,.91),opening)*transmitted;
       col+=vec3(.21,.42,.40)*transmitted*(crest+flecks*.23*detailFade);
       alpha=.86-.41*opening;
     }else{
       float grazing=1.-clamp(abs(dot(N,V)),0.,1.);
       float fres=grazing*grazing;
       vec3 reflection=reflect(-V,N);
       float facing=dot(reflection,solarDir);
       float dusk=1.-smoothstep(.02,.43,abs(solarDir.y));
       float clear=1.-weather.y*.84;
       vec3 reflectedSky=mix(sky,mix(vec3(.037,.089,.20),vec3(.20,.52,.81),light),clamp(reflection.y,0.,1.));
       reflectedSky+=vec3(.46,.15,.055)*dusk*clear*(.36+.64*smoothstep(.1,.98,facing));
       vec3 shallow=mix(vec3(.037,.18,.24),vec3(.065,.655,.58),light);
       vec3 deepWater=mix(vec3(.016,.065,.15),vec3(.013,.245,.43),light);
       col=mix(mix(shallow,deepWater,depthMix),reflectedSky,.10+.79*fres);
       if(quality>0.){
         // The reflected direction gives both the warm sun and cool moon paths.
         float glint=smoothstep(.947,.999,abs(facing));
         vec3 glow=facing>0.?vec3(1.,.72,.33)*smoothstep(-.12,.16,solarDir.y):
           vec3(.20,.34,.56)*(1.-light);
         col+=glow*glint*glint*clear*(.33+.52*flecks+.25*tex.b);
       }
       col+=vec3(.28,.38,.36)*crest*(.20+.80*light);
       float foam=0.;
       if(f==2.&&banks>0.){
         // Banked faces only merge parallel to their shore. A local edge
         // coordinate cannot wrap onto the opposite bank at MSAA boundaries.
         vec2 q=shoreUV.x<-.5?fract(w.xz):clamp(shoreUV,0.,1.);
         vec4 flags=mod(floor(banks*vec4(1.,.5,.25,.125)),2.);
         vec4 dist=mix(vec4(1.),vec4(1.-q.x,q.x,1.-q.y,q.y),flags);
         float edge=min(min(dist.x,dist.y),min(dist.z,dist.w));
         float width=.105+.11*tex.g+.038*wave;
         float band=1.-smoothstep(width*.45,width+.03,edge);
         float lace=1.-smoothstep(.012,.048,abs(edge-width-.06));
         foam=(band*(.51+.44*pix)+lace*flecks*.55)*(.48+.52*detailFade);
         col=mix(col,vec3(.83,.96,.89),foam*(.35+.65*light));
       }
       alpha=clamp(.43+.30*depthMix+.40*fres+.33*foam+.15*crest,.43,.98);
     }
   }
#else
 // Keep outdoor pixels out of the prop and character branches.
 if(m<=7.||(m>=17.&&m<=19.)||m==27.||m==32.||m==33.||m==54.||m==91.||(m>=80.&&m<=82.)){
   if(m==1.||m==17.||m==2.){
     vec3 soil=mix(vec3(.345,.225,.155),vec3(.64,.45,.29),tex.b);
     soil*=.94+.12*cell;
     if(m==2.||f==3.)col=soil;
     else{
       float blade=clamp(tex.g*1.12-.10,0.,1.);
       vec3 meadow=m==1.?mix(vec3(.215,.425,.185),vec3(.645,.75,.32),blade):
                           mix(vec3(.12,.37,.28),vec3(.41,.69,.50),blade);
       meadow*=.94+.12*cell;
       if(quality>0.){
         float dry=grove(w.xz);
         vec3 warm=m==1.?vec3(1.32,1.01,.78):vec3(1.16,1.06,.93);
         meadow*=mix(vec3(.76,.95,1.16),warm,dry);
       }
       if(f==2.)col=meadow;
       else{
         float edge=.625+.0625*floor(4.*rnd(vec2(floor(uv.x*8.),floor(w.y))));
         float hem=fract(w.y)-edge;
         soil*=1.-.25*(1.-smoothstep(.0,.125,abs(hem)))*nearDetail;
         meadow*=.81+.19*smoothstep(.0,.24,hem);
         col=mix(soil,meadow,step(0.,hem));
       }
     }
     pat*=.42;
   }
   if(m==3.||m==54.){
     float strata=fract((uv.y+floor(uv.x*2.)*.075)*2.4+(large-.5)*.18);
     float fissure=(1.-smoothstep(.025,.12,strata))*nearDetail;
     col=mix(vec3(.35,.385,.44),vec3(.70,.67,.60),large);
     col*=1.-.18*fissure;
     float cavern=1.-smoothstep(.46,.82,amb);
     col=mix(col,col*vec3(.82,.92,1.06),cavern*.48);
     if(quality>0.)col=mix(col,vec3(.50,.36,.25),fissure*smoothstep(.75,.96,cell)*.20);
     pat*=.65;
   }
   if(m==91.||m==5.||m==27.){
     if(f==2.||f==3.){
       vec2 q=abs(fract(uv)-.5);
       float rings=max(q.x,q.y);
       col*=1.+.10*sin(rings*65.)*nearDetail;
       col=mix(col,col*.61,smoothstep(.40,.47,rings));
     }else{
       col*=.68+.70*tex.a;pat*=.45;
       if(quality>0.&&nearDetail>0.){
         // Small lichen flakes pick out recesses in natural bark.
         if(m!=91.){
           float fleck=smoothstep(.73,.86,tex.g+.24*(.5-tex.a));
           col=mix(col,vec3(.49,.59,.32),fleck*nearDetail*.52);
         }
         float seam=1.-smoothstep(.035,.12,fract(uv.x*5.+(large-.5)*.18));
         vec2 knotUV=fract(uv*vec2(1.,.5))-.5;
         float knot=max(abs(knotUV.x)*1.8,abs(knotUV.y));
         col*=1.-nearDetail*(.16*seam+.16*(1.-smoothstep(.035,.16,knot))*step(.76,cell));
       }
     }
   }
   if(m==6.||m==18.){
     vec3 shadeLeaf=m==6.?vec3(.10,.30,.15):vec3(.065,.29,.265);
     vec3 tipLeaf=m==6.?vec3(.55,.735,.23):vec3(.305,.645,.485);
     col=mix(shadeLeaf,tipLeaf,smoothstep(.10,.94,tex.g));
     vec3 leafCell=floor(w-normal*.01);
     float canopy=rnd(leafCell.xz+vec2(leafCell.y*13.7,leafCell.y*3.1));
     col*=.88+.24*canopy;
     if(quality>0.){
       float crown=grove(w.xz);
       vec3 tips=m==6.?vec3(1.29,1.06,.81):vec3(1.05,1.09,1.18);
       col*=mix(vec3(.74,.92,1.04),tips,crown);
       // The blue mask offsets the leaf clusters without another sample.
       float cluster=smoothstep(.54,.84,tex.g+.35*(large-.5));
       col*=1.+nearDetail*(cluster-.42)*.25;
     }
     col+=vec3(.10,.09,.02)*smoothstep(.72,.91,tex.g)*(f==2.?1.:.6);
     pat*=.62;
   }
   if(m==19.){
     col=mix(vec3(.14,.30,.18),vec3(.44,.64,.32),smoothstep(.06,.90,tex.g));
     col*=.92+.16*cell;
     if(quality>0.)col*=mix(vec3(.73,.93,1.08),vec3(1.19,1.04,.82),grove(w.xz));
     pat*=.56;
   }
   if(m==4.){
     float ripple=sin(uv.x*12.+uv.y*6.+(large-.5)*1.4)*nearDetail;
     col=mix(vec3(.66,.54,.34),vec3(.92,.84,.625),.33+.12*ripple+.18*cell+.34*large);
     pat*=.29;
   }
   if(m==32.){
     float vein=abs(fract(uv.x*2.+uv.y*.75+(large-.5)*.15)-.5);
     col=mix(vec3(.38,.66,.76),vec3(.83,.95,.98),1.-smoothstep(.025,.12,vein));
     col*=.89+.19*large;pat*=.28;
   }
   if(m==33.){
     col=mix(vec3(.23,.24,.29),vec3(.47,.46,.49),large);
     col=mix(col,vec3(.52,.39,.30),smoothstep(.78,.96,cell)*.28);pat*=.64;
   }
   if(m==80.){
     float tip=smoothstep(.0,.44,floor(fract(w.y)*16.)/16.);
     col=mix(vec3(.13,.31,.105),vec3(.59,.765,.24),tip);
     if(quality>0.)col*=mix(vec3(.76,.95,1.16),vec3(1.32,1.01,.78),grove(w.xz));
     float rib=1.-step(.32,abs(side-2.));
     col*=.73+.31*tex.g+.14*step(2.,side)+.20*rib*nearDetail;pat*=.28;
   }
   if(m==81.||m==82.){
     vec3 flowerBase=base;
     float variant=rnd(floor(w.xz));
     if(m==81.)flowerBase=mix(flowerBase,variant>.5?vec3(.98,.24,.17):vec3(1.,.79,.38),.82);
     else flowerBase=mix(flowerBase,variant>.5?vec3(.65,.47,.95):vec3(.50,.94,.81),.76);
     float edge=abs(side-2.);
     col=mix(vec3(1.,.63,.12),flowerBase,step(.50,edge));
     col*=.84+.29*pix+.19*step(1.48,edge);
     pat*=.24;
   }
 }else{
   if(boards||m==15.||m==55.||(m>=57.&&m<=64.)||(m>=77.&&m<=79.)){
     if(fract(uv.y*3.)<.08||fract(uv.x+floor(uv.y*3.)*.37)<.035)col*=1.-.36*nearDetail;
     if(m==12.&&f==2.&&min(fract(uv.x*3.),fract(uv.y*3.))<.12)col*=.59;
     if(m==15.&&f!=2.&&fract(w.y)>.46&&fract(w.y)<.61)col*=.5;
   }
   // Handcrafted stations share the original palette but have distinct grain,
   // fine seams and hardware highlights, with no texture downloads.
   if(boards){
     // Reuse the existing palette and shared world-space noise for all timber.
     vec2 plankUV=uv*vec2(1.,3.);
     float row=floor(plankUV.y);
     float grain=tex.a-.5;
     float board=rnd(vec2(floor(plankUV.x+row*.37),row));
     col*=.88+.19*board+.34*grain;
     col*=mix(.73,1.,smoothstep(.015,.075,fract(plankUV.y)));
     if(m==12.&&f==2.&&fract(uv.x*4.)<.035)col*=.74;
     if(m==83.&&f==5.&&abs(fract(uv.x*2.)-.5)<.025)col*=.70;
     if(m==84.&&f!=2.&&fract(uv.x*4.)<.04)col*=.78;
   }
   if(m==35.||m==73.){float glint=max(0.,sin(uv.y*43.+uv.x*17.));col*=.87+.20*glint;pat*=.30;}
   // Mineral veins: coherent patches rather than isolated random pixels.
   if(m==9.||m==10.||m==11.||m==34.){
     vec2 oreUV=uv*4.;vec2 oreCell=floor(oreUV);vec2 q=abs(fract(oreUV)-.5);
     float oreSeed=rnd(oreCell+vec2(m*.23,m*.61));
     float edge=m==11.?q.x+q.y*.66:max(q.x,q.y);
     float mask=step(.59,oreSeed)*(1.-smoothstep(.23,.39,edge));
     vec3 mineral=m==9.?vec3(.12,.15,.17):m==10.?vec3(.81,.43,.21):m==34.?vec3(.68,.65,.57):vec3(.62,.35,.94);
     float facet=fract((fract(oreUV.x)+fract(oreUV.y))*2.);
     mineral*=.80+.35*facet;
     if(quality>0.){
       float glint=step(.73,facet)*step(.58,pix);
       if(m==10.)mineral=mix(mineral,vec3(.94,.66,.38),glint*.48);
       if(m==34.)mineral=mix(mineral,vec3(.86,.85,.78),glint*.50);
       if(m==11.)mineral=mix(mineral,vec3(.87,.69,1.),glint*.70);
     }
     if(m==11.)mineralGlow=mask*(.65+.35*facet);
     col=mix(material(3.).rgb*(.90+.14*large),mineral,mask);pat*=.60;
   }
   if(m==14.&&f==4.&&fract(w.x)>.18&&fract(w.x)<.82&&fract(w.y)>.25&&fract(w.y)<.6)col*=.32;
   if(m==20.||m==26.){if(fract(uv.y*2.)<.08||fract(uv.x+floor(uv.y*2.)*.5)<.05)col*=.65;}
   if(m==31.){vec2 tile=abs(fract(uv)-.5);float ring=abs(tile.x+tile.y-.29);col=mix(base,vec3(.84,.62,.29),1.-smoothstep(.022,.045,ring));}
   if(m==28.||m==29.||m==30.){
     vec2 t=abs(fract(uv)-.5);float diamond=t.x+t.y;
     vec3 gem=m==28.?vec3(.32,.67,.66):vec3(.27,.97,.82);
     col=mix(vec3(.22,.30,.31),gem,1.-smoothstep(.30,.34,diamond));
     if(abs(diamond-.42)<.028)col=vec3(.93,.72,.34);
     col+=gem*max(0.,.25-diamond)*2.;
   }

   if(m>=38.&&m<=40.&&f==2.){float row=step(.48,fract(w.x*4.));col=mix(material(38.).rgb,base*1.17,row);}
   if(m==46.&&f==2.)col=fract(w.z)>.68?vec3(.91,.84,.65):vec3(.59,.28,.23);
   if(m==36.){
     float spots=smoothstep(.64,.88,rnd(floor(uv*7.)));
     col=mix(vec3(.12,.32,.27),vec3(.38,.82,.59),smoothstep(.18,.83,large));
     col=mix(col,vec3(.69,.98,.80),spots*.70);
     mineralGlow=.36+.64*spots;pat*=.28;
   }
   if(m==48.||m==66.||m==69.||m==70.||m==71.||m==72.||m==74.){
     if(fract(uv.y*3.)<.07 || fract(uv.x*2.+floor(uv.y*3.)*.5)<.045)col*=.7;
   }
   // Architectural finishes remain on the existing greedy terrain mesh.
   // Clay roof tiles use alternating rows, rounded highlights and a shadow lip.
   if(m==65.){
     vec2 tileUV=uv*vec2(3.,4.);
     float row=floor(tileUV.y), tileX=fract(tileUV.x+row*.5), tileY=fract(tileUV.y);
     float edge=min(tileX,1.-tileX);
     float ridge=sin(tileX*3.14159265);
     float lip=smoothstep(.02,.10,tileY);
     col*=.77+.29*ridge+.07*rnd(vec2(floor(tileUV.x+row*.5),row));
     col*=mix(.66,1.,lip)*mix(.77,1.,smoothstep(.018,.07,edge));
     col+=vec3(.075,.035,.014)*smoothstep(.80,.96,tileY);
     col*=.94+.12*large;
     pat*=.58;
   }
   if(m==66.){
     vec2 brickUV=uv*vec2(2.,4.);
     float row=floor(brickUV.y), bx=fract(brickUV.x+.5*row), by=fract(brickUV.y);
     float mortar=min(min(bx,1.-bx),min(by,1.-by));
     vec3 brick=base*(.86+.19*rnd(vec2(floor(brickUV.x+.5*row),row)));
     brick*=.86+.14*smoothstep(.03,.12,mortar);
     col=mix(vec3(.49,.42,.34),brick,smoothstep(.035,.075,mortar));
     pat*=.65;
   }
   if(m==75.){
     col*=.94+.10*large;
     if(quality>0.)col*=.985+.015*sin(uv.x*10.+sin(uv.y*5.));
     pat*=.25;
   }
   // Shared fabric treatment for cushions, blankets and carpets, using existing
   // materials rather than separate textures for each piece of furniture.
   if(m==87.||m==88.||m==115.||m==123.){
     float stitch=step(.5,fract(uv.x*12.))*step(.5,fract(uv.y*12.));
     col*=.90+.12*large+.035*stitch;
     if(m==88.&&f==2.){
       vec2 q=abs(fract(uv*2.)-.5);
       float border=abs(max(q.x,q.y)-.41);
       col=mix(col,col*.70,1.-smoothstep(.015,.055,border));
     }
     pat*=.35;
   }
   if(m==48.||m==20.){
     vec2 masonry=uv*vec2(2.,3.);
     float row=floor(masonry.y);
     vec2 tile=fract(masonry+vec2(row*.5,0.));
     float edge=min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y));
     vec3 stone=base*(.83+.29*rnd(vec2(floor(masonry.x+row*.5),row)));
     col=mix(vec3(.36,.37,.35),stone,smoothstep(.025,.072,edge));
     pat*=.48;
   }
   if(m>=57.&&m<=64.){
     col*=.91+.16*large;
     pat*=.44;
   }
   if(m==76.){
     col=mix(col*.72,col*1.20,smoothstep(.22,.85,large));
     pat*=.22;
   }
   if(m==74.&&f==2.){
     vec2 tile=fract(uv*2.);
     float edge=min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y));
     col=base*(.89+.16*rnd(floor(uv*2.)));
     col*=mix(.62,1.,smoothstep(.018,.08,edge));
     col*=.94+.09*large;
     pat*=.50;
   }
   if(m==73.){if(fract(uv.x*5.)<.05)col*=.7;pat*=.7;}
   if(m==67.){col=mix(col,vec3(1.,.82,.43),.36);pat*=.3;}
   if(m==77.){if(fract(w.y*3.)<.13)col*=.52;else if(rnd(floor(uv*7.))>.42)col=mix(col,vec3(.61,.42,.25),.5);}
   // Character accents use the same palette as the world.
   if(m>=105.&&m<=139.){
      float fleck=pix;
      pat=(fleck-.5)*.11;
      if(m==105.||m==107.||m==109.)col*=fleck>.71?.82:1.06;
      if(m==111.){pat*=.33;col+=vec3(.045,.23,.19)*(0.4+0.6*sin(time*2.2+uv.x*4.));}
      if(m==110.){pat=0.;col*=1.26;}
      if(m==114.){col*=rnd(floor(uv*5.))>.5?1.14:.91;}
      // Subtle tiny flecks and cow-hide irregular shapes, all procedural.
      if(m==115.||m==123.){col*=.94+.09*rnd(floor(uv*7.));pat*=.75;}
      if(m==118.||m==119.){pat*=.38;col*=.97+.045*rnd(floor(uv*6.));}
      if(m==120.||m==121.){pat*=.55;col*=.91+.11*rnd(floor(uv*4.));}
      if(m==116.||m==117.||m==122.)pat*=.4;
      if(m==137.)col*=.85+.16*fleck;
      if(m==138.)col*=.91+.08*fleck;
      if(m==139.){pat=0.;col*=1.4;}
   }
 }

#endif
 if(m==16.||m==56.){
   // Same transparent material for windows, doors and standalone glass.
   float border=min(min(fract(uv.x),1.-fract(uv.x)),min(fract(uv.y),1.-fract(uv.y)));
   float grazing=1.-clamp(abs(dot(normalize(eye-w),normal)),0.,1.);
   alpha=.20+.18*grazing;
   col=mix(base,sky,.24+.25*grazing);
   if(border<.045){alpha=max(alpha,.62);col*=1.10;}
   if(quality>0.){
     float streak=abs(fract(uv.x*.9+uv.y*.55)-.5);
     col=mix(col,vec3(.86,.95,.96),.22*(1.-smoothstep(.02,.065,streak)));
   }
   pat*=.15;
 }
 col+=pat;
 // Broad skylight and warm directional sun; existing baked roof AO
 // suppresses direct sunlight in interiors without a shadow-map pass.
 float sunHeight=max(0.,solarDir.y);
 float daylight=smoothstep(-.10,.30,solarDir.y);
 float golden=1.-smoothstep(.08,.50,sunHeight);
 float shade=f==2.?1.0:(f==3.?.61:.80);
 vec3 nightSky=vec3(.20,.27,.43);
 vec3 daySky=mix(vec3(.66,.65,.77),vec3(.75,.835,.945),daylight);
 vec3 lighting=mix(nightSky,daySky,light)*shade*surfaceAO*(1.-weather.y*.23);
 lighting+=vec3(.24,.28,.34)*weather.z*surfaceAO;
 float direct=max(0.,dot(normal,solarDir))*smoothstep(0.,.22,sunHeight)*(.45+.55*sunHeight);
 float exposure=smoothstep(.48,.92,surfaceAO);
 vec3 sunColor=mix(vec3(.39,.32,.205),vec3(.62,.285,.10),golden);
 lighting+=sunColor*direct*exposure*(1.-weather.y*.78);
 // Blue sky fill in shade, warm light through sun-facing foliage.
 lighting+=vec3(.025,.066,.12)*light*(1.-exposure)*surfaceAO;
 if(m==6.||m==18.||m==80.)lighting+=vec3(.29,.21,.05)*max(0.,-dot(normal,solarDir))*daylight*(1.-weather.y);
 // Accumulate colored point lights in the existing bounded eight-light loop.
 if(numLamps>0.){
   vec3 torch=vec3(0.);
   for(int i=0;i<8;i++){
     if(float(i)<numLamps){
       vec3 toLamp=lamps[i].xyz-w;
       float d2=dot(toLamp,toLamp);
       if(d2<64.){
         float dist=sqrt(d2);
         float falloff=max(0.,1.-dist/8.);
         float facing=.35+.65*max(0.,dot(normal,toLamp/max(dist,.01)));
         float kind=floor(lamps[i].w*.5);
         float flicker=lamps[i].w-kind*2.;
         vec3 lampColor=kind<.5?vec3(1.28,.83,.43):
           kind<1.5?vec3(.42,1.08,1.04):
           kind<2.5?vec3(1.15,.94,.63):vec3(1.32,.52,.19);
         torch+=falloff*falloff*facing*flicker*lampColor;
       }
     }
   }
   lighting+=min(torch,vec3(1.55,1.35,1.25));
 }
#ifdef TRANSLUCENT
 // The water color already includes the sky.
 if(m==7.)lighting=mix(lighting,vec3(.85,1.,1.06),.55*surfaceAO);
 col*=lighting;
#else
 vec3 emission=vec3(0.);
 if(m==25.||m==13.||m==67.||m==136.||(m>=93.&&m<=96.)){
   lighting=max(lighting,vec3(1.05,.92,.66));
   emission=vec3(.095,.045,.009);
 }
 if(m==29.||m==30.||m==111.){
   lighting=max(lighting,vec3(.80,1.08,1.02));
   emission=vec3(.018,.12,.095);
 }
 if(m==110.)lighting=max(lighting,vec3(1.12,1.02,.80));
 col=col*lighting+emission;
 if(m==11.)col+=vec3(.20,.085,.38)*mineralGlow*(1.-.48*light);
 if(m==36.)col+=vec3(.035,.24,.13)*mineralGlow*(1.-.38*light);
#endif
 // Gentle highlight rolloff, keeping normal daylight and material detail.
 col=max(col,vec3(0.));
 col=col/(1.+max(col-vec3(.86),vec3(0.))*.55);
 // Use radial distance so rotating the camera doesn't move the haze.
 float radius=length(w-eye);
 float horizon=1.-clamp(abs(w.y-eye.y)*2./max(radius,.01),0.,1.);
 col+=.012*horizon*vec3(.88,.72,.47)*light;
 if(immersed>.5){
   if(m!=7.&&quality>0.&&light>.1&&waterDepth<8.&&deep<20.){
     vec2 ray=w.xz+w.y*vec2(.45,.28);
     vec2 paths=sin(vec2(ray.x*3.8+ray.y*1.6+time*.84,ray.y*4.1-ray.x*1.3-time*.64));
     float bend=quality>1.?sin(ray.x*1.7+ray.y*2.2+time*.55):0.;
     float line=abs(.86*paths.x+.61*paths.y+.64*bend+(tex.b-.5)*.30);
     float caustic=(1.-smoothstep(.018,.24,line))*(f==2.?1.:.34);
     col+=vec3(.12,.24,.19)*caustic*light*surfaceAO*(1.-smoothstep(1.,8.,waterDepth))*(1.-smoothstep(8.,20.,deep));
   }
   float absorption=smoothstep(0.,9.,waterDepth+.32*deep);
   col*=mix(vec3(.82,.97,1.),vec3(.26,.75,.92),absorption);
   col=mix(col,sky,.15+.26*absorption);
 }
 float reach=fogRange*(1.-mist*.16-weather.w*.25);
 float fog=immersed>.5?smoothstep(1.5,mix(24.,13.,smoothstep(0.,12.,waterDepth)),deep):
   smoothstep(reach*.155,reach*1.09,radius);
 vec3 haze=mix(sky,vec3(.56,.74,.90),.23*daylight*(1.-weather.y)*(1.-immersed));
 gl_FragColor=vec4(mix(col,haze,fog*.94),alpha);}`;
  const skyV =
    'attribute vec2 point;varying vec2 uv;void main(){uv=point;gl_Position=vec4(point,1.,1.);}';
  const skyF =
    `precision highp float;varying vec2 uv;` +
    common +
    `
 float noise2(vec2 p){return fract(sin(dot(p,vec2(11.27,71.81)))*4375.53);}
 void main(){
 if(immersed>.5){gl_FragColor=vec4(sky,1.);return;}
 vec3 d=normalize(F+R*uv.x/proj.x+U*uv.y/proj.y);vec3 c=mix(sky,mix(vec3(.024,.042,.112),vec3(.235,.545,.845),light),smoothstep(0.,.76,d.y));
 vec3 sun=solarDir;float sunD=length(d-sun);c+=vec3(.50,.32,.14)*exp(-sunD*9.)*light*(1.-weather.y*.85);
 if(max(abs(dot(d-sun,normalize(cross(sun,vec3(0.,1.,0.))))),abs(dot(d-sun,normalize(cross(sun,cross(sun,vec3(0.,1.,0.)))))))<.049&&dot(d,sun)>.96)c=mix(vec3(1.,.9,.64),c,weather.y);
 float twilight=(1.-smoothstep(.04,.42,abs(sun.y)))*exp(-abs(d.y)*5.);
 c+=vec3(.34,.112,.032)*twilight*(.64+.52*max(0.,dot(d,sun)));
 float moonDist=distance(d,-sun);
 if(sun.y<0.){
   c+=vec3(.05,.07,.12)*exp(-moonDist*15.);
   if(moonDist<.039){float crater=noise2(floor(d.xz*440.));c=mix(vec3(.65,.72,.84),vec3(.91,.94,1.),crater);}
 }
 if(light<.46&&d.y>.07){
   vec2 stars=floor(d.xz*360./(d.y+.4));
   float star=noise2(stars);
   if(star>.997)c+=vec3(.68,.79,1.)*smoothstep(.997,1.,star)*(1.-smoothstep(.04,.46,light))*(1.-weather.y);
 }
 if(d.y>.055&&(quality>0.||weather.y>.25)){
   vec2 p=d.xz/(d.y+.025)*3.2+vec2(time*.008,0.);
   vec2 k=floor(p*vec2(1.5,3.))/vec2(1.5,3.);
   float n=sin(k.x*.46)+sin(k.y*.99)+sin(k.x*.81+k.y*.3);
   float clouds=smoothstep(1.48-weather.y*1.6,2.02-weather.y*1.4,n)*smoothstep(.055,.30,d.y);
   vec3 cloudColor=mix(mix(vec3(.105,.15,.24),vec3(.94,.91,.84),light),vec3(.27,.32,.40)*(.35+.65*light),weather.y);
   // Shade the stepped cloud base with the density we already computed.
   cloudColor*=mix(vec3(.71,.80,.93),vec3(1.07,1.04,1.),smoothstep(1.36,2.43,n+weather.y));
   cloudColor+=vec3(.42,.17,.04)*twilight*(1.-weather.y);
   c=mix(c,cloudColor,clouds*.81);
   if(quality>1.){
     float highCloud=sin(p.x*.23+p.y*.55)+sin(p.y*.61-p.x*.14);
     c=mix(c,cloudColor,smoothstep(1.62,1.96,highCloud)*smoothstep(.30,.70,d.y)*.20);
   }
 }
 // Two stepped skylines, fixed to the world. Only shade the horizon band.
 if(d.y<.19 && d.y>-.34){
   float az=floor(atan(d.z,d.x)*81.48733)*.012271846;
   float slope=sin(az*7.+.5),crag=sin(az*19.),rock=sin(az*43.+.7);
   float ridge=floor((.104+.041*slope+.026*crag+.012*rock)*96.)/96.;
   float foothill=floor((.041-.018*slope+.017*crag-.008*rock)*96.)/96.;
   float haze=smoothstep(-.34,.01,d.y)*(1.-weather.y*.55);
   vec3 stone=mix(vec3(.045,.071,.15),vec3(.34,.51,.68),light);
   stone+=vec3(.21,.12,.10)*twilight;
   if(d.y<ridge)c=mix(c,stone,.34*haze);
   if(d.y<foothill)c=mix(c,stone*vec3(.66,.82,.87),.30*haze);
 }
 if(beacon>.0 && d.y>.03){float band=exp(-abs(d.y-(.34+.12*sin(atan(d.z,d.x)*3.+time*.07)))*10.);c+=vec3(.085,.44,.34)*band*beacon;}
 c=mix(c,sky,weather.y*.36)+vec3(.20,.24,.31)*weather.z;
 gl_FragColor=vec4(c,1.);}`;
  const lineV =
    'attribute vec3 pos;' +
    common +
    'void main(){vec3 d=pos-eye;float z=dot(d,F);gl_Position=vec4(dot(d,R)*proj.x,dot(d,U)*proj.y,1.0005*z-.122,z);}';
  const guideV = 'attribute vec4 pos;varying lowp vec3 tint;' + common + `
    void main(){
      vec3 d=pos.xyz-eye;
      float z=dot(d,F);
      tint=pos.w<0.?vec3(1.,.21,.16):pos.w>0.?vec3(.22,1.,.76):vec3(1.,.91,.53);
      gl_Position=vec4(dot(d,R)*proj.x,dot(d,U)*proj.y,1.0005*z-.12,z);
    }`;
  const lineF = 'precision mediump float;varying lowp vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}';
  const rainF = 'precision mediump float;uniform vec4 weather;uniform float light;void main(){gl_FragColor=vec4(.58,.72,.83,(.12+.24*light)*weather.x);}';
  function makeProgram(gl, vs, fs) {
    function comp(src, type) {
      let sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      return sh;
    }
    const prog = gl.createProgram();
    const v = comp(vs, gl.VERTEX_SHADER),
      f = comp(fs, gl.FRAGMENT_SHADER);
    gl.attachShader(prog, v);
    gl.attachShader(prog, f);
    gl.linkProgram(prog);
    gl.deleteShader(v);
    gl.deleteShader(f);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    const a = {},
      u = {};
    for (const n of ['pos', 'id', 'face', 'ao', 'point']) a[n] = gl.getAttribLocation(prog, n);
    for (const n of [
      'eye',
      'R',
      'U',
      'F',
      'proj',
      'time',
      'day',
      'light',
      'sky',
      'quality',
      'mist', 'immersed', 'waterDepth', 'fogRange',
      'beacon',
      'lamps',
      'numLamps', 'solarDir', 'terrainLOD', 'weather',
    ])
      u[n] = gl.getUniformLocation(prog, n === 'lamps' ? 'lamps[0]' : n);
    return { prog, a, u };
  }
  // Cosmetic weather is deterministic from the existing world seed and elapsed
  // time. Smoothly blend between weather cells; no save-format migration.
  function weatherAt(g,settings) {
    if(settings.weatherEffects===false)return [0,0,0,0];
    const time=Number.isFinite(g.elapsed)?Math.max(0,g.elapsed):0,seed=g.seed||0;
    const period=150,index=Math.floor(time/period),f=time/period-index;
    const smooth=f*f*(3-2*f);
    const sample=i=>{
      const r=Voxel.hash(i,17,seed^3981);
      return r<.49?[0,.08]:r<.72?[0,.58]:r<.91?[.68,.88]:[1,1];
    };
    const a=sample(index),b=sample(index+1);
    let rain=a[0]+(b[0]-a[0])*smooth,cloud=a[1]+(b[1]-a[1])*smooth;
    // Arid regions have less rain; swamp and mist forests have denser haze.
    if(g.region==='Planícies de Cinza')rain*=.45;
    let haze=Math.min(1,rain*.62+cloud*.21+(g.misty?.18:0)+(g.region==='Pântano Luminescente'?.24:0));
    let flash=0;
    if(settings.motion!==false&&rain>.82){
      const cycle=Math.floor(time/19),phase=time-cycle*19;
      const center=4+Voxel.hash(cycle,71,seed^3982)*10;
      flash=Math.max(0,1-Math.abs(phase-center)/.65)*.42;
    }
    return [rain,cloud,flash,haze];
  }
  // Cache roof height per loaded chunk/revision. Edits mutate voxel arrays,
  // so a changed revision invalidates the corresponding cached columns.
  function rainRoof(g,x,z,cache) {
    const k=Voxel.key(x>>4,z>>4),chunk=g.chunks?.get(k);
    if(!chunk||!cache){
      for(let y=Voxel.H-1;y>=0;y--)if(Voxel.blocks[g.get(x,y,z)]?.solid)return y;
      return -1;
    }
    const rev=g.revs?.get(k)||0;
    let entry=cache.get(chunk);
    if(!entry||entry.rev!==rev){
      entry={rev,heights:new Int16Array(256).fill(-2)};
      cache.set(chunk,entry);
    }
    const i=(z&15)*16+(x&15);
    let roof=entry.heights[i];
    if(roof===-2){
      roof=-1;
      for(let y=Voxel.H-1;y>=0;y--)if(Voxel.blocks[chunk.a[y*256+i]]?.solid){roof=y;break;}
      entry.heights[i]=roof;
    }
    return roof;
  }
  function rainVertices(g,eye,quality,weather,out,roofCache) {
    if(weather[0]<.07)return 0;
    const x0=Math.floor(eye[0]),y0=Math.floor(eye[1]),z0=Math.floor(eye[2]);
    // Do not draw rain around a sheltered camera or in an unloaded region.
    if(g.get(x0,y0,z0,true)<0)return 0;
    if(rainRoof(g,x0,z0,roofCache)>y0)return 0;
    const count=Math.floor(([32,72,120][quality]||32)*weather[0]);
    const t=g.elapsed||0,seed=g.seed||0,fract=v=>v-Math.floor(v);
    const ax=Math.floor(eye[0]/4)*4,az=Math.floor(eye[2]/4)*4;
    let n=0;
    for(let i=0;i<count;i++){
      const x=ax+(Voxel.hash(i,13,seed^21)-.5)*18;
      const z=az+(Voxel.hash(i,29,seed^23)-.5)*18;
      const y=eye[1]-3+fract(Voxel.hash(i,47,seed^25)-t*(.85+.22*weather[0]))*11;
      const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
      if(g.get(ix,iy,iz,true)!==0||g.get(Math.floor(x+.10),Math.floor(y+.64),iz,true)!==0)continue;
      if(rainRoof(g,ix,iz,roofCache)>iy)continue;
      out[n++]=x;out[n++]=y;out[n++]=z;
      out[n++]=x+.10;out[n++]=y+.64;out[n++]=z;
    }
    return n;
  }
  function solarVector(day) {
    const angle=(day-.25)*6.283185, x=Math.cos(angle)*.72, y=Math.sin(angle), z=-.55;
    const length=Math.hypot(x,y,z);
    return [x/length,y/length,z/length];
  }
  function packLamps(lamps,time,out) {
    for(let i=0;i<lamps.length;i++){
      const v=lamps[i], j=i*4;
      out[j]=v[0];out[j+1]=v[1];out[j+2]=v[2];
      // Two-unit bands carry light type without extra uniforms/attributes.
      const kind=v.block===29||v.block===30?1:v.block===13||v.block===67?2:v.block===136?3:0;
      const phase=time*5+v[0]*1.3+v[2]*.7;
      const flicker=kind===1?1:kind===2?.99+.01*Math.sin(phase):kind===3?.93+.07*Math.sin(phase):.97+.03*Math.sin(phase);
      out[j+3]=kind*2+flicker;
    }
    return out.subarray(0,lamps.length*4);
  }
  // Scalar emission avoids allocating arrays for every vertex of every cuboid.
  function box(buf, x, y, z, sx, sy, sz, id) {
    const X=x+sx,Y=y+sy,Z=z+sz;
    buf.push(
      X,y,z,id,0,1, X,y,Z,id,0,1, X,Y,Z,id,0,1,
      X,y,z,id,0,1, X,Y,Z,id,0,1, X,Y,z,id,0,1,
      x,y,z,id,1,1, x,y,Z,id,1,1, x,Y,Z,id,1,1,
      x,y,z,id,1,1, x,Y,Z,id,1,1, x,Y,z,id,1,1,
      x,Y,z,id,2,1, X,Y,z,id,2,1, X,Y,Z,id,2,1,
      x,Y,z,id,2,1, X,Y,Z,id,2,1, x,Y,Z,id,2,1,
      x,y,z,id,3,1, X,y,z,id,3,1, X,y,Z,id,3,1,
      x,y,z,id,3,1, X,y,Z,id,3,1, x,y,Z,id,3,1,
      x,y,Z,id,4,1, X,y,Z,id,4,1, X,Y,Z,id,4,1,
      x,y,Z,id,4,1, X,Y,Z,id,4,1, x,Y,Z,id,4,1,
      x,y,z,id,5,1, X,y,z,id,5,1, X,Y,z,id,5,1,
      x,y,z,id,5,1, X,Y,z,id,5,1, x,Y,z,id,5,1);
  }
  // A conservative sphere includes the tallest boss, animation and all limbs.
  function entityVisible(x,y,z,eye,r,u,f,px,py,radius=7) {
    const dx=x-eye[0],dy=y-eye[1],dz=z-eye[2];
    const depth=dx*f[0]+dy*f[1]+dz*f[2];
    if(depth < -radius)return false;
    const horizontal=dx*r[0]+dy*r[1]+dz*r[2];
    const vertical=dx*u[0]+dy*u[1]+dz*u[2];
    return Math.abs(horizontal*px)<=depth+radius*Math.hypot(1,px) &&
      Math.abs(vertical*py)<=depth+radius*Math.hypot(1,py);
  }
  // Only an opt-in visual LOD can omit tiny decorative cuboids. Never touch
  // nearby creatures, bosses, hurt/attacking actors or gameplay state.
  function mobDetailDistance(m,eye,quality,enabled) {
    if (!enabled || m.kind==='Guardião Prisma' || m.hurt>0 || m.wind>0 || m.attack>0 || m.dying>0)
      return 0;
    const d2=(m.x-eye[0])**2+(m.y-eye[1])**2+(m.z-eye[2])**2;
    const threshold=[18,25,34][quality]||34;
    return d2>=threshold**2 ? 1 : 0;
  }
  function cameraWaterDepth(g,eye) {
    const x=Math.floor(eye[0]),z=Math.floor(eye[2]),y=Math.floor(eye[1]);
    let top=y;
    while(top<y+13&&top<Voxel.H&&g.get(x,top,z)===7)top++;
    return Math.max(0,Math.min(12,top-.1-eye[1]));
  }
  function tint(g,underwater,depth=0) {
    const sun = Math.sin((g.time - 0.25) * Math.PI * 2),
      l = Voxel.clip((sun + 0.4) / 0.76, 0, 1),
      warm = Math.max(0,1-Math.abs(sun)*2.5),
      dusk = warm*warm;
    return {
      l,
      c: underwater ? [.025+.03*l,.12+.27*l-.005*depth,.21+.29*l-.006*depth] : [.115+.56*l+dusk*.23,.165+.65*l-dusk*.055,.285+.63*l-dusk*.18],
    };
  }
  function chunkVisible(cx, cz, h, eye, r, u, f, px, py, base = 0, bounds = null) {
    // Legacy workers and oversized batches still get conservative whole-chunk bounds.
    const x = (bounds ? bounds[0] : cx*16+8) - eye[0];
    const y = (bounds ? bounds[1] : base+h*.5) - eye[1];
    const z = (bounds ? bounds[2] : cz*16+8) - eye[2];
    const ex = bounds ? bounds[3] : 9, ey = bounds ? bounds[4] : h*.5+2, ez = bounds ? bounds[5] : 9;
    function outside(a, b, c) {
      return a*x + b*y + c*z + ex*Math.abs(a) + ey*Math.abs(b) + ez*Math.abs(c) < -0.01;
    }
    if (outside(f[0], f[1], f[2])) return false;
    for (const sign of [-1, 1]) {
      if (outside(f[0]+sign*px*r[0], f[1]+sign*px*r[1], f[2]+sign*px*r[2])) return false;
      if (outside(f[0]+sign*py*u[0], f[1]+sign*py*u[1], f[2]+sign*py*u[2])) return false;
    }
    return true;
  }
  // The guide is deliberately simpler than the textured model. Draw the
  // envelope of each half, or the two steps, without outlining every hinge.
  function buildGuide(hit, preview, textured) {
    const lines=[], faces=[];
    function frame(x,y,z,w,h,d,state) {
      const lo=[x-.004,y-.004,z-.004], hi=[x+w+.004,y+h+.004,z+d+.004];
      function vertex(bits) {
        lines.push(bits&1?hi[0]:lo[0],bits&2?hi[1]:lo[1],bits&4?hi[2]:lo[2],state);
      }
      for(let axis=1;axis<=4;axis*=2) for(let i=0;i<8;i++){
        if(i&axis)continue;
        vertex(i);vertex(i|axis);
      }
      if(state<0){vertex(0);vertex(7);vertex(1);vertex(6);vertex(2);vertex(5);vertex(3);vertex(4);}
    }
    function piece(id,[x,y,z],state){
      const parts=Voxel.shapeParts(id) || [[0,0,0,1,1,1]];
      const stairs=(id>=49&&id<=52)||(id>=69&&id<=72);
      let x0=1,y0=1,z0=1,x1=0,y1=0,z1=0;
      for(const [u,v,t,w,h,d,material] of parts){
        if(state>0 && textured) box(faces,x+u,y+v,z+t,w,h,d,material??id);
        if(stairs){
          if(h>.4)frame(x+u,y+v,z+t,w,h,d,state);
        }else{
          x0=Math.min(x0,u);y0=Math.min(y0,v);z0=Math.min(z0,t);
          x1=Math.max(x1,u+w);y1=Math.max(y1,v+h);z1=Math.max(z1,t+d);
        }
      }
      if(!stairs)frame(x+x0,y+y0,z+z0,x1-x0,y1-y0,z1-z0,state);
    }
    piece(hit.b,hit.p,0);
    if(preview){
      const {pos,b,partnerB,partnerPos,valid}=preview, state=valid?1:-1;
      piece(b,pos,state);
      if(partnerPos)piece(partnerB,partnerPos,state);
      else if(Voxel.doorLower(b))piece(b+40,[pos[0],pos[1]+1,pos[2]],state);
    }
    return {lines:new Float32Array(lines),faces:new Float32Array(faces)};
  }
  // Project a complete target box onto an axis-aligned opaque rectangle.
  // Each edge inequality is linear in depth, so its worst case is at
  // one of the two depth extrema. Partial coverage must always draw.
  function covered(box,planes,eye){
    if(!box)return false;
    for(let j=0;j<planes.length;j++){
      const p=planes[j],a=p.axis,u=p.u,v=p.v;
      const depth=(box[a]-eye[a])*p.sign;
      const near=depth-box[a+3],far=depth+box[a+3];
      if(near<=p.dist+.04)continue;
      const x=box[u]-eye[u],y=box[v]-eye[v];
      if(x-box[u+3]<=p.l*(p.l>0?far:near)||x+box[u+3]>=p.r*(p.r>0?near:far))continue;
      if(y-box[v+3]<=p.b*(p.b>0?far:near)||y+box[v+3]>=p.t*(p.t>0?near:far))continue;
      return true;
    }
    return false;
  }
  class GLRender {
    constructor(canvas, gl) {
      this.canvas = canvas;
      this.gl = gl;
      this.p = makeProgram(gl, vs, fs);
      // Compile the existing transparency pass without the opaque material
      // branches. Both programs sample the same two persistent texture units.
      const translucent = '#define TRANSLUCENT\n';
      this.alphaP = makeProgram(gl, translucent+vs, translucent+fs);
      gl.useProgram(this.alphaP.prog);
      gl.uniform1i(gl.getUniformLocation(this.alphaP.prog,'colors'),0);
      gl.uniform1i(gl.getUniformLocation(this.alphaP.prog,'detail'),1);
      this.materials = uploadMaterials(gl, this.p.prog);
      this.textureBytes = this.materials.bytes;
      this.skyP = makeProgram(gl, skyV, skyF);
      this.line = makeProgram(gl, guideV, lineF);
      this.rainP = makeProgram(gl,lineV,rainF);
      this.rainStaging = new Float32Array(120*6);
      this.rainRoofCache = new WeakMap();
      this.meshes = new Map();
      this.meshFormat = 'quad16-shore';
      this.quadIndices = null;
      this.indexBytes = 0;
      this.visibilityHits=0;
      this.visible = [];
      this.activeAttributes = new Set();
      this.meshBytes=0;
      this.meshUploads=0;
      this.meshUploadedBytes=0;
      this.bg = this.buffer(new Float32Array([-1, -1, 3, -1, -1, 3]));
      this.entities = gl.createBuffer();
      this.entityVertices = [];
      this.entityStaging = new Float32Array(0);
      this.lampStaging = new Float32Array(32);
      this.outline = gl.createBuffer();
      this.ghost = gl.createBuffer();
      this.rainBuffer = gl.createBuffer();
      gl.enable(gl.DEPTH_TEST);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      this.type = 'WebGL';
    }
    buffer(arr) {
      const g = this.gl,
        b = g.createBuffer();
      g.bindBuffer(g.ARRAY_BUFFER, b);
      g.bufferData(g.ARRAY_BUFFER, arr, g.STATIC_DRAW);
      return b;
    }
    releaseMesh(m) {
      if (!m) return;
      this.clearAttributes();
      if (m.parts) {
        for (const part of m.parts.values()) this.releaseMesh(part);
      } else {
        if (m.s) this.gl.deleteBuffer(m.s);
        if (m.a) this.gl.deleteBuffer(m.a);
        this.meshBytes-=(m.sb||0)+(m.ab||0);
      }
    }
    remove(k) {
      this.visibilityCache=null;
      if(this.visible)this.visible.length=0;
      this.releaseMesh(this.meshes.get(k));
      this.meshes.delete(k);
    }
    updateMeshBuffer(buffer,oldBytes,vertices) {
      const gl=this.gl, bytes=vertices.byteLength;
      this.meshBytes+=bytes-oldBytes;
      if (!bytes) {
        if(buffer)gl.deleteBuffer(buffer);
        return null;
      }
      const existed=!!buffer;
      if(!buffer)buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      if(existed && oldBytes===bytes)gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
      else gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
      this.meshUploads++;
      this.meshUploadedBytes+=bytes;
      return buffer;
    }
    // One growing index buffer per context, reused for every chunk and section.
    ensureQuadIndices(count) {
      if (this.indexBytes >= count * 12) return;
      let capacity = 64;
      while (capacity < count) capacity *= 2;
      const data = new Uint16Array(capacity * 6), gl = this.gl;
      for (let i = 0, v = 0; i < data.length; i += 6, v += 4) {
        data[i] = data[i+3] = v;
        data[i+1] = v + 1;
        data[i+2] = data[i+4] = v + 2;
        data[i+5] = v + 3;
      }
      if (!this.quadIndices) this.quadIndices = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.quadIndices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data, gl.STATIC_DRAW);
      this.indexBytes = data.byteLength;
      this.meshUploads++;
      this.meshUploadedBytes += data.byteLength;
    }
    meshPart(r,cx,cz,id,old) {
      const indexedSolid = r.solid instanceof Uint8Array, indexedAlpha = r.alpha instanceof Uint8Array;
      const solidQuads = indexedSolid ? r.solid.byteLength / 64 : 0;
      const alphaQuads = indexedAlpha ? r.alpha.byteLength / 64 : 0;
      if (solidQuads || alphaQuads) this.ensureQuadIndices(Math.max(solidQuads, alphaQuads));
      return {s:this.updateMeshBuffer(old?.s,old?.sb||0,r.solid),
        a:this.updateMeshBuffer(old?.a,old?.ab||0,r.alpha),
        sb:r.solid.byteLength,ab:r.alpha.byteLength,indexedSolid,indexedAlpha,
        covers:r.covers,bands:r.bands,solidBounds:r.solidBounds,alphaBounds:r.alphaBounds,
        ns:indexedSolid ? solidQuads*6 : r.solid.length/6,
        na:indexedAlpha ? alphaQuads*6 : r.alpha.length/6,cx,cz,id};
    }
    install(k,r) {
      this.visibilityCache=null;
      if (Array.isArray(r.sections)) {
        let m=this.meshes.get(k);
        if (!m?.parts) {
          this.remove(k);
          m={cx:r.cx,cz:r.cz,parts:new Map()};
          this.meshes.set(k,m);
        }
        for (const section of r.sections) {
          const old=m.parts.get(section.id);
          if (section.solid.length || section.alpha.length)
            m.parts.set(section.id,this.meshPart(section,r.cx,r.cz,section.id,old));
          else {
            this.releaseMesh(old);
            m.parts.delete(section.id);
          }
        }
      } else {
        let old=this.meshes.get(k);
        if(old?.parts){this.remove(k);old=null;}
        this.meshes.set(k,this.meshPart(r,r.cx,r.cz,null,old));
      }
    }
    blockers(eye,px,py,budget){
      // A candidate is valid for every view direction at this eye position.
      // Ignore near-plane intersections even on ultrawide displays.
      const minDepth=.12*Math.hypot(1,1/px,1/py);
      let cache=this.visibilityCache;
      const x=Math.floor(eye[0]),y=Math.floor(eye[1]),z=Math.floor(eye[2]);
      if(!cache||cache.x!==x||cache.y!==y||cache.z!==z||cache.budget!==budget){
        // Rank only when entering another cell or replacing terrain. These
        // candidates are hints, never the final result of a visibility test.
        const candidates=[];
        function consider(m){
          if(!m.covers)return;
          for(const p of m.covers){
            const dist=(p.plane-eye[p.axis])*p.sign;
            if(dist<=0||dist>32)continue;
            const dx=(p.left+p.right)*.5-eye[p.u],dy=(p.bottom+p.top)*.5-eye[p.v];
            const score=p.area/(dist*dist+dx*dx+dy*dy);
            if(score<.05||(candidates.length===budget&&score<=candidates[budget-1].score))continue;
            let j=candidates.length;
            while(j&&candidates[j-1].score<score)j--;
            candidates.splice(j,0,{face:p,axis:p.axis,u:p.u,v:p.v,sign:p.sign,score});
            if(candidates.length>budget)candidates.pop();
          }
        }
        for(const m of this.meshes.values()){
          if(Math.abs(m.cx*16+8-eye[0])>40||Math.abs(m.cz*16+8-eye[2])>40)continue;
          if(m.parts){for(const part of m.parts.values())consider(part);}
          else consider(m);
        }
        cache=this.visibilityCache={x,y,z,budget,candidates,list:[]};
      }else this.visibilityHits++;
      // Always project from the current interpolated camera, even on cache hits.
      const list=cache.list;
      list.length=0;
      for(const item of cache.candidates){
        const p=item.face,dist=(p.plane-eye[p.axis])*p.sign;
        if(dist<=minDepth)continue;
        const u=eye[p.u],v=eye[p.v];
        item.dist=dist;
        item.l=(p.left+.035-u)/dist;item.r=(p.right-.035-u)/dist;
        item.b=(p.bottom+.035-v)/dist;item.t=(p.top-.035-v)/dist;
        list.push(item);
      }
      return list;
    }
    reset() {
      this.visibilityCache=null;
      this.visibilityHits=0;
      this.guideKey=null;
      this.clearAttributes();
      this.rainRoofCache = new WeakMap();
      for (let k of this.meshes.keys()) this.remove(k);
    }
    attr(loc, size, stride, off, type = this.gl.FLOAT) {
      if (loc < 0) return;
      const g = this.gl;
      if(!this.activeAttributes.has(loc)) {
        g.enableVertexAttribArray(loc);
        this.activeAttributes.add(loc);
      }
      g.vertexAttribPointer(loc, size, type, false, stride, off);
    }
    clearAttributes() {
      if(!this.activeAttributes)return;
      for(const loc of this.activeAttributes)this.gl.disableVertexAttribArray(loc);
      this.activeAttributes.clear();
    }
    draw(g, settings, alpha = 1) {
      const gl = this.gl,
        c = this.canvas,
        scale = [0.7, 0.88, 1][settings.quality] * Math.min(devicePixelRatio || 1, 1.5) * Math.max(0.72,Math.min(1,this.dynamicScale || 1));
      const wi = Math.max(1, Math.round(c.clientWidth * scale)),
        he = Math.max(1, Math.round(c.clientHeight * scale));
      if (c.width !== wi || c.height !== he) {
        c.width = wi;
        c.height = he;
      }
      gl.viewport(0, 0, wi, he);
      const weather=weatherAt(g,settings);
      const { r, u, f, eye, third } = camera(g, settings, alpha, wi/he),
        underwater = g.get(...eye.map(Math.floor)) === 7,
        depth=underwater?cameraWaterDepth(g,eye):0,
        { l, c: sky } = tint(g,underwater,depth),
        py = 1 / Math.tan((settings.fov * Math.PI) / 360),
        self = this;
      if(!underwater)for(let i=0;i<3;i++)sky[i]=sky[i]*(1-weather[1]*.43)+[.28,.34,.41][i]*weather[1]*.43;
      const px = (py * he) / wi;
      const glow = g.lights(30).length ? 1 : 0;
      const sun=solarVector(g.time), animationTime=settings.motion ? g.elapsed : 0;
      function use(p) {
        // Each program only enables attributes it actually reads. This avoids
        // stale references to released terrain buffers after a mesh reset.
        self.clearAttributes();
        gl.useProgram(p.prog);
        gl.uniform3fv(p.u.R, r);
        gl.uniform3fv(p.u.U, u);
        gl.uniform3fv(p.u.F, f);
        gl.uniform3fv(p.u.eye, eye);
        gl.uniform2f(p.u.proj, px, py);
        gl.uniform1f(p.u.time, animationTime);
        gl.uniform3fv(p.u.solarDir,sun);
        gl.uniform1f(p.u.terrainLOD,settings.terrainLOD===true?1:0);
        gl.uniform1f(p.u.day, g.time);
        gl.uniform1f(p.u.light, l);
        gl.uniform3fv(p.u.sky, sky);
        gl.uniform1f(p.u.quality, settings.quality); // motion freezes time independently
        gl.uniform1f(p.u.immersed,underwater?1:0);
        gl.uniform1f(p.u.waterDepth,depth);
        gl.uniform4fv(p.u.weather,weather);
        gl.uniform1f(p.u.mist, g.misty ? 1 : 0);
        gl.uniform1f(p.u.beacon, glow);
      }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      if (this.quadIndices) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.quadIndices);
      const lamps = g.lights();
      const packedLamps = lamps.length && packLamps(lamps,animationTime,this.lampStaging);
      function useTerrain(p) {
        use(p);
        gl.uniform1f(p.u.fogRange, (g.radius || 3 + settings.quality) * Voxel.S);
        gl.uniform1f(p.u.numLamps, lamps.length);
        if (packedLamps) gl.uniform4fv(p.u.lamps,packedLamps);
      }
      useTerrain(this.p);
      function geom(b, n, indexed = false, a = self.p.a, first = 0) {
        if (!n) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        if (indexed) {
          self.attr(a.pos, 3, 16, 0);
          self.attr(a.id, 1, 16, 12, gl.UNSIGNED_BYTE);
          self.attr(a.face, 1, 16, 13, gl.UNSIGNED_BYTE);
          self.attr(a.ao, 1, 16, 14, gl.UNSIGNED_SHORT);
          gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, first*2);
        } else {
          self.attr(a.pos, 3, 24, 0);
          self.attr(a.id, 1, 24, 12);
          self.attr(a.face, 1, 24, 16);
          self.attr(a.ao, 1, 24, 20);
          gl.drawArrays(gl.TRIANGLES, 0, n);
        }
        self.calls++;
        self.tris += n / 3;
      }
      const enabled=settings.occlusion!==false;
      if(!enabled)this.visibilityCache=null;
      const budget=settings.quality===0?6:12;
      const previous=this.visibilityCache?.view;
      // Only static terrain is cached. Always check actors and draw animated
      // materials. Installs, removals and section updates invalidate the list.
      const reuse=previous&&previous.budget===budget&&previous.px===px&&previous.py===py&&
        previous.x===eye[0]&&previous.y===eye[1]&&previous.z===eye[2]&&
        previous.fx===f[0]&&previous.fy===f[1]&&previous.fz===f[2]&&
        previous.rx===r[0]&&previous.rz===r[2];
      const planes=reuse?this.visibilityCache.list:enabled?this.blockers(eye,px,py,budget):null;
      this.hiddenMobs=0;
      const visible=this.visible;
      let hasAlpha=false;
      this.calls=1;
      this.tris=1;
      // Water and glass often occupy a small strip of the visible terrain.
      // Test the two buffers separately without changing transparency order.
      function collect(m, distance) {
        const height = m.id == null ? Voxel.H : 16, base = (m.id || 0)*16;
        m.drawSolid = m.ns > 0 && chunkVisible(m.cx,m.cz,height,eye,r,u,f,px,py,base,m.solidBounds);
        m.drawAlpha = m.na > 0 && chunkVisible(m.cx,m.cz,height,eye,r,u,f,px,py,base,m.alphaBounds);
        m.first=0;m.count=m.ns;
        if(planes?.length){
          if(m.drawSolid&&covered(m.solidBounds,planes,eye)){
            m.drawSolid=false;self.hiddenBatches++;self.hiddenTris+=m.ns/3;
          }
          if(m.drawAlpha&&covered(m.alphaBounds,planes,eye)){
            m.drawAlpha=false;self.hiddenBatches++;self.hiddenTris+=m.na/3;
          }
        }
        if(enabled&&m.drawSolid&&m.bands){
          // Trim the top and bottom only. Holes in the middle stay in
          // the draw, keeping the cost at most one call per solid batch.
          let first=-1,last=-1;
          for(let i=0;i<m.bands.length;i++){
            const b=m.bands[i];
            if(!chunkVisible(m.cx,m.cz,height,eye,r,u,f,px,py,base,b.box)||covered(b.box,planes,eye))continue;
            if(first<0)first=i;
            last=i;
          }
          if(first<0){m.drawSolid=false;m.count=0;self.hiddenBatches++;}
          else{
            m.first=m.bands[first].first;
            m.count=m.bands[last].first+m.bands[last].count-m.first;
          }
          self.skippedBands+=m.bands.length-(first<0?0:last-first+1);
          self.hiddenTris+=(m.ns-m.count)/3;
        }
        if (!m.drawSolid && !m.drawAlpha) return;
        if (m.drawAlpha) hasAlpha = true;
        m.distance = distance;
        visible.push(m);
      }
      if(reuse){
        this.visibilityHits++;
        hasAlpha=previous.hasAlpha;
      }else{
        this.hiddenBatches=this.hiddenTris=this.skippedBands=0;
        visible.length=0;
        for (const m of this.meshes.values()) {
          const distance = (m.cx*16+8-eye[0])**2 + (m.cz*16+8-eye[2])**2;
          if (m.parts) {
            if (!chunkVisible(m.cx,m.cz,Voxel.H,eye,r,u,f,px,py)) continue;
            for (const part of m.parts.values()) collect(part,distance);
          } else collect(m,distance);
        }
        // One ordering for both passes. Draw nearby opaque surfaces first.
        visible.sort((a,b)=>b.distance-a.distance);
        if(enabled)this.visibilityCache.view={budget,px,py,x:eye[0],y:eye[1],z:eye[2],
          fx:f[0],fy:f[1],fz:f[2],rx:r[0],rz:r[2],hasAlpha};
      }
      for (let i = visible.length - 1; i >= 0; i--) {
        const m = visible[i];
        if (m.drawSolid) geom(m.s,m.count,m.indexedSolid,self.p.a,m.first);
      }
      const ent = this.entityVertices;
      ent.length = 0;
      // Lúmen. Local coordinates share the rider's yaw and entity batch.
      function dragon(y,flight){
        const phase=settings.motion===false?0:flight.wingPhase??animationTime*3.6;
        const dive=flight.divePose||0,boost=flight.boostPose||0,fold=.52*dive+.19*boost;
        const beat=Math.sin(phase)*(1-.84*dive-.31*boost);
        const tipBeat=Math.sin(phase-.87)*(1-.84*dive-.31*boost);
        const sweep=Math.sin(animationTime*2.1)*(1-fold);
        const solar=flight===g?g.nest?.selected:flight.solar, glow=solar?110:111;
        const jaw=settings.motion===false?0:Math.max(0,1-(g.elapsed-(flight.lastBreath??-1))/.42);
        const tuck=Math.min(1,(flight.moveSpeed||0)/8);

        function part(x,h,z,w,t,d,id=112){
          if(solar){
            if(id===112)id=117;
            else if(id===108||id===109)id=114;
            else if(id===111)id=110;
          }
          box(ent,x-w/2,y+h,z-d/2,w,t,d,id);
        }
        part(0,.35,0,.88,.64,1.72);
        part(0,.26,0,.63,.2,1.43,109);
        part(0,.9,0,.72,.14,.62,113);
        part(0,.63,-.95,.55,.59,.68);
        part(0,1.01,-1.43,.87,.48,.76);
        part(0,1.09,-1.92,.62,.17,.46,109);
        part(0,.94-.15*jaw,-1.9,.55,.14,.47,jaw>.2?glow:112);
        part(0,1.48,-1.47,.13,.2,.23,110);
        for(const s of [-1,1]){
          part(.41*s,1.22,-1.65,.095,.13,.23,111);
          part(.32*s,1.43,-1.15,.13,.25,.36,113);
          part(.38*s,1.61,-.99,.095,solar?.36:.19,solar?.21:.47,glow);
          part(.43*s,1.12,-1.14,.17,.15,.49,109);
          for(const z of [-.54,.55]){
            part(.35*s,.1+.17*tuck,z+.12*tuck,.24,.46-.12*tuck,.32);
            part(.35*s,.02+.2*tuck,z-.07+.23*tuck,.25,.14,.41,109);
          }
          // A swept leading edge and scalloped membrane flex about the shoulder.
          for(let j=0;j<5;j++){
            const span=.38+j*.48;
            const h=.79;
            const edge=-.54-.17*Math.min(j,2)+Math.max(0,j-2)*.38;
            const length=(solar?[1.2,1.55,1.13,1.34,.78]:[1.39,1.22,1.52,1.09,.65])[j];
            const first=ent.length;
            part(s*(span+.24),h,edge+length/2,.49,.08,length,j%2?108:109);
            part(s*(span+.24),h+.03,edge,.49,.12,.18);
            if(j%2===0)part(s*(span+.44),h+.015,edge+length*.52,.085,.09,length,112);
            if(j===2||j===4)part(s*(span+.24),h+.03,edge+length,.39,.06,.15,111);
            for(let i=first;i<ent.length;i+=6){
              const along=Math.max(0,Math.abs(ent[i])-.38);
              const elbow=Math.min(along,1.15),tip=along-elbow;
              // Flex the outer wing slightly behind the shoulder beat.
              ent[i]+=s*along*(.14-fold);
              ent[i+1]+=elbow*(.34+.39*beat)+tip*(-.18+.4*tipBeat)+dive*along*.11;
              ent[i+2]+=along*(.07+fold*.76)+(solar?.11:0)*tip;

            }
          }
        }
        const tail=ent.length;
        for(let j=0;j<5;j++){
          const width=.54-.09*j, x=0;
          part(x,.48+.035*j,.96+j*.36,width,width*.75,.43);
          part(x,.48+.035*j+width*.74,.96+j*.36,.085,.09,.19,111);
        }
        for(const s of [-1,1]){
          part(s*.14,.64,2.49,.24,.095,.49,108);
          part(s*.28,.68,2.69,.15,.08,solar?.58:.36,glow);
        }
        const curl=Math.cos(animationTime*2.1)*(settings.motion===false?0:.055);
        for(let i=tail;i<ent.length;i+=6){
          const t=Math.max(0,ent[i+2]-.8);
          ent[i]+=t*t*(sweep*.105-(settings.motion===false?0:flight.bank||0)*.19);
          ent[i+1]+=t*t*curl;
        }
      }
      // Explorer model shared by local 3rd person and the remote P2P player.
      // Distinct torso, arms, boots, visor and pack; all procedural and batched.
      function explorerAvatar(p,remote=false) {
        const mounted=p.riding,flight=remote?p:g;
        const x=p.x,y=p.y+(mounted?.41:0),z=p.z,yaw=p.yaw||0;
        const h=p.crouch?.79:1;
        const gait=remote?(p.walkCycle||0):(g.walkCycle||0);
        const motion=mounted?0:remote?(p.moving?1:0):Math.min(1,(g.moveSpeed||0)/3.8);
        const wave=Math.sin(gait)*.10*motion;
        const bop=Math.abs(Math.sin(gait))*.035*motion;
        const start=ent.length;
        if(mounted)dragon(p.y,flight);
        const chest=remote?17:108, pants=remote?27:109, scarf=remote?111:113;
        box(ent,-.23,y+(.63+bop)*h,-.16,.46,.61*h,.33,chest); // coat
        box(ent,-.22,y+(.61+bop)*h,-.20,.44,.12*h,.40,12); // belt
        box(ent,-.19,y+(1.22+bop)*h,-.19,.38,.36*h,.38,106); // face
        box(ent,-.215,y+(1.54+bop)*h,-.215,.43,.12*h,.43,12); // helmet
        box(ent,-.185,y+(1.49+bop)*h,-.225,.37,.06*h,.06,scarf); // visor
        box(ent,-.34,y+(.77+bop+wave)*h,-.13,.11,.43*h,.26,8);
        box(ent,.23,y+(.77+bop-wave)*h,-.13,.11,.43*h,.26,8);
        box(ent,-.33,y+(.75+bop+wave)*h,-.15,.09,.11*h,.30,109); // gauntlets
        box(ent,.24,y+(.75+bop-wave)*h,-.15,.09,.11*h,.30,109);
        if(mounted){
          for(const s of [-1,1]){
            box(ent,s*.35-.18,y+.49,-.21,.36,.2,.35,pants);
            box(ent,s*.49-.1,y+.16,-.21,.20,.38,.29,pants);
            box(ent,s*.49-.11,y+.09,-.31,.22,.16,.39,112);
          }
        }else{
        box(ent,-.20,y+.11*h,-.13+wave,.18,.53*h,.27,pants);
        box(ent,.02,y+.11*h,-.13-wave,.18,.53*h,.27,pants);
        box(ent,-.21,y,-.23+wave,.19,.15*h,.35,112); // boots
        box(ent,.02,y,-.23-wave,.19,.15*h,.35,112);
        }
        box(ent,-.18,y+(.79+bop)*h,.17,.36,.38*h,.13,12); // field pack
        box(ent,-.10,y+(1.03+bop)*h,.302,.20,.08*h,.035,scarf); // pack emblem
        // Held items and short swing cues apply to both explorers, without asset downloads.
        const held=remote?(p.held||0):(g.inv[g.selected]?.b||0);
        const swing=remote?(p.swing?.19:0):((g.attackCool||0)>0?.19:0);
        if(held && Voxel.blocks[held]) {
          const placing=Voxel.blocks[held].placeable;
          if(placing) {
            box(ent,.34,y+(.55+bop-wave-swing)*h,-.29,.23,.23*h,.23,held);
          } else {
            const head=held===47?35:held===22||held===42?3:held===43?24:
              held===44||held===89?35:held===45?11:held===90?3:21;
            box(ent,.39,y+(.45+bop-wave-swing)*h,-.21,.075,.40*h,.09,21);
            box(ent,.31,y+(.80+bop-wave-swing)*h,-.22,.24,.14*h,.12,head);
          }
        }
        // Use one transform for the saddle, rider and mount.
        const roll=mounted&&settings.motion!==false?flight.bank||0:0;
        const pitch=mounted?((flight.divePose||0)*.53+(flight.boostPose||0)*.08):0;
        const cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pitch),sp=Math.sin(pitch);
        const cy=Math.cos(yaw),sy=Math.sin(yaw);
        for(let i=start;i<ent.length;i+=6){
          let xx=ent[i],zz=ent[i+2];
          if(mounted){
            const h=ent[i+1]-p.y-.9;
            const up=h*cr+xx*sr;
            xx=xx*cr-h*sr;
            ent[i+1]=p.y+.9+up*cp+zz*sp;
            zz=zz*cp-up*sp;
          }
          ent[i]=x+xx*cy-zz*sy;
          ent[i+2]=z+xx*sy+zz*cy;
        }
      }
      if(third) explorerAvatar({...g.p,crouch:g.crouch});
      // A small companion uses the same entity buffer, with no extra simulation.
      if(third&&g.nest?.stage>=2&&!g.nest.selected){
        const s=[0,0,.48,.68,.86][g.nest.stage], offset=g.p.riding?2.25:1.04;
        const x=g.p.x+r[0]*offset,z=g.p.z+r[2]*offset;
        const y=g.p.y+1.45+.1*Math.sin(animationTime*3);
        const wing=.21*Math.sin(animationTime*6);
        function hatchling(a,b,c,w,h,d,id){
          box(ent,x+a*s,y+b*s,z+c*s,w*s,h*s,d*s,id);
        }
        hatchling(-.24,0,-.24,.48,.38,.5,117);
        hatchling(-.2,.3,-.2,.4,.36,.4,114);
        hatchling(-.08,-.15,-.08,.16,.21,.16,110);
        for(const side of [-1,1]){
          hatchling(side*.16-.05,.61,-.05,.1,.18,.1,110);
          hatchling(side*.43-.23,.21+wing*.45,-.16,.46,.1,.34,114);
          hatchling(side*.73-.1,.21+wing,-.12,.2,.08,.24,110);
        }
      }
      if(g.remotePlayer?.active) explorerAvatar(g.remotePlayer,true);
      // Each creature has its own lightweight voxel anatomy and patterned palette.
      // No GLB models, image atlases or additional draw calls are necessary.
      this.mobsDrawn=0;this.mobsCulled=0;this.mobsLOD=0;
      const actorBounds=this.actorBounds||(this.actorBounds=[0,0,0,7,7,7]);
      for (const mob of g.mobs) {
        const x=mob.x, y=mob.y, z=mob.z;
        if (![x,y,z,mob.face||0].every(Number.isFinite)) continue;
        if (!entityVisible(x,y,z,eye,r,u,f,px,py)) {this.mobsCulled++;continue;}
        if(planes?.length){
          actorBounds[0]=x;actorBounds[1]=y;actorBounds[2]=z;
          if(covered(actorBounds,planes,eye)){this.hiddenMobs++;continue;}
        }
        this.mobsDrawn++;
        const detail=mobDetailDistance(mob,eye,settings.quality,settings.mobLOD===true);
        if(detail)this.mobsLOD++;
        const kind=mob.kind || 'Raspejante';
        const t=g.elapsed;
        const speed=Math.max(0,Math.min(1,mob.motion||0));
        // Gait advances from travelled distance, not global time: stationary legs rest.
        const step=Math.sin(mob.gait||0)*speed;
        const hop=kind==='Saltim' ? Math.max(0,Math.sin(mob.gait||0))*speed*.23 : 0;
        const wing=Math.sin(t*7+x)*.11;
        const bob=hop+(kind==='Luzerrante' ? .23+Math.sin(t*2.5+x)*.075 : Math.abs(step)*.025);
        const strike=Math.sin(Math.PI*Math.max(0,Math.min(1,1-(mob.attack||0)/.36)))*(mob.attack>0?1:0);
        const wind=mob.wind>0?.22:0;
        const recoil=(mob.hurt||0)>0?Math.sin((mob.hurt/.36)*Math.PI)*.12:0;
        const dead=mob.hp<=0 ? Math.max(.10,Math.min(1,(mob.dying||0)/.55)) : 1;
        const s=Math.min(1.2,Math.max(.08,(kind==='Guardião Prisma' ? 1.06 : kind==='Vaca' ? 1.14 :
          kind==='Ovelha' ? .97 : kind==='Porco' ? .91 :
          kind==='Vigia de Cascalho' ? 1.02 : kind==='Zumbi' ? 1.02 : kind==='Saltim' ? .72 : kind==='Galinha'?.64:.82)*dead*Voxel.farmScale(mob)));
        const start=ent.length;
        // One shared vertex buffer, no extra draw calls or additional texture atlases.
        // Clamped, positive cuboids prevent warped/stretched enemies even after
        // malformed network poses or an extremely long session.
        const piece=(px,py,pz,sx,sy,sz,material)=>{
          if(![px,py,pz,sx,sy,sz].every(Number.isFinite))return;
          px=Math.max(-2.6,Math.min(2.6,px));
          py=Math.max(-.6,Math.min(3.3,py));
          pz=Math.max(-2.6,Math.min(2.6,pz));
          sx=Math.max(.025,Math.min(1.3,sx));
          sy=Math.max(.025,Math.min(1.6,sy));
          sz=Math.max(.025,Math.min(1.3,sz));
          if (detail && sx*sy*sz < .004 && Math.max(sx,sy,sz)<.26) return;
          box(ent,px*s,(py+bob)*s,pz*s,sx*s,sy*s,sz*s,
            recoil>.04&&material!==110 ? 113 : material);
        };
        const eyes=(height,depth,material=110,spacing=.18,size=.09)=>{
          for (const side of [-1,1]) piece(side*spacing-size/2,height,-depth,size,size,size*.6,material);
        };
        if(kind==='Draco Rubro'){
          const glow=mob.wind>0?110:23;
          const lift=settings.motion===false?.14:Math.sin(t*5)*.29;
          const flare=mob.wind>0?.28:0;
          piece(-.48,.54,-.73,.96,.82,1.3,65);
          piece(-.38,.62,.46,.76,.56,.66,117);
          piece(-.25,.73,1,.5,.34,.71,65);
          piece(-.11,.78,1.64,.22,.23,.62,110);
          piece(-.36,.88,-1.16,.72,.62,.68,65);
          piece(-.48,1.04,-1.72,.96,.66,.77,23);
          piece(-.33,1.04,-2.03,.66,.25,.42,glow);
          piece(-.29,.9-flare*.5,-2,.58,.14,.46,65);
          eyes(1.36,1.75,110,.3,.15);
          for(const sign of [-1,1]){
            piece(sign*.33-.085,1.66,-1.27,.17,.46,.24,113);
            piece(sign*.39-.13,.29,-.24,.26,.41,.52,117);
            for(let j=0;j<4;j++){
              const off=.41+j*.52;
              const first=ent.length,h=1.02;
              const z=-.62+Math.abs(j-1)*.27;
              const left=sign<0?-off-.54:off;
              piece(left,h,z,.54,.16,1.26-j*.14,j%2?65:23);
              piece(left,h+.055,z-.08,.54,.17,.19,117);
              if(j===3)piece(left,h+.12,z+.17,.51,.09,.28,glow);
              for(let v=first;v<ent.length;v+=6){
                const span=Math.max(0,Math.abs(ent[v])/s-.41);
                ent[v+1]+=s*(Math.min(span,1.04)*.34+span*(lift*.95+flare));
                ent[v+2]+=span*.12*s;

              }
            }
          }
          if(mob.wind>0)piece(-.25,.94,-2.31,.5,.5,.5,110);
        }else if (kind === 'Ovelha') {
          // White fluffy body, grey face and four articulated black hooves.
          const wool=(mob.shorn||(mob.woolReady||0)>g.elapsed)?116:115;
          piece(-.42,.39,-.37,.84,.71,.78,wool);
          for(const side of [-1,1]) {
            piece(side*.35-.19,.50,-.4,.35,.38,.82,wool);
            piece(side*.30-.12,.12,-.27+side*step*.14,.25,.35,.22,116);
            piece(side*.30-.12,.12,.22-side*step*.14,.25,.35,.22,116);
            piece(side*.30-.13,.02,-.27+side*step*.14,.27,.14,.24,117);
            piece(side*.30-.13,.02,.22-side*step*.14,.27,.14,.24,117);
            piece(side*.20-.13,1.00,-.52,.26,.17,.22,116);
            piece(side*.18-.07,1.02,-.69,.12,.10,.07,112);
          }
          piece(-.30,.80,-.57,.60,.42,.32,116);
          piece(-.22,.84,-.76,.44,.18,.11,116);
          piece(-.12,.93,-.78,.24,.11,.04,117);
          piece(-.21,1.23,-.42,.42,.12,.25,wool);
          piece(-.20,.72,.39,.40,.25,.20,wool);
        } else if (kind === 'Porco') {
          // Pink round body, blocky muzzle, pointed ears, curled tail.
          piece(-.48,.31,-.39,.96,.66,.82,118);
          piece(-.36,.55,-.54,.72,.45,.41,118);
          piece(-.22,.59,-.79,.44,.23,.16,119);
          for(const side of [-1,1]) {
            piece(side*.16-.035,.72,-.805,.07,.07,.03,117); // nostrils
            piece(side*.24-.10,.95,-.54,.20,.24,.13,118); // ears
            piece(side*.22-.11,.78,-.76,.14,.095,.045,112); // eyes
            piece(side*.32-.12,.09,-.28+side*step*.15,.25,.25,.22,118);
            piece(side*.32-.12,.09,.30-side*step*.15,.25,.25,.22,118);
            piece(side*.32-.12,.05,-.29+side*step*.15,.25,.09,.23,117);
            piece(side*.32-.12,.05,.31-side*step*.15,.25,.09,.23,117);
          }
          piece(.34,.56,.42+Math.sin(t*3)*.04,.12,.14,.28,119); // tail
          piece(.4,.67,.64,.11,.11,.13,118);
        } else if (kind === 'Vaca') {
          // Distinctive brown-and-cream spotted cow, short horns and udder.
          piece(-.50,.42,-.40,1,.86,.86,120);
          piece(-.505,.72,-.39,.11,.43,.55,121);
          piece(.38,.56,-.26,.13,.42,.54,121);
          piece(-.16,.97,.03,.32,.25,.38,121);
          piece(-.38,.71,-.67,.76,.51,.39,120);
          piece(-.33,.77,-.86,.66,.26,.30,122);
          for(const side of [-1,1]) {
            piece(side*.21-.045,.84,-.88,.09,.07,.035,117);
            piece(side*.25-.075,1.12,-.67,.15,.16,.12,112);
            piece(side*.30-.08,1.24,-.61,.16,.22,.15,121); // horns
            piece(side*.32-.12,.08,-.29+side*step*.17,.25,.45,.24,120);
            piece(side*.32-.12,.08,.32-side*step*.17,.25,.45,.24,120);
            piece(side*.32-.13,.02,-.28+side*step*.17,.27,.16,.26,117);
            piece(side*.32-.13,.02,.32-side*step*.17,.27,.16,.26,117);
          }
          piece(-.16,.28,-.13,.32,.19,.36,119); // udder
          piece(.35,.84,.40+Math.sin(t*2)*.035,.13,.18,.36,120); // tail
        } else if(kind==='Galinha') {
          // Compact white bird with red comb, beak, animated wings and two legs.
          piece(-.32,.24,-.27,.64,.55,.76,115);
          piece(-.20,.66,-.47,.40,.38,.36,115);
          piece(-.13,.72,-.59,.26,.14,.16,113);
          piece(-.06,1.01,-.39,.12,.17,.25,88);
          piece(-.07,.57,-.55,.14,.14,.10,88);
          for(const side of [-1,1]){
            piece(side*.16-.04,.88,-.48,.08,.08,.07,112);
            piece(side*.28-.07,.34+Math.abs(step)*.08,-.13,.14,.36,.45,121);
            piece(side*.14-.035,.01,step*side*.17,.07,.26,.08,113);
            piece(side*.14-.09,0,-.08+step*side*.17,.18,.05,.17,113);
          }
          piece(-.18,.60,.43,.36,.36,.15,121);
        } else if(kind==='Zumbi') {
          // Compact nocturnal undead: pale voxel skin, tattered shirt and
          // distinctly slow arm reach. No imported rigging or sprite sheets.
          piece(-.30,.64,-.19,.60,.67,.40,138); // torso
          piece(-.23,1.30,-.24,.46,.40,.47,137); // head
          piece(-.28,1.59,-.25,.56,.13,.51,108); // dark hair
          piece(-.19,1.43,-.278,.13,.09,.04,139);
          piece(.09,1.43,-.278,.13,.09,.04,139);
          piece(-.14,1.25,-.275,.28,.06,.05,112);
          for(const side of [-1,1]) {
            // Keep all limb lengths fixed; animation changes only the offset.
            piece(side*.43-.11,.72,-.27+side*step*.08-strike*.16,.22,.58,.25,137);
            piece(side*.43-.11,.68,-.34-strike*.10,.22,.14,.26,137);
            piece(side*.17-.13,.08,-.13-side*step*.12,.27,.56,.30,138);
            piece(side*.17-.13,.00,-.25-side*step*.12,.27,.16,.40,112);
          }
          piece(-.24,.65,-.225,.48,.08,.05,112); // belt
        } else if(kind==='Saltim') {
          piece(-.36,.29,-.34,.72,.50,.68,105); // amber round body
          piece(-.29,.32,-.36,.58,.24,.13,106); // bright underside
          piece(-.29,.75,-.29,.58,.28,.56,105);
          for(const side of [-1,1]){
            piece(side*.23-.10,.91,-.17,.20,.24,.15,105); // expressive ears
            piece(side*.23-.13,.07,-.22,.23,.23,.23,113); // front paws
            piece(side*.22-.13,.07,.17+side*step*.16,.24,.22,.24,105);
            piece(side*.22-.04,.77,-.34,.08,.05,.08,112); // eyes
          }
          piece(-.12,.79,-.38,.24,.08,.08,106); // muzzle
          piece(-.08,.79,-.40,.16,.07,.06,109); // nose
          piece(-.09,.44,.33,.18,.2,.19,106); // tail
        } else if (kind==='Musgato') {
          piece(-.39,.20,-.36,.78,.57,.72,107);
          piece(-.34,.65,-.38,.68,.42,.44,107);
          piece(-.3,.38,-.37,.6,.18,.10,106);
          for (const side of [-1,1]) {
            piece(side*.24-.12,.98,-.25,.24,.25,.21,108); // pointed ears
            piece(side*.19-.09,.78,-.41,.18,.12,.07,111);
            piece(side*.28-.14,.0,-.25+side*step*.11,.25,.25,.24,108);
            piece(side*.28-.14,.0,.21-side*step*.11,.25,.25,.23,107);
          }
          piece(.33,.30,.22+Math.sin(t*3.2+x)*.055,.16,.13,.33,108); // curling tail
          piece(.38,.38,.48,.12,.12,.18,107);
          piece(-.1,.66,-.43,.20,.12,.06,106);
        } else if (kind==='Luzerrante') {
          piece(-.22,.45,-.21,.44,.48,.42,111);
          piece(-.27,.93,-.27,.54,.34,.54,111);
          piece(-.18,.48,-.25,.36,.16,.1,106);
          for(const side of [-1,1]){
            piece(side*.35-.09,.54+wing*side,-.10,.18,.53,.26,111); // spectral wings
            piece(side*.18-.10,1.17,-.04,.2,.22,.18,114);
            piece(side*.15-.08,1.03,-.29,.16,.12,.08,110);
          }
          piece(-.11,1.37,-.10,.22,.21,.20,111); // crown crystal
        } else if(kind==='Vigia de Cascalho') {
          piece(-.39,.53,-.35,.78,.84,.70,109);
          piece(-.34,1.36,-.31,.68,.47,.62,3);
          piece(-.22,1.47,-.38,.44,.15,.11,112);
          piece(-.12,.86,-.37,.24,.27,.1,113);
          for(const side of [-1,1]){
            piece(side*.51-.18,.51,-.22+side*step*.17+strike*.25-wind,.35,.83,.45,3); // arms
            piece(side*.22-.16,.02,-.22-side*step*.18,.32,.55,.43,109); // legs
            piece(side*.20-.08,1.57,-.38,.15,.13,.11,110); // amber eyes
            piece(side*.42-.1,1.2,-.15,.2,.28,.25,109);
          }
        } else if(kind==='Guardião Prisma') {
          piece(-.34,.58,-.34,.68,.88,.68,109);
          piece(-.26,1.49,-.26,.52,.42,.52,112);
          piece(-.28,1.01,-.365,.56,.36,.08,111); // prism core
          piece(-.16,1.12,-.42,.32,.18,.10,110);
          for(const side of [-1,1]){
            piece(side*.50-.20,.75,-.22+side*step*.12+strike*.36-wind,.4,.83,.45,109);
            piece(side*.53-.13,.73,-.35+side*step*.12+strike*.36-wind,.26,.37,.12,113);
            piece(side*.22-.14,.0,-.25-side*step*.15,.28,.64,.42,109);
            piece(side*.25-.10,1.87,-.17,.2,.43,.25,114); // horns
            piece(side*.18-.08,1.64,-.30,.16,.12,.09,111);
          }
          piece(-.19,2.10,-.14,.38,.27,.28,114); // crystal crown
        } else { // Raspejante: beetle-like hostile nocturnal crawler
          piece(-.40,.27,-.33,.8,.49,.66,108);
          piece(-.34,.59,-.32,.68,.29,.62,107);
          piece(-.33,.71+wind*.3+strike*.12,-.30,.66,.17,.60,109);
          piece(-.25,.32,-.42,.5,.17,.13,112);
          for (const side of [-1,1]) {
            piece(side*.25-.07,.61,-.38,.14,.13,.11,110);
            piece(side*.36-.12,.28,-.30+side*step*.15+strike*.24,.24,.21,.21,108);
            piece(side*.36-.12,.23,.13-side*step*.15,.25,.25,107);
            piece(side*.30-.10,.72,-.22,.20,.22,.17,109);
          }
          piece(-.09,.84,-.05,.18,.26,.18,114); // dorsal crystal
        }
        // Orient faces and limbs toward the mob's last heading (or toward player).
        const yaw=Number.isFinite(mob.face) ? mob.face : Math.atan2(g.p.x-x,-(g.p.z-z));
        const sin=Math.sin(yaw),cos=Math.cos(yaw);
        for(let i=start;i<ent.length;i+=6){
          const px=ent[i],pz=ent[i+2];
          ent[i]=x+px*cos-pz*sin;
          ent[i+1]+=y;
          ent[i+2]=z+px*sin+pz*cos;
        }
      }
      for (const p of g.fragments) box(ent, p.x, p.y, p.z, 0.1, 0.1, 0.1, p.b);
      for (let d of g.drops) {
        const y = d.y + 0.16 + Math.sin(g.elapsed * 3 + d.x) * 0.06;
        box(ent, d.x - 0.13, y, d.z - 0.13, 0.26, 0.26, 0.26, d.b);
      }
      if (g.bag) {
        const b = g.bag;
        box(ent, b.x - 0.35, b.y + 0.05, b.z - 0.3, 0.7, 0.65, 0.6, 15);
      }
      if (ent.length) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.entities);
        if (this.entityStaging.length < ent.length) {
          let capacity = Math.max(4096, this.entityStaging.length);
          while (capacity < ent.length) capacity *= 2;
          this.entityStaging = new Float32Array(capacity);
          gl.bufferData(gl.ARRAY_BUFFER, this.entityStaging.byteLength, gl.DYNAMIC_DRAW);
        }
        this.entityStaging.set(ent);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.entityStaging.subarray(0, ent.length));
        geom(this.entities, ent.length / 6);
      }
      // Only uncovered pixels need sky shading. Preserve depth for water,
      // glass, rain and the block outline drawn afterward.
      gl.depthMask(false);
      gl.depthFunc(gl.LEQUAL);
      use(this.skyP);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bg);
      this.attr(this.skyP.a.point, 2, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.depthFunc(gl.LESS);
      if(hasAlpha){
        useTerrain(this.alphaP);
        gl.enable(gl.BLEND);
        for(const m of visible)if(m.drawAlpha)geom(m.a,m.na,m.indexedAlpha,this.alphaP.a);
        gl.disable(gl.BLEND);
      }
      gl.depthMask(true);
      // A single depth-tested line batch, only outdoors and when motion is enabled.
      this.rainDrops=0;
      if(!underwater&&settings.motion!==false&&weather[0]>.07){
        const n=rainVertices(g,eye,settings.quality,weather,this.rainStaging,this.rainRoofCache);
        if(n){
          use(this.rainP);gl.bindBuffer(gl.ARRAY_BUFFER,this.rainBuffer);
          gl.bufferData(gl.ARRAY_BUFFER,this.rainStaging.subarray(0,n),gl.DYNAMIC_DRAW);
          this.attr(this.rainP.a.pos,3,0,0);
          gl.enable(gl.BLEND);gl.depthMask(false);
          gl.drawArrays(gl.LINES,0,n/3);
          gl.depthMask(true);gl.disable(gl.BLEND);
          this.calls++;this.rainDrops=n/6;
        }
      }
      // Upload only when the selected block, orientation or placement changes.
      if(g.hit && !g.p.riding){
        const hit=g.hit, preview=g.preview(), textured=settings.quality>0;
        const key=hit.p.join(',')+'|'+hit.b+'|'+(preview ?
          [preview.b,...preview.pos,preview.valid,textured].join(',') : '');
        if(this.guideKey!==key){
          const {lines,faces}=buildGuide(hit,preview,textured);
          this.guideKey=key;
          this.guideLines=lines.length/4;
          this.guideFaces=faces.length/6;
          gl.bindBuffer(gl.ARRAY_BUFFER,this.outline);
          gl.bufferData(gl.ARRAY_BUFFER,lines,gl.DYNAMIC_DRAW);
          if(faces.length){
            gl.bindBuffer(gl.ARRAY_BUFFER,this.ghost);
            gl.bufferData(gl.ARRAY_BUFFER,faces,gl.DYNAMIC_DRAW);
          }
        }
        if(this.guideFaces){
          // Reuse opaque material textures, lighting and uniforms from this frame.
          this.clearAttributes();
          gl.useProgram(this.p.prog);
          gl.enable(gl.BLEND);
          gl.blendColor(0,0,0,.27);
          gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);
          geom(this.ghost,this.guideFaces);
          gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
          gl.disable(gl.BLEND);
        }
        use(this.line);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.outline);
        this.attr(this.line.a.pos,4,0,0);
        gl.drawArrays(gl.LINES,0,this.guideLines);
        this.calls++;
      }
    }
  }
  // Back of the explorer for the software renderer, in the same palette as the voxel model.
  const explorer = [
    '   hhhhh   ',
    '  hHHHHHh  ',
    ' hhhhhhhhh ',
    '   ttttt   ',
    '   ttttt   ',
    '  jjjjjjj  ',
    ' sJbbbbbJs ',
    ' sJbBBBbJs ',
    ' tJbBGBbJt ',
    ' tJbbbbbJt ',
    '  jjjjjjj  ',
    '   lL Ll   ',
    '   lL Ll   ',
    '   kk kk   ',
    '   kk kk   ',
  ];
  const clothing = {
    h: '#654533',
    H: '#af7f4b',
    t: '#be9069',
    j: '#345b53',
    J: '#498679',
    s: '#699b84',
    b: '#74503d',
    B: '#aa7e50',
    G: '#65e8c7',
    l: '#344752',
    L: '#495d61',
    k: '#493b38',
  };
  // Compact software raycaster for browsers without a GPU context.
  class CPURender {
    constructor(c) {
      this.canvas = c;
      this.ctx = c.getContext('2d', { alpha: false });
      this.type = 'CPU';
      this.meshFormat = 'voxels';
      this.detail = materials.detail;
      this.textureBytes = this.detail.byteLength;
      this.calls = 1;
      this.tris = 0;
    }
    install() {}
    remove() {}
    reset() {}
    draw(g, settings, alpha = 1) {
      if (performance.now() - (this.last || 0) < 48) return;
      this.last = performance.now();
      const c = this.canvas,
        W = [144, 188, 224][settings.quality],
        H = Math.max(76, Math.round((W * c.clientHeight) / c.clientWidth));
      if (c.width !== W || c.height !== H) {
        c.width = W;
        c.height = H;
        this.im = this.ctx.createImageData(W, H);
      }
      if (!this.im) this.im = this.ctx.createImageData(W, H);
      if (this.depth?.length !== W * H) this.depth = new Float32Array(W * H);
      const pixels = this.im.data,
        { r, u, f, eye: o, third } = camera(g, settings, alpha, W/H),
        [ox, oy, oz] = o,
        underwater = g.get(...o.map(Math.floor)) === 7,
        waterDepth = underwater ? cameraWaterDepth(g,o) : 0,
        { l, c: sky } = tint(g,underwater,waterDepth),
        h = Math.tan((settings.fov * Math.PI) / 360),
        ratio = W / H,
        depth = this.depth;
      const phase = settings.motion ? g.elapsed : 0;
      // Every ray starts in the camera's chunk. Resolve that map key once.
      const homeX = Math.floor(ox)>>4, homeZ = Math.floor(oz)>>4;
      const home = g.chunks.get(Voxel.key(homeX,homeZ))?.a;
      const flow = Math.floor(phase*2.5), waterColor = [0,0,0];
      const beacon = g.lights(30).length > 0;
      const lamps = g.lights(), localLightCache=new Map();
      const lampLight=(x,y,z)=>{
        if(!lamps.length)return 0;
        const k=x+','+y+','+z;
        if(localLightCache.has(k))return localLightCache.get(k);
        let value=0;
        for(const lamp of lamps){
          const d=Math.hypot(x+.5-lamp[0],y+.5-lamp[1],z+.5-lamp[2]);
          value+=Math.max(0,1-d/8)**2;
        }
        value=Math.min(1,value); localLightCache.set(k,value); return value;
      };
      const sunAngle = (g.time - 0.25) * Math.PI * 2;
      const sunX = Math.cos(sunAngle) * 0.86,
        sunY = Math.sin(sunAngle),
        sunZ = -Math.cos(sunAngle) * 0.51;
      depth.fill(100);
      for (let y = 0; y < H; y++) {
        let vy = (1 - (2 * y) / H) * h;
        for (let x = 0; x < W; x++) {
          let vx = ((2 * x) / W - 1) * h * ratio,
            dx = f[0] + r[0] * vx + u[0] * vy,
            dy = f[1] + u[1] * vy,
            dz = f[2] + r[2] * vx + u[2] * vy;
          let bx = Math.floor(ox),
            by = Math.floor(oy),
            bz = Math.floor(oz),
            sx = dx < 0 ? -1 : 1,
            sy = dy < 0 ? -1 : 1,
            sz = dz < 0 ? -1 : 1,
            tx = dx ? ((sx < 0 ? bx : bx + 1) - ox) / dx : 1e9,
            ty = dy ? ((sy < 0 ? by : by + 1) - oy) / dy : 1e9,
            tz = dz ? ((sz < 0 ? bz : bz + 1) - oz) / dz : 1e9,
            ix = Math.abs(1 / dx),
            iy = Math.abs(1 / dy),
            iz = Math.abs(1 / dz),
            d = 0,
            ax = 1,
            hit = 0,
            cx = homeX,
            cz = homeZ,
            chunk = home;
          while (d < 65 && by >= 0 && by < Voxel.H) {
            if (bx >> 4 !== cx || bz >> 4 !== cz) {
              cx = bx >> 4;
              cz = bz >> 4;
              chunk = g.chunks.get(Voxel.key(cx, cz))?.a;
            }
            hit = chunk ? chunk[Voxel.idx(bx & 15, by, bz & 15)] : 0;
            if (underwater && hit === 7) hit = 0;
            if (hit) break;
            if (tx < ty && tx < tz) {
              d = tx;
              tx += ix;
              bx += sx;
              ax = 0;
            } else if (ty < tz) {
              d = ty;
              ty += iy;
              by += sy;
              ax = 1;
            } else {
              d = tz;
              tz += iz;
              bz += sz;
              ax = 2;
            }
          }
          let rgb = sky,
            lighting = 1;
          if (hit && d < 65) {
            depth[y * W + x] = d;
            rgb = palette[hit];
            let fx = ox + dx * d,
              fy = oy + dy * d,
              fz = oz + dz * d,
              u = Math.floor((ax === 0 ? fz : fx) * pixelsPerBlock) & (detailSize-1),
              v = Math.floor((ax === 1 ? fz : fy) * pixelsPerBlock) & (detailSize-1);
            if ((hit === 1 || hit === 17) && (ax === 1 ? dy > 0 : fy - Math.floor(fy) < .74)) rgb = palette[2];
            const code = rgb === palette[2] ? 2 : pattern[hit];
            if (hit===7) v = (v+flow) & (detailSize-1);
            const texel = code & 4 ? u * detailSize + v : v * detailSize + u;
            const grain = this.detail[texel * 4 + (code & 3)] / 255;
            const contrast = code ? .46 : .16;
            lighting = (ax === 1 ? 1.04 : ax === 0 ? 0.8 : 0.68) * (0.45 + 0.55 * l) * (1 + (grain - .5) * contrast);
            if (hit === 9 || hit === 10 || hit === 11 || hit === 34) {
              const u=(ax===0?fz:fx)*4, v=(ax===1?fz:fy)*4;
              const q=Math.max(Math.abs(u-Math.floor(u)-.5),Math.abs(v-Math.floor(v)-.5));
              rgb=Voxel.hash(Math.floor(u),Math.floor(v),hit+981)>.59 && q<.36 ? palette[hit] : palette[3];
            }
            if (hit === 7) {
              // Bounded probes in this column, no extra rays or per-pixel arrays.
              const below=Voxel.idx(bx&15,by-1,bz&15);
              const deep=chunk[below]!==7 ? 0 : chunk[below-256]!==7 ? .35 : chunk[below-512]!==7 ? .68 : 1;
              const ripple=Math.sin(fx*1.8+fz*.8+phase*1.3);
              const crest=Math.max(0,ripple+grain-1.45)*.47;
              const sheen=.50*Math.max(0,1-Math.abs(dy))+crest;
              waterColor[0]=.055+sky[0]*sheen;
              waterColor[1]=.54-.26*deep+sky[1]*sheen;
              waterColor[2]=.49-.055*deep+sky[2]*sheen;
              rgb=waterColor;
              lighting=(.42+.58*l)*(1+(grain-.5)*.18);
            } else if (hit >= 28 && hit <= 31) {
              const a = ax === 0 ? fz : fx,
                b = ax === 1 ? fz : fy;
              const diamond = Math.abs(a - Math.floor(a) - 0.5) + Math.abs(b - Math.floor(b) - 0.5);
              if (Math.abs(diamond - (hit === 31 ? 0.3 : 0.42)) < 0.045) rgb = [0.86, 0.68, 0.37];
              else if (hit !== 31)
                rgb =
                  diamond < 0.31
                    ? hit === 28
                      ? [0.39, 0.74, 0.72]
                      : [0.36, 0.93, 0.81]
                    : [0.22, 0.31, 0.31];
            }
            const warmth=lampLight(bx,by,bz);
            if(warmth>0)rgb=rgb.map((v,i)=>v*(1+warmth*[.90,.55,.20][i]));
            if ([13,25,29,30,67,136].includes(hit)||Voxel.torchWall(hit)) lighting = 1.15;
            const target = g.hit;
            if (target && target.p[0] === bx && target.p[1] === by && target.p[2] === bz) {
              const a = ax === 0 ? fz : fx,
                b = ax === 1 ? fz : fy;
              if (
                Math.min(a - Math.floor(a), Math.ceil(a) - a, b - Math.floor(b), Math.ceil(b) - b) <
                0.018
              )
                rgb = [1, 0.91, 0.64];
            }
          } else {
            const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const elevation = dy / length;
            lighting = 1 - Math.max(0, elevation) * 0.27;
            let mountain = false;
            if (!underwater && elevation < .19 && elevation > -.34) {
              const az = Math.floor(Math.atan2(dz,dx)*81.48733)*.012271846;
              const slope = Math.sin(az*7+.5), crag = Math.sin(az*19), rock = Math.sin(az*43+.7);
              const ridge = Math.floor((.104+.041*slope+.026*crag+.012*rock)*96)/96;
              const hill = Math.floor((.041-.018*slope+.017*crag-.008*rock)*96)/96;
              const shade = (elevation < ridge ? .14 : 0) + (elevation < hill ? .15 : 0);
              if (shade) {
                mountain = true;
                const fade = shade * Math.min(1,(elevation+.34)/.35);
                rgb = [sky[0]*(1-fade), sky[1]*(1-.76*fade), sky[2]*(1-.58*fade)];
              }
            }
            if (!mountain && elevation > 0.04 && !underwater) {
              const solar = (dx * sunX + dy * sunY + dz * sunZ) / length;
              if (solar > 0.998) rgb = [1, 0.92, 0.69];
              else if (solar < -0.999) rgb = [0.82, 0.88, 0.96];
              else if (settings.quality > 0) {
                const tx = Math.floor((dx / (dy + 0.032)) * 7 + phase * 0.024) * 0.22;
                const tz = Math.floor((dz / (dy + 0.032)) * 12) * 0.15;
                if (Math.sin(tx) + Math.sin(tz) + Math.sin(tx * 0.7 + tz * 0.3) > 1.98)
                  rgb = [sky[0] * 0.61 + l * 0.39, sky[1] * 0.61 + l * 0.37, sky[2] * 0.67 + l * 0.3];
              }
              if (beacon) {
                const ribbon = Math.max(
                  0,
                  1 - Math.abs(elevation - 0.34 - 0.12 * Math.sin(Math.atan2(dz,dx) * 3 + phase * 0.07)) * 8,
                );
                rgb = [rgb[0] + ribbon * 0.05, rgb[1] + ribbon * 0.36, rgb[2] + ribbon * 0.23];
              }
            }
          }
          const fog = underwater ? (hit ? .22+.78*Voxel.clip((d-2+.52*waterDepth)/18,0,1) : 1) : hit ? Math.max(0, (d - 38) / 45) : 0;
          let at = (y * W + x) * 4;
          for (let i = 0; i < 3; i++)
            pixels[at + i] = (rgb[i] * lighting * (1 - fog) + sky[i] * fog) * 255;
          pixels[at + 3] = 255;
        }
      }
      this.ctx.putImageData(this.im, 0, 0);
      const drawSprite = (x, y, z, size, col) => {
        let v = [x - ox, y - oy, z - oz],
          dot = (t) => v.reduce((s, e, i) => s + e * t[i], 0),
          d = dot(f);
        if (d < 0.15) return;
        let xx = W * (0.5 + (dot(r) / (d * h * ratio)) * 0.5),
          yy = H * (0.5 - (dot(u) / (d * h)) * 0.5),
          w = (size * H) / (d * h * 2);
        if (xx < 0 || xx >= W || yy < 0 || yy >= H || depth[(yy | 0) * W + (xx | 0)] < d - 0.35) return;
        this.ctx.fillStyle = col;
        this.ctx.fillRect(xx - w / 2, yy - w / 2, w, w);
      };
      if (third) {
        if(g.p.riding){
          const fold=(g.divePose||0)*.52+(g.boostPose||0)*.19;
          const flap=.12+.23*Math.sin(settings.motion===false?0:g.wingPhase??phase*3.6)*(1-fold);
          for(let j=-9;j<=9;j++){
            const a=j*.26*(1-fold);
            drawSprite(g.p.x+r[0]*a,g.p.y+.69+Math.abs(a)*flap,g.p.z+r[2]*a,.32,g.nest?.selected?(Math.abs(j)===9?'#ffe174':'#b49fe7'):(Math.abs(j)===9?'#50efd4':'#25344b'));
          }
          for(let j=0;j<8;j++)drawSprite(g.p.x-Math.sin(g.p.yaw)*j*.27,g.p.y+.61,
            g.p.z+Math.cos(g.p.yaw)*j*.27,.75-j*.08,j===7?'#ffe174':'#25344b');
        }
        const pixel = 0.102,
          height = g.crouch ? 0.8 : 1;
        for (let row = 0; row < explorer.length; row++)
          for (let col = 0; col < explorer[row].length; col++) {
            const color = clothing[explorer[row][col]];
            if (!color) continue;
            const offset = (col - 5) * pixel;
            drawSprite(
              g.p.x + r[0] * offset,
              g.p.y + (g.p.riding?.41:0) + (explorer.length - row) * pixel * height,
              g.p.z + r[2] * offset,
              pixel * 1.05,
              color,
            );
          }
      }
      for (const m of g.mobs) {
        // The low-end software renderer also keeps recognizable silhouettes.
        const kind=m.kind||'Raspejante', boss=kind==='Guardião Prisma';
        const col=({Saltim:'#d6a56a',Musgato:'#5a946b',Luzerrante:'#50efd4',
          'Vigia de Cascalho':'#687580','Guardião Prisma':'#677c83',
          'Zumbi':'#87a18a',
          'Ovelha':'#eee9d9','Porco':'#e7a6ab','Vaca':'#755a4a','Galinha':'#eee9d9'})[kind]||'#366658';
        const bob=kind==='Saltim'?Math.max(0,Math.sin(m.gait||0))*(m.motion||0)*.14:
          kind==='Luzerrante'?.32+Math.sin(g.elapsed*3)*.07:0;
        const die=m.hp<=0?Math.max(.1,Math.min(1,(m.dying||0)/.55)):1;
        const scale=(boss?1.5:kind==='Vaca'?1.2:kind==='Ovelha'?1.08:
          kind==='Vigia de Cascalho'?1.15:kind==='Galinha'?.6:.85)*die*Voxel.farmScale(m);
        const color=m.hurt>0?'#efb169':col;
        if(kind==='Draco Rubro'){
          for(let j=-5;j<=5;j++){
            const a=.38*j*scale;
            drawSprite(m.x+r[0]*a,m.y+.9+Math.abs(a)*(.18+(settings.motion===false?0:.14*Math.sin(phase*5))),
              m.z+r[2]*a,.47*scale,Math.abs(j)%2?'#cc533d':'#873849');
          }
          drawSprite(m.x,m.y+1.15,m.z,.91*scale,m.wind>0?'#ffe174':'#e06f43');
          continue;
        }
        if(kind==='Galinha'){
          drawSprite(m.x,m.y+.40*scale,m.z,.85*scale,color);
          drawSprite(m.x,m.y+.84*scale,m.z-.2,.42*scale,col);
          drawSprite(m.x,m.y+1.12*scale,m.z-.2,.20*scale,'#b8645d');
          drawSprite(m.x,m.y+.77*scale,m.z-.35,.16*scale,'#cf9c59');continue;
        }
        drawSprite(m.x,m.y+.40*scale+bob,m.z,.85*scale,color);
        drawSprite(m.x,m.y+.84+bob,m.z,.53*scale,m.hurt>0?'#ffe39e':kind==='Musgato'?'#396e58':col);
        for(const side of [-1,1]){
          drawSprite(m.x+side*.19*scale,m.y+1.02*scale+bob,m.z,.13*scale,
            kind==='Luzerrante'?'#b49fe7':kind==='Saltim'?'#d6a56a':'#394f58');
          drawSprite(m.x+side*.13*scale,m.y+.92*scale+bob,m.z-.14,.09*scale,'#ffe174');
        }
        if(kind==='Luzerrante') for(const side of [-1,1])
          drawSprite(m.x+side*.39,m.y+.55+bob,m.z,.42,'#81dacb');
        if(kind==='Ovelha') {
          drawSprite(m.x,m.y+.70,m.z,.78*scale,'#eee9d9');
          drawSprite(m.x,m.y+.90,m.z-.33,.43*scale,'#867b73');
          drawSprite(m.x,m.y+1.08,m.z-.44,.09*scale,'#363b38');
        } else if (kind==='Porco') {
          drawSprite(m.x,m.y+.69,m.z-.22,.66*scale,'#e7a6ab');
          drawSprite(m.x,m.y+.67,m.z-.46,.32*scale,'#f1c1c0');
        } else if (kind==='Vaca') {
          drawSprite(m.x,m.y+.76,m.z,.83*scale,'#755a4a');
          drawSprite(m.x-.19,m.y+.97,m.z-.10,.31*scale,'#f4e2c3');
          drawSprite(m.x,m.y+1.07,m.z-.36,.38*scale,'#b8a08c');
        }
        if(kind==='Zumbi') {
          drawSprite(m.x,m.y+1.27+bob,m.z-.29,.36*scale,'#83a783');
          drawSprite(m.x-.13,m.y+1.39+bob,m.z-.36,.08,'#f3bb69');
          drawSprite(m.x+.13,m.y+1.39+bob,m.z-.36,.08,'#f3bb69');
        }
        if(boss) drawSprite(m.x,m.y+1.59,m.z,.34,'#b49fe7');
      }
      for (const p of g.fragments) drawSprite(p.x, p.y, p.z, 0.11, '#' + Voxel.blocks[p.b].hex);
      for (const d of g.drops) drawSprite(d.x, d.y + 0.25, d.z, 0.28, '#' + Voxel.blocks[d.b].hex);
      if (g.bag) drawSprite(g.bag.x, g.bag.y + 0.4, g.bag.z, 0.65, '#b58e5d');
    }
  }
  function create(c) {
    let gl = c.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false });
    if (gl) {
      try {
        return new GLRender(c, gl);
      } catch (e) {
        console.warn(e);
        const n = c.cloneNode();
        c.replaceWith(n);
        c = n;
      }
    }
    c.style.imageRendering = 'pixelated';
    return new CPURender(c);
  }
  return { create, basis, camera, materials };
})();
