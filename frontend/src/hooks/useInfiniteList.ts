import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { apiGet, type Params } from '../api/client';
import type { Paged } from '../api/types';

/**
 * Shared engine for scrollable lists (/cases, /genes).
 *
 * Fetches `batchSize` rows at a time using the API's limit/offset, and joins
 * every batch loaded so far into one `items` array. Call `loadMore()` when the
 * user nears the bottom of the list (useInfiniteScroll does this for you).
 */
export function useInfiniteList<T>(name: string, path: string, params: Params, batchSize = 50) {
  const query = useInfiniteQuery({
    queryKey: [name, params, batchSize],
    queryFn: ({ pageParam, signal }) =>
      apiGet<Paged<T>>(path, { ...params, limit: batchSize, offset: pageParam }, signal),
    initialPageParam: 0,
    // Next offset, or undefined when every row has been loaded.
    getNextPageParam: (last) => {
      const next = last.offset + last.items.length;
      return next < last.total ? next : undefined;
    },
    placeholderData: keepPreviousData, // keep the old list visible while new filters load
  });

  const pages = query.data?.pages ?? [];
  return {
    items: pages.flatMap((p) => p.items),
    total: pages[0]?.total ?? 0,
    isPending: query.isPending,
    error: query.error,
    refetch: () => void query.refetch(),
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
    },
  };
}
