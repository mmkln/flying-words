const DEFAULT_INSIDE_DISTANCE = 28;
const DEFAULT_OUTSIDE_DISTANCE = 44;
const DEFAULT_HIDE_DELAY = 600;
const EDGE_VERTICAL_PADDING = 8;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function getPanelEdgePosition({
  pointerX,
  pointerY,
  panelRect,
  controlHeight,
  insideDistance = DEFAULT_INSIDE_DISTANCE,
  outsideDistance = DEFAULT_OUTSIDE_DISTANCE,
}) {
  const insideHorizontalZone =
    pointerX >= panelRect.right - insideDistance
    && pointerX <= panelRect.right + outsideDistance;
  const insideVerticalZone =
    pointerY >= panelRect.top
    && pointerY <= panelRect.bottom;

  if (!insideHorizontalZone || !insideVerticalZone) return null;

  const halfHeight = controlHeight / 2;
  return {
    x: panelRect.right,
    y: clamp(
      pointerY,
      panelRect.top + halfHeight + EDGE_VERTICAL_PADDING,
      panelRect.bottom - halfHeight - EDGE_VERTICAL_PADDING,
    ),
  };
}

export function createPanelEdgeDismiss({
  anchor,
  button,
  hideDelay = DEFAULT_HIDE_DELAY,
  onDismiss,
  pointerTarget = document,
  requestFrame = requestAnimationFrame,
  cancelFrame = cancelAnimationFrame,
  setTimer = setTimeout,
  clearTimer = clearTimeout,
}) {
  if (!anchor || !button || typeof onDismiss !== 'function') {
    throw new TypeError(
      'Panel edge dismiss requires an anchor, button and onDismiss.',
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
    if (!enabled || event.pointerType === 'touch') return;

    const position = getPanelEdgePosition({
      pointerX: event.clientX,
      pointerY: event.clientY,
      panelRect: anchor.getBoundingClientRect(),
      controlHeight: button.offsetHeight,
    });

    if (position) {
      cancelScheduledHide();
      renderPosition(position);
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
  button.addEventListener('click', onDismiss);
  hide();

  return {
    enable,
    disable,

    destroy() {
      disable();
      button.removeEventListener('pointerenter', handlePointerEnter);
      button.removeEventListener('pointerleave', scheduleHide);
      button.removeEventListener('click', onDismiss);
    },
  };
}
