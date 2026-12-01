import assert from 'node:assert/strict';
import test from 'node:test';

import {
  boardLandscapePlanKey,
  buildBoardLandscapePlan,
} from './spatial-board-landscape.js';
import {
  UNASSIGNED_BOARD_GROUP_ID,
  collectBoardLandscapeGroups,
} from './spatial-board-groups.js';

const nodes = [
  { id: 'a', text: 'Alpha text', boardGroups: [{ id: 'board-a', title: 'Alpha' }] },
  { id: 'b', text: 'Beta text', boardGroups: [{ id: 'board-b', title: 'Beta' }] },
  {
    id: 'bridge',
    boardGroups: [
      { id: 'board-a', title: 'Alpha' },
      { id: 'board-b', title: 'Beta' },
    ],
  },
  { id: 'loose', boardGroups: [] },
];

test('derives Board groups and one explicit No Board region', () => {
  const groups = collectBoardLandscapeGroups(nodes);

  assert.deepEqual(
    groups.map(({ id, count }) => ({ id, count })),
    [
      { id: 'board-a', count: 2 },
      { id: 'board-b', count: 2 },
      { id: UNASSIGNED_BOARD_GROUP_ID, count: 1 },
    ],
  );
});

test('uses Board membership as the only terrain geometry', () => {
  const plan = buildBoardLandscapePlan(nodes);
  const noLinks = buildBoardLandscapePlan(nodes, []);
  const unrelatedLinks = buildBoardLandscapePlan(nodes, [
    { sourceId: 'a', targetId: 'b' },
  ]);

  assert.deepEqual(plan, noLinks);
  assert.deepEqual(plan, unrelatedLinks);
  assert.equal(plan.nodeLayoutById.get('a').groupId, 'board-a');
  assert.equal(plan.nodeLayoutById.get('loose').groupId, UNASSIGNED_BOARD_GROUP_ID);
  assert.notDeepEqual(
    plan.nodeLayoutById.get('a').layoutAnchor,
    plan.nodeLayoutById.get('b').layoutAnchor,
  );
});

test('keeps Board regions separated by their visual footprint', () => {
  const groups = buildBoardLandscapePlan(nodes).groups;

  groups.forEach((group, index) => {
    groups.slice(index + 1).forEach((other) => {
      assert.ok(
        Math.hypot(group.x - other.x, group.z - other.z)
          >= group.radius + other.radius,
      );
    });
  });
});

test('Board landscape keys depend on membership, not links or text', () => {
  const key = boardLandscapePlanKey(nodes);
  assert.equal(key, boardLandscapePlanKey([...nodes].reverse()));
  assert.equal(
    key,
    boardLandscapePlanKey(nodes.map((node) => (
      node.id === 'a' ? { ...node, text: 'Changed meaning' } : node
    ))),
  );
  assert.notEqual(
    key,
    boardLandscapePlanKey(nodes.map((node) => (
      node.id === 'a' ? { ...node, boardGroups: [] } : node
    ))),
  );
});
