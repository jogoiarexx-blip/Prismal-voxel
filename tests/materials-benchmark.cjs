'use strict';
// Optional: node tests/materials-benchmark.cjs ../previous .
// Set WATER=1 for a river view, sunset at the surface and a submerged camera.
// ROUNDS controls the number of three-view sweeps. Default is six per quality.
// Each directory contains a checkout of the game. No test code ships in the app.
// Synchronous pixel readback measures a fixed workload, not in-game FPS.
const { chromium } = require('playwright');
const path = require('node:path');
const assert = require('node:assert/strict');
function median(values) {
  const sorted = [...values].sort((a,b)=>a-b), i = Math.floor(sorted.length/2);
  return sorted.length % 2 ? sorted[i] : (sorted[i-1]+sorted[i])/2;
}

async function prepare(browser, directory) {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  for (const file of ['world.js', 'render.js', 'store.js']) {
    await page.addScriptTag({ path: path.resolve(directory, 'js', file) });
  }
  const info = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.style.cssText = 'position:fixed;inset:0;width:480px;height:270px';
    document.body.append(c);
    const renderer = View.create(c), gl = renderer.gl;
    if (!gl) throw Error('WebGL unavailable');
    const chunks = new Map(), cache = new Map(), seed = Voxel.seedHash('prisma-ci-smoke');
    for (let cz = -3; cz <= 3; cz++) for (let cx = -3; cx <= 3; cx++) {
      const key = Voxel.key(cx, cz);
      const mesh = Voxel.makeJob({ cx, cz, seed, edits:{}, sites:[], generator:5, rev:1, meshFormat:renderer.meshFormat }, cache);
      chunks.set(key, { a:mesh.a });
      renderer.install(key, mesh);
    }
    const g = {
      seed, chunks, p:{}, elapsed:20, radius:3, mobs:[], fragments:[], drops:[],
      eye:() => [g.p.x, g.p.y, g.p.z], preview:() => null, lights:() => [],
      get:(x,y,z) => chunks.get(Voxel.key(x >> 4, z >> 4))?.a[Voxel.idx(x & 15, y, z & 15)] || 0,
    };
    const pixel = new Uint8Array(4), settings = { ...Saves.settings(), weatherEffects:false };
    const terrain = [[2.5,67.62,3.5,1.35,-.13,.43],[10.5,62.8,-.2,1.9,-.18,.55],[-1.2,67.62,1,-1.65,-.05,.35]];
    const river = [[17.5,63.7,-.5,-.66,-.30,.47],[8,61.35,-22,3.13,-.07,.75],[17,59.1,.5,-.65,.08,.48]];
    window.drawViews = (quality,water) => (water?river:terrain).map(([x,y,z,yaw,pitch,time]) => {
      Object.assign(g.p, {x,y,z,yaw,pitch});
      g.time = time;
      settings.quality = quality;
      const start = performance.now();
      renderer.draw(g, settings, 1);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      const ms = performance.now() - start;
      if (gl.getError() !== gl.NO_ERROR) throw Error('WebGL draw failed');
      return { ms, geometry:[renderer.calls, renderer.tris, c.width, c.height] };
    });
    const indexBytes = renderer.indexBytes || 0;
    return { chunks:chunks.size, meshBytes:renderer.meshBytes, indexBytes,
      terrainBytes:renderer.meshBytes + indexBytes, uploadedBytes:renderer.meshUploadedBytes,
      textureBytes:renderer.textureBytes || 0 };
  });
  return { page, directory, info };
}

(async () => {
  const directories = process.argv.slice(2);
  if (!directories.length) directories.push(path.resolve(__dirname, '..'));
  const browser = await chromium.launch({
    headless:true, executablePath:process.env.CHROMIUM_PATH || undefined,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  });
  try {
    const water = process.env.WATER==='1';
    const rounds = Number(process.env.ROUNDS || 6);
    assert.ok(Number.isInteger(rounds) && rounds>0);
    console.log('Chromium', browser.version(), 'SwiftShader',water?'water':'terrain');
    const cases = [];
    for (const directory of directories) {
      const test = await prepare(browser, directory);
      cases.push(test);
      console.log(directory, test.info);
      assert.ok(test.info.terrainBytes <= cases[0].info.terrainBytes, 'Larger terrain buffers');
      if (cases[0].info.textureBytes) assert.equal(test.info.textureBytes, cases[0].info.textureBytes);
    }
    for (const quality of [0,1,2]) {
      let reference;
      for (const test of cases) {
        test.times = [];
        test.sweeps = [];
        const warmup = await test.page.evaluate(args => window.drawViews(...args), [quality,water]);
        test.geometry = warmup.map(v => v.geometry);
        reference ||= test.geometry;
        for(const [i,[calls,tris,w,h]] of test.geometry.entries()){
          const [maxCalls,maxTris,width,height] = reference[i];
          assert.deepEqual([w,h],[width,height]);
          assert.ok(calls>1 && calls<=maxCalls && tris>1 && tris<=maxTris, 'Unexpected draw volume');
        }
      }
      // Alternate the order to reduce the influence of changing host load.
      for (let round = 0; round < rounds; round++) {
        for (const test of round % 2 ? cases.slice().reverse() : cases) {
          const results = await test.page.evaluate(args => window.drawViews(...args), [quality,water]);
          assert.deepEqual(results.map(v => v.geometry), test.geometry);
          test.times.push(...results.map(v => v.ms));
          test.sweeps.push(results.reduce((total,v)=>total+v.ms,0));
        }
      }
      console.log('Quality',quality,'[draws, triangles, width, height]');
      for (const test of cases) {
        const times = test.times;
        // Compare adjacent sweeps so a load spike in one round has less
        // influence than when comparing two separate long-running averages.
        const ratios = test.sweeps.map((ms,i)=>ms/cases[0].sweeps[i]);
        console.log(test.directory, {geometry:test.geometry,frames:times.length,
          medianMs:+median(times).toFixed(1), pairedMedianRatio:+median(ratios).toFixed(3),
          meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(1)});
      }
    }
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
