import SearchIcon from '@mui/icons-material/Search';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import React, { type FC, useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

import globalize from 'lib/globalize';

import SearchMenu from './SearchMenu';

const SearchButton: FC = () => {
    const location = useLocation();
    const [ searchParams ] = useSearchParams();
    const [ isOpen, setIsOpen ] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const isSearchPath = location.pathname === '/search';
    const parentId =
        searchParams.get('parentId') || searchParams.get('topParentId') || undefined;
    const collectionType = searchParams.get('collectionType') || undefined;

    useEffect(() => {
        if (isSearchPath) return;

        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            const isEditing = !!target && (
                target.isContentEditable
                || [ 'INPUT', 'TEXTAREA', 'SELECT' ].includes(target.tagName)
            );

            if (
                ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')
                || (event.key === '/' && !isEditing)
            ) {
                event.preventDefault();
                setIsOpen(true);
            }
        };

        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [ isSearchPath ]);

    const onOpen = () => setIsOpen(true);
    const onClose = () => setIsOpen(false);

    return (
        <>
            <Tooltip title={globalize.translate('SearchShortcut')}>
                <IconButton
                    ref={buttonRef}
                    size='large'
                    aria-label={globalize.translate('Search')}
                    aria-haspopup='dialog'
                    color='inherit'
                    disabled={isSearchPath}
                    onClick={onOpen}
                >
                    <SearchIcon />
                </IconButton>
            </Tooltip>

            <SearchMenu
                open={isOpen}
                anchorEl={buttonRef.current}
                onClose={onClose}
                parentId={parentId}
                collectionType={collectionType}
            />
        </>
    );
};

export default SearchButton;
