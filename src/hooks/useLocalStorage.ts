import { useCallback, useEffect, useState } from 'react';

const STORAGE_EVENT = 'jellyfin-local-storage';

interface StorageEventDetail<T> {
    key: string
    value: T
}

/**
 * A small typed localStorage state hook. Storage failures are non-fatal.
 */
export const useLocalStorage = <T>(key: string, initialValue: T) => {
    const [ value, setValue ] = useState<T>(() => {
        try {
            const stored = localStorage.getItem(key);
            return stored ? JSON.parse(stored) as T : initialValue;
        } catch {
            return initialValue;
        }
    });

    useEffect(() => {
        const onStorageUpdate = (event: Event) => {
            const detail = (event as CustomEvent<StorageEventDetail<T>>).detail;
            if (detail?.key === key) {
                setValue(detail.value);
            }
        };

        window.addEventListener(STORAGE_EVENT, onStorageUpdate);
        return () => window.removeEventListener(STORAGE_EVENT, onStorageUpdate);
    }, [ key ]);

    const setStoredValue = useCallback((next: T | ((previous: T) => T)) => {
        setValue(previous => {
            const resolved = typeof next === 'function' ?
                (next as (previous: T) => T)(previous) :
                next;

            try {
                localStorage.setItem(key, JSON.stringify(resolved));
            } catch {
                // Ignore storage failures (private mode, quota, etc.)
            }

            window.dispatchEvent(new CustomEvent<StorageEventDetail<T>>(STORAGE_EVENT, {
                detail: { key, value: resolved }
            }));

            return resolved;
        });
    }, [ key ]);

    return [ value, setStoredValue ] as const;
};
