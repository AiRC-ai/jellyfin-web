import type { SessionInfoDto } from '@jellyfin/sdk/lib/generated-client/models/session-info-dto';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import React, { useCallback, useMemo, useState } from 'react';

import { useApi } from 'hooks/useApi';
import globalize from 'lib/globalize';
import datetime from 'scripts/datetime';
import { getTrickplayFrame, getTrickplayInfo } from 'utils/trickplay';

const PREVIEW_WIDTH = 160;

type SessionProgressBarProps = {
    device: SessionInfoDto
};

const SessionProgressBar = ({ device }: SessionProgressBarProps) => {
    const { api } = useApi();
    const [ hoverRatio, setHoverRatio ] = useState<number>();

    const item = device.NowPlayingItem;
    const positionTicks = device.PlayState?.PositionTicks;
    const runtimeTicks = item?.RunTimeTicks;
    const mediaSourceId = device.PlayState?.MediaSourceId ?? item?.MediaSources?.[0]?.Id;
    const trickplayInfo = useMemo(() => getTrickplayInfo(
        mediaSourceId ? item?.Trickplay?.[mediaSourceId] : undefined,
        PREVIEW_WIDTH
    ), [ item, mediaSourceId ]);

    const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width) return;

        setHoverRatio(Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1));
    }, []);

    const onPointerLeave = useCallback(() => {
        setHoverRatio(undefined);
    }, []);

    if (positionTicks == null || !runtimeTicks || !item) return null;

    const progress = Math.min(Math.max(positionTicks / runtimeTicks, 0), 1);
    const hoverTicks = hoverRatio != null ? hoverRatio * runtimeTicks : undefined;
    const frame = hoverTicks != null && trickplayInfo ?
        getTrickplayFrame(trickplayInfo.info, hoverTicks) :
        undefined;
    const previewScale = trickplayInfo ?
        PREVIEW_WIDTH / (trickplayInfo.info.Width || PREVIEW_WIDTH) :
        1;
    const previewHeight = trickplayInfo ?
        (trickplayInfo.info.Height || 90) * previewScale :
        90;
    const previewLeft = hoverRatio != null ?
        Math.min(Math.max(hoverRatio, 0.08), 0.92) :
        0;
    const previewUrl = frame && trickplayInfo?.info.Width && api && item.Id && mediaSourceId ?
        api.getUri(
            `Videos/${item.Id}/Trickplay/${trickplayInfo.info.Width}/${frame.index}.jpg`,
            {
                ApiKey: api.accessToken,
                MediaSourceId: mediaSourceId
            }
        ) :
        undefined;

    return (
        <Box
            sx={{
                position: 'relative',
                cursor: 'pointer',
                paddingY: 0.5,
                marginY: -0.5
            }}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
        >
            {hoverRatio != null && (
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 'calc(100% + 8px)',
                        left: `${previewLeft * 100}%`,
                        transform: 'translateX(-50%)',
                        zIndex: 2,
                        overflow: 'hidden',
                        borderRadius: 1,
                        border: 1,
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                        boxShadow: 6,
                        pointerEvents: 'none'
                    }}
                >
                    {previewUrl && frame && (
                        <Box
                            sx={{
                                position: 'relative',
                                width: PREVIEW_WIDTH,
                                height: previewHeight,
                                overflow: 'hidden',
                                bgcolor: 'black'
                            }}
                        >
                            <Box
                                component='img'
                                src={previewUrl}
                                alt=''
                                sx={{
                                    position: 'absolute',
                                    width: frame.tileWidth * PREVIEW_WIDTH,
                                    height: frame.tileHeight * previewHeight,
                                    maxWidth: 'none',
                                    left: -frame.offsetX * previewScale,
                                    top: -frame.offsetY * previewScale
                                }}
                            />
                        </Box>
                    )}
                    <Typography
                        variant='caption'
                        sx={{
                            display: 'block',
                            paddingX: 1,
                            paddingY: 0.25,
                            color: 'common.white',
                            backgroundColor: 'rgba(0, 0, 0, 0.72)'
                        }}
                    >
                        {datetime.getDisplayRunningTime(hoverTicks ?? 0)}
                    </Typography>
                </Box>
            )}

            <LinearProgress
                variant='buffer'
                value={progress * 100}
                valueBuffer={device.TranscodingInfo?.CompletionPercentage || 0}
                aria-label={globalize.translate('LabelPlaybackProgress')}
                sx={{
                    '& .MuiLinearProgress-dashed': {
                        animation: 'none',
                        backgroundImage: 'none',
                        backgroundColor: 'background.paper'
                    },
                    '& .MuiLinearProgress-bar2': {
                        backgroundColor: '#dd4919'
                    }
                }}
            />
        </Box>
    );
};

export default SessionProgressBar;
