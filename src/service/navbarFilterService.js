//new fixes dropdown timer
// src/service/navbarFilterService.js
import axios from 'axios';
import { useQueries, useQuery } from '@tanstack/react-query';
import { VITE_BACKEND_URL } from '../../config';

// ─────────────────────────────────────────────────────────────
// AXIOS INSTANCE
// ─────────────────────────────────────────────────────────────
const api = axios.create({ baseURL: VITE_BACKEND_URL, timeout: 8000 });

// ─────────────────────────────────────────────────────────────
// QUERY KEYS
// ─────────────────────────────────────────────────────────────
export const navbarQueryKeys = {
  allBrands: ['navbar', 'brands'],
  featured:  ['navbar', 'featured-brands'],
  skinTypes: ['navbar', 'skinTypes'],
  hairTypes: ['navbar', 'hairTypes'],
  category:  (cat) => ['navbar', 'category', cat],
  search:    (q)   => ['search', 'products', q],
};

// ─────────────────────────────────────────────────────────────
// RAW FETCHERS
// FIX: All meta fetchers now pass visible=true so filter options
// only contain values from products that are actually live.
// Without this, hidden products pollute the filter lists and users
// get 0-result pages after clicking those filters.
// ─────────────────────────────────────────────────────────────

export const fetchAllBrands = async () => {
  try {
    const { data } = await api.get('/products/filters/meta', {
      params: { limit: 200, visible: true },
    });
    const brands = data?.filters?.brands ?? [];
    return Array.isArray(brands) ? brands : [];
  } catch (err) {
    console.warn('[NavbarFilterService] fetchAllBrands failed:', err?.response?.data ?? err.message);
    return [];
  }
};

export const fetchFeaturedBrands = async () => {
  try {
    const { data } = await api.get('/products', {
      params: { featured: true, visible: true, limit: 100, sort_by: 'reviews', sort_order: 'desc' },
    });
    const products = data?.products ?? [];
    const unique   = [...new Set(products.map((p) => p.brand).filter(Boolean))].sort();
    return unique;
  } catch (err) {
    console.warn('[NavbarFilterService] fetchFeaturedBrands failed:', err?.response?.data ?? err.message);
    return [];
  }
};

export const fetchCategoryTypes = async (category) => {
  try {
    const { data } = await api.get(`/products/${category}/filters/meta`, {
      params: { visible: true },
    });
    const types = data?.filters?.categoryTypes ?? [];
    return Array.isArray(types) ? types : [];
  } catch (err) {
    console.warn(`[NavbarFilterService] fetchCategoryTypes(${category}) failed:`, err?.response?.data ?? err.message);
    return [];
  }
};

export const fetchSkinTypes = async () => {
  try {
    const { data } = await api.get('/products/skin/filters/meta', {
      params: { visible: true },
    });
    const types = data?.filters?.skinType ?? [];
    return Array.isArray(types) ? types : [];
  } catch (err) {
    console.warn('[NavbarFilterService] fetchSkinTypes failed:', err?.response?.data ?? err.message);
    return [];
  }
};

export const fetchHairTypes = async () => {
  try {
    const { data } = await api.get('/products/hair/filters/meta', {
      params: { visible: true },
    });
    const types = data?.filters?.hairType ?? [];
    return Array.isArray(types) ? types : [];
  } catch (err) {
    console.warn('[NavbarFilterService] fetchHairTypes failed:', err?.response?.data ?? err.message);
    return [];
  }
};

// ─────────────────────────────────────────────────────────────
// TANSTACK QUERY HOOKS
// ─────────────────────────────────────────────────────────────

const STALE_5MIN  = 5  * 60 * 1000;
const STALE_10MIN = 10 * 60 * 1000;

export const useNavbarFilters = () => {
  const categoryList = [
    { key: 'makeupCategoryTypes',      cat: 'makeup'      },
    { key: 'skinCareCategoryTypes',    cat: 'skin'        },
    { key: 'hairCareCategoryTypes',    cat: 'hair'        },
    { key: 'fragranceCategoryTypes',   cat: 'fragrance'   },
    { key: 'wellnessCategoryTypes',    cat: 'wellness'    },
    { key: 'accessoriesCategoryTypes', cat: 'accessories' },
    { key: 'electronicsCategoryTypes', cat: 'electronics' },
  ];

  const results = useQueries({
    queries: [
      { queryKey: navbarQueryKeys.allBrands, queryFn: fetchAllBrands,      staleTime: STALE_5MIN,  gcTime: STALE_10MIN, retry: 1 },
      { queryKey: navbarQueryKeys.featured,  queryFn: fetchFeaturedBrands,  staleTime: STALE_5MIN,  gcTime: STALE_10MIN, retry: 1 },
      { queryKey: navbarQueryKeys.skinTypes, queryFn: fetchSkinTypes,       staleTime: STALE_10MIN, gcTime: STALE_10MIN, retry: 1 },
      { queryKey: navbarQueryKeys.hairTypes, queryFn: fetchHairTypes,       staleTime: STALE_10MIN, gcTime: STALE_10MIN, retry: 1 },
      ...categoryList.map(({ cat }) => ({
        queryKey: navbarQueryKeys.category(cat),
        queryFn:  () => fetchCategoryTypes(cat),
        staleTime: STALE_10MIN,
        gcTime:    STALE_10MIN,
        retry: 1,
      })),
    ],
  });

  const [
    allBrandsQ, featuredQ, skinTypesQ, hairTypesQ,
    makeupQ, skinCareQ, hairCareQ, fragranceQ, wellnessQ, accessoriesQ, electronicsQ,
  ] = results;

  return {
    isLoading: results.some((r) => r.isLoading),
    isError:   results.some((r) => r.isError),
    allBrands:                allBrandsQ.data   ?? [],
    featuredBrands:           featuredQ.data    ?? [],
    skinTypes:                skinTypesQ.data   ?? [],
    hairTypes:                hairTypesQ.data   ?? [],
    makeupCategoryTypes:      makeupQ.data      ?? [],
    skinCareCategoryTypes:    skinCareQ.data    ?? [],
    hairCareCategoryTypes:    hairCareQ.data    ?? [],
    fragranceCategoryTypes:   fragranceQ.data   ?? [],
    wellnessCategoryTypes:    wellnessQ.data    ?? [],
    accessoriesCategoryTypes: accessoriesQ.data ?? [],
    electronicsCategoryTypes: electronicsQ.data ?? [],
  };
};


