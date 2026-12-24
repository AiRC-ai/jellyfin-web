import type { BaseItemDto } from '@jellyfin/sdk/lib/generated-client/models/base-item-dto';
import { ImageType } from '@jellyfin/sdk/lib/generated-client/models/image-type';
import { ItemFields } from '@jellyfin/sdk/lib/generated-client/models/item-fields';
import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api/library-api';
import { useQuery } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React, { useMemo } from 'react';

import { CardShape } from 'components/cardbuilder/utils/shape';
import NoItemsMessage from 'components/common/NoItemsMessage';
import SectionContainer from 'components/common/SectionContainer';
import Loading from 'components/loading/LoadingComponent';
import Page from 'components/Page';
import { useApi } from 'hooks/useApi';
import { useWatchlist } from 'hooks/useWatchlist';
import globalize from 'lib/globalize';

const WatchlistPage = () => {
    const { api, user } = useApi();
    const { ids } = useWatchlist();

    const { data, isPending } = useQuery({
        queryKey: [ 'WatchlistItems', ids, user?.Id ],
        queryFn: ({ signal }) => getLibraryApi(api!).getItems({
            userId: user?.Id,
            ids,
            fields: [
                ItemFields.PrimaryImageAspectRatio,
                ItemFields.MediaSourceCount
            ],
            enableUserData: true,
            imageTypeLimit: 1,
            enableImageTypes: [
                ImageType.Primary,
                ImageType.Backdrop,
                ImageType.Thumb
            ],
            enableTotalRecordCount: false
        }, { signal }).then(response => response.data.Items ?? []),
        enabled: !!api && !!user?.Id && ids.length > 0
    });

    const items = useMemo(() => {
        const byId = new Map((data ?? []).map((item: BaseItemDto) => [ item.Id, item ]));
        return ids
            .map(id => byId.get(id))
            .filter((item): item is BaseItemDto => !!item);
    }, [ data, ids ]);

    let content;

    if (isPending && ids.length > 0) {
        content = <Loading />;
    } else if (items.length > 0) {
        content = (
            <SectionContainer
                title={globalize.translate('Watchlist')}
                items={items}
                variant='grid'
                cardOptions={{
                    shape: CardShape.Portrait,
                    showTitle: true,
                    showYear: true,
                    overlayPlayButton: true,
                    centerText: true,
                    coverImage: true
                }}
            />
        );
    } else {
        content = <NoItemsMessage message='MessageWatchlistEmpty' />;
    }

    return (
        <Page
            id='watchlistPage'
            title={globalize.translate('Watchlist')}
            className='mainAnimatedPage libraryPage allLibraryPage'
        >
            <Box className='content-primary'>
                <Typography
                    variant='body2'
                    color='text.secondary'
                    sx={{ padding: '0.5em 0.75em 0' }}
                >
                    {globalize.translate('LabelWatchlistHelp')}
                </Typography>
                {content}
            </Box>
        </Page>
    );
};

export default WatchlistPage;
