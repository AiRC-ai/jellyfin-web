import type { SessionStreamDetailTrack, SessionStreamDetails } from 'utils/sessionStreamDetails';

export interface PlaybackInfoStat {
    label?: string
    value?: string
}

export interface PlaybackInfoCategory {
    name?: string
    subText?: string
    stats: PlaybackInfoStat[]
}

export const formatPlaybackInfoTrack = (track: SessionStreamDetailTrack) => {
    const target = track.target ? ` -> ${track.target}` : '';
    return `${track.label}: ${track.mode} | ${track.source}${target}`;
};

/**
 * Formats the compact playback details and the legacy stats categories as plain text
 * for the "Copy" action in the player overlay.
 */
export const formatPlaybackInfoText = (
    details: SessionStreamDetails,
    categories: PlaybackInfoCategory[] = []
) => {
    const lines: string[] = [`Playback: ${details.method}`];

    if (details.connection) {
        const endpoint = details.endpoint ? ' (' + details.endpoint + ')' : '';
        lines.push('Connection: ' + details.connection + endpoint);
    }

    if (details.video) lines.push(formatPlaybackInfoTrack(details.video));
    if (details.audio) lines.push(formatPlaybackInfoTrack(details.audio));
    if (details.meta.length) lines.push(details.meta.join(' | '));

    const advanced: string[] = [];
    for (const category of categories) {
        if (category.name) advanced.push(category.name);
        for (const stat of category.stats) {
            if (stat.label || stat.value) {
                advanced.push(`  ${stat.label ?? ''}: ${stat.value ?? ''}`);
            }
        }
    }

    if (advanced.length) {
        lines.push('', 'Advanced:', ...advanced);
    }

    return lines.join('\n');
};
