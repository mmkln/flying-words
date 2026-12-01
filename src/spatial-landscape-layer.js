import * as THREE from 'three';

import {
  boardLandscapeColor,
  collectBoardLandscapeGroups,
  getBoardLandscapeGroupIds,
} from './spatial-board-groups.js';

const LANDSCAPE_VARIANT = Object.freeze({
  CONNECTIONS: 'connections',
  BOARDS: 'boards',
});

function terrainBoardTint(theme, variant) {
  if (variant === LANDSCAPE_VARIANT.BOARDS) return theme === 'dark' ? 0.58 : 0.66;
  return theme === 'dark' ? 0.08 : 0.13;
}

function colorComponents(value) {
  const color = new THREE.Color(value);
  return [color.r, color.g, color.b];
}

function blendedNodeColor(node) {
  const groupIds = getBoardLandscapeGroupIds(node);
  const color = new THREE.Color(0, 0, 0);
  groupIds.forEach((groupId) => color.add(new THREE.Color(boardLandscapeColor(groupId))));
  return color.multiplyScalar(1 / Math.max(1, groupIds.length));
}

function densestGroupCentre(members = []) {
  if (!members.length) return { x: 0, z: 0 };
  if (members.length === 1) return { x: members[0].x, z: members[0].z };

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  members.forEach(({ x, z }) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  });
  const columns = 18;
  const rows = 14;
  const spanX = Math.max(1, maxX - minX);
  const spanZ = Math.max(1, maxZ - minZ);
  const bins = Array.from({ length: columns * rows }, () => ({
    count: 0,
    x: 0,
    z: 0,
  }));

  members.forEach(({ x, z }) => {
    const column = Math.min(columns - 1, Math.floor(((x - minX) / spanX) * columns));
    const row = Math.min(rows - 1, Math.floor(((z - minZ) / spanZ) * rows));
    const bin = bins[row * columns + column];
    bin.count += 1;
    bin.x += x;
    bin.z += z;
  });

  const densest = bins.reduce((best, bin) => (
    bin.count > best.count ? bin : best
  ), bins[0]);
  return {
    x: densest.x / Math.max(1, densest.count),
    z: densest.z / Math.max(1, densest.count),
  };
}

function createTerrainMaterial(theme, variant) {
  return new THREE.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uDark: { value: theme === 'dark' ? 1 : 0 },
      uBoardTint: { value: terrainBoardTint(theme, variant) },
    },
    vertexShader: `
      attribute float aDensity;
      varying vec3 vColor;
      varying vec3 vNormal;
      varying float vElevation;
      varying float vDensity;

      void main() {
        vColor = color;
        vNormal = normalize(normalMatrix * normal);
        vElevation = position.y;
        vDensity = aDensity;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uDark;
      uniform float uBoardTint;
      varying vec3 vColor;
      varying vec3 vNormal;
      varying float vElevation;
      varying float vDensity;

      void main() {
        if (vDensity < 0.008) discard;
        vec3 lightDirection = normalize(vec3(-0.35, 0.82, 0.44));
        float diffuse = 0.66 + max(0.0, dot(normalize(vNormal), lightDirection)) * 0.34;
        vec3 neutral = mix(vec3(0.7, 0.72, 0.79), vec3(0.17, 0.18, 0.24), uDark);
        vec3 base = mix(neutral, vColor, uBoardTint);
        vec3 shaded = base * diffuse;

        float contourCoordinate = vElevation / 9.5;
        float contourPhase = fract(contourCoordinate);
        float contourDistance = min(contourPhase, 1.0 - contourPhase);
        float contourWidth = max(fwidth(contourCoordinate) * 1.2, 0.025);
        float contour = 1.0 - smoothstep(contourWidth, contourWidth * 2.2, contourDistance);
        vec3 contourColor = mix(vec3(0.34, 0.31, 0.48), vec3(0.78, 0.75, 0.9), uDark);
        shaded = mix(shaded, contourColor, contour * 0.22);

        float alpha = smoothstep(0.012, 0.11, vDensity);
        alpha *= mix(0.63, 0.72, uDark);
        gl_FragColor = vec4(shaded, alpha);
      }
    `,
  });
}

