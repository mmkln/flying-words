import assert from 'node:assert/strict';
import test from 'node:test';
import { buildUndirectedAdjacency } from './graph-neighbourhood.js';
import { orbitLayout } from './spatial-orbit-layout.js';

test('orbit uses shortest paths, keeps disconnected nodes outside and recenters', () => {
  const adjacency = buildUndirectedAdjacency(['a','b','c','d','e'],
    ['ab','bc','cd','da','ba'].map(([sourceId, targetId]) => ({ sourceId, targetId })));
  const points = orbitLayout(adjacency, 'a');
  const radius = id => Math.hypot(points.get(id).x, points.get(id).y);
  assert.deepEqual([...adjacency.keys()].map(id => points.get(id).depth), [0,1,2,1,Infinity]);
  assert.ok(radius('e') > radius('c') && radius('c') > radius('b'));
  assert.equal(orbitLayout(adjacency, 'b').get('d').depth, 2);
  assert.deepEqual(orbitLayout(adjacency, 'a'), points);
  assert.equal(orbitLayout(adjacency, 'missing').size, 0);
});

test('orbit packs 3500 neighbours into separated rows with finite coordinates', () => {
  const ids = Array.from({ length: 3501 }, (_, i) => String(i));
  const graph = buildUndirectedAdjacency(ids,
    ids.slice(1).map(targetId => ({ sourceId: '0', targetId })));
  const start = performance.now();
  const points = orbitLayout(graph, '0');
  console.log('3501 nodes, orbit layout only (ms)', (performance.now() - start).toFixed(2));
  assert.equal(points.size, ids.length);
  const cells = new Map();
  for (const point of points.values()) {
    assert.ok(Number.isFinite(point.x) && Number.isFinite(point.y));
    const x = Math.floor(point.x / 32);
    const y = Math.floor(point.y / 32);
    for (let i = x-1; i <= x+1; i++) {
      for (let j = y-1; j <= y+1; j++) {
        for (const other of cells.get([i,j].join()) ?? []) {
          assert.ok(Math.hypot(point.x-other.x, point.y-other.y) >= 31.999);
        }
      }
    }
    const key = [x,y].join();
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(point);
  }
});
