export const WATCHLIST_STORAGE_KEY = 'jellyfin-watchlist';
export const WATCHLIST_CHANGE_EVENT = 'jellyfin-local-storage';

const readIds = (): string[] => {
    try {
        const stored = localStorage.getItem(WATCHLIST_STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored) as unknown : [];
        return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
        return [];
    }
};

const writeIds = (ids: string[]) => {
    try {
        localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(ids));
    } catch {
        // Ignore storage failures (private mode, quota, etc.)
    }

    window.dispatchEvent(new CustomEvent(WATCHLIST_CHANGE_EVENT, {
        detail: {
            key: WATCHLIST_STORAGE_KEY,
            value: ids
        }
    }));
};

export const getWatchlistIds = () => readIds();

export const isWatchlisted = (itemId?: string | null) => (
    !!itemId && readIds().includes(itemId)
);

export const toggleWatchlist = (itemId?: string | null) => {
    if (!itemId) return false;

    const ids = readIds();
    const isInList = ids.includes(itemId);
    const next = isInList ?
        ids.filter(id => id !== itemId) :
        [ itemId, ...ids ];

    writeIds(next);
    return !isInList;
};

export const removeFromWatchlist = (itemId?: string | null) => {
    if (!itemId) return;

    writeIds(readIds().filter(id => id !== itemId));
};
