//improve version
// src/services/productService.js
import axios from 'axios';
// Top pe import add karo:
import { VITE_BACKEND_URL, SCRAPPED_PRODUCT_IMAGES_PREFIX } from '../../config';

const api = axios.create({
  baseURL: VITE_BACKEND_URL,
  timeout: 15_000,
});

export const PAGE_LIMIT           = 20;
export const FILTER_INITIAL_LIMIT = 10;   // pills shown initially per section
export const FILTER_MAX_LIMIT     = 1000; // must match controller's max cap (1000)

const CATEGORY_MAP = {
  'Skin Care':   'skin',
  'Hair Care':   'hair',
  'Makeup':      'makeup',
  'Fragrance':   'fragrance',
  'Wellness':    'wellness',
  'Accessories': 'accessories',
  'Electronics': 'electronics',
};

const SORT_MAP = {
  'Best Selling':       { sort_by: 'reviews', sort_order: 'desc' },
  'New Arrival':        { sort_by: 'date',    sort_order: 'desc' },
  'Price: Low to High': { sort_by: 'price',   sort_order: 'asc'  },
  'Price: High to Low': { sort_by: 'price',   sort_order: 'desc' },
  'Top Rated':          { sort_by: 'rating',  sort_order: 'desc' },
};

export const buildApiParams = (urlParams, page = 1) => {
  const category    = urlParams.get('category')    || '';
  const subcategory = urlParams.get('subcategory') || '';
  const sort        = urlParams.get('sort')        || 'Best Selling';
  const badge       = urlParams.get('badge')       || '';
  const search      = urlParams.get('search')      || '';
  const minPrice    = urlParams.get('minPrice')    || '';
  const maxPrice    = urlParams.get('maxPrice')    || '';

  // Multi-value fields — comma-separated in URL
  const brands      = urlParams.get('brands')      || '';
  const concerns    = urlParams.get('concerns')    || '';
  const ingredients = urlParams.get('ingredients') || '';
  const skinTypes   = urlParams.get('skinTypes')   || '';
  const hairTypes   = urlParams.get('hairTypes')   || '';
  const finishTypes = urlParams.get('finishTypes') || '';

  const categoryRoute = CATEGORY_MAP[category] || null;
  const sortArgs      = SORT_MAP[sort] || SORT_MAP['Best Selling'];

  const params = {
    limit:   PAGE_LIMIT,
    page,
    visible: true,
    ...sortArgs,
  };

  if (brands)      params.brand         = brands;
  if (search)      params.search        = search;
  if (minPrice)    params.min_price     = Number(minPrice);
  if (maxPrice)    params.max_price     = Number(maxPrice);
  if (badge)       params.badge         = badge;   // single badge param → controller handles
  if (concerns)    params.concerns      = concerns;
  if (ingredients) params.ingredients   = ingredients;
  if (skinTypes)   params.skinTypes     = skinTypes;   // camelCase — controller accepts both formats
  if (hairTypes)   params.hairTypes     = hairTypes;
  if (finishTypes) params.finish_type   = finishTypes;
  if (subcategory) params.category_type = subcategory;

  if (category === 'Offers') params.badge = 'offer';

  return { categoryRoute, params };
};

// ─── Query key factory ────────────────────────────────────────
export const queryKeys = {
  products:   (searchStr)              => ['products', searchStr],
  filterMeta: (categoryRoute, variant) => ['filterMeta', categoryRoute ?? '__global__', variant],
};

// ─── Products (infinite / paginated) ─────────────────────────
export const fetchProducts = async ({ searchStr, page }) => {
  const urlParams = new URLSearchParams(searchStr);
  const { categoryRoute, params } = buildApiParams(urlParams, page);
  const path = categoryRoute ? `/products/${categoryRoute}` : '/products';
  const { data } = await api.get(path, { params });
   if (Array.isArray(data.products)) {
data.products = data.products.map(p => ({
  ...p,
  images: Array.isArray(p.images)
    ? p.images
        .filter(img => !(p.hiddenImages || []).includes(
          typeof img === 'string' ? img : img?.src
        ))
        .map(img =>
          typeof img === 'string'
            ? (img.startsWith('http') || img.startsWith('data:') ? img : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img}`)
            : (img?.src?.startsWith('http') ? img.src : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img?.src ?? ''}`)
        ).filter(Boolean)
    : [],
}));
  }
  return data;
};

