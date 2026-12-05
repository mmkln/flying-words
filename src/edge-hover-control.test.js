import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createEdgeHoverControl,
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

test('keeps an edge control at its first hover position until it hides', () => {
  let onPointerMove;
  let pendingFrame = null;
  let pendingHide = null;
  const edgeButton = {
    offsetHeight: 52,
    style: {},
    classList: { add() {}, remove() {} },
    setAttribute() {},
    matches: () => false,
    addEventListener() {},
    removeEventListener() {},
  };
  const control = createEdgeHoverControl({
    button: edgeButton,
    resolvePosition: createViewportLeftEdgeResolver({
      button: edgeButton,
      getViewportHeight: () => 800,
    }),
    onActivate() {},
    pointerTarget: {
      addEventListener(type, listener) {
        if (type === 'pointermove') onPointerMove = listener;
      },
      removeEventListener() {},
    },
    requestFrame(callback) {
      pendingFrame = callback;
      return 1;
    },
    cancelFrame() { pendingFrame = null; },
    setTimer(callback) {
      pendingHide = callback;
      return 1;
    },
    clearTimer() { pendingHide = null; },
  });
  const move = (clientX, clientY) => {
    onPointerMove({ clientX, clientY, pointerType: 'mouse' });
    const frame = pendingFrame;
    pendingFrame = null;
    frame?.();
  };

  control.enable();
  move(10, 100);
  assert.equal(edgeButton.style.top, '100px');

  move(10, 200);
  assert.equal(edgeButton.style.top, '100px');
  assert.equal(pendingFrame, null);

  move(100, 200);
  move(10, 250);
  assert.equal(edgeButton.style.top, '100px');

  move(100, 250);
  const hide = pendingHide;
  pendingHide = null;
  hide();
  move(10, 300);
  assert.equal(edgeButton.style.top, '300px');
  control.destroy();
});
