import type { SessionInfoDto } from '@jellyfin/sdk/lib/generated-client/models/session-info-dto';
import { describe, expect, it, vi } from 'vitest';

vi.mock('lib/globalize', () => ({
    default: {
        translate: (key: string) => key
    }
}));

import { getSessionsSummary } from './sessionsSummary';

const session = (overrides: SessionInfoDto): SessionInfoDto => ({
    Id: 'session',
    UserId: 'user',
    UserName: 'user',
    DeviceName: 'device',
    PlayState: {
        PlayMethod: 'DirectPlay'
    },
    NowPlayingItem: {
        Id: 'item',
        Name: 'Item',
        MediaType: 'Video',
        MediaStreams: [{
            Type: 'Video',
            BitRate: 5000000
        }]
    },
    ...overrides
});

describe('getSessionsSummary', () => {
    it('counts active streams, viewers, direct/transcode split and total bitrate', () => {
        const summary = getSessionsSummary([
            session({
                Id: 'direct',
                UserId: 'user-a',
                UserName: 'Alice',
                NowPlayingItem: {
                    Id: 'movie',
                    Name: 'Movie',
                    MediaType: 'Video',
                    MediaStreams: [{ Type: 'Video', BitRate: 5000000 }]
                }
            }),
            session({
                Id: 'transcode',
                UserId: 'user-b',
                UserName: 'Bob',
                PlayState: {
                    PlayMethod: 'Transcode'
                },
                TranscodingInfo: {
                    Bitrate: 8000000,
                    IsVideoDirect: false,
                    IsAudioDirect: false
                },
                NowPlayingItem: {
                    Id: 'episode',
                    Name: 'Pilot',
                    SeriesName: 'Show',
                    MediaType: 'Video',
                    MediaStreams: [{ Type: 'Video', BitRate: 20000000 }]
                }
            }),
            session({
                Id: 'audio',
                UserId: 'user-a',
                UserName: 'Alice',
                NowPlayingItem: {
                    Id: 'track',
                    Name: 'Song',
                    MediaType: 'Audio',
                    MediaStreams: [{ Type: 'Audio', BitRate: 320000 }]
                }
            }),
            session({
                Id: 'idle',
                UserId: 'user-c',
                UserName: 'Carol',
                NowPlayingItem: undefined
            })
        ]);

        expect(summary.streamCount).toBe(3);
        expect(summary.userCount).toBe(2);
        expect(summary.directCount).toBe(2);
        expect(summary.transcodeCount).toBe(1);
        expect(summary.totalBitrate).toBe(13320000);
        expect(summary.totalBitrateLabel).toBe('13.32 Mbps');
        expect(summary.items.map(item => item.title)).toEqual([
            'Movie',
            'Show — Pilot',
            'Song'
        ]);
    });

    it('returns an empty summary when nothing is playing', () => {
        expect(getSessionsSummary([])).toEqual({
            items: [],
            streamCount: 0,
            userCount: 0,
            directCount: 0,
            transcodeCount: 0,
            totalBitrate: 0,
            totalBitrateLabel: undefined
        });
    });
});
