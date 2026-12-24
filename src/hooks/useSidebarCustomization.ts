import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { useCallback, useMemo } from 'react';

import { useLocalStorage } from 'hooks/useLocalStorage';

const ORDER_KEY = 'jellyfin-nav-order';
const HIDDEN_KEY = 'jellyfin-nav-hidden';

export const useSidebarCustomization = (userViews: BaseItemDto[] = []) => {
    const [ order, setOrder ] = useLocalStorage<string[]>(ORDER_KEY, []);
    const [ hidden, setHidden ] = useLocalStorage<string[]>(HIDDEN_KEY, []);

    const orderedViews = useMemo(() => {
        const byId = new Map(userViews
            .filter(view => view.Id)
            .map(view => [ view.Id as string, view ]));

        const ordered = order
            .map(id => byId.get(id))
            .filter((view): view is BaseItemDto => !!view);

        const remaining = userViews.filter(view => (
            !view.Id || !order.includes(view.Id)
        ));

        return [ ...ordered, ...remaining ];
    }, [ order, userViews ]);

    const visibleViews = useMemo(() => (
        orderedViews.filter(view => !view.Id || !hidden.includes(view.Id))
    ), [ hidden, orderedViews ]);

    const move = useCallback((id: string, delta: number) => {
        const ids = orderedViews
            .map(view => view.Id)
            .filter((viewId): viewId is string => !!viewId);
        const index = ids.indexOf(id);
        const nextIndex = index + delta;

        if (index < 0 || nextIndex < 0 || nextIndex >= ids.length) return;

        [ ids[index], ids[nextIndex] ] = [ ids[nextIndex], ids[index] ];
        setOrder(ids);
    }, [ orderedViews, setOrder ]);

    const toggleHidden = useCallback((id: string) => {
        setHidden(previous => (
            previous.includes(id) ?
                previous.filter(item => item !== id) :
                [ ...previous, id ]
        ));
    }, [ setHidden ]);

    const reset = useCallback(() => {
        setOrder([]);
        setHidden([]);
    }, [ setHidden, setOrder ]);

    return {
        orderedViews,
        visibleViews,
        hidden,
        move,
        toggleHidden,
        reset,
        hasCustomization: order.length > 0 || hidden.length > 0
    };
};
