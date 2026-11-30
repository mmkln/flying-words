import assert from 'node:assert/strict';
import test from 'node:test';

import { createHistoryEdgeNavigation } from './history-edge-navigation.js';

function createControl() {
  return {
    enabled: false,
    enable() { this.enabled = true; },
    disable() { this.enabled = false; },
  };
}

function createFixture({ available = true } = {}) {
  const openControl = createControl();
  const closeControl = createControl();
  const navigation = createHistoryEdgeNavigation({
    openControl,
    closeControl,
    availabilityQuery: { matches: available },
  });
  return { openControl, closeControl, navigation };
}

test('enables only the opening control while History is closed', () => {
  const { openControl, closeControl, navigation } = createFixture();
  navigation.sync({ historyOpen: false });
  assert.equal(openControl.enabled, true);
  assert.equal(closeControl.enabled, false);
});

test('enables only the closing control for an open History palette', () => {
  const { openControl, closeControl, navigation } = createFixture();
  navigation.sync({ historyOpen: true, presentation: 'palette' });
  assert.equal(openControl.enabled, false);
  assert.equal(closeControl.enabled, true);
});

test('disables both controls for an open modal', () => {
  const { openControl, closeControl, navigation } = createFixture();
  navigation.sync({ historyOpen: true, presentation: 'modal' });
  assert.equal(openControl.enabled, false);
  assert.equal(closeControl.enabled, false);
});

test('disables both controls when edge navigation is unavailable', () => {
  const { openControl, closeControl, navigation } = createFixture({
    available: false,
  });
  navigation.sync({ historyOpen: false });
  assert.equal(openControl.enabled, false);
  assert.equal(closeControl.enabled, false);
});
