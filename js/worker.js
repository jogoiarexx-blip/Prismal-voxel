'use strict';
importScripts('world.js');
const terrainCache = new Map();
self.onmessage = ({ data }) => {
  const result = Voxel.makeJob(data, terrainCache);
  const buffers = [result.a.buffer, result.solid.buffer, result.alpha.buffer];
  for (const section of result.sections || []) buffers.push(section.solid.buffer, section.alpha.buffer);
  self.postMessage(result, buffers);
};
