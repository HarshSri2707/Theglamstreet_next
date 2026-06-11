// src/hooks/useShopQueries.js
import { useQuery, useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchProducts,
  fetchFilterMeta,
  fetchFilterMetaExpanded,
  queryKeys,
  FILTER_INITIAL_LIMIT,
} from '../service/productService';

// ─── Filter meta — initial (10 items per field) ───────────────
export const useFilterMeta = (categoryRoute) =>
  useQuery({
    queryKey: queryKeys.filterMeta(categoryRoute, 'initial'),
    queryFn:  () => fetchFilterMeta({ categoryRoute, limit: FILTER_INITIAL_LIMIT }),
    staleTime: 10 * 60 * 1000,
    gcTime:    30 * 60 * 1000,
    placeholderData: {
      brands: [], concerns: [], ingredients: [],
      skinType: [], hairType: [], finishType: [],
      subcategories: [], priceRange: null, totals: {},
    },
  });

// ─── Filter meta — expanded (fires on demand) ─────────────────
export const useFilterMetaExpanded = (categoryRoute, enabled = false) =>
  useQuery({
    queryKey: queryKeys.filterMeta(categoryRoute, 'expanded'),
    queryFn:  () => fetchFilterMetaExpanded({ categoryRoute }),
    enabled,
    staleTime: 10 * 60 * 1000,
    gcTime:    30 * 60 * 1000,
  });

// ─── Products — infinite scroll / load more ───────────────────
export const useProducts = (searchStr) =>
  useInfiniteQuery({
    queryKey: queryKeys.products(searchStr),
    queryFn:  ({ pageParam = 1 }) => fetchProducts({ searchStr, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasNext ? (lastPage.page ?? 1) + 1 : undefined,
    staleTime: 2 * 60 * 1000,
    gcTime:    5 * 60 * 1000,
  });

// ─── Prefetch on category hover ───────────────────────────────
export const usePrefetchFilterMeta = () => {
  const qc = useQueryClient();
  return (categoryRoute) =>
    qc.prefetchQuery({
      queryKey: queryKeys.filterMeta(categoryRoute, 'initial'),
      queryFn:  () => fetchFilterMeta({ categoryRoute, limit: FILTER_INITIAL_LIMIT }),
      staleTime: 10 * 60 * 1000,
    });
};

// ─── Helpers ─────────────────────────────────────────────────
export const flattenPages    = (data) => data?.pages?.flatMap((p) => p.products ?? []) ?? [];
export const getTotalFromPages = (data) => data?.pages?.[0]?.total ?? 0;