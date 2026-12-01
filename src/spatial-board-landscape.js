import {
  UNASSIGNED_BOARD_GROUP_ID,
  collectBoardLandscapeGroups,
  getBoardLandscapeGroupIds,
} from './spatial-board-groups.js';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const GROUP_GAP = 150;

function finiteNode(node) {
  return Boolean(node && typeof node.id === 'string' && node.id);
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

/** Places Board regions on a deterministic golden-angle spiral. */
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

/** Builds distinct terrain regions from persisted Board membership. */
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
    const layoutAnchor = memberships.reduce(
      (total, group) => ({
        x: total.x + group.x / count,
        y: 0,
        z: total.z + group.z / count,
      }),
      { x: 0, y: 0, z: 0 },
    );

    nodeLayoutById.set(node.id, {
      groupId: groupIds[0] || UNASSIGNED_BOARD_GROUP_ID,
      layoutAnchor,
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
      alphaDecay: 0.1,
    },
  };
}
