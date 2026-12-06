import {
  getBoardSwitcherSections,
  isBoardFavorite,
} from './board-navigation-preferences.js';

const BOARD_ICON = `
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
    <rect x="2.5" y="2.5" width="6" height="6" rx="1.5" />
    <rect x="11.5" y="2.5" width="6" height="6" rx="1.5" />
    <rect x="2.5" y="11.5" width="6" height="6" rx="1.5" />
    <rect x="11.5" y="11.5" width="6" height="6" rx="1.5" />
  </svg>
`;
const SPATIAL_ICON = `
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
    <circle cx="10" cy="10" r="7.2" />
    <ellipse cx="10" cy="10" rx="3.2" ry="7.2" />
    <path d="M2.8 10h14.4" />
  </svg>
`;
const STAR_ICON = `
  <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path d="m10 2.8 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8l5-.7L10 2.8Z" />
  </svg>
`;

export function createBoardFavoriteButton(board, {
  className = '',
  disabled = false,
  onToggle,
} = {}) {
  const pinned = isBoardFavorite(board);
  const button = document.createElement('button');
  button.className = `board-favorite-button ${className}`.trim();
  button.type = 'button';
  button.dataset.favoriteBoardId = board.id;
  button.setAttribute('aria-label', `${pinned ? 'Unpin' : 'Pin'} Board: ${board.title}`);
  button.setAttribute('aria-pressed', String(pinned));
  button.title = pinned ? 'Unpin Board' : 'Pin Board';
  button.innerHTML = STAR_ICON;
  button.disabled = disabled;
  button.addEventListener('click', () => { void onToggle(board.id); });
  return button;
}

