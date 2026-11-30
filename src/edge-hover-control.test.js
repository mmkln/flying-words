import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createElementRightEdgeResolver,
  createViewportLeftEdgeResolver,
} from './edge-hover-control.js';

const button = { offsetHeight: 52 };
const panelRect = {
  top: 0,
  right: 390,
  bottom: 800,
};

test('positions an opening control inside the left viewport edge', () => {
  const resolve = createViewportLeftEdgeResolver({
    button,
    getViewportHeight: () => 800,
  });

  assert.deepEqual(resolve({ clientX: 12, clientY: 300 }), {
    x: 0,
    y: 300,
  });
});

test('ignores a pointer away from the left viewport edge', () => {
  const resolve = createViewportLeftEdgeResolver({
    button,
    getViewportHeight: () => 800,
  });

  assert.equal(resolve({ clientX: 40, clientY: 300 }), null);
});

test('positions a closing control completely after the panel edge', () => {
  const resolve = createElementRightEdgeResolver({
    element: { getBoundingClientRect: () => panelRect },
    button,
  });

  assert.deepEqual(resolve({ clientX: 392, clientY: 300 }), {
    x: 390,
    y: 300,
  });
});

test('ignores a pointer outside the panel edge activation zone', () => {
  const resolve = createElementRightEdgeResolver({
    element: { getBoundingClientRect: () => panelRect },
    button,
  });

  assert.equal(resolve({ clientX: 500, clientY: 300 }), null);
});

test('clamps both edge controls inside their vertical bounds', () => {
  const resolveViewport = createViewportLeftEdgeResolver({
    button,
    getViewportHeight: () => 800,
  });
  const resolvePanel = createElementRightEdgeResolver({
    element: { getBoundingClientRect: () => panelRect },
    button,
  });

  assert.deepEqual(resolveViewport({ clientX: 0, clientY: 2 }), {
    x: 0,
    y: 34,
  });
  assert.deepEqual(resolvePanel({ clientX: 390, clientY: 2 }), {
    x: 390,
    y: 34,
  });
});
