import assert from 'node:assert/strict';
import test from 'node:test';

import { buildLandscapeDensityField } from './spatial-landscape-density.js';

test('creates a finite empty landscape field', () => {
  const field = buildLandscapeDensityField([]);

  assert.ok(field.width > 0);
  assert.ok(field.height > 0);
  assert.equal(field.nodeHeights.length, 0);
  assert.ok([...field.heights].every(Number.isFinite));
});

test('dense thoughts rise above an isolated thought', () => {
  const points = [
    ...Array.from({ length: 20 }, (_, index) => ({
      id: `dense-${index}`,
      x: (index % 5) * 2,
      z: Math.floor(index / 5) * 2,
      color: [0.4, 0.3, 0.8],
    })),
    { id: 'isolated', x: 500, z: 500, color: [0.2, 0.7, 0.6] },
  ];
  const field = buildLandscapeDensityField(points);
  const heightById = new Map(field.nodeHeights.map(({ id, height }) => [id, height]));

  assert.ok(heightById.get('dense-7') > heightById.get('isolated'));
  assert.ok([...field.colors].every(Number.isFinite));
  assert.ok([...field.alpha].every(Number.isFinite));
});
