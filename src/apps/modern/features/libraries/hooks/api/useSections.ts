import type { AxiosRequestConfig } from 'axios';
import { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { ImageType } from '@jellyfin/sdk/lib/generated-client/models/image-type';
import { ItemFields } from '@jellyfin/sdk/lib/generated-client/models/item-fields';
import { ItemSortBy } from '@jellyfin/sdk/lib/generated-client/models/item-sort-by';
import { MediaType } from '@jellyfin/sdk/lib/generated-client/models/media-type';
import { SortOrder } from '@jellyfin/sdk/lib/generated-client/models/sort-order';
import { getShowApi } from '@jellyfin/sdk/lib/utils/api/show-api';
import { getLibraryApi } from '@jellyfin/sdk/lib/utils/api/library-api';
import { getLiveTvApi } from '@jellyfin/sdk/lib/utils/api/live-tv-api';
import { useQuery } from '@tanstack/react-query';

import { type JellyfinApiContext, useApi } from 'hooks/useApi';
import { getProgramSections, getSuggestionSections } from 'utils/sections';

import type { ParentId } from 'types/library';
import { type Section, type SectionType, SectionApiMethod } from 'types/sections';
import type { ItemDto } from 'types/base/models/item-dto';

type SectionWithItems = {
    section: Section;
    items: ItemDto[];
};

const fetchRediscoverItems = async (
    api: NonNullable<JellyfinApiContext['api']>,
    userId: string,
    parentId: ParentId,
    signal?: AbortSignal
) => {
    const cutoff = Date.now() - (30 * 24 * 60 * 60 * 1000);
    const resumeResponse = await getLibraryApi(api).getResumeItems(
        {
            userId,
            parentId: parentId ?? undefined,
            mediaTypes: [MediaType.Video],
            fields: [ItemFields.PrimaryImageAspectRatio],
            enableUserData: true,
            enableImages: false,
            enableTotalRecordCount: false,
            limit: 100
        },
        { signal }
    );

    const lastPlayedBySeries = new Map<string, number>();
    for (const item of resumeResponse.data.Items ?? []) {
        if (item.Type !== BaseItemKind.Episode || !item.SeriesId || !item.UserData?.LastPlayedDate) {
            continue;
        }

        const playedAt = Date.parse(item.UserData.LastPlayedDate);
        if (!Number.isFinite(playedAt) || playedAt > cutoff) {
            continue;
        }

        lastPlayedBySeries.set(
            item.SeriesId,
            Math.max(lastPlayedBySeries.get(item.SeriesId) ?? 0, playedAt)
        );
    }

    const seriesIds = Array.from(lastPlayedBySeries.keys()).slice(0, 20);
    if (!seriesIds.length) return [];

    const seriesResponse = await getLibraryApi(api).getItems(
        {
            userId,
            ids: seriesIds,
            fields: [ItemFields.PrimaryImageAspectRatio],
            imageTypeLimit: 1,
            enableImageTypes: [
                ImageType.Primary,
                ImageType.Backdrop,
                ImageType.Thumb
            ],
            enableTotalRecordCount: false
        },
        { signal }
    );

    return (seriesResponse.data.Items ?? []).sort((a, b) => (
        (lastPlayedBySeries.get(b.Id ?? '') ?? 0)
        - (lastPlayedBySeries.get(a.Id ?? '') ?? 0)
    ));
};

const fetchStartWatchingItems = async (
    api: NonNullable<JellyfinApiContext['api']>,
    userId: string,
    parentId: ParentId,
    signal?: AbortSignal
) => {
    const resumeResponse = await getLibraryApi(api).getResumeItems(
        {
            userId,
            parentId: parentId ?? undefined,
            mediaTypes: [MediaType.Video],
            enableUserData: true,
            enableImages: false,
            enableTotalRecordCount: false,
            limit: 100
        },
        { signal }
    );

    const inProgressSeries = new Set(
        (resumeResponse.data.Items ?? [])
            .map(item => item.SeriesId)
            .filter((seriesId): seriesId is string => !!seriesId)
    );

    const seriesResponse = await getLibraryApi(api).getItems(
        {
            userId,
            parentId: parentId ?? undefined,
            includeItemTypes: [BaseItemKind.Series],
            recursive: true,
            sortBy: [ItemSortBy.DateCreated],
            sortOrder: [SortOrder.Descending],
            limit: 60,
            fields: [
                ItemFields.PrimaryImageAspectRatio,
                ItemFields.MediaSourceCount
            ],
            enableUserData: true,
            imageTypeLimit: 1,
            enableImageTypes: [
                ImageType.Primary,
                ImageType.Backdrop,
                ImageType.Thumb
            ],
            enableTotalRecordCount: false
        },
        { signal }
    );

    return (seriesResponse.data.Items ?? [])
        .filter(item => !item.UserData?.Played && (!item.Id || !inProgressSeries.has(item.Id)))
        .slice(0, 20);
};

const fetchGetSectionItems = async (
    currentApi: JellyfinApiContext,
    parentId: ParentId,
    section: Section,
    options?: AxiosRequestConfig
) => {
    const { api, user } = currentApi;
    if (api && user?.Id) {
        let response;
        switch (section.apiMethod) {
            case SectionApiMethod.RecommendedPrograms: {
                response = (
                    await getLiveTvApi(api).getRecommendedPrograms(
                        {
                            userId: user.Id,
                            limit: 12,
                            imageTypeLimit: 1,
                            enableImageTypes: [ImageType.Primary, ImageType.Thumb, ImageType.Backdrop],
                            enableTotalRecordCount: false,
                            fields: [
                                ItemFields.ChannelInfo,
                                ItemFields.PrimaryImageAspectRatio,
                                ItemFields.MediaSourceCount
                            ],
                            ...section.parametersOptions
                        },
                        {
                            signal: options?.signal
                        }
                    )
                ).data.Items;
                break;
            }
            case SectionApiMethod.LiveTvPrograms: {
                response = (
                    await getLiveTvApi(api).getLiveTvPrograms(
                        {
                            userId: user.Id,
                            limit: 12,
                            imageTypeLimit: 1,
                            enableImageTypes: [ImageType.Primary, ImageType.Thumb, ImageType.Backdrop],
                            enableTotalRecordCount: false,
                            fields: [
                                ItemFields.ChannelInfo,
                                ItemFields.PrimaryImageAspectRatio
                            ],
                            ...section.parametersOptions
                        },
                        {
                            signal: options?.signal
                        }
                    )
                ).data.Items;
                break;
            }
            case SectionApiMethod.Recordings: {
                response = (
                    await getLiveTvApi(api).getRecordings(
                        {
                            userId: user.Id,
                            enableImageTypes: [ImageType.Primary, ImageType.Thumb, ImageType.Backdrop],
                            enableTotalRecordCount: false,
                            fields: [
                                ItemFields.CanDelete,
                                ItemFields.PrimaryImageAspectRatio
                            ],
                            ...section.parametersOptions
                        },
                        {
                            signal: options?.signal
                        }
                    )
                ).data.Items;
                break;
            }
            case SectionApiMethod.RecordingFolders: {
                response = (
                    await getLiveTvApi(api).getRecordingFolders(
                        {
                            userId: user.Id
                        },
                        {
                            signal: options?.signal
                        }
                    )
                ).data.Items;
                break;
            }
            case SectionApiMethod.NextUp: {
                response = (
                    await getShowApi(api).getNextUp(
                        {
                            userId: user.Id,
                            limit: 25,
                            fields: [
                                ItemFields.PrimaryImageAspectRatio,
                                ItemFields.MediaSourceCount
                            ],
                            parentId: parentId ?? undefined,
                            imageTypeLimit: 1,
                            enableImageTypes: [
                                ImageType.Primary,
                                ImageType.Thumb,
                                ImageType.Backdrop
                            ],
                            enableTotalRecordCount: false,
                            ...section.parametersOptions
                        },
                        {
                            signal: options?.signal
                        }
                    )
                ).data.Items;
                break;
            }
            case SectionApiMethod.Rediscover: {
                response = await fetchRediscoverItems(
                    api,
                    user.Id,
                    parentId,
                    options?.signal as AbortSignal | undefined
                );
                break;
            }
            case SectionApiMethod.StartWatching: {
                response = await fetchStartWatchingItems(
                    api,
                    user.Id,
                    parentId,
                    options?.signal as AbortSignal | undefined
                );
                break;
            }
            case SectionApiMethod.ResumeItems: {
                response = (
                    await getLibraryApi(api).getResumeItems(
                        {
                            userId: user.Id,
                            parentId: parentId ?? undefined,
                            fields: [
                                ItemFields.PrimaryImageAspectRatio,
                                ItemFields.MediaSourceCount
                            ],
                            imageTypeLimit: 1,
                            enableImageTypes: [
                                ImageType.Primary,
                                ImageType.Thumb,
                                ImageType.Backdrop
                            ],
                            enableTotalRecordCount: false,
                            ...section.parametersOptions
                        },
                        {
                            signal: options?.signal
                        }
                    )
                ).data.Items;
                break;
            }
            case SectionApiMethod.LatestMedia: {
                response = (
                    await getLibraryApi(api).getLatestMedia(
                        {
                            userId: user.Id,
                            fields: [
                                ItemFields.PrimaryImageAspectRatio,
                                ItemFields.MediaSourceCount
                            ],
                            parentId: parentId ?? undefined,
                            imageTypeLimit: 1,
                            enableImageTypes: [ImageType.Primary, ImageType.Thumb],
                            ...section.parametersOptions
                        },
                        {
                            signal: options?.signal
                        }
                    )
                ).data;
                break;
            }
            default: {
                response = (
                    await getLibraryApi(api).getItems(
                        {
                            userId: user.Id,
                            parentId: parentId ?? undefined,
                            recursive: true,
                            limit: 25,
                            enableTotalRecordCount: false,
                            ...section.parametersOptions
                        },
                        {
                            signal: options?.signal
                        }
                    )
                ).data.Items;
                break;
            }
        }
        return response as ItemDto[] || [] ;
    }
};

const getSectionsWithItems = async (
    currentApi: JellyfinApiContext,
    parentId: ParentId,
    sections: Section[],
    sectionType?: SectionType[],
    options?: AxiosRequestConfig
) => {
    if (sectionType) {
        sections = sections.filter((section) => sectionType.includes(section.type));
    }

    const updatedSectionWithItems: SectionWithItems[] = [];

    for (const section of sections) {
        try {
            const items = await fetchGetSectionItems(
                currentApi, parentId, section, options
            );

            if (items && items.length > 0) {
                updatedSectionWithItems.push({
                    section,
                    items
                });
            }
        } catch (error) {
            // One optional row (for example Rediscover) must not hide the rest of Suggestions.
            console.warn('[sections] failed to load', section.type, error);
        }
    }

    return updatedSectionWithItems;
};

export const useGetSuggestionSectionsWithItems = (
    parentId: ParentId,
    suggestionSectionType: SectionType[]
) => {
    const currentApi = useApi();
    const sections = getSuggestionSections();
    return useQuery({
        queryKey: ['SuggestionSectionWithItems', parentId, { suggestionSectionType }],
        queryFn: ({ signal }) =>
            getSectionsWithItems(currentApi, parentId, sections, suggestionSectionType, { signal }),
        enabled: !!currentApi.api && !!currentApi.user?.Id && !!parentId
    });
};

export const useGetProgramsSectionsWithItems = (
    programSectionType: SectionType[]
) => {
    const currentApi = useApi();
    const sections = getProgramSections();
    return useQuery({
        queryKey: ['ProgramSectionWithItems', { programSectionType }],
        queryFn: ({ signal }) => getSectionsWithItems(currentApi, undefined, sections, programSectionType, { signal }),
        enabled: !!currentApi.api && !!currentApi.user?.Id
    });
};
