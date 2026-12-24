import Cloud from '@mui/icons-material/Cloud';
import Lan from '@mui/icons-material/Lan';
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

import BandwidthSparkline from './BandwidthSparkline';

const SessionsSummaryStrip = () => {
    const { data: sessions, isPending } = useLiveSessions();
    const summary = useMemo(() => getSessionsSummary(sessions), [sessions]);

    if (isPending) return null;

    return (
        <Stack
            direction='row'
            flexWrap='wrap'
            alignItems='center'
            gap={1}
            sx={{ marginBottom: 2 }}
        >
            {summary.streamCount ? (
                <>
                    <Chip
                        size='small'
                        color='primary'
                        icon={<PlayCircleOutline />}
                        label={globalize.translate('LabelStreamsPlaying', summary.streamCount)}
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
                    {summary.localCount > 0 && (
                        <Chip
                            size='small'
                            color='success'
                            variant='outlined'
                            icon={<Lan />}
                            label={summary.localBitrateLabel ?
                                globalize.translate('LabelLocalStreamsBandwidth', summary.localCount, summary.localBitrateLabel) :
                                globalize.translate('LabelLocalStreams', summary.localCount)}
                        />
                    )}
                    {summary.remoteCount > 0 && (
                        <Chip
                            size='small'
                            color='info'
                            variant='outlined'
                            icon={<Cloud />}
                            label={summary.remoteBitrateLabel ?
                                globalize.translate('LabelRemoteStreamsBandwidth', summary.remoteCount, summary.remoteBitrateLabel) :
                                globalize.translate('LabelRemoteStreams', summary.remoteCount)}
                        />
                    )}
                    {summary.unknownCount > 0 && (
                        <Chip
                            size='small'
                            variant='outlined'
                            icon={<Speed />}
                            label={globalize.translate('LabelUnknownStreams', summary.unknownCount)}
                        />
                    )}
                </>
            ) : (
                <Typography variant='body2' color='text.secondary'>
                    {globalize.translate('LabelNothingPlaying')}
                </Typography>
            )}
            <BandwidthSparkline bitrate={summary.totalBitrate} />
        </Stack>
    );
};

export default SessionsSummaryStrip;
