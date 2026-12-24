import { describe, expect, it } from 'vitest';

import { getTrickplayFrame, getTrickplayInfo } from './trickplay';

describe('getTrickplayInfo', () => {
    it('selects the largest resolution within the limit', () => {
        expect(getTrickplayInfo({
            '160': { Width: 160, Height: 90, TileWidth: 4, TileHeight: 4, Interval: 10000 },
            '320': { Width: 320, Height: 180, TileWidth: 4, TileHeight: 4, Interval: 10000 },
            '640': { Width: 640, Height: 360, TileWidth: 4, TileHeight: 4, Interval: 10000 }
        }, 320)?.width).toBe(320);
    });

    it('falls back to the smallest resolution when all exceed the limit', () => {
        expect(getTrickplayInfo({
            '640': { Width: 640, Height: 360, TileWidth: 4, TileHeight: 4, Interval: 10000 },
            '320': { Width: 320, Height: 180, TileWidth: 4, TileHeight: 4, Interval: 10000 }
        }, 100)?.width).toBe(320);
    });

    it('ignores incomplete manifests', () => {
        expect(getTrickplayInfo({
            '320': { Width: 320, Height: 180, TileWidth: 0, TileHeight: 4, Interval: 10000 }
        })).toBeUndefined();
    });
});

describe('getTrickplayFrame', () => {
    const info = {
        Width: 320,
        Height: 180,
        TileWidth: 4,
        TileHeight: 2,
        Interval: 10000
    };

    it('returns the first frame at the start', () => {
        expect(getTrickplayFrame(info, 0)).toEqual({
            index: 0,
            offsetX: 0,
            offsetY: 0,
            tileWidth: 4,
            tileHeight: 2
        });
    });

    it('moves to the next tile after eight frames', () => {
        expect(getTrickplayFrame(info, 8 * 10000 * 10_000)).toEqual({
            index: 1,
            offsetX: 0,
            offsetY: 0,
            tileWidth: 4,
            tileHeight: 2
        });
    });

    it('wraps across the tile grid', () => {
        expect(getTrickplayFrame(info, 9 * 10000 * 10_000)).toEqual({
            index: 1,
            offsetX: 320,
            offsetY: 0,
            tileWidth: 4,
            tileHeight: 2
        });
    });
});