// ─── Filter meta — initial (FILTER_INITIAL_LIMIT per field) ──
// Used on first render — shows 10 pills per section.
// visible=true ensures hidden products don't pollute filter options.
export const fetchFilterMeta = async ({ categoryRoute, limit = FILTER_INITIAL_LIMIT }) => {
  const path = categoryRoute
    ? `/products/${categoryRoute}/filters/meta`
    : '/products/filters/meta';
  const { data } = await api.get(path, { params: { limit, visible: true } });
  const f = data.filters ?? {};
  return {
    brands:        f.brands        ?? [],
    concerns:      f.concerns      ?? [],
    ingredients:   f.ingredients   ?? [],
    skinType:      f.skinType      ?? [],
    hairType:      f.hairType      ?? [],
    finishType:    f.finishType    ?? [],
    subcategories: f.subcategories ?? [],
    priceRange:    f.priceRange    ?? null,
    totals:        f.totals        ?? {},
  };
};

// ─── Filter meta — expanded (all items, up to FILTER_MAX_LIMIT) ──
// Called when user clicks "Show more" in a filter section.
// FILTER_MAX_LIMIT = 1000 matches controller's cap exactly.
// This means 500 brands, 800 ingredients — all come through without truncation.
// DB cost is the same regardless of limit — only the response slice changes.
export const fetchFilterMetaExpanded = async ({ categoryRoute }) => {
  const path = categoryRoute
    ? `/products/${categoryRoute}/filters/meta`
    : '/products/filters/meta';
  const { data } = await api.get(path, { params: { limit: FILTER_MAX_LIMIT, visible: true } });
  const f = data.filters ?? {};
  return {
    brands:        f.brands        ?? [],
    concerns:      f.concerns      ?? [],
    ingredients:   f.ingredients   ?? [],
    skinType:      f.skinType      ?? [],
    hairType:      f.hairType      ?? [],
    finishType:    f.finishType    ?? [],
    subcategories: f.subcategories ?? [],
    priceRange:    f.priceRange    ?? null,
    totals:        f.totals        ?? {},
  };
};


export const fetchOfferProducts = async (params = {}) => {
  const { data } = await axios.get(`${VITE_BACKEND_URL}/products/offers`, { params });

  if (Array.isArray(data.products)) {
  data.products = data.products.map(p => ({
  ...p,
  images: Array.isArray(p.images)
    ? p.images
        .filter(img => !(p.hiddenImages || []).includes(
          typeof img === 'string' ? img : img?.src
        ))
        .map(img =>
          typeof img === 'string'
            ? (img.startsWith('http') || img.startsWith('data:') ? img : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img}`)
            : (img?.src?.startsWith('http') ? img.src : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img?.src ?? ''}`)
        ).filter(Boolean)
    : [],
}));
  }

  return data;
};

export const fetchNewArrivalProducts = async (params = {}) => {
  const { data } = await axios.get(`${VITE_BACKEND_URL}/products/new-arrivals`, { params });

  if (Array.isArray(data.products)) {
   data.products = data.products.map(p => ({
  ...p,
  images: Array.isArray(p.images)
    ? p.images
        .filter(img => !(p.hiddenImages || []).includes(
          typeof img === 'string' ? img : img?.src
        ))
        .map(img =>
          typeof img === 'string'
            ? (img.startsWith('http') || img.startsWith('data:') ? img : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img}`)
            : (img?.src?.startsWith('http') ? img.src : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img?.src ?? ''}`)
        ).filter(Boolean)
    : [],
}));
  }

  return data;
};

