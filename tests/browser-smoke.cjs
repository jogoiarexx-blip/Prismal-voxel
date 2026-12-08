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
        const renderer=View.create(canvas);
        if(renderer.type!=='WebGL')throw Error('WebGL compilation/link failed');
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
          // Render an isolated pond with shallow/deep columns and a bank.
          const cache=new Map();
          for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)cache.set(Voxel.key(x,z),{a:new Uint8Array(Voxel.H*256),top:75});
          const blocks=cache.get('0,0').a;
          for(let x=0;x<16;x++)for(let z=0;z<16;z++){
            blocks[Voxel.idx(x,60,z)]=3;
            for(let y=61;y<= (x<4?61:67);y++)blocks[Voxel.idx(x,y,z)]=7;
          }
          const pond=Voxel.makeJob({cx:0,cz:0,seed:1,edits:{},sites:[],generator:5,rev:1,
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
          out.push({experimental,meshBytes:renderer.meshBytes,drawCalls:renderer.calls,water:true});
        }finally{session.stop();renderer.canvas.remove();}
      }
      return out;
    });
    assert.equal(results.length,2);assert.deepEqual(errors,[]);
    console.log('WebGL smoke PASS',results);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
