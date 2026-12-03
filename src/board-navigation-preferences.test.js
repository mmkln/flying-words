import assert from 'node:assert/strict';
import test from 'node:test';

import {
  addRecentBoardId,
  getBoardSwitcherSections,
  isBoardFavorite,
  loadRecentBoardIds,
  normalizeRecentBoardIds,
  saveRecentBoardIds,
  withBoardFavorite,
} from './board-navigation-preferences.js';

test('favorite metadata preserves catalog rank and other metadata', () => {
  const meta = { other: true, catalog: { rank: '123', version: 1 } };
  const favorite = withBoardFavorite(meta, true);
  assert.deepEqual(favorite, {
    other: true,
    catalog: { rank: '123', version: 1, favorite: true },
  });
  assert.equal(isBoardFavorite({ meta: favorite }), true);
  assert.equal(isBoardFavorite({ meta: withBoardFavorite(favorite, false) }), false);
  assert.equal(meta.catalog.favorite, undefined);
});

test('recent boards are valid, unique, bounded, and most recent first', () => {
  const valid = new Set(['a', 'b', 'c']);
  assert.deepEqual(normalizeRecentBoardIds(['a', 'x', 'a', 'b'], valid), ['a', 'b']);
  assert.deepEqual(addRecentBoardId(['a', 'b'], 'b', valid), ['b', 'a']);
  assert.deepEqual(addRecentBoardId(['a'], 'x', valid), ['a']);
});

test('recent storage failures do not break navigation', () => {
  const storage = {
    getItem: () => JSON.stringify(['a', 'x', 'a']),
    setItem: () => { throw new Error('quota'); },
  };
  assert.deepEqual(loadRecentBoardIds(storage, 'account', new Set(['a'])), ['a']);
  assert.doesNotThrow(() => saveRecentBoardIds(storage, 'account', ['a']));
});

test('switcher removes pinned duplicates from recents and searches all boards', () => {
  const boards = [
    { id: 'a', title: 'Main', meta: { catalog: { favorite: true } } },
    { id: 'b', title: 'Automation Business' },
    { id: 'c', title: 'Upwork' },
  ];
  const sections = getBoardSwitcherSections(boards, ['c', 'a', 'b']);
  assert.deepEqual(sections.pinned.map(({ id }) => id), ['a']);
  assert.deepEqual(sections.recent.map(({ id }) => id), ['c', 'b']);
  assert.deepEqual(
    getBoardSwitcherSections(boards, ['c'], 'auto').searchResults.map(({ id }) => id),
    ['b'],
  );
});
