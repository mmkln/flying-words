export const SpatialLayoutMode = Object.freeze({
  CONSTELLATIONS: 'constellations',
  CONNECTION_LANDSCAPE: 'connection-landscape',
  BOARD_LANDSCAPE: 'board-landscape',
  KNOWLEDGE_LAYERS: 'knowledge-layers',
  HIERARCHY: 'hierarchy',
  TIMELINE: 'timeline',
});

const SPATIAL_LAYOUT_LABELS = Object.freeze({
  [SpatialLayoutMode.CONSTELLATIONS]: 'Constellations',
  [SpatialLayoutMode.CONNECTION_LANDSCAPE]: 'Connection landscape',
  [SpatialLayoutMode.BOARD_LANDSCAPE]: 'Board landscape',
  [SpatialLayoutMode.KNOWLEDGE_LAYERS]: 'Knowledge layers',
  [SpatialLayoutMode.HIERARCHY]: 'Hierarchy',
  [SpatialLayoutMode.TIMELINE]: 'Timeline',
});

export function normalizeSpatialLayoutMode(value) {
  return Object.values(SpatialLayoutMode).includes(value)
    ? value
    : SpatialLayoutMode.CONSTELLATIONS;
}

export function getSpatialLayoutLabel(value) {
  return SPATIAL_LAYOUT_LABELS[normalizeSpatialLayoutMode(value)];
}

export function isSpatialLandscapeMode(value) {
  const mode = normalizeSpatialLayoutMode(value);
  return (
    mode === SpatialLayoutMode.CONNECTION_LANDSCAPE
    || mode === SpatialLayoutMode.BOARD_LANDSCAPE
  );
}
