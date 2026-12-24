import type { TrickplayInfoDto } from '@jellyfin/sdk/lib/generated-client/models/trickplay-info-dto';

export interface TrickplayResolution {
    width: number
    info: TrickplayInfoDto
}

export interface TrickplayFrame {
    index: number
    offsetX: number
    offsetY: number
    tileWidth: number
    tileHeight: number
}

const isValidInfo = (info: TrickplayInfoDto) => (
    !!info.Width
    && !!info.Height
    && !!info.TileWidth
    && !!info.TileHeight
    && !!info.Interval
);

/**
 * Selects the largest trickplay resolution that does not exceed maxWidth,
 * falling back to the smallest available resolution.
 */
export const getTrickplayInfo = (
    trickplay?: Record<string, TrickplayInfoDto> | null,
    maxWidth = 320
): TrickplayResolution | undefined => {
    const entries = Object.entries(trickplay ?? {})
        .map(([ width, info ]) => ({ width: Number(width), info }))
        .filter(entry => Number.isFinite(entry.width) && entry.width > 0 && isValidInfo(entry.info));

    const bestWithinLimit = entries.reduce<TrickplayResolution | undefined>((best, entry) => {
        if (entry.width > maxWidth) return best;
        return !best || entry.width > best.width ? entry : best;
    }, undefined);

    if (bestWithinLimit) return bestWithinLimit;

    return entries.reduce<TrickplayResolution | undefined>((smallest, entry) => (
        !smallest || entry.width < smallest.width ? entry : smallest
    ), undefined);
};

/**
 * Maps a playback position to a tile index and the pixel offset of the frame
 * inside that tile. Jellyfin ticks are 100 ns, so 10,000 ticks = 1 ms.
 */
export const getTrickplayFrame = (
    info: TrickplayInfoDto,
    positionTicks: number
): TrickplayFrame | undefined => {
    const interval = info.Interval ?? 0;
    const tileWidth = info.TileWidth ?? 0;
    const tileHeight = info.TileHeight ?? 0;

    if (!interval || !tileWidth || !tileHeight) return undefined;

    const currentTile = Math.max(0, Math.floor((positionTicks / 10_000) / interval));
    const tileSize = tileWidth * tileHeight;
    const index = Math.floor(currentTile / tileSize);
    const tileOffset = currentTile % tileSize;

    return {
        index,
        offsetX: (tileOffset % tileWidth) * (info.Width ?? 0),
        offsetY: Math.floor(tileOffset / tileWidth) * (info.Height ?? 0),
        tileWidth,
        tileHeight
    };
};
