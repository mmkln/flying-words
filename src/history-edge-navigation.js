export function createHistoryEdgeNavigation({
  openControl,
  closeControl,
  availabilityQuery,
}) {
  if (!openControl || !closeControl || !availabilityQuery) {
    throw new TypeError(
      'History edge navigation requires two controls and an availability query.',
    );
  }

  let state = {
    historyOpen: false,
    presentation: null,
  };

  function applyState() {
    if (!availabilityQuery.matches) {
      openControl.disable();
      closeControl.disable();
      return;
    }

    if (!state.historyOpen) {
      closeControl.disable();
      openControl.enable();
      return;
    }

    openControl.disable();
    if (state.presentation === 'palette') closeControl.enable();
    else closeControl.disable();
  }

  function handleAvailabilityChange() {
    applyState();
  }

  availabilityQuery.addEventListener?.('change', handleAvailabilityChange);

  return {
    sync(nextState) {
      state = {
        historyOpen: nextState?.historyOpen === true,
        presentation: nextState?.presentation || null,
      };
      applyState();
    },

    destroy() {
      availabilityQuery.removeEventListener?.('change', handleAvailabilityChange);
      openControl.disable();
      closeControl.disable();
    },
  };
}
