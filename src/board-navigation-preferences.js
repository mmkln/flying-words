export const MAX_RECENT_BOARDS = 6;
const RECENT_BOARDS_STORAGE_PREFIX = 'flying-thoughts:recent-boards:v1:';

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function isBoardFavorite(board) {
  return board?.meta?.catalog?.favorite === true;
}

export function withBoardFavorite(meta, favorite) {
  const safeMeta = isRecord(meta) ? meta : {};
  const catalog = isRecord(safeMeta.catalog) ? safeMeta.catalog : {};
  return {
    ...safeMeta,
    catalog: { ...catalog, favorite: Boolean(favorite) },
  };
}

export function addRecentBoardId(recentIds, boardId, validIds) {
  if (!validIds.has(boardId)) return normalizeRecentBoardIds(recentIds, validIds);
  return normalizeRecentBoardIds([boardId, ...recentIds], validIds);
}

export function normalizeRecentBoardIds(ids, validIds) {
  const seen = new Set();
  return (Array.isArray(ids) ? ids : [])
    .filter((id) => {
      if (typeof id !== 'string' || !validIds.has(id) || seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, MAX_RECENT_BOARDS);
}

function storageKey(accountId) {
  return `${RECENT_BOARDS_STORAGE_PREFIX}${accountId}`;
}

export function loadRecentBoardIds(storage, accountId, validIds) {
  if (!accountId) return [];
  try {
    return normalizeRecentBoardIds(JSON.parse(storage.getItem(storageKey(accountId))), validIds);
  } catch {
    return [];
  }
}

export function saveRecentBoardIds(storage, accountId, ids) {
  if (!accountId) return;
  try {
    storage.setItem(storageKey(accountId), JSON.stringify(ids));
  } catch {
    // Recent navigation is optional and must never prevent opening a Board.
  }
}

export function getBoardSwitcherSections(boards, recentIds, query = '') {
  const search = query.trim().toLocaleLowerCase();
  if (search) {
    return {
      searchResults: boards.filter((board) => board.title.toLocaleLowerCase().includes(search)),
      pinned: [],
      recent: [],
    };
  }

  const pinned = boards.filter(isBoardFavorite);
  const pinnedIds = new Set(pinned.map(({ id }) => id));
  const byId = new Map(boards.map((board) => [board.id, board]));
  const recent = recentIds
    .filter((id) => !pinnedIds.has(id))
    .map((id) => byId.get(id))
    .filter(Boolean)
    .slice(0, 4);
  return { searchResults: [], pinned, recent };
}
