'use strict';
// Run on a real Chromium WebGL context (SwiftShader in CI), never a GL mock.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.ttf':'font/ttf'};
const server=http.createServer(async(req,res)=>{
  try{
    const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(p!==root&&!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const file=p===root?path.join(root,'index.html'):p;
    const data=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(data);
  }catch{res.writeHead(404).end();}
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:960,height:600},serviceWorkers:'block'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});
    const results=await page.evaluate(async()=>{
      const out=[];
      for(const experimental of [false,true]){
        const canvas=document.createElement('canvas');
        canvas.style.cssText='position:fixed;width:320px;height:240px;top:0;left:0';
        document.body.append(canvas);
        const ctx=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});
        if(!ctx)throw Error('WebGL unavailable');
        const uploads=[];
        const send=ctx.texImage2D.bind(ctx);
        ctx.texImage2D=(...args)=>{uploads.push(args[8]);return send(...args);};
        const renderer=View.create(canvas);
        if(renderer.type!=='WebGL')throw Error('WebGL compilation/link failed');
        const textures=renderer.materials;
        if(uploads.length!==2||renderer.textureBytes!==22868||uploads[1]!==View.materials.detail)
          throw Error('Unexpected material allocations');
        for(const block of Voxel.blocks){
          const bytes=uploads[0],offset=block.id*4;
          const rgb=bytes[offset]*65536+bytes[offset+1]*256+bytes[offset+2];
          if(rgb!==parseInt(block.hex,16))throw Error('Palette mismatch '+block.id);
        }
        const settings={...Saves.settings(),quality:0,sectionMeshes:experimental,terrainLOD:experimental,mobLOD:experimental};
        const rec=Game.fresh('CI smoke','prisma-ci-smoke','creative','peaceful',5);
        const session=new Game.Session(rec,renderer,settings,()=>{},()=>{});
        try{
          const deadline=performance.now()+20000;
          while(!session.ready&&performance.now()<deadline)await new Promise(r=>setTimeout(r,30));
          if(!session.ready)throw Error('Worker did not load initial chunk');
          session.paused=false;
          session.tick(1/60);
          renderer.draw(session,settings,1);
          const error=renderer.gl.getError();
          if(error!==renderer.gl.NO_ERROR)throw Error('GL error '+error);
          if(!renderer.meshes.size||!renderer.meshBytes||renderer.calls<2)throw Error('No terrain rendered');
          const indices=renderer.quadIndices;
          if(!indices||!ctx.isBuffer(indices)||!renderer.indexBytes||renderer.indexBytes>16384*12)
            throw Error('Worker did not deliver indexed terrain');
          // Render an isolated pond with shallow/deep columns and a bank.
          const cache=new Map();
          for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)cache.set(Voxel.key(x,z),{a:new Uint8Array(Voxel.H*256),top:75});
          const blocks=cache.get('0,0').a;
          for(let x=0;x<16;x++)for(let z=0;z<16;z++){
            blocks[Voxel.idx(x,60,z)]=3;
            for(let y=61;y<= (x<4?61:67);y++)blocks[Voxel.idx(x,y,z)]=7;
          }
          const pond=Voxel.makeJob({cx:0,cz:0,seed:1,edits:{},sites:[],generator:5,rev:1,meshFormat:renderer.meshFormat,
            ...(experimental?{sections:Array.from({length:Voxel.sectionCount},(_,i)=>i)}:{})},cache);
          renderer.reset();renderer.install('0,0',pond);
          session.chunks.set('0,0',{a:pond.a});
          session.time=.5;session.p.x=8;session.p.z=8;session.p.y=68;session.p.pitch=-.7;
          session.previousEye=session.eye();
          for(const quality of [0,1,2]){
            settings.quality=quality;renderer.draw(session,settings,1);
            if(renderer.gl.getError()!==renderer.gl.NO_ERROR)throw Error('Water surface GL error');
          }
          session.p.y=62;session.previousEye=session.eye();renderer.draw(session,settings,1);
          if(renderer.gl.getError()!==renderer.gl.NO_ERROR)throw Error('Underwater GL error');
          // Compare actual rendered pixels of the same stone wall under two lamp types.
          const roomCache=new Map();
          for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)roomCache.set(Voxel.key(x,z),{a:new Uint8Array(Voxel.H*256),top:75});
          const wall=roomCache.get('0,0').a;
          for(let x=5;x<=10;x++)for(let y=64;y<=70;y++)wall[Voxel.idx(x,y,5)]=3;
          // Keep one legacy job to exercise the unindexed fallback as well.
          const room=Voxel.makeJob({cx:0,cz:0,seed:1,edits:{},sites:[],generator:5,rev:2,
            ...(experimental?{sections:Array.from({length:Voxel.sectionCount},(_,i)=>i)}:{})},roomCache);
          renderer.reset();renderer.install('0,0',room);session.chunks.set('0,0',{a:room.a});
          session.p.x=8;session.p.y=65;session.p.z=9;session.p.yaw=0;session.p.pitch=0;
          session.previousEye=session.eye();session.time=0;session.hit=null;
          settings.quality=1;settings.motion=false;settings.thirdPerson=false;
          const lamp=[8,67,7];let active=[];
          session.lights=block=>block==null?active:[];
          const sample=()=>{
            renderer.draw(session,settings,1);
            const gl=renderer.gl,px=new Uint8Array(4);
            gl.readPixels(Math.floor(renderer.canvas.width/2),Math.floor(renderer.canvas.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
            if(gl.getError()!==gl.NO_ERROR)throw Error('Lighting GL error');
            return Array.from(px);
          };
          const dark=sample();
          lamp.block=25;active=[lamp];const warm=sample();
          lamp.block=30;const cool=sample();
          if(warm[0]<=dark[0]||cool[1]<=dark[1]||warm[0]<=cool[0]||cool[1]<=warm[1])
            throw Error('Unexpected lamp colors: '+JSON.stringify({dark,warm,cool}));
          if(!experimental){
            // Look at each face of a single stone block. The indexed path must
            // match the two-sided reference and must not expose sky through it.
            const isolated=new Map();
            for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)
              isolated.set(Voxel.key(x,z),{a:new Uint8Array(Voxel.H*256),top:72});
            isolated.get('0,0').a[Voxel.idx(8,66,8)]=3;
            const job={cx:0,cz:0,seed:1,edits:{},sites:[],generator:5,rev:1};
            const raw=Voxel.makeJob(job,isolated);
            const compact=Voxel.makeJob({...job,meshFormat:renderer.meshFormat},isolated);
            const g={time:.5,elapsed:0,seed:1,p:{},mobs:[],drops:[],fragments:[],
              preview:()=>null,get:()=>0,lights:()=>[],eye:()=>g.pos};
            const color=()=>{
              renderer.draw(g,{...settings,quality:0,weatherEffects:false},1);
              const pixel=new Uint8Array(4);
              ctx.readPixels(canvas.width>>1,canvas.height>>1,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,pixel);
              if(ctx.getError()!==ctx.NO_ERROR)throw Error('Face rendering failed');
              return pixel;
            };
            const half=Math.PI/2;
            for(const [x,y,z,yaw,pitch] of [[0,0,2,0,0],[0,0,-2,Math.PI,0],
              [2,0,0,-half,0],[-2,0,0,half,0],[0,2,0,0,-half],[0,-2,0,0,half]]){
              g.pos=[8.5+x,66.5+y,8.5+z];g.p={yaw,pitch};
              renderer.reset();const sky=color();
              renderer.install('0,0',raw);const expected=color();
              renderer.install('0,0',compact);const actual=color();
              if(actual.every((v,i)=>v===sky[i])||actual.some((v,i)=>Math.abs(v-expected[i])>2))
                throw Error('Missing or distorted face '+[x,y,z]);
            }
            // The same chunk has stone ahead and water behind. Compare every
            // pixel with the whole-chunk fallback in both directions.
            const split=Voxel.makeJob({...job,meshFormat:renderer.meshFormat,
              edits:{'0,0':{[Voxel.idx(8,66,14)]:7}}},isolated);
            if(!split.solidBounds||!split.alphaBounds)throw Error('Missing per-buffer bounds');
            const full={...split,solidBounds:null,alphaBounds:null};
            g.pos=[8.5,67.6,11.5];
            const pixels=(mesh,motion=false)=>{
              renderer.install('0,0',mesh);
              renderer.draw(g,{...settings,quality:1,motion,weatherEffects:false},1);
              const data=new Uint8Array(canvas.width*canvas.height*4);
              ctx.readPixels(0,0,canvas.width,canvas.height,ctx.RGBA,ctx.UNSIGNED_BYTE,data);
              if(ctx.getError()!==ctx.NO_ERROR)throw Error('Frame readback failed');
              return data;
            };
            for(const yaw of [0,Math.PI]){
              g.p={yaw,pitch:-.34};
              const expected=pixels(full);
              if(renderer.calls!==3)throw Error('Missing uncropped reference draw');
              const actual=pixels(split);
              if(renderer.calls!==2||expected.some((v,i)=>v!==actual[i]))
                throw Error('Culling lost pixels or retained a hidden draw');
            }
            const frozen=pixels(split);
            g.elapsed=12;
            if(pixels(split).some((v,i)=>v!==frozen[i]))throw Error('Reduced motion changed water');
            if(pixels(split,true).every((v,i)=>v===frozen[i]))throw Error('Water did not animate');
            // A stationary guide uploads one outline and one shared-material mesh.
            g.p={yaw:0,pitch:-.3};
            g.hit={p:[8,66,8],b:3};
            const draft={pos:[8,67,8],b:49,valid:true};
            g.preview=()=>draft;
            const drawGuide=quality=>renderer.draw(g,{...settings,quality,weatherEffects:false},1);
            const upload=ctx.bufferData;
            let uploads=0;
            ctx.bufferData=function(...args){uploads++;return upload.apply(this,args)};
            try{
              drawGuide(1);drawGuide(1);drawGuide(1);
              if(uploads!==2||!renderer.guideFaces||renderer.guideLines!==72)
                throw Error('Stationary stair guide failed '+uploads+' / '+renderer.guideLines);
              draft.b=50;drawGuide(1);
              if(uploads!==4)throw Error('Stair rotation did not refresh guide');
              draft.valid=false;drawGuide(1);
              if(renderer.guideFaces||renderer.guideLines<=72)throw Error('Invalid guide failed');
              draft.valid=true;drawGuide(0);
              if(renderer.guideFaces)throw Error('Unexpected textured guide on low');
              draft.b=57;drawGuide(2);
              if(!renderer.guideFaces||renderer.guideLines!==72)throw Error('Incomplete door');
              Object.assign(draft,{b:126,partnerB:130,partnerPos:[8,67,7]});drawGuide(2);
              if(renderer.guideLines!==72||!renderer.guideFaces)throw Error('Incomplete bed');
              if(ctx.getError()!==ctx.NO_ERROR||!ctx.getParameter(ctx.DEPTH_WRITEMASK)||ctx.isEnabled(ctx.BLEND))
                throw Error('Guide leaked GL state');
            }finally{ctx.bufferData=upload}
            // Compare every pixel in a controlled scene, using the real indexed draws.
            renderer.reset();
            g.hit=null;g.preview=()=>null;g.p={yaw:0,pitch:0};g.pos=[8,67,10];
            g.mobs=[{x:8,y:66,z:-9,kind:'Zumbi',hp:8}];
            for(let x=-1;x<=1;x++)for(let z=-2;z<=1;z++)
              isolated.set(Voxel.key(x,z),{a:new Uint8Array(Voxel.H*256),top:100});
            const behind=isolated.get('0,-1').a;
            for(let x=1;x<15;x++)for(let y=60;y<75;y++)
              behind[Voxel.idx(x,y,2)]=(x+y)%2?3:8;
            behind[Voxel.idx(9,66,3)]=16;
            const make=(cz,extra={})=>Voxel.makeJob({...job,cz,meshFormat:renderer.meshFormat,...extra},isolated);
            const wall=(id,gap=false)=>{
              const edits={};
              for(let x=0;x<16;x++)for(let y=59;y<75;y++)
                if(!gap||x<6||x>9||y>69||y<65)edits[Voxel.idx(x,y,6)]=id;
              renderer.install('0,0',make(0,{edits:{'0,0':edits}}));
            };
            const compare=(label,quality=1)=>{
              const read=occlusion=>{
                renderer.draw(g,{...settings,quality,occlusion,motion:false,weatherEffects:false},1);
                const data=new Uint8Array(canvas.width*canvas.height*4);
                ctx.readPixels(0,0,canvas.width,canvas.height,ctx.RGBA,ctx.UNSIGNED_BYTE,data);
                if(ctx.getError()!==ctx.NO_ERROR)throw Error('GL error '+label);
                return {data,calls:renderer.calls,tris:renderer.tris};
              };
              const ref=read(false),opt=read(true);
              if(ref.data.some((v,i)=>v!==opt.data[i])||opt.calls>ref.calls||opt.tris>ref.tris)
                throw Error('Visibility mismatch '+label);
              return [ref.calls,opt.calls,ref.tris,opt.tris];
            };
            renderer.install('0,-1',make(-1));
            wall(3);
            const saved=compare('wall');
            if(renderer.hiddenBatches!==2||renderer.hiddenMobs!==1||saved[0]<=saved[1])
              throw Error('Wall missed '+[saved,renderer.hiddenBatches,renderer.hiddenMobs]);
            const hits=renderer.visibilityHits;
            renderer.draw(g,{...settings,quality:1,occlusion:true,motion:false,weatherEffects:false},1);
            if(renderer.calls!==saved[1]||renderer.tris!==saved[3])throw Error('Stale static draw');
            if(renderer.visibilityHits<=hits)throw Error('Visibility cache miss');
            wall(3,true);compare('opening');
            if(renderer.hiddenMobs||renderer.hiddenBatches)throw Error('Stale wall');
            for(const id of [16,7,6,18]){
              wall(id);compare('non-occluder '+id,0);
              if(renderer.hiddenMobs)throw Error('Invalid occluder '+id);
            }
            wall(3);g.pos=[16.3,67,10];g.p.yaw=-.35;
            compare('edge',2);
            renderer.remove('0,0');
            g.pos=[8,67,10];g.p.yaw=0;compare('wall removed');
            if(renderer.hiddenMobs)throw Error('Removed wall still active');
            g.mobs=[];
            for(let y=8;y<12;y++)for(let x=1;x<14;x++)behind[Voxel.idx(x,y,3)]=3;
            isolated.get('0,-1').ht=null;
            renderer.install('0,-1',make(-1));
            const bands=compare('underground');
            if(!renderer.skippedBands||bands[2]<=bands[3])throw Error('Deep geometry not skipped');
            renderer.install('0,-1',make(-1,{sections:[0,3,4]}));wall(3);
            compare('sections');
            console.log('Visibility: calls and triangles before/after',JSON.stringify({saved,bands}));
            renderer.reset();renderer.install('0,0',room);
          }
          // Force a storm from the deterministic timeline, then verify the
          // real precipitation batch and the reduced-motion option.
          let stormIndex=0;
          while(stormIndex<1000&&Voxel.hash(stormIndex,17,session.seed^3981)<.91)stormIndex++;
          if(stormIndex===1000)throw Error('Storm sample missing');
          session.elapsed=stormIndex*150;session.region=null;session.misty=false;
          session.p.x=8;session.p.y=72;session.p.z=8;session.previousEye=session.eye();
          settings.motion=true;settings.weatherEffects=true;settings.quality=2;
          renderer.draw(session,settings,1);
          if(renderer.gl.getError()!==renderer.gl.NO_ERROR||renderer.rainDrops<=0||renderer.rainDrops>120)
            throw Error('Rain rendering failed: '+renderer.rainDrops);
          const rainDrops=renderer.rainDrops;
          settings.motion=false;renderer.draw(session,settings,1);
          if(renderer.rainDrops!==0||renderer.gl.getError()!==renderer.gl.NO_ERROR)throw Error('Reduced-motion rain failure');
          settings.motion=true;settings.weatherEffects=false;renderer.draw(session,settings,1);
          if(renderer.rainDrops!==0||renderer.gl.getError()!==renderer.gl.NO_ERROR)throw Error('Weather toggle failure');
          // Furnished room: existing block IDs and shared opaque/glass batches.
          const houseCache=new Map();
          for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)houseCache.set(Voxel.key(x,z),{a:new Uint8Array(Voxel.H*256),top:75});
          const house=houseCache.get('0,0').a;
          for(let x=3;x<=12;x++)for(let z=3;z<=12;z++)house[Voxel.idx(x,63,z)]=(x+z)%2?74:8;
          const finishes=[48,66,75,92,57,68,20,65];
          for(let x=4;x<=11;x++)for(let y=64;y<=67;y++)house[Voxel.idx(x,y,4)]=finishes[x-4];
          const furniture=[78,79,83,84,87,88,77,15];
          for(let i=0;i<furniture.length;i++)house[Voxel.idx(4+i,64,6)]=furniture[i];
          const furnished=Voxel.makeJob({cx:0,cz:0,seed:1,edits:{},sites:[],generator:5,rev:3,meshFormat:renderer.meshFormat,
            ...(experimental?{sections:Array.from({length:Voxel.sectionCount},(_,i)=>i)}:{})},houseCache);
          renderer.reset();renderer.install('0,0',furnished);session.chunks.set('0,0',{a:furnished.a});
          session.p.x=8;session.p.y=64;session.p.z=10;session.p.yaw=0;session.p.pitch=-.16;
          session.previousEye=session.eye();session.time=.5;active=[];
          for(const quality of [0,1,2]){
            settings.quality=quality;renderer.draw(session,settings,1);
            if(renderer.gl.getError()!==renderer.gl.NO_ERROR||renderer.calls<3)throw Error('Architecture render failed');
          }
          if(indices!==renderer.quadIndices||!ctx.isBuffer(indices)||!ctx.getParameter(ctx.DEPTH_WRITEMASK)||
             ctx.getParameter(ctx.DEPTH_FUNC)!==ctx.LESS||ctx.isEnabled(ctx.BLEND))
            throw Error('Index reuse or depth state changed');
          if(uploads.length!==2||renderer.materials!==textures||!ctx.isTexture(textures.colors)||
              !ctx.isTexture(textures.detail))throw Error('Textures recreated on reset or quality change');
          out.push({experimental,textureBytes:renderer.textureBytes,meshBytes:renderer.meshBytes,drawCalls:renderer.calls,water:true,lighting:{dark,warm,cool},rainDrops,architecture:true});
        }finally{session.stop();renderer.canvas.remove();}
      }
      // Use a real Canvas2D context to verify the in-hand miniature. The
      // same item must not repaint or allocate new detail data every frame.
      const hand=document.createElement('canvas');
      const held=new PrismaHeld.View(hand,Voxel,View.materials);
      const player={inv:[{b:1},{b:8},{b:5}],selected:0};
      const draw=held.ctx.drawImage.bind(held.ctx),tiles=[];
      held.ctx.drawImage=(...args)=>{tiles.push(args[0]);draw(...args);};
      const pixels=new Set();
      for(player.selected=0;player.selected<3;player.selected++){
        held.update(player,{},1/60,true);
        held.update(player,{},1/60,true);
        pixels.add(hand.toDataURL());
      }
      if(tiles.length!==9||new Set(tiles).size!==1||pixels.size!==3)
        throw Error('In-hand texture reuse failed');
      return out;
    });
    assert.equal(results.length,2);assert.deepEqual(errors,[]);
    console.log('WebGL smoke PASS',results);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
