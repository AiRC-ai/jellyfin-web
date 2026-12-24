import Home from '@mui/icons-material/Home';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

import globalize from 'lib/globalize';

const HomeButton = () => {
    const location = useLocation();
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

    if (!isDesktop || location.pathname === '/home') return null;

    return (
        <Tooltip title={globalize.translate('Home')}>
            <IconButton
                size='large'
                color='inherit'
                aria-label={globalize.translate('Home')}
                component={Link}
                to='/home'
            >
                <Home />
            </IconButton>
        </Tooltip>
    );
};

export default HomeButton;
