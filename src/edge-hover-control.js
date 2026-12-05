const DEFAULT_ACTIVATION_DISTANCE = 28;
const DEFAULT_OUTSIDE_DISTANCE = 44;
const DEFAULT_HIDE_DELAY = 600;
const EDGE_VERTICAL_PADDING = 8;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getVerticalPosition({ pointerY, controlHeight, top, bottom }) {
  const halfHeight = controlHeight / 2;
  return clamp(
    pointerY,
    top + halfHeight + EDGE_VERTICAL_PADDING,
    bottom - halfHeight - EDGE_VERTICAL_PADDING,
  );
}

export function createViewportLeftEdgeResolver({
  button,
  activationDistance = DEFAULT_ACTIVATION_DISTANCE,
  getViewportHeight = () => window.innerHeight,
}) {
  if (!button) {
    throw new TypeError('A viewport edge resolver requires a button.');
  }

  return (event) => {
    if (event.clientX < 0 || event.clientX > activationDistance) return null;

    return {
      x: 0,
      y: getVerticalPosition({
        pointerY: event.clientY,
        controlHeight: button.offsetHeight,
        top: 0,
        bottom: getViewportHeight(),
      }),
    };
  };
}

export function createElementRightEdgeResolver({
  element,
  button,
  insideDistance = DEFAULT_ACTIVATION_DISTANCE,
  outsideDistance = DEFAULT_OUTSIDE_DISTANCE,
}) {
  if (!element || !button) {
    throw new TypeError(
      'An element edge resolver requires an element and button.',
    );
  }

  return (event) => {
    const rect = element.getBoundingClientRect();
    const insideHorizontalZone =
      event.clientX >= rect.right - insideDistance
      && event.clientX <= rect.right + outsideDistance;
    const insideVerticalZone =
      event.clientY >= rect.top
      && event.clientY <= rect.bottom;

    if (!insideHorizontalZone || !insideVerticalZone) return null;

    return {
      x: rect.right,
      y: getVerticalPosition({
        pointerY: event.clientY,
        controlHeight: button.offsetHeight,
        top: rect.top,
        bottom: rect.bottom,
      }),
    };
  };
}

export function createEdgeHoverControl({
  button,
  resolvePosition,
  isAvailable = () => true,
  hideDelay = DEFAULT_HIDE_DELAY,
  onActivate,
  pointerTarget = document,
  requestFrame = requestAnimationFrame,
  cancelFrame = cancelAnimationFrame,
  setTimer = setTimeout,
  clearTimer = clearTimeout,
}) {
  if (
    !button
    || typeof resolvePosition !== 'function'
    || typeof isAvailable !== 'function'
    || typeof onActivate !== 'function'
  ) {
    throw new TypeError(
      'An edge hover control requires a button, position resolver and action.',
    );
  }

  let enabled = false;
  let visible = false;
  let hideTimer = null;
  let renderFrame = null;

  function cancelScheduledHide() {
    if (hideTimer === null) return;
    clearTimer(hideTimer);
    hideTimer = null;
  }

  function cancelScheduledRender() {
    if (renderFrame === null) return;
    cancelFrame(renderFrame);
    renderFrame = null;
  }

  function hide() {
    cancelScheduledHide();
    cancelScheduledRender();
    visible = false;
    button.classList.remove('is-visible');
    button.setAttribute('aria-hidden', 'true');
  }

  function scheduleHide() {
    if (!visible || hideTimer !== null) return;

    hideTimer = setTimer(() => {
      hideTimer = null;
      if (!button.matches(':hover')) hide();
    }, hideDelay);
  }

  function renderPosition(position) {
    cancelScheduledRender();
    visible = true;
    renderFrame = requestFrame(() => {
      renderFrame = null;
      button.style.left = `${position.x}px`;
      button.style.top = `${position.y}px`;
      button.classList.add('is-visible');
      button.setAttribute('aria-hidden', 'false');
    });
  }

  function handlePointerMove(event) {
    if (!enabled || event.pointerType === 'touch' || !isAvailable()) {
      scheduleHide();
      return;
    }

    const position = resolvePosition(event);
    if (position) {
      cancelScheduledHide();
      if (!visible) renderPosition(position);
      return;
    }

    scheduleHide();
  }

  function enable() {
    if (enabled) return;
    enabled = true;
    pointerTarget.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
  }

  function disable() {
    if (enabled) {
      enabled = false;
      pointerTarget.removeEventListener('pointermove', handlePointerMove);
    }
    hide();
  }

  function handlePointerEnter() {
    cancelScheduledHide();
  }

  button.addEventListener('pointerenter', handlePointerEnter);
  button.addEventListener('pointerleave', scheduleHide);
  button.addEventListener('click', onActivate);
  hide();

  return {
    enable,
    disable,

    destroy() {
      disable();
      button.removeEventListener('pointerenter', handlePointerEnter);
      button.removeEventListener('pointerleave', scheduleHide);
      button.removeEventListener('click', onActivate);
    },
  };
}
