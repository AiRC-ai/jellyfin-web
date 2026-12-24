import { useCallback, useState } from 'react';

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

            return resolved;
        });
    }, [ key ]);

    return [ value, setStoredValue ] as const;
};
