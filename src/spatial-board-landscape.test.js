import assert from 'node:assert/strict';
import test from 'node:test';

import {
  UNASSIGNED_BOARD_GROUP_ID,
  boardLandscapePlanKey,
  buildBoardLandscapePlan,
  collectBoardLandscapeGroups,
} from './spatial-board-landscape.js';

const nodes = [
  { id: 'a', boardGroups: [{ id: 'board-a', title: 'Alpha' }] },
  { id: 'b', boardGroups: [{ id: 'board-b', title: 'Beta' }] },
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

test('places a multi-Board thought between both Board anchors', () => {
  const plan = buildBoardLandscapePlan(nodes);
  const groupById = new Map(plan.groups.map((group) => [group.id, group]));
  const bridge = plan.nodeLayoutById.get('bridge').layoutAnchor;
  const alpha = groupById.get('board-a');
  const beta = groupById.get('board-b');

  assert.equal(bridge.x, (alpha.x + beta.x) / 2);
  assert.equal(bridge.z, (alpha.z + beta.z) / 2);
  assert.equal(plan.nodeLayoutById.get('loose').groupId, UNASSIGNED_BOARD_GROUP_ID);
});

test('Board landscape layout and cache keys are deterministic', () => {
  assert.deepEqual(buildBoardLandscapePlan(nodes), buildBoardLandscapePlan(nodes));
  assert.equal(boardLandscapePlanKey(nodes), boardLandscapePlanKey([...nodes].reverse()));
  assert.notEqual(
    boardLandscapePlanKey(nodes),
    boardLandscapePlanKey(nodes.map((node) => (
      node.id === 'a' ? { ...node, boardGroups: [] } : node
    ))),
  );
});
