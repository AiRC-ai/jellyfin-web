import { describe, expect, it } from 'vitest';

import { formatPlaybackInfoText } from './playbackInfo';

describe('formatPlaybackInfoText', () => {
    it('formats direct-play details and advanced categories', () => {
        expect(formatPlaybackInfoText({
            method: 'Direct playing',
            connection: 'Local network',
            // eslint-disable-next-line sonarjs/no-hardcoded-ip
            endpoint: '10.0.0.5',
            video: {
                kind: 'video',
                label: 'Video',
                source: '1920x1080 · H.264',
                mode: 'Copy',
                modeKind: 'copy'
            },
            audio: {
                kind: 'audio',
                label: 'Audio',
                source: 'AAC · 5.1',
                mode: 'Copy',
                modeKind: 'copy'
            },
            meta: [ 'MKV', '8.00 Mbps' ]
        }, [
            {
                name: 'Playback Info',
                stats: [{
                    label: 'Player',
                    value: 'Safari (DirectPlay)'
                }]
            }
        ])).toBe([
            'Playback: Direct playing',
            'Connection: Local network (10.0.0.5)',
            'Video: Copy | 1920x1080 · H.264',
            'Audio: Copy | AAC · 5.1',
            'MKV | 8.00 Mbps',
            '',
            'Advanced:',
            'Playback Info',
            '  Player: Safari (DirectPlay)'
        ].join('\n'));
    });

    it('formats a transcode target and omits empty advanced categories', () => {
        expect(formatPlaybackInfoText({
            method: 'Transcoding',
            video: {
                kind: 'video',
                label: 'Video',
                source: '3840x1600 · HEVC',
                target: '1920x1080 · HEVC · 8.00 Mbps',
                mode: 'HW · NVENC',
                modeKind: 'hardware'
            },
            audio: {
                kind: 'audio',
                label: 'Audio',
                source: 'AC-3 · 5.1',
                target: 'AAC · 5.1',
                mode: 'SW · CPU',
                modeKind: 'software'
            },
            meta: []
        })).toBe([
            'Playback: Transcoding',
            'Video: HW · NVENC | 3840x1600 · HEVC -> 1920x1080 · HEVC · 8.00 Mbps',
            'Audio: SW · CPU | AC-3 · 5.1 -> AAC · 5.1'
        ].join('\n'));
    });
});
