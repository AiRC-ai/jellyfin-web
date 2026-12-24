import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { useEffect, useMemo, useRef, useState } from 'react';

import globalize from 'lib/globalize';
import { formatBitrate } from 'utils/sessionStreamDetails';

const STORAGE_KEY = 'jellyfin-bandwidth-history';
const MAX_AGE_MS = 30 * 60 * 1000;
const SAMPLE_INTERVAL_MS = 5000;
const MAX_SAMPLES = 360;

type BandwidthSample = {
    t: number
    b: number
};

const loadSamples = (): BandwidthSample[] => {
    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;
        if (!Array.isArray(parsed)) return [];

        const cutoff = Date.now() - MAX_AGE_MS;
        return parsed
            .filter((sample): sample is BandwidthSample => (
                !!sample
                && typeof sample === 'object'
                && typeof (sample as BandwidthSample).t === 'number'
                && typeof (sample as BandwidthSample).b === 'number'
                && (sample as BandwidthSample).t >= cutoff
            ))
            .slice(-MAX_SAMPLES);
    } catch {
        return [];
    }
};

type BandwidthSparklineProps = {
    bitrate: number
};

const BandwidthSparkline = ({ bitrate }: BandwidthSparklineProps) => {
    const [ samples, setSamples ] = useState<BandwidthSample[]>(loadSamples);
    const bitrateRef = useRef(bitrate);

    useEffect(() => {
        bitrateRef.current = bitrate;
    }, [ bitrate ]);

    useEffect(() => {
        const sample = () => {
            setSamples(previous => {
                const now = Date.now();
                const next = [
                    ...previous.filter(item => now - item.t < MAX_AGE_MS),
                    { t: now, b: bitrateRef.current }
                ].slice(-MAX_SAMPLES);

                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                } catch {
                    // Ignore storage failures.
                }

                return next;
            });
        };

        sample();
        const interval = setInterval(sample, SAMPLE_INTERVAL_MS);
        return () => clearInterval(interval);
    }, []);

    const peak = useMemo(() => (
        Math.max(0, ...samples.map(item => item.b))
    ), [ samples ]);

    if (samples.length < 2 || peak <= 0) return null;

    const points = samples.map((sample, index) => {
        const x = (index / (samples.length - 1)) * 100;
        const y = 23 - ((sample.b / peak) * 21);
        return `${x},${y}`;
    }).join(' ');

    const label = globalize.translate('LabelRecentBandwidth', formatBitrate(peak) ?? '');

    return (
        <Stack
            direction='row'
            alignItems='center'
            spacing={1}
            sx={{ minWidth: 160 }}
        >
            <Box
                role='img'
                aria-label={label}
                sx={{ width: 110, height: 28, color: 'info.main' }}
            >
                <svg
                    viewBox='0 0 100 24'
                    preserveAspectRatio='none'
                    width='100%'
                    height='100%'
                    aria-hidden='true'
                >
                    <polyline
                        points={points}
                        fill='none'
                        stroke='currentColor'
                        strokeWidth='1.5'
                        vectorEffect='non-scaling-stroke'
                        strokeLinejoin='round'
                        strokeLinecap='round'
                    />
                </svg>
            </Box>
            <Typography variant='caption' color='text.secondary'>
                {label}
            </Typography>
        </Stack>
    );
};

export default BandwidthSparkline;
