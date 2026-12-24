import { useCallback, useMemo } from 'react';

import { useLocalStorage } from 'hooks/useLocalStorage';
import { WATCHLIST_STORAGE_KEY } from 'utils/watchlist';

export const useWatchlist = () => {
    const [ ids, setIds ] = useLocalStorage<string[]>(WATCHLIST_STORAGE_KEY, []);

    const has = useCallback((itemId?: string | null) => (
        !!itemId && ids.includes(itemId)
    ), [ ids ]);

    const toggle = useCallback((itemId?: string | null) => {
        if (!itemId) return false;

        const added = !ids.includes(itemId);
        setIds(previous => (
            previous.includes(itemId) ?
                previous.filter(id => id !== itemId) :
                [ itemId, ...previous ]
        ));

        return added;
    }, [ ids, setIds ]);

    const remove = useCallback((itemId?: string | null) => {
        if (!itemId) return;
        setIds(previous => previous.filter(id => id !== itemId));
    }, [ setIds ]);

    return useMemo(() => ({
        ids,
        count: ids.length,
        has,
        toggle,
        remove
    }), [ has, ids, remove, toggle ]);
};
