'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Voxel = require('../js/world.js');
const source = fs.readFileSync(require.resolve('../js/render.js'), 'utf8');
const loadView = new Function('Voxel', source + '\nreturn View;');
const view = loadView(Voxel);
const { detailSize, pixelsPerBlock, pattern, detail } = view.materials;
assert.equal(detailSize & (detailSize - 1), 0, 'WebGL 1 repeat + mipmaps require power of two');
assert.equal(detailSize % pixelsPerBlock, 0);
assert.equal(detail.length, detailSize * detailSize * 4);
assert.ok(detail.byteLength <= 16384);
assert.strictEqual(detail, view.materials.detail);
assert.deepEqual(detail, loadView(Voxel).materials.detail, 'deterministic across reloads');
assert.ok(pattern.length >= Voxel.blocks.length);
for (const group of [[1,6,17,18,19,80],[2,3,4,9,10,11,34,48,54],[5,27,91],[8,12,49,53,68,83,84]]) {
  assert.ok(pattern[group[0]]);
  for (const id of group) assert.equal(pattern[id], pattern[group[0]]);
}
assert.equal(pattern[5] & 3, pattern[8] & 3);
assert.notEqual(pattern[5] & 4, pattern[8] & 4, 'planks transpose bark grain');
for (let channel = 0; channel < 4; channel++) {
  const values = new Set();
  for (let i = channel; i < detail.length; i += 4) values.add(detail[i]);
  assert.ok(values.size > 100, 'nonuniform material channel ' + channel);
}
// Exercise the actual software fallback, including its depth buffer cache.
const ctx = {
  createImageData: (w,h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  putImageData(im) { this.last = im.data; },
};
const canvas = { style:{}, clientWidth:240, clientHeight:144, getContext:k=>k==='2d'?ctx:null };
const cpu = view.create(canvas);
assert.equal(cpu.type, 'CPU');
assert.strictEqual(cpu.detail, detail);
const a = new Uint8Array(Voxel.H * 256);
a.fill(1, 64*256, 65*256);
const world = {
  p:{yaw:0,pitch:-1.1},eye:()=>[-8,66,-8],time:.5,get:()=>0,
  chunks:new Map([['-1,-1',{a}]]),lights:()=>[],mobs:[],fragments:[],drops:[],
};
function draw(quality) {
  cpu.last = -100;
  cpu.draw(world, {quality, fov:70, motion:false});
  assert.equal(cpu.depth.length, canvas.width * canvas.height);
  assert.ok(cpu.depth.some(v=>v<5));
  assert.ok(new Set(ctx.last).size > 40);
}
draw(0);
const depth = cpu.depth, before = ctx.last.slice();
draw(0);
assert.strictEqual(cpu.depth,depth);
assert.deepEqual(ctx.last,before);
draw(2);
assert.notStrictEqual(cpu.depth,depth);
assert.strictEqual(cpu.detail,detail);
require('../js/build-icons.js');
for (const id of [168,170]) assert.equal(globalThis.PRISMA_ITEMS[id],globalThis.PRISMA_ITEMS[id-1]);
console.log('PASS shared masks, deterministic detail, CPU pixels, negative coordinates, depth reuse and gate icons');
