import { getSearchApi } from '@jellyfin/sdk/lib/utils/api/search-api';
import { useQuery } from '@tanstack/react-query';

import { useApi } from 'hooks/useApi';

export const useSearchHints = (searchTerm: string, parentId?: string, limit = 8) => {
    const { api, user } = useApi();
    const term = searchTerm.trim();

    return useQuery({
        queryKey: [ 'SearchHints', term, parentId, limit, user?.Id ],
        queryFn: ({ signal }) => getSearchApi(api!).getSearchHints({
            searchTerm: term,
            userId: user?.Id,
            parentId,
            limit,
            includePeople: true,
            includeMedia: true,
            includeGenres: true,
            includeStudios: true,
            includeArtists: true
        }, { signal }).then(response => response.data),
        enabled: !!api && !!user?.Id && !!term,
        staleTime: 60_000,
        refetchOnWindowFocus: false
    });
};