export function createBoardSwitcher({
  trigger,
  mount,
  getSnapshot,
  onChoose,
  onToggleFavorite,
  onBrowseAll,
}) {
  const backdrop = document.createElement('div');
  const panel = document.createElement('section');
  const mobileHeader = document.createElement('div');
  const heading = document.createElement('h2');
  const closeButton = document.createElement('button');
  const searchWrap = document.createElement('div');
  const search = document.createElement('input');
  const results = document.createElement('div');
  const footer = document.createElement('button');
  let open = false;

  backdrop.className = 'board-switcher-backdrop';
  backdrop.hidden = true;
  panel.className = 'board-switcher';
  panel.id = 'board-switcher';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Switch board');
  panel.hidden = true;
  mobileHeader.className = 'board-switcher-mobile-header';
  heading.className = 'board-switcher-mobile-title';
  heading.textContent = 'Switch board';
  closeButton.className = 'board-switcher-close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close board switcher');
  closeButton.textContent = '×';
  closeButton.addEventListener('click', () => close());
  mobileHeader.append(heading, closeButton);
  searchWrap.className = 'board-switcher-search-wrap';
  searchWrap.innerHTML = `
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.6" />
      <path d="m12.8 12.8 4 4" stroke-linecap="round" />
    </svg>
  `;
  search.className = 'board-switcher-search';
  search.type = 'search';
  search.placeholder = 'Search boards';
  search.setAttribute('aria-label', 'Search boards');
  search.autocomplete = 'off';
  searchWrap.append(search);
  results.className = 'board-switcher-results';
  footer.className = 'board-switcher-footer';
  footer.type = 'button';
  footer.textContent = 'Browse all boards';
  footer.setAttribute('aria-label', 'Browse all boards in the full catalog');
  footer.addEventListener('click', () => {
    close({ restoreFocus: false });
    onBrowseAll();
  });
  panel.append(mobileHeader, searchWrap, results, footer);
  document.body.append(backdrop, panel);

  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', panel.id);
  trigger.setAttribute('aria-expanded', 'false');

  function createBoardRow(board, snapshot) {
    const row = document.createElement('div');
    const select = document.createElement('button');
    const icon = document.createElement('span');
    const label = document.createElement('span');
    const title = document.createElement('span');
    const workspace = document.createElement('span');
    const selected = board.id === snapshot.activeBoardId;

    row.className = 'board-switcher-row';
    row.classList.toggle('is-current', selected);
    select.className = 'board-switcher-select';
    select.type = 'button';
    select.dataset.boardId = board.id;
    select.setAttribute('aria-label', `Open Board: ${board.title}`);
    if (selected) select.setAttribute('aria-current', 'page');
    icon.className = 'board-switcher-icon';
    icon.innerHTML = BOARD_ICON;
    label.className = 'board-switcher-label';
    title.className = 'board-switcher-title';
    title.textContent = board.title;
    const workspaceName = snapshot.workspaces.find(({ id }) => id === board.workspace_id)?.name;
    workspace.className = 'board-switcher-workspace';
    workspace.textContent = workspaceName || 'Unsorted';
    label.append(title, workspace);
    select.append(icon, label);
    if (selected) {
      const check = document.createElement('span');
      check.className = 'board-switcher-current';
      check.textContent = '✓';
      check.setAttribute('aria-hidden', 'true');
      select.append(check);
    }
    select.addEventListener('click', () => {
      close({ restoreFocus: false });
      onChoose(board.id);
    });

    row.append(select);
    if (snapshot.canFavorite) {
      row.append(createBoardFavoriteButton(board, {
        className: 'board-switcher-favorite',
        disabled: snapshot.catalogMutationInFlight,
        onToggle: onToggleFavorite,
      }));
    }
    return row;
  }

  function createSpatialRow(view) {
    const row = document.createElement('div');
    const select = document.createElement('button');
    const icon = document.createElement('span');
    const label = document.createElement('span');
    const title = document.createElement('span');
    const description = document.createElement('span');

    row.className = 'board-switcher-row';
    select.className = 'board-switcher-select board-switcher-spatial';
    select.type = 'button';
    select.dataset.viewId = view.id;
    select.setAttribute('aria-label', `Open ${view.label} view`);
    icon.className = 'board-switcher-icon';
    icon.innerHTML = SPATIAL_ICON;
    label.className = 'board-switcher-label';
    title.className = 'board-switcher-title';
    title.textContent = view.label;
    description.className = 'board-switcher-description';
    description.textContent = 'Explore all thoughts in 3D';
    label.append(title, description);
    select.append(icon, label);
    select.addEventListener('click', () => {
      close({ restoreFocus: false });
      onChoose(view.id);
    });
    row.append(select);
    return row;
  }

  function appendSection(title, items, renderRow) {
    if (!items.length) return;
    const section = document.createElement('section');
    const heading = document.createElement('h2');
    section.className = 'board-switcher-section';
    heading.textContent = title;
    section.append(heading);
    items.forEach((item) => section.append(renderRow(item)));
    results.append(section);
  }

  function render() {
    if (!open) return;
    const active = document.activeElement;
    const focusedFavoriteId = active?.dataset?.favoriteBoardId;
    const focusedBoardId = active?.dataset?.boardId;
    const focusedViewId = active?.dataset?.viewId;
    const snapshot = getSnapshot();
    const renderBoardRow = (board) => createBoardRow(board, snapshot);
    const { searchResults, pinned, recent } = getBoardSwitcherSections(
      snapshot.boards,
      snapshot.recentIds,
      search.value,
    );
    results.replaceChildren();
    if (search.value.trim()) {
      appendSection('RESULTS', searchResults, renderBoardRow);
      if (!searchResults.length) {
        const empty = document.createElement('p');
        empty.className = 'board-switcher-empty';
        empty.textContent = 'No matching boards';
        results.append(empty);
      }
    } else {
      appendSection('PINNED', pinned, renderBoardRow);
      appendSection('RECENT', recent, renderBoardRow);
      appendSection('VIEWS', snapshot.spatialView ? [snapshot.spatialView] : [], createSpatialRow);
    }
    if (focusedFavoriteId) {
      ([...results.querySelectorAll('[data-favorite-board-id]')]
        .find(({ dataset }) => dataset.favoriteBoardId === focusedFavoriteId) || search).focus();
    } else if (focusedBoardId) {
      ([...results.querySelectorAll('[data-board-id]')]
        .find(({ dataset }) => dataset.boardId === focusedBoardId) || search).focus();
    } else if (focusedViewId) {
      ([...results.querySelectorAll('[data-view-id]')]
        .find(({ dataset }) => dataset.viewId === focusedViewId) || search).focus();
    }
  }

  function close({ restoreFocus = true } = {}) {
    if (!open) return;
    open = false;
    panel.hidden = true;
    panel.removeAttribute('aria-modal');
    backdrop.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    search.value = '';
    if (restoreFocus && !trigger.hidden) trigger.focus();
  }

  function position() {
    const bounds = trigger.getBoundingClientRect();
    panel.style.setProperty('--board-switcher-x', `${bounds.left + bounds.width / 2}px`);
    panel.style.setProperty('--board-switcher-y', `${bounds.bottom + 10}px`);
  }

  function show() {
    if (open || trigger.hidden) return;
    open = true;
    position();
    panel.hidden = false;
    if (window.matchMedia('(max-width: 720px)').matches) {
      panel.setAttribute('aria-modal', 'true');
    }
    backdrop.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    render();
    search.focus();
  }

  trigger.addEventListener('click', () => {
    if (open) close();
    else show();
  });
  backdrop.addEventListener('click', () => close());
  window.addEventListener('resize', () => { if (open) position(); });
  search.addEventListener('input', render);
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'Tab' && panel.hasAttribute('aria-modal')) {
      const focusable = [...panel.querySelectorAll('input, button:not(:disabled)')];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (event.target === search && event.key === 'ArrowDown') {
      const first = results.querySelector('.board-switcher-select');
      if (first) {
        event.preventDefault();
        first.focus();
      }
    } else if (event.target === search && event.key === 'Enter') {
      const first = results.querySelector('.board-switcher-select');
      if (first) {
        event.preventDefault();
        first.click();
      }
    } else if (event.target.classList?.contains('board-switcher-select')) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const rows = [...results.querySelectorAll('.board-switcher-select')];
      const index = rows.indexOf(event.target);
      if (event.key === 'ArrowDown') (rows[index + 1] || rows[0])?.focus();
      else (rows[index - 1] || search).focus();
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (
      open
      && !mount.contains(event.target)
      && !panel.contains(event.target)
      && event.target !== backdrop
    ) {
      close({ restoreFocus: false });
    }
  });

  return { close, render, show, isOpen: () => open };
}
