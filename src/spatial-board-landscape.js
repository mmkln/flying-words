import {
  buildSpatialClusterPlan,
  spatialClusterPlanKey,
} from './spatial-clusters.js';
import { SpatialLayoutMode } from './spatial-layout-mode.js';

export const UNASSIGNED_BOARD_GROUP_ID = 'board:unassigned';

const BOARD_COLORS = Object.freeze([
  '#8b5cf6', '#3b82f6', '#14b8a6', '#f59e0b',
  '#ec4899', '#22c55e', '#a855f7', '#38bdf8',
  '#f97316', '#10b981', '#6366f1', '#fb7185',
]);

const UNLINKED_CLUSTER_ID = 'cluster:unlinked';
const LANDSCAPE_RADIUS_X = 680;
const LANDSCAPE_RADIUS_Z = 470;
const CONNECTED_CLUSTER_SPAN = 520;
const STOP_WORDS = new Set([
  'and', 'are', 'but', 'for', 'from', 'have', 'that', 'the', 'this', 'with',
  'або', 'але', 'для', 'його', 'мене', 'про', 'так', 'там', 'треба', 'цей',
  'как', 'что', 'это', 'или', 'якщо', 'коли', 'щоб', 'який', 'яка',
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

function hashUnit(value) {
  return (hashString(value) / 0xffffffff) * 2 - 1;
}

function lexicalFeatures(text) {
  const words = String(text || '')
    .normalize('NFKC')
    .toLocaleLowerCase()
    .match(/[\p{L}\p{N}]+/gu) || [];
  const features = [];

  words.slice(0, 80).forEach((word) => {
    if (word.length < 3 || STOP_WORDS.has(word)) return;
    features.push({ value: `word:${word}`, weight: 1.35 });
    const compact = `^${word}$`;
    for (let index = 0; index <= Math.min(compact.length - 3, 10); index += 1) {
      features.push({ value: `tri:${compact.slice(index, index + 3)}`, weight: 0.42 });
    }
  });
  return features;
}

function lexicalAnchor(node) {
  const features = lexicalFeatures(node?.text);
  if (!features.length) {
    const radial = (hashString(`${node.id}:landscape-radius`) + 0.5) / 0x100000000;
    const angular = (hashString(`${node.id}:landscape-angle`) + 0.5) / 0x100000000;
    const radius = Math.sqrt(radial);
    const angle = angular * Math.PI * 2;
    return {
      x: Math.cos(angle) * radius * LANDSCAPE_RADIUS_X,
      y: 0,
      z: Math.sin(angle) * radius * LANDSCAPE_RADIUS_Z,
    };
  }

  let x = 0;
  let z = 0;
  let energy = 0;
  features.forEach(({ value, weight }) => {
    x += hashUnit(`${value}:x`) * weight;
    z += hashUnit(`${value}:z`) * weight;
    energy += weight * weight;
  });
  const normalization = Math.sqrt(Math.max(1, energy));
  const jitterX = hashUnit(`${node.id}:lexical-jitter-x`) * 0.055;
  const jitterZ = hashUnit(`${node.id}:lexical-jitter-z`) * 0.055;
  return {
    x: Math.tanh(x / normalization * 0.9 + jitterX) * LANDSCAPE_RADIUS_X,
    y: 0,
    z: Math.tanh(z / normalization * 0.9 + jitterZ) * LANDSCAPE_RADIUS_Z,
  };
}

function flattenedClusterAnchors(clusters) {
  const connected = clusters.filter(({ id }) => id !== UNLINKED_CLUSTER_ID);
  const raw = connected.map((cluster) => ({
    id: cluster.id,
    x: cluster.anchor?.x || 0,
    z: (cluster.anchor?.z || 0) * 0.78 + (cluster.anchor?.y || 0) * 0.34,
  }));
  const maximum = raw.reduce(
    (current, anchor) => Math.max(current, Math.abs(anchor.x), Math.abs(anchor.z)),
    1,
  );
  const scale = CONNECTED_CLUSTER_SPAN / maximum;
  return new Map(raw.map((anchor) => [anchor.id, {
    x: anchor.x * scale,
    y: 0,
    z: anchor.z * scale,
  }]));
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

/**
 * Board membership is intentionally absent from this key. It is a visual
 * overlay; connections determine the landscape topology.
 */
export function boardLandscapePlanKey(sourceNodes = [], sourceLinks = []) {
  const textSignature = sourceNodes
    .filter(finiteNode)
    .map((node) => `${node.id}:${hashString(String(node.text || ''))}`)
    .sort()
    .join(',');
  return `v3|${spatialClusterPlanKey(
    sourceNodes,
    sourceLinks,
    SpatialLayoutMode.CONSTELLATIONS,
  )}|${textSignature}`;
}

/**
 * Builds one continuous, board-independent terrain. Connected communities
 * provide the broad peaks. Unlinked thoughts form the shared lowland instead
 * of being pushed into a separate "No Board" island.
 */
export function buildBoardLandscapePlan(sourceNodes = [], sourceLinks = []) {
  const nodes = sourceNodes.filter(finiteNode);
  const strategyPlan = buildSpatialClusterPlan(
    nodes,
    sourceLinks,
    SpatialLayoutMode.CONSTELLATIONS,
  );
  const connectedAnchors = flattenedClusterAnchors(strategyPlan.clusters);
  const nodeLayoutById = new Map();

  nodes.forEach((node) => {
    const cluster = strategyPlan.clusterByNodeId.get(node.id);
    const unlinked = cluster?.id === UNLINKED_CLUSTER_ID;
    const textAnchor = lexicalAnchor(node);
    const clusterAnchor = connectedAnchors.get(cluster?.id);
    const layoutAnchor = unlinked
      ? textAnchor
      : clusterAnchor
        ? {
            x: clusterAnchor.x * 0.78 + textAnchor.x * 0.22,
            y: 0,
            z: clusterAnchor.z * 0.78 + textAnchor.z * 0.22,
          }
        : textAnchor;

    nodeLayoutById.set(node.id, {
      groupId: cluster?.id || UNLINKED_CLUSTER_ID,
      layoutAnchor,
      layoutStrength: unlinked
        ? { x: 0.018, y: 0.24, z: 0.018 }
        : { x: 0.032, y: 0.24, z: 0.032 },
    });
  });

  const groups = strategyPlan.clusters.map((cluster) => ({
    ...cluster,
    count: cluster.nodeIds.length,
    x: connectedAnchors.get(cluster.id)?.x || 0,
    y: 0,
    z: connectedAnchors.get(cluster.id)?.z || 0,
  }));

  return {
    groups,
    nodeLayoutById,
    physics: {
      internalLinkStrength: 0.2,
      externalLinkStrength: 0.055,
      externalLinkDistance: 250,
      alphaDecay: 0.1,
    },
    strategyPlan,
  };
}
