import assert from 'node:assert/strict';
import test from 'node:test';

import { getPanelEdgePosition } from './panel-edge-dismiss.js';

const panelRect = {
  top: 0,
  right: 390,
  bottom: 800,
};

test('positions the control completely after the panel edge', () => {
  assert.deepEqual(
    getPanelEdgePosition({
      pointerX: 392,
      pointerY: 300,
      panelRect,
      controlHeight: 52,
    }),
    { x: 390, y: 300 },
  );
});

test('ignores a pointer outside the edge activation zone', () => {
  assert.equal(
    getPanelEdgePosition({
      pointerX: 500,
      pointerY: 300,
      panelRect,
      controlHeight: 52,
    }),
    null,
  );
});

test('clamps the control inside the panel vertically', () => {
  assert.deepEqual(
    getPanelEdgePosition({
      pointerX: 390,
      pointerY: 2,
      panelRect,
      controlHeight: 52,
    }),
    { x: 390, y: 34 },
  );
});