const SEARCH_LIMIT = 20;

const scoreProduct = (product, q) => {
  const lower = q.toLowerCase();
  const title       = (product.title        ?? '').toLowerCase();
  const brand       = (product.brand        ?? '').toLowerCase();
  const catType     = (product.categoryType ?? '').toLowerCase();
  const concerns    = Array.isArray(product.concerns)    ? product.concerns.map((c) => c.toLowerCase())    : [];
  const ingredients = Array.isArray(product.ingredients) ? product.ingredients.map((i) => i.toLowerCase()) : [];

  if (title.startsWith(lower))                         return 0;
  if (title.includes(lower))                           return 1;
  if (brand.startsWith(lower))                         return 2;
  if (brand.includes(lower))                           return 3;
  if (catType.includes(lower))                         return 4;
  if (concerns.some((c) => c.includes(lower)))         return 5;
  if (ingredients.some((i) => i.includes(lower)))      return 6;
  return 7;
};

const dedupBySlug = (products) => {
  const seen = new Set();
  return products.filter((p) => {
    if (seen.has(p.slug)) return false;
    seen.add(p.slug);
    return true;
  });
};

export const useNavbarSearch = (query) => {
  return useQuery({
    queryKey: navbarQueryKeys.search(query),
    queryFn:  async () => {
      const q = query.trim();

      // Request 1: full-text search (title, brand, categoryType, concerns, ingredients)
      const searchReq = api.get('/products', {
        params: {
          search:     q,
          limit:      SEARCH_LIMIT,
          visible:    true,          // ← FIX: never show hidden products
          sort_by:    'reviews',
          sort_order: 'desc',
        },
      });

      // Request 2: explicit concern array filter
      // Uses ARRAY_FILTER_MAP key 'concerns' in controller
      const concernReq = api.get('/products', {
        params: {
          concerns:   q,
          limit:      SEARCH_LIMIT,
          visible:    true,
          sort_by:    'reviews',
          sort_order: 'desc',
        },
      });

      // Request 3: explicit ingredient array filter
      // Uses ARRAY_FILTER_MAP key 'ingredients' in controller
      // FIX: was previously relying solely on the search OR clause for
      // ingredients; now hits the dedicated array filter for exact matches
      const ingredientReq = api.get('/products', {
        params: {
          ingredients: q,
          limit:        SEARCH_LIMIT,
          visible:      true,
          sort_by:      'reviews',
          sort_order:   'desc',
        },
      });

      const [searchRes, concernRes, ingredientRes] = await Promise.allSettled([
        searchReq,
        concernReq,
        ingredientReq,
      ]);

      const searchProducts     = searchRes.status     === 'fulfilled' ? (searchRes.value.data?.products     ?? []) : [];
      const concernProducts    = concernRes.status    === 'fulfilled' ? (concernRes.value.data?.products    ?? []) : [];
      const ingredientProducts = ingredientRes.status === 'fulfilled' ? (ingredientRes.value.data?.products ?? []) : [];

      const merged = dedupBySlug([
        ...searchProducts,
        ...concernProducts,
        ...ingredientProducts,
      ]);

      const ranked = merged
        .map((p) => ({ ...p, _score: scoreProduct(p, q), resultType: 'product' }))
        .sort((a, b) => a._score - b._score || (b.totalReviews ?? 0) - (a.totalReviews ?? 0));

      return ranked.slice(0, 6).map(({  ...rest }) => rest);
    },
    enabled:   query.trim().length >= 2,
    staleTime: 60 * 1000,
    gcTime:    5 * 60 * 1000,
    retry: 0,
  });
};

// ─────────────────────────────────────────────────────────────
// ONE-SHOT FETCHER (SSR / prefetch)
// ─────────────────────────────────────────────────────────────
export const fetchAllNavbarFilters = async () => {
  const [
    allBrands, featuredBrands, skinTypes, hairTypes,
    makeupCategoryTypes, skinCareCategoryTypes, hairCareCategoryTypes,
    fragranceCategoryTypes, wellnessCategoryTypes,
    accessoriesCategoryTypes, electronicsCategoryTypes,
  ] = await Promise.all([
    fetchAllBrands(),
    fetchFeaturedBrands(),
    fetchSkinTypes(),
    fetchHairTypes(),
    fetchCategoryTypes('makeup'),
    fetchCategoryTypes('skin'),
    fetchCategoryTypes('hair'),
    fetchCategoryTypes('fragrance'),
    fetchCategoryTypes('wellness'),
    fetchCategoryTypes('accessories'),
    fetchCategoryTypes('electronics'),
  ]);

  return {
    allBrands, featuredBrands, skinTypes, hairTypes,
    makeupCategoryTypes, skinCareCategoryTypes, hairCareCategoryTypes,
    fragranceCategoryTypes, wellnessCategoryTypes,
    accessoriesCategoryTypes, electronicsCategoryTypes,
  };
};

export const invalidateNavbarCache = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: ['navbar'] });
};