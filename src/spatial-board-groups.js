export const UNASSIGNED_BOARD_GROUP_ID = 'board:unassigned';

const BOARD_COLORS = Object.freeze([
  '#8b5cf6', '#3b82f6', '#14b8a6', '#f59e0b',
  '#ec4899', '#22c55e', '#a855f7', '#38bdf8',
  '#f97316', '#10b981', '#6366f1', '#fb7185',
]);

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function finiteNode(node) {
  return Boolean(node && typeof node.id === 'string' && node.id);
}

function normalizeBoardGroups(node) {
  const seen = new Set();
  const groups = Array.isArray(node?.boardGroups) ? node.boardGroups : [];
  return groups
    .map((group) => ({
      id: typeof group?.id === 'string' ? group.id : '',
      title: typeof group?.title === 'string' && group.title.trim()
        ? group.title.trim()
        : 'Board',
    }))
    .filter((group) => {
      if (!group.id || seen.has(group.id)) return false;
      seen.add(group.id);
      return true;
    });
}

export function boardLandscapeColor(groupId) {
  if (groupId === UNASSIGNED_BOARD_GROUP_ID) return '#8b91a7';
  return BOARD_COLORS[hashString(groupId) % BOARD_COLORS.length];
}

export function getBoardLandscapeGroupIds(node) {
  const ids = normalizeBoardGroups(node).map(({ id }) => id);
  return ids.length ? ids : [UNASSIGNED_BOARD_GROUP_ID];
}

export function collectBoardLandscapeGroups(sourceNodes = []) {
  const groupById = new Map();

  sourceNodes.filter(finiteNode).forEach((node) => {
    const boardGroups = normalizeBoardGroups(node);
    const groups = boardGroups.length
      ? boardGroups
      : [{ id: UNASSIGNED_BOARD_GROUP_ID, title: 'No Board' }];

    groups.forEach((group) => {
      const current = groupById.get(group.id) || {
        id: group.id,
        title: group.title,
        color: boardLandscapeColor(group.id),
        nodeIds: [],
      };
      current.nodeIds.push(node.id);
      groupById.set(group.id, current);
    });
  });

  return [...groupById.values()]
    .map((group) => ({
      ...group,
      nodeIds: [...new Set(group.nodeIds)].sort(),
      count: new Set(group.nodeIds).size,
    }))
    .sort((left, right) => {
      if (left.id === UNASSIGNED_BOARD_GROUP_ID) return 1;
      if (right.id === UNASSIGNED_BOARD_GROUP_ID) return -1;
      return left.id.localeCompare(right.id);
    });
}
