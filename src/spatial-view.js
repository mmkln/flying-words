import * as THREE from 'three';
import { orbitLayout } from './spatial-orbit-layout.js';
import { buildUndirectedAdjacency } from './graph-neighbourhood.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createSpatialGraphLayout } from './spatial-graph-layout.js';
import { getBoardLandscapeGroupIds } from './spatial-board-groups.js';
import { createSpatialLandscapeLayer } from './spatial-landscape-layer.js';
import {
  SpatialLayoutMode,
  isSpatialLandscapeMode,
  normalizeSpatialLayoutMode,
} from './spatial-layout-mode.js';
import {
  SpatialGraphTransitionKind,
  normalizeSpatialGraphTransition,
} from './spatial-graph-transition.js';
import { readSpatialGamepad } from './gamepad-input.js';
import { createSpatialOrientation } from './spatial-orientation.js';
import { MAX_THOUGHTS } from './app-limits.js';

const MAX_VISIBLE_LABELS = 60;
const MAX_VISIBLE_CONNECTIONS = 8000;
const NODE_HIT_PADDING = 8;
const DRAG_THRESHOLD = 5;
const CAMERA_TWEEN_DURATION = 280;
const MAX_KEYBOARD_PAN_DELTA_SECONDS = 0.05;
const CAMERA_TRANSLATION_SPEED_FACTOR = 1.15;
const MIN_CAMERA_TRANSLATION_SPEED = 90;
const MAX_CAMERA_TRANSLATION_SPEED = 1600;
const MAX_GAMEPAD_DELTA_SECONDS = 0.05;
const GAMEPAD_LOOK_SPEED = 1.8;
const GAMEPAD_ROLL_SPEED = 1.6;
const GAMEPAD_UI_TIMEOUT = 2200;
const CONNECTION_SOURCE_COLOR = 0x7055c5;
const CONNECTION_TARGET_COLOR = 0x248af0;
const EDGE_OPACITY = Object.freeze({
  light: 0.22,
  dark: 0.16,
  muted: 0.07,
  active: 0.78,
});

const KEYBOARD_PAN_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'ArrowRight',
]);

const KIND_COLORS = Object.freeze({
  thought: 0x7055c5,
  observation: 0x2477aa,
  excerpt: 0x596d9c,
  question: 0xa06a0a,
  hypothesis: 0x7a4bc0,
  quote: 0xa34f6c,
  link: 0x267d76,
  research_result: 0x36785a,
  conclusion: 0x40798a,
  decision: 0xa45f70,
});

const KIND_CSS_COLORS = Object.freeze({
  thought: '#7055c5',
  observation: '#2477aa',
  excerpt: '#596d9c',
  question: '#a06a0a',
  hypothesis: '#7a4bc0',
  quote: '#a34f6c',
  link: '#267d76',
  research_result: '#36785a',
  conclusion: '#40798a',
  decision: '#a45f70',
});

function getEdgeOpacity(theme) {
  return theme === 'dark' ? EDGE_OPACITY.dark : EDGE_OPACITY.light;
}

function finitePosition(value) {
  return Boolean(
    value
    && Number.isFinite(value.x)
    && Number.isFinite(value.y)
    && Number.isFinite(value.z),
  );
}

function normalizeCameraRoll(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.atan2(Math.sin(value), Math.cos(value));
}

