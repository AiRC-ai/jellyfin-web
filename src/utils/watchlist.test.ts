import { beforeEach, describe, expect, it } from 'vitest';

import {
    getWatchlistIds,
    isWatchlisted,
    removeFromWatchlist,
    toggleWatchlist
} from './watchlist';

describe('watchlist storage', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('adds items to the front and reports membership', () => {
        expect(toggleWatchlist('a')).toBe(true);
        expect(toggleWatchlist('b')).toBe(true);

        expect(getWatchlistIds()).toEqual([ 'b', 'a' ]);
        expect(isWatchlisted('a')).toBe(true);
        expect(isWatchlisted('missing')).toBe(false);
    });

    it('toggles an existing item off and removes by id', () => {
        toggleWatchlist('a');
        toggleWatchlist('b');

        expect(toggleWatchlist('a')).toBe(false);
        expect(getWatchlistIds()).toEqual([ 'b' ]);

        removeFromWatchlist('b');
        expect(getWatchlistIds()).toEqual([]);
    });

    it('ignores missing ids and malformed storage', () => {
        expect(toggleWatchlist()).toBe(false);

        localStorage.setItem('jellyfin-watchlist', '{not json');
        expect(getWatchlistIds()).toEqual([]);
    });
});
