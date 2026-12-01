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

test('keeps Board membership out of terrain geometry', () => {
  const links = [{ sourceId: 'a', targetId: 'bridge' }];
  const plan = buildBoardLandscapePlan(nodes, links);

  assert.equal(
    plan.nodeLayoutById.get('a').groupId,
    plan.nodeLayoutById.get('bridge').groupId,
  );
  assert.equal(plan.nodeLayoutById.get('loose').groupId, 'cluster:unlinked');
  assert.equal(plan.nodeLayoutById.get('loose').layoutAnchor.y, 0);
});

test('Board landscape layout and graph keys are deterministic', () => {
  const links = [{ sourceId: 'a', targetId: 'bridge' }];
  assert.deepEqual(
    buildBoardLandscapePlan(nodes, links),
    buildBoardLandscapePlan(nodes, links),
  );
  assert.equal(
    boardLandscapePlanKey(nodes, links),
    boardLandscapePlanKey([...nodes].reverse(), links),
  );
  assert.equal(
    boardLandscapePlanKey(nodes, links),
    boardLandscapePlanKey(nodes.map((node) => (
      node.id === 'a' ? { ...node, boardGroups: [] } : node
    )), links),
  );
  assert.notEqual(
    boardLandscapePlanKey(nodes, links),
    boardLandscapePlanKey(nodes, []),
  );
  assert.notEqual(
    boardLandscapePlanKey(nodes, links),
    boardLandscapePlanKey(nodes.map((node) => (
      node.id === 'a' ? { ...node, text: 'Changed meaning' } : node
    )), links),
  );
});
