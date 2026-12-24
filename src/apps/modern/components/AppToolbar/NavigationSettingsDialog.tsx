import ArrowDownward from '@mui/icons-material/ArrowDownward';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';

import LibraryIcon from 'apps/modern/components/LibraryIcon';
import { useUserViews } from 'hooks/api/useUserViews';
import { useApi } from 'hooks/useApi';
import { useSidebarCustomization } from 'hooks/useSidebarCustomization';
import globalize from 'lib/globalize';

type NavigationSettingsDialogProps = {
    open: boolean
    onClose: () => void
};

const NavigationSettingsDialog = ({ open, onClose }: NavigationSettingsDialogProps) => {
    const { user } = useApi();
    const { data } = useUserViews({ userId: user?.Id });
    const userViews = data?.Items ?? [];
    const {
        orderedViews,
        hidden,
        move,
        toggleHidden,
        reset,
        hasCustomization
    } = useSidebarCustomization(userViews);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth='xs'
            fullWidth
        >
            <DialogTitle>{globalize.translate('HeaderEditNavigation')}</DialogTitle>
            <DialogContent>
                {orderedViews.length === 0 ? (
                    <Typography variant='body2' color='text.secondary'>
                        {globalize.translate('MessageNothingHere')}
                    </Typography>
                ) : (
                    <List dense>
                        {orderedViews.map((view, index) => {
                            const isHidden = !!view.Id && hidden.includes(view.Id);

                            return (
                                <ListItem
                                    key={view.Id}
                                    disableGutters
                                    secondaryAction={(
                                        <Stack direction='row' spacing={0.5}>
                                            <IconButton
                                                size='small'
                                                aria-label={globalize.translate('LabelMoveUp')}
                                                disabled={index === 0}
                                                onClick={() => view.Id && move(view.Id, -1)}
                                            >
                                                <ArrowUpward fontSize='small' />
                                            </IconButton>
                                            <IconButton
                                                size='small'
                                                aria-label={globalize.translate('LabelMoveDown')}
                                                disabled={index === orderedViews.length - 1}
                                                onClick={() => view.Id && move(view.Id, 1)}
                                            >
                                                <ArrowDownward fontSize='small' />
                                            </IconButton>
                                            <IconButton
                                                size='small'
                                                aria-label={globalize.translate(isHidden ? 'LabelShow' : 'LabelHide')}
                                                onClick={() => view.Id && toggleHidden(view.Id)}
                                            >
                                                {isHidden ? <VisibilityOff fontSize='small' /> : <Visibility fontSize='small' />}
                                            </IconButton>
                                        </Stack>
                                    )}
                                >
                                    <ListItemIcon>
                                        <LibraryIcon item={view} />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={view.Name}
                                        sx={{ opacity: isHidden ? 0.45 : 1 }}
                                    />
                                </ListItem>
                            );
                        })}
                    </List>
                )}
                {orderedViews.length > 0 && hidden.length === orderedViews.length && (
                    <Typography variant='body2' color='warning.main'>
                        {globalize.translate('MessageAllLibrariesHidden')}
                    </Typography>
                )}
            </DialogContent>
            <DialogActions>
                <Button
                    onClick={reset}
                    disabled={!hasCustomization}
                >
                    {globalize.translate('Reset')}
                </Button>
                <Button variant='contained' onClick={onClose}>
                    {globalize.translate('ButtonDone')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default NavigationSettingsDialog;
