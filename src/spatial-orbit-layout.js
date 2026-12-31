import { graphDistances } from './graph-neighbourhood.js';

const TAU = Math.PI * 2;

// Keep siblings together. For multiple parents use the circular mean so
// neighbours on either side of the zero angle stay close together.
function parentAngle(id, adjacency, positions, depth) {
  let x = 0;
  let y = 0;
  for (const other of adjacency.get(id)) {
    const parent = positions.get(other);
    if (parent?.depth !== depth - 1) continue;
    x += Math.cos(parent.angle);
    y += Math.sin(parent.angle);
  }
  return (Math.atan2(y, x) + TAU) % TAU;
}

export function orbitLayout(adjacency, rootId, spacing = 32) {
  const distances = graphDistances(adjacency, rootId);
  const positions = new Map();
  if (!distances.size) return positions;
  const levels = [];
  for (const [id, depth] of distances) (levels[depth] ??= []).push(id);
  const isolated = [...adjacency.keys()].filter(id => !distances.has(id));
  if (isolated.length) levels.push(isolated);
  positions.set(rootId, { x: 0, y: 0, depth: 0, angle: 0 });
  let radius = 0;
  for (let level = 1; level < levels.length; level++) {
    const depth = levels[level] === isolated ? Infinity : level;
    const items = levels[level].map(id => ({
      id, angle: parentAngle(id, adjacency, positions, depth),
    })).sort((a, b) => a.angle - b.angle);
    radius += spacing * (level === 1 ? 4 : 2.5);
    // Interleave rows by angle, keeping each sector contiguous across rows.
    const rows = [];
    let left = items.length;
    while (left > 0) {
      const capacity = Math.floor(Math.PI / Math.asin(spacing / (2 * radius)));
      const count = Math.min(left, capacity);
      rows.push({ count, radius });
      left -= count;
      if (left) radius += spacing;
    }
    const slots = rows.flatMap(({ count, radius }, row) =>
      Array.from({ length: count }, (_, i) => ({
        angle: TAU * (i + (row % 2) / 2) / count, radius,
      })),
    ).sort((a, b) => a.angle - b.angle);
    let dx = 0;
    let dy = 0;
    items.forEach((item, i) => {
      dx += Math.cos(item.angle - slots[i].angle);
      dy += Math.sin(item.angle - slots[i].angle);
    });
    const offset = level === 1 || depth === Infinity ? 0 : Math.atan2(dy, dx);
    items.forEach(({ id }, i) => {
      const angle = slots[i].angle + offset;
      positions.set(id, {
        angle, depth,
        x: slots[i].radius * Math.cos(angle),
        y: slots[i].radius * Math.sin(angle),
      });
    });
  }
  return positions;
}
