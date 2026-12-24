import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
    getWatchlistIds,
    isWatchlisted,
    removeFromWatchlist,
    toggleWatchlist
} from './watchlist';

const storage = new Map<string, string>();
const localStorageMock = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
    clear: () => storage.clear(),
    key: (index: number) => Array.from(storage.keys())[index] ?? null,
    get length() {
        return storage.size;
    }
};

describe('watchlist storage', () => {
    beforeEach(() => {
        storage.clear();
        vi.stubGlobal('localStorage', localStorageMock);
        vi.stubGlobal('window', {
            dispatchEvent: vi.fn()
        });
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
