export const UNASSIGNED_BOARD_GROUP_ID = 'board:unassigned';

const BOARD_COLORS = Object.freeze([
  '#8b5cf6', '#3b82f6', '#14b8a6', '#f59e0b',
  '#ec4899', '#22c55e', '#a855f7', '#38bdf8',
  '#f97316', '#10b981', '#6366f1', '#fb7185',
]);

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const GROUP_GAP = 150;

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

function groupRadius(count) {
  return 110 + Math.sqrt(Math.max(1, count)) * 14;
}

function overlapsPlaced(candidate, placed) {
  return placed.some((other) => (
    Math.hypot(candidate.x - other.x, candidate.z - other.z)
    < candidate.radius + other.radius + GROUP_GAP
  ));
}

function placeGroupAnchors(groups) {
  const placed = [];

  groups.forEach((group, groupIndex) => {
    const radius = groupRadius(group.count);
    let anchor = { x: 0, y: 0, z: 0, radius };

    if (groupIndex > 0) {
      for (let attempt = 1; attempt < 4000; attempt += 1) {
        const distance = 90 * Math.sqrt(attempt);
        const angle = attempt * GOLDEN_ANGLE;
        const candidate = {
          x: Math.cos(angle) * distance,
          y: 0,
          z: Math.sin(angle) * distance,
          radius,
        };
        if (!overlapsPlaced(candidate, placed)) {
          anchor = candidate;
          break;
        }
      }
    }

    placed.push({ ...group, ...anchor });
  });

  if (!placed.length) return placed;
  const centre = placed.reduce(
    (total, group) => ({ x: total.x + group.x, z: total.z + group.z }),
    { x: 0, z: 0 },
  );
  centre.x /= placed.length;
  centre.z /= placed.length;
  return placed.map((group) => ({
    ...group,
    x: group.x - centre.x,
    z: group.z - centre.z,
  }));
}

export function boardLandscapePlanKey(sourceNodes = []) {
  return sourceNodes
    .filter(finiteNode)
    .map((node) => `${node.id}:${getBoardLandscapeGroupIds(node).sort().join('+')}`)
    .sort()
    .join('|');
}

export function buildBoardLandscapePlan(sourceNodes = []) {
  const nodes = sourceNodes.filter(finiteNode);
  const groups = placeGroupAnchors(collectBoardLandscapeGroups(nodes));
  const groupById = new Map(groups.map((group) => [group.id, group]));
  const nodeLayoutById = new Map();

  nodes.forEach((node) => {
    const groupIds = getBoardLandscapeGroupIds(node);
    const memberships = groupIds
      .map((groupId) => groupById.get(groupId))
      .filter(Boolean);
    const count = Math.max(1, memberships.length);
    const anchor = memberships.reduce(
      (total, group) => ({
        x: total.x + group.x / count,
        y: 0,
        z: total.z + group.z / count,
      }),
      { x: 0, y: 0, z: 0 },
    );

    nodeLayoutById.set(node.id, {
      groupId: groupIds[0] || UNASSIGNED_BOARD_GROUP_ID,
      layoutAnchor: anchor,
      layoutStrength: { x: 0.052, y: 0.16, z: 0.052 },
    });
  });

  return {
    groups,
    nodeLayoutById,
    physics: {
      internalLinkStrength: 0.22,
      externalLinkStrength: 0.035,
      externalLinkDistance: 360,
    },
  };
}
