import type { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { ImageType } from '@jellyfin/sdk/lib/generated-client/models/image-type';
import type { SearchHint } from '@jellyfin/sdk/lib/generated-client/models/search-hint';
import { getImageApi } from '@jellyfin/sdk/lib/utils/api/image-api';
import Album from '@mui/icons-material/Album';
import Business from '@mui/icons-material/Business';
import Category from '@mui/icons-material/Category';
import MenuBook from '@mui/icons-material/MenuBook';
import Movie from '@mui/icons-material/Movie';
import MusicNote from '@mui/icons-material/MusicNote';
import Person from '@mui/icons-material/Person';
import PlayCircleOutline from '@mui/icons-material/PlayCircleOutline';
import PlaylistPlay from '@mui/icons-material/PlaylistPlay';
import SearchIcon from '@mui/icons-material/Search';
import Tv from '@mui/icons-material/Tv';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import InputBase from '@mui/material/InputBase';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounceValue } from 'usehooks-ts';

import { appRouter } from 'components/router/appRouter';
import { useApi } from 'hooks/useApi';
import { useLocalStorage } from 'hooks/useLocalStorage';
import { useSearchHints } from 'hooks/api/useSearchHints';
import globalize from 'lib/globalize';

interface SearchMenuProps {
    open: boolean
    anchorEl: HTMLElement | null
    onClose: () => void
    parentId?: string
    collectionType?: string
}

const RECENT_SEARCHES_KEY = 'jellyfin-search-recents';
const MAX_RECENT_SEARCHES = 6;

const getHintIcon = (type?: BaseItemKind) => {
    switch (type) {
        case 'Movie':
            return <Movie />;
        case 'Series':
            return <Tv />;
        case 'Episode':
            return <PlayCircleOutline />;
        case 'MusicAlbum':
            return <Album />;
        case 'Audio':
        case 'AudioBook':
            return <MusicNote />;
        case 'Person':
            return <Person />;
        case 'Genre':
            return <Category />;
        case 'Studio':
            return <Business />;
        case 'Playlist':
            return <PlaylistPlay />;
        case 'Book':
            return <MenuBook />;
        default:
            return <SearchIcon />;
    }
};

const getHintMeta = (hint: SearchHint) => (
    [
        hint.Series,
        hint.Album,
        hint.Artists?.join(', '),
        hint.ProductionYear?.toString()
    ].filter(Boolean).join(' · ')
);

const getHintImage = (api: ReturnType<typeof useApi>['api'], hint: SearchHint) => {
    if (!api) return undefined;

    if (hint.Id && hint.PrimaryImageTag) {
        return getImageApi(api).getItemImageUrlById(hint.Id, ImageType.Primary, {
            tag: hint.PrimaryImageTag,
            maxWidth: 80,
            maxHeight: 80
        });
    }

    if (hint.ThumbImageItemId && hint.ThumbImageTag) {
        return getImageApi(api).getItemImageUrlById(hint.ThumbImageItemId, ImageType.Thumb, {
            tag: hint.ThumbImageTag,
            maxWidth: 80,
            maxHeight: 80
        });
    }

    return undefined;
};

