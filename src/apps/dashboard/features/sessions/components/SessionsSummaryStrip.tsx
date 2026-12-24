import People from '@mui/icons-material/People';
import PlayCircleOutline from '@mui/icons-material/PlayCircleOutline';
import Speed from '@mui/icons-material/Speed';
import Sync from '@mui/icons-material/Sync';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { useMemo } from 'react';

import useLiveSessions from 'hooks/api/useLiveSessions';
import globalize from 'lib/globalize';
import { getSessionsSummary } from 'utils/sessionsSummary';

const SessionsSummaryStrip = () => {
    const { data: sessions, isPending } = useLiveSessions();
    const summary = useMemo(() => getSessionsSummary(sessions), [sessions]);

    if (isPending || !summary.streamCount) {
        return (
            <Typography
                variant='body2'
                color='text.secondary'
                sx={{ marginBottom: 2 }}
            >
                {globalize.translate('LabelNothingPlaying')}
            </Typography>
        );
    }

    return (
        <Stack
            direction='row'
            flexWrap='wrap'
            gap={1}
            sx={{ marginBottom: 2 }}
        >
            <Chip
                size='small'
                color='primary'
                icon={<PlayCircleOutline />}
                label={globalize.translate('LabelStreamsPlaying', summary.streamCount)}
            />
            <Chip
                size='small'
                variant='outlined'
                icon={<People />}
                label={globalize.translate('LabelViewersWatching', summary.userCount)}
            />
            {summary.directCount > 0 && (
                <Chip
                    size='small'
                    color='success'
                    variant='outlined'
                    label={globalize.translate('LabelDirectStreams', summary.directCount)}
                />
            )}
            {summary.transcodeCount > 0 && (
                <Chip
                    size='small'
                    color='warning'
                    variant='outlined'
                    icon={<Sync />}
                    label={globalize.translate('LabelTranscodeStreams', summary.transcodeCount)}
                />
            )}
            {summary.totalBitrateLabel && (
                <Chip
                    size='small'
                    color='info'
                    variant='outlined'
                    icon={<Speed />}
                    label={globalize.translate('LabelTotalBitrate', summary.totalBitrateLabel)}
                />
            )}
        </Stack>
    );
};

export default SessionsSummaryStrip;