function buildTerrainGeometry(field) {
  const {
    bounds, width, height, heights, colors, alpha,
  } = field;
  const positions = new Float32Array(width * height * 3);
  const indices = [];
  const spanX = bounds.maxX - bounds.minX;
  const spanZ = bounds.maxZ - bounds.minZ;

  for (let z = 0; z < height; z += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = z * width + x;
      positions[index * 3] = bounds.minX + (x / Math.max(1, width - 1)) * spanX;
      positions[index * 3 + 1] = heights[index];
      positions[index * 3 + 2] = bounds.minZ + (z / Math.max(1, height - 1)) * spanZ;
      if (x >= width - 1 || z >= height - 1) continue;
      const right = index + 1;
      const below = index + width;
      const diagonal = below + 1;
      indices.push(index, below, right, right, below, diagonal);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aDensity', new THREE.BufferAttribute(alpha, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createSpatialLandscapeLayer({
  scene,
  container,
  theme = 'light',
  onGroupSelect = () => {},
  onReady = () => {},
} = {}) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  const labelLayer = document.createElement('div');
  labelLayer.className = 'spatial-landscape-label-layer';
  labelLayer.hidden = true;
  container.append(labelLayer);

  const projected = new THREE.Vector3();
  const worldPosition = new THREE.Vector3();
  const nodeHeights = new Map();
  let terrain = null;
  let activeTheme = theme === 'dark' ? 'dark' : 'light';
  let activeVariant = LANDSCAPE_VARIANT.CONNECTIONS;
  let visible = false;
  let requestId = 0;
  let activeRequestId = 0;
  let groups = [];
  let labels = [];
  let worker = null;

  function disposeTerrain() {
    if (!terrain) return;
    root.remove(terrain);
    terrain.geometry.dispose();
    terrain.material.dispose();
    terrain = null;
  }

  function renderGroupLabels() {
    labelLayer.replaceChildren();
    labels = groups.map((group) => {
      const button = document.createElement('button');
      const marker = document.createElement('i');
      const title = document.createElement('span');
      const count = document.createElement('span');
      button.type = 'button';
      button.className = 'spatial-landscape-label';
      button.dataset.groupId = group.id;
      button.setAttribute('aria-label', `Focus Board: ${group.title}. ${group.count} thoughts.`);
      marker.style.setProperty('--landscape-group-color', group.color);
      title.textContent = group.title;
      count.textContent = String(group.count);
      button.append(marker, title, count);
      button.addEventListener('click', () => onGroupSelect(group.id));
      labelLayer.append(button);
      return { button, group };
    });
  }

  function setData(nodes = []) {
    groups = collectBoardLandscapeGroups(nodes).map((group) => {
      const members = nodes.filter((node) => getBoardLandscapeGroupIds(node).includes(group.id));
      const centre = densestGroupCentre(members);
      return {
        ...group,
        x: centre.x,
        z: centre.z,
        y: 0,
      };
    });
    renderGroupLabels();

    const points = nodes.map((node) => ({
      id: node.id,
      x: node.x,
      z: node.z,
      color: blendedNodeColor(node).toArray(),
    }));
    activeRequestId = ++requestId;
    ensureWorker().postMessage({
      requestId: activeRequestId,
      points,
      profile: activeVariant,
    });
  }

  function setVisible(nextVisible) {
    visible = Boolean(nextVisible);
    root.visible = visible;
    labelLayer.hidden = !visible;
  }

  function setTheme(nextTheme) {
    activeTheme = nextTheme === 'dark' ? 'dark' : 'light';
    if (!terrain) return;
    terrain.material.uniforms.uDark.value = activeTheme === 'dark' ? 1 : 0;
    terrain.material.uniforms.uBoardTint.value = terrainBoardTint(
      activeTheme,
      activeVariant,
    );
  }

  function setVariant(nextVariant) {
    activeVariant = nextVariant === LANDSCAPE_VARIANT.BOARDS
      ? LANDSCAPE_VARIANT.BOARDS
      : LANDSCAPE_VARIANT.CONNECTIONS;
    if (terrain) {
      terrain.material.uniforms.uBoardTint.value = terrainBoardTint(
        activeTheme,
        activeVariant,
      );
    }
  }

  function getNodePosition(node, target = new THREE.Vector3()) {
    return target.set(node.x, (nodeHeights.get(node.id) || 0) + 2.8, node.z);
  }

  function getNodeColor(node, target = new THREE.Color()) {
    return target.copy(blendedNodeColor(node));
  }

  function updateLabels(camera) {
    if (!visible) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const occupied = [];

    labels
      .sort((left, right) => right.group.count - left.group.count)
      .forEach(({ button, group }) => {
        worldPosition.set(group.x, group.y + 16, group.z);
        projected.copy(worldPosition).project(camera);
        const inFront = projected.z > -1 && projected.z < 1;
        const x = (projected.x * 0.5 + 0.5) * width;
        const y = (-projected.y * 0.5 + 0.5) * height;
        const estimatedWidth = Math.min(250, 70 + group.title.length * 7);
        const box = {
          left: x - estimatedWidth / 2,
          right: x + estimatedWidth / 2,
          top: y - 18,
          bottom: y + 18,
        };
        const overlaps = occupied.some((other) => !(
          box.right < other.left
          || box.left > other.right
          || box.bottom < other.top
          || box.top > other.bottom
        ));
        const inside = x > 24 && x < width - 24 && y > 84 && y < height - 90;
        button.hidden = !inFront || !inside || overlaps;
        if (button.hidden) return;
        occupied.push(box);
        button.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      });
  }

  function handleWorkerMessage(event) {
    const field = event.data || {};
    if (field.requestId !== activeRequestId) return;
    disposeTerrain();
    nodeHeights.clear();
    (field.nodeHeights || []).forEach(({ id, height }) => nodeHeights.set(id, height));
    const geometry = buildTerrainGeometry(field);
    const material = createTerrainMaterial(activeTheme, activeVariant);
    terrain = new THREE.Mesh(geometry, material);
    terrain.renderOrder = -1;
    root.add(terrain);

    const heightByGroup = new Map();
    groups.forEach((group) => {
      const heights = group.nodeIds
        .map((nodeId) => nodeHeights.get(nodeId))
        .filter(Number.isFinite);
      heightByGroup.set(
        group.id,
        heights.length ? Math.max(...heights) : 0,
      );
    });
    groups = groups.map((group) => ({ ...group, y: heightByGroup.get(group.id) || 0 }));
    labels.forEach((entry) => {
      entry.group = groups.find(({ id }) => id === entry.group.id) || entry.group;
    });
    onReady();
  }

  function ensureWorker() {
    if (worker) return worker;
    worker = new Worker(
      new URL('./spatial-landscape-worker.js', import.meta.url),
      { type: 'module' },
    );
    worker.addEventListener('message', handleWorkerMessage);
    return worker;
  }

  function dispose() {
    worker?.removeEventListener('message', handleWorkerMessage);
    worker?.terminate();
    worker = null;
    disposeTerrain();
    scene.remove(root);
    labelLayer.remove();
    nodeHeights.clear();
  }

  return {
    dispose,
    getNodeColor,
    getNodePosition,
    setData,
    setTheme,
    setVariant,
    setVisible,
    updateLabels,
  };
}
