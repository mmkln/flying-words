import {
  buildSpatialClusterPlan,
  spatialClusterPlanKey,
} from './spatial-clusters.js';
import { SpatialLayoutMode } from './spatial-layout-mode.js';

const UNLINKED_CLUSTER_ID = 'cluster:unlinked';
const LANDSCAPE_RADIUS_X = 680;
const LANDSCAPE_RADIUS_Z = 470;
const CONNECTED_CLUSTER_SPAN = 520;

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

/**
 * Unlinked thoughts have no relationship-derived position. Spread them
 * deterministically by identity without inferring relationships from text.
 */
function unlinkedAnchor(nodeId) {
  const radial = (hashString(`${nodeId}:landscape-radius`) + 0.5) / 0x100000000;
  const angular = (hashString(`${nodeId}:landscape-angle`) + 0.5) / 0x100000000;
  const radius = Math.sqrt(radial);
  const angle = angular * Math.PI * 2;
  return {
    x: Math.cos(angle) * radius * LANDSCAPE_RADIUS_X,
    y: 0,
    z: Math.sin(angle) * radius * LANDSCAPE_RADIUS_Z,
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

export function connectionLandscapePlanKey(sourceNodes = [], sourceLinks = []) {
  return `v1|${spatialClusterPlanKey(
    sourceNodes,
    sourceLinks,
    SpatialLayoutMode.CONSTELLATIONS,
  )}`;
}

/**
 * Builds one board-independent terrain. Only persisted thought connections
 * determine connected communities and their broad peaks.
 */
export function buildConnectionLandscapePlan(sourceNodes = [], sourceLinks = []) {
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
    const clusterAnchor = connectedAnchors.get(cluster?.id);
    const layoutAnchor = unlinked
      ? unlinkedAnchor(node.id)
      : clusterAnchor || unlinkedAnchor(node.id);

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