const SearchMenu = ({
    open,
    anchorEl,
    onClose,
    parentId,
    collectionType
}: SearchMenuProps) => {
    const navigate = useNavigate();
    const { api, serverId } = useApi();
    const inputRef = useRef<HTMLInputElement>(null);
    const [ query, setQuery ] = useState('');
    const [ debouncedQuery ] = useDebounceValue(query, 250);
    const [ activeIndex, setActiveIndex ] = useState(0);
    const [ recentSearches, setRecentSearches ] = useLocalStorage<string[]>(RECENT_SEARCHES_KEY, []);

    const { data, isFetching } = useSearchHints(debouncedQuery, parentId);
    const hints = useMemo(() => data?.SearchHints ?? [], [ data ]);

    useEffect(() => {
        if (open) {
            setQuery('');
            setActiveIndex(0);
            setTimeout(() => inputRef.current?.focus(), 0);
        }
    }, [ open ]);

    useEffect(() => {
        setActiveIndex(0);
    }, [ debouncedQuery ]);

    const addRecentSearch = useCallback((term: string) => {
        const value = term.trim();
        if (!value) return;

        setRecentSearches(previous => (
            [ value, ...previous.filter(item => item.toLowerCase() !== value.toLowerCase()) ]
                .slice(0, MAX_RECENT_SEARCHES)
        ));
    }, [ setRecentSearches ]);

    const onSearchPage = useCallback((term: string) => {
        const value = term.trim();
        if (!value) return;

        const params = new URLSearchParams({ query: value });
        if (parentId) params.set('parentId', parentId);
        if (collectionType) params.set('collectionType', collectionType);

        addRecentSearch(value);
        onClose();
        navigate(`/search?${params.toString()}`);
    }, [ addRecentSearch, collectionType, navigate, onClose, parentId ]);

    const onSelectHint = useCallback((hint: SearchHint) => {
        if (!hint.Id) return;

        const url = appRouter.getRouteUrl({
            Id: hint.Id,
            Type: hint.Type,
            ServerId: serverId
        }).replace(/^#/, '');

        addRecentSearch(query);
        onClose();
        navigate(url);
    }, [ addRecentSearch, navigate, onClose, query, serverId ]);

    const onInputKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
        const maxIndex = Math.max(hints.length - 1, 0);

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex(index => Math.min(index + 1, maxIndex));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex(index => Math.max(index - 1, 0));
        } else if (event.key === 'Enter') {
            event.preventDefault();
            const hint = hints[Math.min(activeIndex, maxIndex)];
            if (hint) {
                onSelectHint(hint);
            } else {
                onSearchPage(query);
            }
        } else if (event.key === 'Escape') {
            onClose();
        }
    }, [ activeIndex, hints, onClose, onSearchPage, onSelectHint, query ]);

    return (
        <Popover
            open={open}
            anchorEl={anchorEl}
            onClose={onClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
                paper: {
                    sx: {
                        width: 440,
                        maxWidth: 'calc(100vw - 2em)',
                        maxHeight: 'min(34em, calc(100vh - 5em))'
                    }
                }
            }}
        >
            <Box sx={{ padding: '0.75em 1em 0.5em' }}>
                <InputBase
                    inputRef={inputRef}
                    fullWidth
                    value={query}
                    placeholder={globalize.translate('Search')}
                    onChange={event => setQuery(event.target.value)}
                    onKeyDown={onInputKeyDown}
                    startAdornment={<SearchIcon sx={{ marginRight: 1, color: 'text.secondary' }} />}
                    inputProps={{
                        'aria-label': globalize.translate('Search'),
                        'aria-controls': 'search-hint-list',
                        'aria-activedescendant': hints.length ? `search-hint-${activeIndex}` : undefined,
                        'role': 'combobox',
                        'aria-expanded': hints.length > 0
                    }}
                />
                {isFetching && <LinearProgress sx={{ marginTop: 0.5 }} />}
            </Box>

            {!query.trim() && recentSearches.length > 0 && (
                <>
                    <Stack
                        direction='row'
                        alignItems='center'
                        justifyContent='space-between'
                        sx={{ padding: '0.5em 1em 0' }}
                    >
                        <Typography variant='overline' color='text.secondary'>
                            {globalize.translate('SearchRecent')}
                        </Typography>
                        <Button
                            size='small'
                            onClick={() => setRecentSearches([])}
                        >
                            {globalize.translate('SearchClearRecent')}
                        </Button>
                    </Stack>
                    <Stack
                        direction='row'
                        flexWrap='wrap'
                        gap={1}
                        sx={{ padding: '0.25em 1em 1em' }}
                    >
                        {recentSearches.map(term => (
                            <Chip
                                key={term}
                                size='small'
                                label={term}
                                onClick={() => setQuery(term)}
                            />
                        ))}
                    </Stack>
                </>
            )}

            {query.trim() && hints.length > 0 && (
                <List
                    id='search-hint-list'
                    dense
                    disablePadding
                    sx={{ paddingBottom: 1 }}
                >
                    {hints.map((hint, index) => (
                        <ListItemButton
                            id={`search-hint-${index}`}
                            key={hint.Id ?? hint.Name ?? `${hint.Type}-${index}`}
                            selected={index === activeIndex}
                            onClick={() => onSelectHint(hint)}
                        >
                            <ListItemIcon sx={{ minWidth: 44 }}>
                                <Avatar
                                    variant='rounded'
                                    src={getHintImage(api, hint)}
                                    sx={{ width: 32, height: 40, bgcolor: 'action.selected' }}
                                >
                                    {getHintIcon(hint.Type)}
                                </Avatar>
                            </ListItemIcon>
                            <ListItemText
                                primary={hint.Name}
                                secondary={getHintMeta(hint) || hint.Type}
                                slotProps={{
                                    primary: { noWrap: true },
                                    secondary: { noWrap: true }
                                }}
                            />
                        </ListItemButton>
                    ))}
                </List>
            )}

            {query.trim() && !isFetching && hints.length === 0 && (
                <Typography
                    variant='body2'
                    color='text.secondary'
                    sx={{ padding: '0.5em 1.5em 1em' }}
                >
                    {globalize.translate('SearchNoResults', query.trim())}
                </Typography>
            )}

            <Box sx={{ borderTop: 1, borderColor: 'divider', padding: 1 }}>
                <Button
                    fullWidth
                    variant='text'
                    disabled={!query.trim()}
                    onClick={() => onSearchPage(query)}
                >
                    {query.trim() ?
                        globalize.translate('SearchSeeAll', query.trim()) :
                        globalize.translate('Search')}
                </Button>
            </Box>
        </Popover>
    );
};

export default SearchMenu;