function loadJson(storageKey) {
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

function loadCameraState(storageKey) {
  const stored = loadJson(storageKey);
  if (!finitePosition(stored?.position) || !finitePosition(stored?.target)) return null;
  return {
    ...stored,
    roll: normalizeCameraRoll(stored.roll),
  };
}

function loadLayoutState(storageKey) {
  const stored = loadJson(storageKey);
  if (stored?.version !== 1 || typeof stored.positions !== 'object') return {};

  return Object.fromEntries(
    Object.entries(stored.positions)
      .filter(([, position]) => finitePosition(position))
      .slice(0, MAX_THOUGHTS),
  );
}

function layoutStateStorageKey(layoutStorageKey, layoutMode) {
  const suffix = isSpatialLandscapeMode(layoutMode) ? ':landscape-v1' : '';
  return `${layoutStorageKey}${layoutMode}${suffix}`;
}

function cameraStateStorageKey(storageKey, layoutMode) {
  const suffix = isSpatialLandscapeMode(layoutMode) ? ':landscape-v1' : '';
  return `${storageKey}:${layoutMode}${suffix}`;
}

function createLabelPool(layer) {
  return Array.from({ length: MAX_VISIBLE_LABELS }, () => {
    const label = document.createElement('span');
    label.className = 'spatial-label';
    label.hidden = true;
    layer.append(label);
    return label;
  });
}

function linkEndpointId(endpoint, fallbackId) {
  return typeof endpoint === 'object' && endpoint ? endpoint.id : fallbackId;
}

export function createSpatialView({
  container,
  theme = 'light',
  storageKey,
  layoutStorageKey,
  layoutMode = SpatialLayoutMode.CONSTELLATIONS,
  onOrbitChange = () => {},
  onThoughtSelect = () => {},
  onConnectionTargetToggle = () => {},
  onThoughtActivate = () => {},
  onThoughtMove = () => {},
  onDismissRequest = () => {},
  onError = () => {},
}) {
  const initialLayoutMode = normalizeSpatialLayoutMode(layoutMode);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 1, 10000);
  camera.up.set(0, 1, 0);
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.domElement.className = 'spatial-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const labelLayer = document.createElement('div');
  labelLayer.className = 'spatial-label-layer';
  const labels = createLabelPool(labelLayer);
  const gamepadReticle = document.createElement('span');
  gamepadReticle.className = 'spatial-gamepad-reticle';
  gamepadReticle.setAttribute('aria-hidden', 'true');
  container.prepend(renderer.domElement, labelLayer, gamepadReticle);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.minDistance = 90;
  controls.maxDistance = 5000;
  controls.minPolarAngle = THREE.MathUtils.degToRad(10);
  controls.maxPolarAngle = THREE.MathUtils.degToRad(170);
  controls.screenSpacePanning = true;

  const storedCamera = loadCameraState(
    cameraStateStorageKey(storageKey, initialLayoutMode),
  );
  if (storedCamera) {
    camera.position.set(
      storedCamera.position.x,
      storedCamera.position.y,
      storedCamera.position.z,
    );
    controls.target.set(
      storedCamera.target.x,
      storedCamera.target.y,
      storedCamera.target.z,
    );
  } else {
    if (isSpatialLandscapeMode(initialLayoutMode)) {
      camera.position.set(0, 500, 720);
      controls.target.set(0, 24, 0);
    } else {
      camera.position.set(0, 160, 720);
      controls.target.set(0, 0, 0);
    }
  }
  controls.update();

  const nodeGeometry = new THREE.IcosahedronGeometry(1, 2);
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const nodeMesh = new THREE.InstancedMesh(
    nodeGeometry,
    nodeMaterial,
    MAX_THOUGHTS,
  );
  nodeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  nodeMesh.frustumCulled = false;
  nodeMesh.count = 0;
  scene.add(nodeMesh);

  const hitMaterial = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    transparent: true,
    opacity: 0,
  });
  const hitMesh = new THREE.InstancedMesh(
    nodeGeometry,
    hitMaterial,
    MAX_THOUGHTS,
  );
  hitMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  hitMesh.frustumCulled = false;
  hitMesh.count = 0;
  scene.add(hitMesh);

  const edgeGeometry = new THREE.BufferGeometry();
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: theme === 'dark' ? 0xaaa4bd : 0x8d91aa,
    transparent: true,
    opacity: getEdgeOpacity(theme),
  });
  const edgeLines = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  edgeLines.frustumCulled = false;
  scene.add(edgeLines);

  const activeEdgeGeometry = new THREE.BufferGeometry();
  const activeEdgeMaterial = new THREE.LineBasicMaterial({
    color: theme === 'dark' ? 0x9d84ef : 0x7055c5,
    transparent: true,
    opacity: EDGE_OPACITY.active,
  });
  const activeEdgeLines = new THREE.LineSegments(
    activeEdgeGeometry,
    activeEdgeMaterial,
  );
  activeEdgeLines.frustumCulled = false;
  scene.add(activeEdgeLines);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const sourceRenderedPosition = new THREE.Vector3();
  const targetRenderedPosition = new THREE.Vector3();
  const scale = new THREE.Vector3(1, 1, 1);
  const identityQuaternion = new THREE.Quaternion();
  const color = new THREE.Color();
  const backgroundColor = new THREE.Color(
    theme === 'dark' ? 0x17151f : 0xdedbea,
  );
  const white = new THREE.Color(0xffffff);
  const projection = new THREE.Matrix4();
  const frustum = new THREE.Frustum();
  const projected = new THREE.Vector3();
  const dragPlane = new THREE.Plane();
  const dragPoint = new THREE.Vector3();
  const dragOffset = new THREE.Vector3();
  const cameraDirection = new THREE.Vector3();
  const cameraRight = new THREE.Vector3();
  const cameraUp = new THREE.Vector3();
  const cameraTranslation = new THREE.Vector3();
  const gamepadSpherical = new THREE.Spherical();
  const graphBoundsBox = new THREE.Box3();
  const graphBoundsSphere = new THREE.Sphere();
  const boundsPoint = new THREE.Vector3();

  let nodes = [];
  let links = [];
  let nodesById = new Map();
  let thoughtIdByInstance = [];
  let instanceByThoughtId = new Map();
  let selectedThoughtId = null;
  let hoveredThoughtId = null;
  let neighbourIds = new Set();
  let connectionSelection = null;
  let active = false;
  let renderFrame = null;
  let drag = null;
  let cameraTween = null;
  let viewportTransition = null;
  let keyboardPanLastTimestamp = null;
  let keyboardPanMoved = false;
  let gamepadPollFrame = null;
  let gamepadButtons = [];
  let gamepadLastTimestamp = null;
  let gamepadMoved = false;
  let gamepadLastActivityAt = 0;
  let gamepadAimedThoughtId = null;
  let cameraRoll = storedCamera?.roll ?? 0;
  let controlsInteracting = false;
  let activeLayoutMode = initialLayoutMode;
  let layoutCache = loadLayoutState(
    layoutStateStorageKey(layoutStorageKey, activeLayoutMode),
  );
  let initialFitPending = !storedCamera;
  let fitAfterLayout = false;
  let nodeInstancesDirty = true;
  let edgeGeometryDirty = true;
  let graphBoundsDirty = true;
  let cachedGraphBounds = null;

  const pressedKeyboardPanCodes = new Set();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const orientation = createSpatialOrientation({
    container,
    onLevel: levelView,
    onCenter: fitAll,
  });
  const landscapeLayer = createSpatialLandscapeLayer({
    scene,
    container,
    theme,
    onGroupSelect: focusLandscapeGroup,
    onReady() {
      graphBoundsDirty = true;
      nodeInstancesDirty = true;
      edgeGeometryDirty = true;
      requestRender();
    },
  });

  function isLandscapeLayout() {
    return isSpatialLandscapeMode(activeLayoutMode);
  }

  function landscapeVariant() {
    return activeLayoutMode === SpatialLayoutMode.BOARD_LANDSCAPE
      ? 'boards'
      : 'connections';
  }

  // Orbit is a rendering overlay. Simulation coordinates and pins never
  // receive the temporary screen-aligned positions.
  let orbit = false;
  let orbitRoot = null;
  let orbitCamera = null;
  let orbitAdjacency = null;
  let orbitMotion = null;
  const orbitPoints = new Map();

  function dirtyPositions() {
    graphBoundsDirty = nodeInstancesDirty = edgeGeometryDirty = true;
    requestRender();
  }

  function orbitTo(rootId) {
    if (!nodesById.has(rootId)) return;
    layout.stop();
    orbitCamera ??= getCameraState();
    orbitAdjacency ??= buildUndirectedAdjacency(nodes.map(n => n.id), links);
    const targets = orbitLayout(orbitAdjacency, rootId);
    const center = new THREE.Vector3().copy(orbitCamera.target);
    const normal = new THREE.Vector3().copy(orbitCamera.position).sub(center).normalize();
    const right = new THREE.Vector3().crossVectors(camera.up, normal).normalize();
    const up = new THREE.Vector3().crossVectors(normal, right);
    const duration = orbitRoot ? 450 : 650;
    orbitRoot = rootId;
    let innerRadius = 128;
    for (const node of nodes) {
      const { x, y, depth } = targets.get(node.id);
      if (depth === 1) innerRadius = Math.max(innerRadius, Math.hypot(x, y));
      const from = renderedNodePosition(node, new THREE.Vector3());
      const to = center.clone().addScaledVector(right, x).addScaledVector(up, y);
      orbitPoints.set(node.id, { from, to, current: from.clone(), depth });
    }
    const distance = Math.min(4700, (innerRadius + 110) /
      (Math.tan(camera.fov * Math.PI / 360) * Math.min(1, camera.aspect)));
    startCameraTween(center.clone().addScaledVector(normal, distance), center, duration);
    orbitMotion = { start: performance.now(), duration };
    updateNeighbourIds();
    dirtyPositions();
  }

  function updateOrbit(timestamp) {
    if (!orbitMotion) return;
    const t = !orbitMotion.duration || reducedMotion.matches ? 1 :
      THREE.MathUtils.clamp((timestamp - orbitMotion.start) / orbitMotion.duration, 0, 1);
    const eased = t * t * (3 - 2 * t);
    for (const point of orbitPoints.values()) {
      point.current.lerpVectors(point.from, point.to, eased);
    }
    if (t === 1) {
      orbitMotion = null;
      if (!orbit) {
        orbitPoints.clear();
        orbitCamera = null;
        if (active) layout.resume();
      }
    }
    dirtyPositions();
  }

  function setOrbit(enabled, immediate = false) {
    if (enabled && isLandscapeLayout()) return false;
    if (enabled && !orbit && orbitCamera) setOrbit(false, true);
    if (drag?.orbit) finishDrag({ pointerId: drag.pointerId }, { cancelled: true });
    if (drag) return false;
    orbit = enabled;
    controls.mouseButtons.LEFT = orbit ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    controls.touches.ONE = orbit ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    controls.enableRotate = !orbit;
    onOrbitChange(orbit);
    if (orbit) {
      if (selectedThoughtId) orbitTo(selectedThoughtId);
    } else {
      orbitRoot = null;
      orbitAdjacency = null;
      if (orbitCamera) {
        const { position, target, roll } = orbitCamera;
        const duration = immediate ? 0 : 650;
        startCameraTween(new THREE.Vector3().copy(position),
          new THREE.Vector3().copy(target), duration, { roll });
        for (const [id, point] of orbitPoints) {
          point.from.copy(point.current);
          point.to.copy(nodesById.get(id));
        }
        orbitMotion = { start: performance.now(), duration };
        if (immediate) {
          updateOrbit(Infinity);
          updateCameraTween(Infinity);
        }
      }
    }
    updateNeighbourIds();
    dirtyPositions();
    return true;
  }

  function highlightId() {
    return orbit ? hoveredThoughtId || orbitRoot || selectedThoughtId : selectedThoughtId;
  }

  function renderedNodePosition(node, target = position) {
    const point = orbitPoints.get(node.id);
    if (point) return target.copy(point.current);
    if (isLandscapeLayout()) return landscapeLayer.getNodePosition(node, target);
    return target.set(node.x, node.y, node.z);
  }

  function getGraphBounds() {
    if (!graphBoundsDirty) return cachedGraphBounds;
    graphBoundsDirty = false;
    graphBoundsBox.makeEmpty();
    for (const node of nodes) {
      if (!finitePosition(node)) continue;
      const radius = Math.max(5, node.radius || 7);
      renderedNodePosition(node, boundsPoint);
      graphBoundsBox.expandByPoint(boundsPoint.set(
        boundsPoint.x - radius, boundsPoint.y - radius, boundsPoint.z - radius,
      ));
      renderedNodePosition(node, boundsPoint);
      graphBoundsBox.expandByPoint(boundsPoint.set(
        boundsPoint.x + radius, boundsPoint.y + radius, boundsPoint.z + radius,
      ));
    }
    cachedGraphBounds = graphBoundsBox.isEmpty()
      ? null
      : graphBoundsBox.getBoundingSphere(graphBoundsSphere);
    return cachedGraphBounds;
  }

  function getCameraState({ settled = false } = {}) {
    if (settled && orbitCamera) return orbitCamera;
    // A quick next/Back action should remember the intended destination,
    // rather than an arbitrary frame halfway through a focus transition.
    const position = settled && cameraTween ? cameraTween.toPosition : camera.position;
    const target = settled && cameraTween ? cameraTween.toTarget : controls.target;
    return {
      position: { x: position.x, y: position.y, z: position.z },
      target: { x: target.x, y: target.y, z: target.z },
      roll: settled && cameraTween ? cameraTween.toRoll : cameraRoll,
    };
  }

  function saveCamera() {
    if (orbitCamera) return;
    try {
      localStorage.setItem(
        cameraStateStorageKey(storageKey, activeLayoutMode),
        JSON.stringify(getCameraState()),
      );
    } catch {
      // Camera persistence is optional; rendering should continue without it.
    }
  }

  function saveLayout(nextNodes = nodes) {
    layoutCache = Object.fromEntries(
      nextNodes.slice(0, MAX_THOUGHTS).map((node) => [node.id, {
        x: Math.round(node.x * 100) / 100,
        y: Math.round(node.y * 100) / 100,
        z: Math.round(node.z * 100) / 100,
      }]),
    );

    try {
      localStorage.setItem(
        layoutStateStorageKey(layoutStorageKey, activeLayoutMode),
        JSON.stringify({
          version: 1,
          positions: layoutCache,
        }),
      );
    } catch {
      // The graph can be recalculated if storage is unavailable.
    }
  }

  function updateNeighbourIds() {
    neighbourIds = new Set();
    const focusId = highlightId();
    if (!focusId) return;

    links.forEach((link) => {
      const sourceId = linkEndpointId(link.source, link.sourceId);
      const targetId = linkEndpointId(link.target, link.targetId);
      if (sourceId === focusId) neighbourIds.add(targetId);
      if (targetId === focusId) neighbourIds.add(sourceId);
    });
  }

  function requestRender() {
    if (!active || renderFrame !== null) return;
    renderFrame = requestAnimationFrame(renderNow);
  }

  function setTheme(nextTheme) {
    theme = nextTheme === 'dark' ? 'dark' : 'light';
    const dark = theme === 'dark';
    backgroundColor.set(dark ? 0x17151f : 0xdedbea);
    edgeMaterial.color.set(dark ? 0xaaa4bd : 0x8d91aa);
    edgeMaterial.opacity = selectedThoughtId || connectionSelection
      ? EDGE_OPACITY.muted
      : getEdgeOpacity(theme);
    activeEdgeMaterial.color.set(dark ? 0x9d84ef : 0x7055c5);
    edgeMaterial.needsUpdate = true;
    activeEdgeMaterial.needsUpdate = true;
    landscapeLayer.setTheme(theme);
    nodeInstancesDirty = true;
    edgeGeometryDirty = true;
    requestRender();
  }

  function preserveViewportAnchor() {
    if (
      viewportTransition?.kind
        !== SpatialGraphTransitionKind.INSERT_LINKED_NODE
    ) return;

    const anchor = nodesById.get(viewportTransition.anchorId);
    if (!anchor) return;
    const currentPosition = new THREE.Vector3(anchor.x, anchor.y, anchor.z);
    const delta = currentPosition.clone().sub(viewportTransition.previousPosition);
    if (delta.lengthSq() > 0.000001) {
      camera.position.add(delta);
      controls.target.add(delta);
    }
    viewportTransition.previousPosition.copy(currentPosition);
  }

  const layout = createSpatialGraphLayout({
    onTick(nextNodes, nextLinks) {
      nodes = nextNodes;
      links = nextLinks;
      graphBoundsDirty = true;
      nodesById = new Map(nodes.map((node) => [node.id, node]));
      preserveViewportAnchor();
      updateNeighbourIds();
      nodeInstancesDirty = true;
      edgeGeometryDirty = true;
      requestRender();
    },
    onStable(nextNodes, { transition } = {}) {
      saveLayout(nextNodes);
      if (isLandscapeLayout()) landscapeLayer.setData(nextNodes);
      if ((initialFitPending || fitAfterLayout) && nextNodes.length) {
        initialFitPending = false;
        fitAfterLayout = false;
        fitAll();
      }
      if (viewportTransition) {
        const preservedViewport = transition?.nodeId === viewportTransition.nodeId;
        viewportTransition = null;
        if (preservedViewport) saveCamera();
      }
      requestRender();
    },
  });

  function updateRaycaster(x, y) {
    pointer.set(x, y);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);
  }

  const hitSphere = new THREE.Sphere();
  const hitPoint = new THREE.Vector3();

  function pickOrbitThought() {
    // Use the analytic sphere, including rays exactly on a triangle seam.
    let nearest = Infinity;
    let id = null;
    const elements = hitMesh.instanceMatrix.array;
    for (let i = 0; i < hitMesh.count; i++) {
      hitSphere.center.fromArray(elements, i * 16 + 12);
      hitSphere.radius = elements[i * 16];
      if (!raycaster.ray.intersectSphere(hitSphere, hitPoint)) continue;
      const distance = hitPoint.distanceToSquared(camera.position);
      if (distance < nearest) {
        nearest = distance;
        id = thoughtIdByInstance[i];
      }
    }
    return id;
  }

  function pickThoughtAtNdc(x, y) {
    updateRaycaster(x, y);
    if (orbit) return pickOrbitThought();
    const [hit] = raycaster.intersectObject(hitMesh);
    if (hit?.instanceId === undefined) return null;
    return thoughtIdByInstance[hit.instanceId] || null;
  }

  function updatePointer(event) {
    const bounds = renderer.domElement.getBoundingClientRect();
    updateRaycaster(
      ((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1,
      -((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2 + 1,
    );
  }

  function pickThought(event) {
    updatePointer(event);
    if (orbit) return pickOrbitThought();
    const [hit] = raycaster.intersectObject(hitMesh);
    if (hit?.instanceId === undefined) return null;
    return thoughtIdByInstance[hit.instanceId] || null;
  }

  function updateNodeInstances() {
    if (!nodeInstancesDirty) return;
    nodes.forEach((node) => {
      const instanceId = instanceByThoughtId.get(node.id);
      if (instanceId === undefined) return;

      const selected = node.id === highlightId();
      const hovered = node.id === hoveredThoughtId;
      const connectionSource = node.id === connectionSelection?.sourceId;
      const connectionTarget = connectionSelection?.targetIds.has(node.id) === true;
      const dimmedByConnectionSelection = Boolean(
        connectionSelection && !connectionSource && !connectionTarget,
      );
      const dimmedByThoughtSelection = Boolean(
        highlightId()
        && !selected
        && !neighbourIds.has(node.id),
      );
      const dimmed = dimmedByConnectionSelection || (
        !connectionSelection && dimmedByThoughtSelection
      );
      const depth = orbitPoints.get(node.id)?.depth;
      let visualScale = connectionSource
        ? 1.38
        : connectionTarget
          ? 1.23
          : selected
            ? 1.34
            : hovered
              ? 1.17
              : dimmed
                ? 0.76
                : 1;
      if (orbitRoot && !connectionSelection) {
        visualScale = depth === 0 ? 1.65 : hovered ? 1.2 : depth === 1 ? 1.15 : depth === 2 ? 0.94 : 0.8;
      }
      const radius = isLandscapeLayout()
        ? Math.max(1.8, (node.radius || 7) * 0.34)
        : Math.max(5, node.radius || 7);

      renderedNodePosition(node, position);
      scale.setScalar(radius * visualScale);
      matrix.compose(position, identityQuaternion, scale);
      nodeMesh.setMatrixAt(instanceId, matrix);

      scale.setScalar(
        radius * visualScale + (isLandscapeLayout() ? 3.2 : NODE_HIT_PADDING),
      );
      matrix.compose(position, identityQuaternion, scale);
      hitMesh.setMatrixAt(instanceId, matrix);

      if (connectionSource) color.setHex(CONNECTION_SOURCE_COLOR);
      else if (connectionTarget) color.setHex(CONNECTION_TARGET_COLOR);
      else if (isLandscapeLayout()) landscapeLayer.getNodeColor(node, color);
      else color.setHex(KIND_COLORS[node.kind] || KIND_COLORS.thought);
      if (orbitRoot && !connectionSelection) {
        if (depth === 0 || hovered) color.setHex(0x20bafa);
        else if (neighbourIds.has(node.id)) color.setHex(0x599fff);
        else color.lerp(backgroundColor, Math.min(0.82, depth * 0.15));
      } else if (dimmed) color.lerp(backgroundColor, 0.68);
      else if (selected) color.lerp(white, 0.2);
      else if (hovered) color.lerp(white, 0.1);
      nodeMesh.setColorAt(instanceId, color);
    });

    nodeMesh.instanceMatrix.needsUpdate = true;
    hitMesh.instanceMatrix.needsUpdate = true;
    hitMesh.computeBoundingSphere();
    if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;
    nodeInstancesDirty = false;
  }

  function updateEdgeGeometry() {
    if (!edgeGeometryDirty) return;
    const basePositions = [];
    const activePositions = [];

    links.forEach((link, index) => {
      if (!orbit && index >= MAX_VISIBLE_CONNECTIONS) return;
      const source = typeof link.source === 'object'
        ? link.source
        : nodesById.get(link.sourceId);
      const target = typeof link.target === 'object'
        ? link.target
        : nodesById.get(link.targetId);
      if (!source || !target) return;

      const sourceIsEditing = source.id === connectionSelection?.sourceId;
      const targetIsSelected = connectionSelection?.targetIds.has(target.id) === true;
      if (sourceIsEditing && !targetIsSelected) return;

      const highlighted = Boolean(
        sourceIsEditing && targetIsSelected,
      ) || Boolean(
        highlightId()
        && (source.id === highlightId() || target.id === highlightId()),
      );
      if (!highlighted && (isLandscapeLayout() || index >= MAX_VISIBLE_CONNECTIONS)) return;
      const positions = highlighted ? activePositions : basePositions;
      renderedNodePosition(source, sourceRenderedPosition);
      renderedNodePosition(target, targetRenderedPosition);
      positions.push(
        sourceRenderedPosition.x,
        sourceRenderedPosition.y,
        sourceRenderedPosition.z,
        targetRenderedPosition.x,
        targetRenderedPosition.y,
        targetRenderedPosition.z,
      );
    });

    if (connectionSelection) {
      const source = nodesById.get(connectionSelection.sourceId);
      const existingTargetIds = new Set(
        links
          .filter((link) => (
            linkEndpointId(link.source, link.sourceId) === connectionSelection.sourceId
          ))
          .map((link) => linkEndpointId(link.target, link.targetId)),
      );
      if (source) {
        connectionSelection.targetIds.forEach((targetId) => {
          if (existingTargetIds.has(targetId)) return;
          const target = nodesById.get(targetId);
          if (target) {
            renderedNodePosition(source, sourceRenderedPosition);
            renderedNodePosition(target, targetRenderedPosition);
            activePositions.push(
              sourceRenderedPosition.x,
              sourceRenderedPosition.y,
              sourceRenderedPosition.z,
              targetRenderedPosition.x,
              targetRenderedPosition.y,
              targetRenderedPosition.z,
            );
          }
        });
      }
    }

    edgeGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(basePositions, 3),
    );
    activeEdgeGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(activePositions, 3),
    );
    edgeMaterial.opacity = selectedThoughtId || connectionSelection
      ? EDGE_OPACITY.muted
      : getEdgeOpacity(theme);
    edgeGeometryDirty = false;
  }

  function updateLabels() {
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projection);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const candidates = nodes
      .filter((node) => {
        renderedNodePosition(node, position);
        return frustum.containsPoint(position);
      })
      .sort((first, second) => {
        const priority = (node) => {
          if (node.id === connectionSelection?.sourceId) return 0;
          if (connectionSelection?.targetIds.has(node.id)) return 1;
          if (node.id === orbitRoot || node.id === hoveredThoughtId) return 0;
          if (node.id === selectedThoughtId) return 0;
          if (neighbourIds.has(node.id)) return 2;
          if (node.id === hoveredThoughtId) return 3;
          return 4;
        };
        const priorityDifference = priority(first) - priority(second);
        if (priorityDifference) return priorityDifference;
        const connectionDifference = (second.connectionCount || 0) - (first.connectionCount || 0);
        if (connectionDifference) return connectionDifference;
        return camera.position.distanceToSquared(first) - camera.position.distanceToSquared(second);
      })
      .filter((node) => {
        if (connectionSelection) return true;
        if (orbitRoot) {
          return node.id === orbitRoot || node.id === hoveredThoughtId
            || neighbourIds.has(node.id) || orbitPoints.get(node.id)?.depth === 1
            || camera.position.distanceTo(controls.target) < 400;
        }
        if (isLandscapeLayout()) {
          return (
            node.id === selectedThoughtId
            || node.id === hoveredThoughtId
            || neighbourIds.has(node.id)
          );
        }
        return (
          !selectedThoughtId
          || node.id === selectedThoughtId
          || neighbourIds.has(node.id)
          || node.id === hoveredThoughtId
        );
      })
      .map((node) => {
        renderedNodePosition(node, position);
        projected.copy(position).project(camera);
        const distance = camera.position.distanceTo(position);
        const labelScale = THREE.MathUtils.clamp(760 / Math.max(520, distance), 0.72, 1);
        return {
          node,
          x: (projected.x * 0.5 + 0.5) * width,
          y: (-projected.y * 0.5 + 0.5) * height,
          labelScale,
        };
      });

    const occupied = [];
    const visible = [];
    candidates.some((candidate) => {
      if (visible.length >= MAX_VISIBLE_LABELS) return true;
      const { node, x, y, labelScale } = candidate;
      const estimatedWidth = THREE.MathUtils.clamp(node.text.length * 6.4, 42, 220)
        * labelScale;
      const box = {
        left: x - (estimatedWidth / 2) - 7,
        right: x + (estimatedWidth / 2) + 7,
        top: y - (34 * labelScale),
        bottom: y - (8 * labelScale),
      };
      const overlaps = occupied.some((other) => !(
        box.right < other.left
        || box.left > other.right
        || box.bottom < other.top
        || box.top > other.bottom
      ));
      const isPriority = (
        node.id === connectionSelection?.sourceId
        || connectionSelection?.targetIds.has(node.id)
        || node.id === selectedThoughtId
        || node.id === hoveredThoughtId
      );
      if (!overlaps || isPriority) {
        visible.push(candidate);
        occupied.push(box);
      }
      return false;
    });

    labels.forEach((label, index) => {
      const candidate = visible[index];
      if (!candidate) {
        label.hidden = true;
        return;
      }

      const {
        node, x, y, labelScale,
      } = candidate;

      label.hidden = false;
      const depth = orbitRoot && node.id === hoveredThoughtId
        ? orbitPoints.get(node.id)?.depth : null;
      label.textContent = depth
        ? (Number.isFinite(depth) ? depth + (depth === 1 ? ' hop · ' : ' hops · ') : 'Unconnected · ') + node.text
        : node.text;
      label.dataset.thoughtId = node.id;
      label.classList.toggle('is-selected', node.id === selectedThoughtId);
      label.classList.toggle('is-neighbour', neighbourIds.has(node.id));
      label.classList.toggle('is-connection-source', node.id === connectionSelection?.sourceId);
      label.classList.toggle(
        'is-connection-target',
        connectionSelection?.targetIds.has(node.id) === true,
      );
      label.style.setProperty(
        '--spatial-kind-color',
        KIND_CSS_COLORS[node.kind] || KIND_CSS_COLORS.thought,
      );
      label.style.transform = `translate(-50%, calc(-100% - 12px)) translate3d(${x}px, ${y}px, 0) scale(${labelScale})`;
    });
  }

  function updateCameraTween(timestamp) {
    if (!cameraTween) return false;
    const progress = cameraTween.duration <= 0
      ? 1
      : THREE.MathUtils.clamp((timestamp - cameraTween.startedAt) / cameraTween.duration, 0, 1);
    const eased = 1 - ((1 - progress) ** 3);

    camera.position.lerpVectors(cameraTween.fromPosition, cameraTween.toPosition, eased);
    controls.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, eased);
    cameraRoll = normalizeCameraRoll(
      cameraTween.fromRoll
      + normalizeCameraRoll(cameraTween.toRoll - cameraTween.fromRoll) * eased,
    );
    if (progress < 1) return true;

    cameraRoll = cameraTween.toRoll;
    cameraTween = null;
    controls.enabled = active && !drag;
    controls.update();
    saveCamera();
    return false;
  }

  function clearKeyboardPan({ persist = true } = {}) {
    const shouldPersist = persist && keyboardPanMoved;
    pressedKeyboardPanCodes.clear();
    keyboardPanLastTimestamp = null;
    keyboardPanMoved = false;
    if (shouldPersist) saveCamera();
  }

  function keyboardPanAxis() {
    const horizontal = (
      Number(
        pressedKeyboardPanCodes.has('KeyD')
        || pressedKeyboardPanCodes.has('ArrowRight'),
      )
      - Number(
        pressedKeyboardPanCodes.has('KeyA')
        || pressedKeyboardPanCodes.has('ArrowLeft'),
      )
    );
    const vertical = (
      Number(
        pressedKeyboardPanCodes.has('KeyW')
        || pressedKeyboardPanCodes.has('ArrowUp'),
      )
      - Number(
        pressedKeyboardPanCodes.has('KeyS')
        || pressedKeyboardPanCodes.has('ArrowDown'),
      )
    );

    return { horizontal, vertical };
  }

  function translateCamera(horizontal, vertical, forward, deltaSeconds) {
    if (!horizontal && !vertical && !forward) return false;

    camera.getWorldDirection(cameraDirection).normalize();
    cameraRight
      .set(1, 0, 0)
      .applyQuaternion(camera.quaternion)
      .normalize();
    cameraUp
      .set(0, 1, 0)
      .applyQuaternion(camera.quaternion)
      .normalize();
    cameraTranslation
      .copy(cameraRight)
      .multiplyScalar(horizontal)
      .addScaledVector(cameraUp, vertical)
      .addScaledVector(cameraDirection, forward);

    const magnitude = cameraTranslation.length();
    if (magnitude < 0.0001) return false;
    if (magnitude > 1) cameraTranslation.divideScalar(magnitude);

    const speed = THREE.MathUtils.clamp(
      camera.position.distanceTo(controls.target) * CAMERA_TRANSLATION_SPEED_FACTOR,
      MIN_CAMERA_TRANSLATION_SPEED,
      MAX_CAMERA_TRANSLATION_SPEED,
    );
    cameraTranslation.multiplyScalar(speed * deltaSeconds);

    camera.position.add(cameraTranslation);
    controls.target.add(cameraTranslation);
    return true;
  }

  function updateKeyboardPan(timestamp) {
    if (
      !active
      || drag
      || cameraTween
      || !pressedKeyboardPanCodes.size
    ) {
      keyboardPanLastTimestamp = timestamp;
      return false;
    }

    const previousTimestamp = keyboardPanLastTimestamp ?? timestamp;
    keyboardPanLastTimestamp = timestamp;
    const deltaSeconds = Math.min(
      MAX_KEYBOARD_PAN_DELTA_SECONDS,
      Math.max(0, (timestamp - previousTimestamp) / 1000),
    );
    if (!deltaSeconds) return true;

    const { horizontal, vertical } = keyboardPanAxis();
    const moved = translateCamera(horizontal, vertical, 0, deltaSeconds);
    if (moved) keyboardPanMoved = true;
    return moved;
  }

  function lookCamera(horizontal, vertical, deltaSeconds) {
    if (!horizontal && !vertical) return false;

    const lookDistance = camera.position.distanceTo(controls.target);
    if (lookDistance < 0.001) return false;

    const cosRoll = Math.cos(cameraRoll);
    const sinRoll = Math.sin(cameraRoll);
    const localHorizontal = horizontal * cosRoll + vertical * sinRoll;
    const localVertical = vertical * cosRoll - horizontal * sinRoll;

    camera.getWorldDirection(cameraDirection).normalize();
    gamepadSpherical.setFromVector3(cameraDirection);
    gamepadSpherical.theta -= localHorizontal * GAMEPAD_LOOK_SPEED * deltaSeconds;
    gamepadSpherical.phi += localVertical * GAMEPAD_LOOK_SPEED * deltaSeconds;
    gamepadSpherical.phi = THREE.MathUtils.clamp(
      gamepadSpherical.phi,
      controls.minPolarAngle,
      controls.maxPolarAngle,
    );

    cameraDirection.setFromSpherical(gamepadSpherical);
    controls.target
      .copy(camera.position)
      .addScaledVector(cameraDirection, lookDistance);
    return true;
  }

  function rollCamera(direction, deltaSeconds) {
    if (!direction) return false;
    cameraRoll = normalizeCameraRoll(
      cameraRoll + direction * GAMEPAD_ROLL_SPEED * deltaSeconds,
    );
    return true;
  }

  function applyCameraRoll() {
    camera.lookAt(controls.target);
    camera.rotateZ(cameraRoll);
  }

  function setGamepadAim(thoughtId) {
    if (thoughtId === gamepadAimedThoughtId) return;
    if (hoveredThoughtId === gamepadAimedThoughtId) hoveredThoughtId = null;
    gamepadAimedThoughtId = thoughtId;
    if (thoughtId) hoveredThoughtId = thoughtId;
    nodeInstancesDirty = true;
    requestRender();
  }

  function hideGamepadUi() {
    container.classList.remove('is-gamepad-active');
    gamepadLastActivityAt = 0;
    setGamepadAim(null);
  }

  function markGamepadActivity(timestamp) {
    gamepadLastActivityAt = timestamp;
    container.classList.add('is-gamepad-active');
  }

  function updateGamepadAim() {
    setGamepadAim(pickThoughtAtNdc(0, 0));
  }

  function selectThoughtAtGamepadAim() {
    const thoughtId = pickThoughtAtNdc(0, 0);
    setGamepadAim(thoughtId);
    if (!thoughtId) return false;

    if (connectionSelection) {
      if (thoughtId !== connectionSelection.sourceId) {
        onConnectionTargetToggle(thoughtId);
      }
      return true;
    }

    return selectThoughtAndNotify(thoughtId);
  }

  function stopGamepadPolling({ persist = true } = {}) {
    if (gamepadPollFrame !== null) cancelAnimationFrame(gamepadPollFrame);
    gamepadPollFrame = null;
    gamepadButtons = [];
    gamepadLastTimestamp = null;
    if (persist && gamepadMoved) saveCamera();
    gamepadMoved = false;
    hideGamepadUi();
  }

  function readBrowserGamepad(previousButtons = []) {
    try {
      return readSpatialGamepad(
        navigator.getGamepads?.() || [],
        previousButtons,
      );
    } catch {
      return null;
    }
  }

  function pollGamepad(timestamp) {
    gamepadPollFrame = null;
    if (!active || document.hidden) return;

    const state = readBrowserGamepad(gamepadButtons);
    if (!state) {
      stopGamepadPolling();
      return;
    }

    gamepadButtons = state.buttons;
    const previousTimestamp = gamepadLastTimestamp ?? timestamp;
    gamepadLastTimestamp = timestamp;
    const deltaSeconds = Math.min(
      MAX_GAMEPAD_DELTA_SECONDS,
      Math.max(0, (timestamp - previousTimestamp) / 1000),
    );
    const hasCameraInput = Boolean(
      state.leftStick.x
      || state.leftStick.y
      || state.rightStick.x
      || state.rightStick.y
      || state.thrust
      || state.roll,
    );
    const hasButtonInput = Boolean(
      state.selectPressed
      || state.backPressed
      || state.focusPressed
      || state.fitAllPressed,
    );
    const hasInput = hasCameraInput || hasButtonInput;

    if (hasInput) markGamepadActivity(timestamp);
    if (
      gamepadLastActivityAt
      && timestamp - gamepadLastActivityAt > GAMEPAD_UI_TIMEOUT
    ) hideGamepadUi();

    if (hasCameraInput && cameraTween) {
      interruptCameraTween();
    }

    let moved = false;
    if (
      !drag
      && !controlsInteracting
      && !pressedKeyboardPanCodes.size
      && deltaSeconds
    ) {
      const translated = translateCamera(
        state.leftStick.x,
        -state.leftStick.y,
        state.thrust,
        deltaSeconds,
      );
      const looked = !orbit && lookCamera(
        state.rightStick.x,
        state.rightStick.y,
        deltaSeconds,
      );
      const rolled = !orbit && rollCamera(state.roll, deltaSeconds);
      moved = translated || looked || rolled;
    }

    if (!drag && !controlsInteracting) {
      if (state.fitAllPressed) fitAll();
      if (state.focusPressed && selectedThoughtId) focusThought(selectedThoughtId);
      if (state.selectPressed) selectThoughtAtGamepadAim();
      if (state.backPressed) onDismissRequest();
    }

    if (moved) {
      gamepadMoved = true;
      updateGamepadAim();
      requestRender();
    } else if (gamepadMoved) {
      gamepadMoved = false;
      saveCamera();
    } else if (container.classList.contains('is-gamepad-active')) {
      updateGamepadAim();
    }

    gamepadPollFrame = requestAnimationFrame(pollGamepad);
  }

  function startGamepadPolling() {
    if (
      !active
      || document.hidden
      || gamepadPollFrame !== null
      || typeof navigator.getGamepads !== 'function'
    ) return;

    const state = readBrowserGamepad();
    if (!state) return;
    gamepadButtons = state.buttons;
    gamepadLastTimestamp = null;
    gamepadPollFrame = requestAnimationFrame(pollGamepad);
  }

  function handleGamepadConnected(event) {
    if (event.gamepad?.mapping !== 'standard') return;
    startGamepadPolling();
  }

  function handleGamepadDisconnected() {
    stopGamepadPolling();
    startGamepadPolling();
  }

  function focusSpatialViewport() {
    hideGamepadUi();
    container.focus({ preventScroll: true });
  }

  function handleKeyboardPanKeyDown(event) {
    if (
      !active
      || drag
      || connectionSelection
      || event.target !== container
      || !KEYBOARD_PAN_CODES.has(event.code)
    ) return;

    event.preventDefault();
    event.stopPropagation();
    hideGamepadUi();

    if (cameraTween) {
      interruptCameraTween();
    }

    pressedKeyboardPanCodes.add(event.code);
    keyboardPanLastTimestamp = null;
    requestRender();
  }

  function handleKeyboardPanKeyUp(event) {
    if (!pressedKeyboardPanCodes.delete(event.code)) return;
    if (!pressedKeyboardPanCodes.size && keyboardPanMoved) {
      keyboardPanMoved = false;
      saveCamera();
    }
  }

  function renderNow(timestamp) {
    renderFrame = null;
    if (!active || document.hidden) return;

    updateOrbit(timestamp);
    const tweening = updateCameraTween(timestamp);
    const keyboardPanning = updateKeyboardPan(timestamp);
    const controlsChanged = controls.update();
    applyCameraRoll();
    camera.updateMatrixWorld();
    orientation.update({ camera, graphCenter: getGraphBounds()?.center ?? null });
    updateNodeInstances();
    updateEdgeGeometry();
    updateLabels();
    landscapeLayer.updateLabels(camera);
    renderer.render(scene, camera);

    if (tweening || keyboardPanning || controlsChanged) requestRender();
  }

  function setGraph(
    {
      nodes: sourceNodes = [],
      links: sourceLinks = [],
      layoutMode: nextLayoutMode = activeLayoutMode,
      fitAfterLayout: shouldFitAfterLayout = false,
    },
    { transition: requestedTransition = null } = {},
  ) {
    if ((orbit || orbitCamera) && (nextLayoutMode !== activeLayoutMode ||
        !orbit || (orbitRoot && !sourceNodes.some(n => n.id === orbitRoot)))) {
      setOrbit(false, true);
    }
    orbitAdjacency = null;
    const transition = normalizeSpatialGraphTransition(requestedTransition);
    const anchor = transition.kind === SpatialGraphTransitionKind.INSERT_LINKED_NODE
      ? nodesById.get(transition.anchorId)
      : null;
    viewportTransition = anchor
      ? {
          ...transition,
          previousPosition: new THREE.Vector3(anchor.x, anchor.y, anchor.z),
        }
      : null;
    const normalizedLayoutMode = normalizeSpatialLayoutMode(nextLayoutMode);
    if (normalizedLayoutMode !== activeLayoutMode) {
      saveCamera();
      activeLayoutMode = normalizedLayoutMode;
      layoutCache = loadLayoutState(
        layoutStateStorageKey(layoutStorageKey, activeLayoutMode),
      );
    }
    fitAfterLayout ||= shouldFitAfterLayout;
    const preparedNodes = sourceNodes
      .slice(0, MAX_THOUGHTS)
      .map((node) => {
        const cached = layoutCache[node.id];
        return {
          ...node,
          ...(!finitePosition(node.pinnedPosition) && finitePosition(cached) ? cached : {}),
          radius: Math.max(5, Number.isFinite(node.radius) ? node.radius : 7),
        };
      });
    const availableIds = new Set(preparedNodes.map((node) => node.id));
    const preparedLinks = sourceLinks.filter((link) => (
      availableIds.has(link.sourceId)
      && availableIds.has(link.targetId)
    ));

    thoughtIdByInstance = preparedNodes.map((node) => node.id);
    instanceByThoughtId = new Map(
      thoughtIdByInstance.map((thoughtId, instanceId) => [thoughtId, instanceId]),
    );
    nodeMesh.count = preparedNodes.length;
    hitMesh.count = preparedNodes.length;

    layout.setGraph(
      {
        nodes: preparedNodes,
        links: preparedLinks,
        layoutMode: activeLayoutMode,
      },
      { transition },
    );
    nodes = layout.getNodes();
    links = layout.getLinks();
    const landscapeVisible = isLandscapeLayout();
    landscapeLayer.setVisible(landscapeVisible);
    edgeLines.visible = !landscapeVisible;
    activeEdgeLines.visible = true;
    if (landscapeVisible) {
      landscapeLayer.setVariant(landscapeVariant());
      landscapeLayer.setData(nodes);
    }
    graphBoundsDirty = true;
    nodesById = new Map(nodes.map((node) => [node.id, node]));
    if (!nodesById.has(selectedThoughtId)) selectedThoughtId = null;
    updateNeighbourIds();
    nodeInstancesDirty = true;
    edgeGeometryDirty = true;
    if (orbitRoot) {
      for (const id of orbitPoints.keys()) if (!nodesById.has(id)) orbitPoints.delete(id);
      orbitTo(orbitRoot);
    } else if (initialFitPending && nodes.length) fitAll();
    requestRender();
  }

  function setSelectedThought(thoughtId) {
    selectedThoughtId = nodesById.has(thoughtId) ? thoughtId : null;
    updateNeighbourIds();
    nodeInstancesDirty = true;
    edgeGeometryDirty = true;
    requestRender();
  }

  function selectThoughtAndNotify(thoughtId) {
    if (!nodesById.has(thoughtId)) return false;
    // The app owns selection and navigation history; it calls setSelectedThought.
    onThoughtSelect(thoughtId);
    return true;
  }

  function setConnectionSelection(selection) {
    connectionSelection = selection && typeof selection.sourceId === 'string'
      ? {
          sourceId: selection.sourceId,
          targetIds: new Set(selection.targetIds || []),
        }
      : null;
    renderer.domElement.classList.toggle(
      'is-connection-selecting',
      Boolean(connectionSelection),
    );
    nodeInstancesDirty = true;
    edgeGeometryDirty = true;
    requestRender();
  }

  function clearCameraMotion() {
    const position = camera.position.clone();
    const target = controls.target.clone();
    const damping = controls.enableDamping;
    cameraTween = null;
    viewportTransition = null;
    initialFitPending = false;
    fitAfterLayout = false;
    clearKeyboardPan({ persist: false });

    // Flush OrbitControls inertia through its public API without changing
    // the visible camera position or depending on private control fields.
    controls.enableDamping = false;
    controls.update();
    camera.position.copy(position);
    controls.target.copy(target);
    controls.update();
    controls.enableDamping = damping;
  }

  function interruptCameraTween() {
    if (!cameraTween) return;
    cameraTween = null;
    controls.enabled = active && !drag;
    requestRender();
  }

  function startCameraTween(
    toPosition,
    toTarget,
    duration = CAMERA_TWEEN_DURATION,
    { roll = cameraRoll } = {},
  ) {
    clearCameraMotion();
    cameraTween = {
      fromPosition: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPosition: toPosition.clone(),
      toTarget: toTarget.clone(),
      fromRoll: cameraRoll,
      toRoll: normalizeCameraRoll(roll),
      duration: reducedMotion.matches ? 0 : duration,
      startedAt: performance.now(),
    };
    controls.enabled = false;
    requestRender();
  }

  function restoreCameraState(state) {
    if (orbit || orbitCamera) setOrbit(false, true);
    if (drag || !finitePosition(state?.position) || !finitePosition(state?.target)) {
      return false;
    }
    const position = new THREE.Vector3().copy(state.position);
    const target = new THREE.Vector3().copy(state.target);
    if (position.distanceToSquared(target) < 0.000001) return false;
    startCameraTween(position, target, CAMERA_TWEEN_DURATION, {
      roll: normalizeCameraRoll(state.roll),
    });
    return true;
  }

  function focusThought(thoughtId) {
    if (orbit && nodesById.has(thoughtId)) { orbitTo(thoughtId); return true; }
    const node = nodesById.get(thoughtId);
    if (!node) return false;

    cameraDirection.copy(camera.position).sub(controls.target);
    if (cameraDirection.lengthSq() < 0.001) cameraDirection.set(0, 0, 1);
    cameraDirection.normalize();
    const target = renderedNodePosition(node, new THREE.Vector3());
    const distance = THREE.MathUtils.clamp(
      camera.position.distanceTo(controls.target),
      240,
      520,
    );
    const destination = target.clone().addScaledVector(cameraDirection, distance);
    startCameraTween(destination, target);
    return true;
  }

  function focusLandscapeGroup(groupId) {
    if (!isLandscapeLayout()) return false;
    const members = nodes.filter((node) => (
      getBoardLandscapeGroupIds(node).includes(groupId)
    ));
    if (!members.length) return false;

    const box = new THREE.Box3();
    members.forEach((node) => box.expandByPoint(
      renderedNodePosition(node, new THREE.Vector3()),
    ));
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    cameraDirection.copy(camera.position).sub(controls.target);
    if (cameraDirection.lengthSq() < 0.001) cameraDirection.set(0, 0.55, 1);
    cameraDirection.normalize();
    const distance = THREE.MathUtils.clamp(sphere.radius * 3.2, 260, 1800);
    startCameraTween(
      sphere.center.clone().addScaledVector(cameraDirection, distance),
      sphere.center,
    );
    return true;
  }

  function fitAll() {
    if (drag) return false;
    const sphere = getGraphBounds();
    if (!sphere) return false;
    cameraDirection.copy(camera.position).sub(controls.target);
    if (cameraDirection.lengthSq() < 0.001) cameraDirection.set(0, 0, 1);
    cameraDirection.normalize();
    const halfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
    const framing = orbitRoot
      ? 1.04 / Math.min(1, camera.aspect)
      : isLandscapeLayout() ? 0.84 : 1.18;
    const distance = THREE.MathUtils.clamp(
      (sphere.radius / Math.max(0.2, Math.sin(halfFov))) * framing,
      220,
      4200,
    );
    const destination = sphere.center.clone().addScaledVector(cameraDirection, distance);
    startCameraTween(destination, sphere.center);
    return true;
  }

  function resetView() {
    if (orbit || orbitCamera) setOrbit(false, true);
    if (isLandscapeLayout()) {
      fitAll();
      return;
    }
    startCameraTween(
      new THREE.Vector3(0, 160, 720),
      new THREE.Vector3(0, 0, 0),
      CAMERA_TWEEN_DURATION,
      { roll: 0 },
    );
  }

  function levelView() {
    if (!active || drag) return false;
    startCameraTween(camera.position, controls.target, CAMERA_TWEEN_DURATION, { roll: 0 });
    return true;
  }

  function getThoughtPosition(thoughtId) {
    const node = nodesById.get(thoughtId);
    if (!node) return null;
    const rendered = renderedNodePosition(node, new THREE.Vector3());
    return { x: rendered.x, y: rendered.y, z: rendered.z };
  }

  function setThoughtPinned(thoughtId, pinned) {
    if (orbit || orbitCamera) setOrbit(false, true);
    if (isLandscapeLayout()) return null;
    const node = layout.setPinned(thoughtId, pinned);
    if (!node) return null;
    requestRender();
    return { x: node.x, y: node.y, z: node.z, pinned: node.pinned };
  }

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    requestRender();
  }

  function activate() {
    active = true;
    controls.enabled = !drag && !cameraTween;
    resize();
    layout.reheat(0.22);
    startGamepadPolling();
  }

  function deactivate() {
    if (orbit || orbitCamera) setOrbit(false, true);
    stopGamepadPolling();
    clearKeyboardPan();
    active = false;
    controls.enabled = false;
    layout.stop();
    drag = null;
    renderer.domElement.classList.remove('is-node-dragging');
    if (renderFrame !== null) cancelAnimationFrame(renderFrame);
    renderFrame = null;
  }

  function finishDrag(event, { cancelled = false } = {}) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const completed = drag;
    drag = null;
    renderer.domElement.classList.remove('is-node-dragging');
    if (renderer.domElement.hasPointerCapture(event.pointerId)) {
      renderer.domElement.releasePointerCapture(event.pointerId);
    }

    if (completed.orbit) {
      controls.enabled = active && !cameraTween;
      return;
    }
    let node = layout.getNode(completed.thoughtId);
    if (completed.started) {
      if (cancelled) layout.dragNode(completed.thoughtId, completed.origin);
      node = layout.endDrag(completed.thoughtId, {
        pinned: cancelled ? completed.wasPinned : undefined,
      });
    }
    controls.enabled = active && !cameraTween;
    if (!cancelled && completed.moved && node?.pinned) {
      onThoughtMove(node.id, {
        x: node.x,
        y: node.y,
        z: node.z,
        pinned: true,
      });
    }
    requestRender();
  }

  function handlePointerDown(event) {
    if (!active || event.button !== 0) return;
    const thoughtId = pickThought(event);
    if (!thoughtId) return;

    if (connectionSelection) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (thoughtId !== connectionSelection.sourceId) {
        onConnectionTargetToggle(thoughtId);
      }
      return;
    }

    const node = layout.getNode(thoughtId);
    if (!node) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    if (!orbit && orbitCamera) setOrbit(false, true);
    selectThoughtAndNotify(thoughtId);
    if (isLandscapeLayout()) {
      requestRender();
      return;
    }
    controls.enabled = false;
    renderer.domElement.setPointerCapture(event.pointerId);
    renderer.domElement.classList.add('is-node-dragging');

    position.set(node.x, node.y, node.z);
    camera.getWorldDirection(cameraDirection).normalize();
    dragPlane.setFromNormalAndCoplanarPoint(cameraDirection, position);
    if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
      dragOffset.copy(dragPoint).sub(position);
    } else {
      dragOffset.set(0, 0, 0);
    }

    drag = {
      orbit,
      pointerId: event.pointerId,
      thoughtId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      started: false,
      wasPinned: node.pinned,
      origin: { x: node.x, y: node.y, z: node.z },
    };
    requestRender();
  }

  function handlePointerMove(event) {
    hideGamepadUi();
    if (!drag) {
      const nextHoveredThoughtId = active ? pickThought(event) : null;
      if (nextHoveredThoughtId !== hoveredThoughtId) {
        hoveredThoughtId = nextHoveredThoughtId;
        if (orbit) { updateNeighbourIds(); edgeGeometryDirty = true; }
        nodeInstancesDirty = true;
        renderer.domElement.classList.toggle('is-node-hovered', Boolean(hoveredThoughtId));
        requestRender();
      }
      return;
    }
    if (event.pointerId !== drag.pointerId) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    updatePointer(event);
    if (!drag.orbit && !raycaster.ray.intersectPlane(dragPlane, dragPoint)) return;

    const pointerDistance = Math.hypot(
      event.clientX - drag.startX,
      event.clientY - drag.startY,
    );
    if (!drag.started && pointerDistance < DRAG_THRESHOLD) return;
    if (drag.orbit) {
      if (!drag.started) {
        drag.started = true;
        hoveredThoughtId = null;
        orbitTo(drag.thoughtId);
      }
      return;
    }
    if (!drag.started) {
      layout.beginDrag(drag.thoughtId);
      drag.started = true;
    }

    const next = dragPoint.sub(dragOffset);
    layout.dragNode(drag.thoughtId, { x: next.x, y: next.y, z: next.z });
    drag.moved = true;
  }

  function handleDoubleClick(event) {
    if (connectionSelection) return;
    const thoughtId = pickThought(event);
    if (!thoughtId) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    onThoughtActivate(thoughtId);
  }

  function handlePointerLeave() {
    if (drag || !hoveredThoughtId) return;
    hoveredThoughtId = null;
    if (orbit) { updateNeighbourIds(); edgeGeometryDirty = true; }
    nodeInstancesDirty = true;
    renderer.domElement.classList.remove('is-node-hovered');
    requestRender();
  }

  function handlePointerCancel(event) {
    finishDrag(event, { cancelled: true });
  }

  function handleControlsStart() {
    controlsInteracting = true;
    hideGamepadUi();
  }

  function handleControlsEnd() {
    controlsInteracting = false;
    saveCamera();
  }

  function handleWindowBlur() {
    clearKeyboardPan();
    stopGamepadPolling();
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      clearKeyboardPan();
      stopGamepadPolling();
      return;
    }
    startGamepadPolling();
    requestRender();
  }

  function handleContextLost(event) {
    event.preventDefault();
    onError('3D rendering is unavailable. Reload the page to try again.');
  }

  function dispose() {
    deactivate();
    orientation.dispose();
    clearKeyboardPan({ persist: false });
    layout.dispose();
    landscapeLayer.dispose();
    controls.removeEventListener('change', requestRender);
    controls.removeEventListener('start', handleControlsStart);
    controls.removeEventListener('end', handleControlsEnd);
    controls.dispose();
    nodeGeometry.dispose();
    nodeMaterial.dispose();
    hitMaterial.dispose();
    edgeGeometry.dispose();
    edgeMaterial.dispose();
    activeEdgeGeometry.dispose();
    activeEdgeMaterial.dispose();
    renderer.dispose();
    renderer.domElement.removeEventListener('pointerdown', interruptCameraTween, true);
    renderer.domElement.removeEventListener('wheel', interruptCameraTween, true);
    renderer.domElement.removeEventListener('pointerdown', focusSpatialViewport, true);
    renderer.domElement.removeEventListener('pointerdown', handlePointerDown, true);
    renderer.domElement.removeEventListener('pointermove', handlePointerMove, true);
    renderer.domElement.removeEventListener('pointerup', finishDrag, true);
    renderer.domElement.removeEventListener('pointercancel', handlePointerCancel, true);
    renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.removeEventListener('dblclick', handleDoubleClick, true);
    renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    container.removeEventListener('keydown', handleKeyboardPanKeyDown);
    window.removeEventListener('keyup', handleKeyboardPanKeyUp);
    window.removeEventListener('blur', handleWindowBlur);
    window.removeEventListener('focus', startGamepadPolling);
    window.removeEventListener('gamepadconnected', handleGamepadConnected);
    window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
    renderer.domElement.remove();
    labelLayer.remove();
    gamepadReticle.remove();
  }

  controls.addEventListener('change', requestRender);
  controls.addEventListener('start', handleControlsStart);
  controls.addEventListener('end', handleControlsEnd);
  // Capture runs before OrbitControls' handlers, which are disabled during a
  // tween. Allow the same pointer/wheel event to take over camera navigation.
  renderer.domElement.addEventListener('pointerdown', interruptCameraTween, true);
  renderer.domElement.addEventListener('wheel', interruptCameraTween, { capture: true, passive: true });
  renderer.domElement.addEventListener('pointerdown', focusSpatialViewport, true);
  renderer.domElement.addEventListener('pointerdown', handlePointerDown, true);
  renderer.domElement.addEventListener('pointermove', handlePointerMove, true);
  renderer.domElement.addEventListener('pointerup', finishDrag, true);
  renderer.domElement.addEventListener('pointercancel', handlePointerCancel, true);
  renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
  renderer.domElement.addEventListener('dblclick', handleDoubleClick, true);
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  container.addEventListener('keydown', handleKeyboardPanKeyDown);
  window.addEventListener('keyup', handleKeyboardPanKeyUp);
  window.addEventListener('blur', handleWindowBlur);
  window.addEventListener('focus', startGamepadPolling);
  window.addEventListener('gamepadconnected', handleGamepadConnected);
  window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);

  return {
    activate,
    deactivate,
    dispose,
    fitAll,
    focusThought,
    getCameraState,
    getThoughtPosition,
    resetView,
    restoreCameraState,
    resize,
    setGraph,
    setOrbit,
    setConnectionSelection,
    setSelectedThought,
    setTheme,
    setThoughtPinned,
  };
}
