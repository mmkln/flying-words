import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildConnectionLandscapePlan,
  connectionLandscapePlanKey,
} from './spatial-connection-landscape.js';

const nodes = [
  { id: 'a', text: 'Alpha', boardGroups: [{ id: 'board-a', title: 'Alpha' }] },
  { id: 'b', text: 'Beta', boardGroups: [{ id: 'board-b', title: 'Beta' }] },
  { id: 'bridge', text: 'Bridge', boardGroups: [] },
  { id: 'loose', text: 'Loose', boardGroups: [] },
];
const links = [
  { sourceId: 'a', targetId: 'bridge' },
  { sourceId: 'bridge', targetId: 'b' },
];

test('derives Connection landscape communities only from persisted links', () => {
  const plan = buildConnectionLandscapePlan(nodes, links);

  assert.equal(
    plan.nodeLayoutById.get('a').groupId,
    plan.nodeLayoutById.get('bridge').groupId,
  );
  assert.equal(plan.nodeLayoutById.get('loose').groupId, 'cluster:unlinked');
  assert.equal(plan.nodeLayoutById.get('loose').layoutAnchor.y, 0);
});

test('ignores Board membership and text in Connection landscape geometry', () => {
  const changedNodes = nodes.map((node) => (
    node.id === 'a'
      ? { ...node, text: 'Completely different', boardGroups: [] }
      : node
  ));

  assert.deepEqual(
    buildConnectionLandscapePlan(nodes, links),
    buildConnectionLandscapePlan(changedNodes, links),
  );
  assert.equal(
    connectionLandscapePlanKey(nodes, links),
    connectionLandscapePlanKey(changedNodes, links),
  );
});

test('Connection landscape keys change only with graph topology', () => {
  assert.equal(
    connectionLandscapePlanKey(nodes, links),
    connectionLandscapePlanKey([...nodes].reverse(), [...links].reverse()),
  );
  assert.notEqual(
    connectionLandscapePlanKey(nodes, links),
    connectionLandscapePlanKey(nodes, links.slice(0, 1)),
  );
});
