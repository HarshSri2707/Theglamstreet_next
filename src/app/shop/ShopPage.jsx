'use client';

import { useState, useCallback, useRef, useEffect, useMemo, memo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  useFilterMeta,
  useFilterMetaExpanded,
  useProducts,
  usePrefetchFilterMeta,
  flattenPages,
  getTotalFromPages,
} from '@/hooks/useShopQueries';
import { GridCard, ListCard, StarRating } from '@/components/ProductCards';

// ─── Constants ────────────────────────────────────────────────
const CATEGORIES = [
  'All Products','Skin Care','Hair Care','Makeup',
  'Fragrance','Wellness','Accessories','Electronics',
];

const SORT_OPTIONS = [
  'Best Selling','New Arrival',
  'Price: Low to High','Price: High to Low','Top Rated',
];

const CATEGORY_MAP = {
  'Skin Care':'skin','Hair Care':'hair','Makeup':'makeup',
  'Fragrance':'fragrance','Wellness':'wellness',
  'Accessories':'accessories','Electronics':'electronics',
};

const CATEGORY_CONTENT = {
  'Skin Care':   { heading:'Skincare Essentials',       description:'Dermatologically tested formulas tailored to your unique skin concerns.',       breadcrumb:'Skincare'    },
  'Hair Care':   { heading:'Hair Care Collection',      description:'Nourish, repair, and style with our premium hair care products.',               breadcrumb:'Hair Care'   },
  'Makeup':      { heading:'Makeup Studio',             description:'Express your beauty with long-lasting, skin-loving makeup products.',           breadcrumb:'Makeup'      },
  'Fragrance':   { heading:'Fragrance Collection',      description:'Exquisite perfumes and body mists for every mood and occasion.',                breadcrumb:'Fragrance'   },
  'Wellness':    { heading:'Wellness Essentials',       description:'Nurture your mind and body with our holistic wellness products.',               breadcrumb:'Wellness'    },
  'Accessories': { heading:'Accessories Collection',   description:'Complete your look with stunning jewelry and hair accessories.',                breadcrumb:'Accessories' },
  'Electronics': { heading:'Beauty Tech & Electronics', description:'Innovative beauty tools and electronic accessories for your daily routine.',   breadcrumb:'Electronics' },
  'Offers':      { heading:'Special Offers',            description:'Grab the best deals and discounts on your favorite products!',                 breadcrumb:'Offers'      },
};

const PRICE_MIN     = 0;
const PRICE_MAX     = 20000;
const PILLS_INITIAL = 10;
const PILLS_STEP    = 10;
const SECTION_KEYS  = ['brands','concerns','ingredients','skinType','hairType','finishType','subcategories'];
const initialCounts = () => Object.fromEntries(SECTION_KEYS.map(k => [k, PILLS_INITIAL]));

// ─── Utilities ─────────────────────────────────────────────────
const formatLabel    = (raw) => typeof raw === 'string'
  ? raw.replace(/[_-]+/g,' ').trim().replace(/\b\w/g, c => c.toUpperCase())
  : raw;
const parseMulti     = (str) => str ? str.split(',').filter(Boolean) : [];
const serializeMulti = (arr) => arr.length ? arr.join(',') : null;

// ─── Skeleton Card ─────────────────────────────────────────────
const SkeletonCard = memo(function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="aspect-square w-full bg-gray-100" />
      <div className="p-2.5 sm:p-3.5 space-y-2">
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-4 bg-gray-100 rounded w-4/5" />
        <div className="min-h-[2.5rem] sm:min-h-[2.75rem] bg-gray-100 rounded w-full" />
        <div className="flex justify-between mt-2">
          <div className="h-5 bg-gray-100 rounded w-16" />
          <div className="h-7 bg-gray-100 rounded-full w-16" />
        </div>
      </div>
    </div>
  );
});

// ─── Filter Section Skeleton ───────────────────────────────────
const FilterSectionSkeleton = memo(function FilterSectionSkeleton({ pillCount = 6 }) {
  return (
    <div className="border-b border-gray-100 pb-3 animate-pulse">
      <div className="flex items-center justify-between py-2.5">
        <div className="h-3.5 bg-gray-100 rounded w-24" />
        <div className="h-3 bg-gray-100 rounded w-3" />
      </div>
      <div className="flex flex-wrap gap-1.5 pt-1 pb-2">
        {Array.from({ length: pillCount }).map((_, i) => (
          <div key={i} className="h-6 bg-gray-100 rounded-full" style={{ width: `${48+(i%4)*16}px` }} />
        ))}
      </div>
    </div>
  );
});

// ─── Price Range Slider ────────────────────────────────────────
// FIX #4 + #5: cleanup debounce timer and drag listeners on unmount
// FIX #14: keyboard navigation + ARIA roles
const PriceRangeSlider = memo(function PriceRangeSlider({ minVal, maxVal, onChange }) {
  const trackRef    = useRef(null);
  const debounceRef = useRef(null);
  const stateRef    = useRef({ localMin: minVal, localMax: maxVal });
  const cleanupRef  = useRef({});  // FIX #5: store handlers for unmount cleanup

  const [localMin, setLocalMin] = useState(minVal);
  const [localMax, setLocalMax] = useState(maxVal);

  useEffect(() => { setLocalMin(minVal); stateRef.current.localMin = minVal; }, [minVal]);
  useEffect(() => { setLocalMax(maxVal); stateRef.current.localMax = maxVal; }, [maxVal]);

  // FIX #4: clear debounce on unmount
  useEffect(() => () => clearTimeout(debounceRef.current), []);

  // FIX #5: clear drag listeners on unmount
  useEffect(() => {
    return () => {
      const c = cleanupRef.current;
      if (c.onMouseMove) document.removeEventListener('mousemove', c.onMouseMove);
      if (c.onMouseUp)   document.removeEventListener('mouseup',   c.onMouseUp);
      if (c.onTouchMove) document.removeEventListener('touchmove', c.onTouchMove);
      if (c.onTouchEnd)  document.removeEventListener('touchend',  c.onTouchEnd);
    };
  }, []);

  const fire = useCallback((mn, mx) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onChange(mn, mx), 500);
  }, [onChange]);

  const pct   = (v) => ((v - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const snap  = (v) => Math.round(v / 100) * 100;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // FIX #14: keyboard handler
  const handleKeyDown = useCallback((isMin) => (e) => {
    const step = e.shiftKey ? 1000 : 100;
    const { localMin: mn, localMax: mx } = stateRef.current;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (isMin) { const v = clamp(mn + step, PRICE_MIN, mx - 100); stateRef.current.localMin = v; setLocalMin(v); fire(v, mx); }
      else       { const v = clamp(mx + step, mn + 100, PRICE_MAX); stateRef.current.localMax = v; setLocalMax(v); fire(mn, v); }
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (isMin) { const v = clamp(mn - step, PRICE_MIN, mx - 100); stateRef.current.localMin = v; setLocalMin(v); fire(v, mx); }
      else       { const v = clamp(mx - step, mn + 100, PRICE_MAX); stateRef.current.localMax = v; setLocalMax(v); fire(mn, v); }
    }
  }, [fire]);

  const makeDragHandler = useCallback((isMin) => (e) => {
    e.preventDefault();
    const onMove = (clientX) => {
      const rect  = trackRef.current.getBoundingClientRect();
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      const val   = snap(clamp(PRICE_MIN + ratio * (PRICE_MAX - PRICE_MIN), PRICE_MIN, PRICE_MAX));
      if (isMin) {
        const v = clamp(val, PRICE_MIN, stateRef.current.localMax - 100);
        stateRef.current.localMin = v; setLocalMin(v); fire(v, stateRef.current.localMax);
      } else {
        const v = clamp(val, stateRef.current.localMin + 100, PRICE_MAX);
        stateRef.current.localMax = v; setLocalMax(v); fire(stateRef.current.localMin, v);
      }
    };
    const onMouseMove = (e) => onMove(e.clientX);
    const onMouseUp   = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      cleanupRef.current = {};
    };
    const onTouchMove = (e) => onMove(e.touches[0].clientX);
    const onTouchEnd  = () => {
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
      cleanupRef.current = {};
    };
    if (e.type === 'mousedown') {
      cleanupRef.current = { onMouseMove, onMouseUp };
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    } else {
      cleanupRef.current = { onTouchMove, onTouchEnd };
      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', onTouchEnd);
    }
  }, [fire]);

  return (
    <div className="px-1 pt-1 pb-2">
      <div className="flex justify-between text-xs font-semibold text-gray-700 mb-3">
        <span>₹{localMin.toLocaleString('en-IN')}</span>
        <span>₹{localMax.toLocaleString('en-IN')}</span>
      </div>
      <div ref={trackRef} className="relative h-1.5 rounded-full bg-gray-200 my-4 mx-2">
        <div
          className="absolute h-full rounded-full bg-[#C2185B]"
          style={{ left:`${pct(localMin)}%`, right:`${100-pct(localMax)}%` }}
        />
        {[true, false].map((isMin) => (
          <div
            key={String(isMin)}
            role="slider"
            tabIndex={0}
            aria-label={isMin ? 'Minimum price' : 'Maximum price'}
            aria-valuemin={PRICE_MIN}
            aria-valuemax={PRICE_MAX}
            aria-valuenow={isMin ? localMin : localMax}
            aria-valuetext={`₹${(isMin ? localMin : localMax).toLocaleString('en-IN')}`}
            onMouseDown={makeDragHandler(isMin)}
            onTouchStart={makeDragHandler(isMin)}
            onKeyDown={handleKeyDown(isMin)}
            className="absolute w-4 h-4 bg-white border-2 border-[#C2185B] rounded-full shadow cursor-grab active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-[#C2185B]"
            style={{
              left:`${pct(isMin ? localMin : localMax)}%`,
              top:'50%',
              transform:'translate(-50%, -50%)',
              zIndex: isMin ? 3 : 4,
              touchAction:'none',
            }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 mt-3">
        <span>₹0</span><span>₹20,000</span>
      </div>
    </div>
  );
});

// ─── Accordion Filter Section ──────────────────────────────────
// FIX #2: React.memo
// FIX #10: CSS grid accordion instead of framer-motion height:auto
const FilterSection = memo(function FilterSection({
  title, allItems, selected, onToggle,
  visibleCount, totalCount, onShowMore, isLoadingMore,
}) {
  const [open, setOpen] = useState(true);
  const visibleItems = allItems.slice(0, visibleCount);
  const realTotal    = totalCount ?? allItems.length;
  const hasMore      = visibleCount < realTotal;
  const nextBatch    = Math.min(PILLS_STEP, realTotal - visibleCount);

  return (
    <div className="border-b border-gray-100 pb-3">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-2.5 text-left group"
        aria-expanded={open}
      >
        <span className="text-sm font-semibold text-gray-800 group-hover:text-[#C2185B] transition-colors">
          {title}
          {selected.length > 0 && (
            <span className="ml-1.5 text-[10px] bg-[#C2185B] text-white rounded-full px-1.5 py-0.5 font-bold">
              {selected.length}
            </span>
          )}
        </span>
        {/* FIX #9: CSS rotation instead of framer-motion */}
        <svg
          className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* FIX #10: CSS grid trick — GPU-composited height animation, zero layout thrash */}
      <div className={`grid transition-all duration-200 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          {allItems.length === 0 ? (
            <p className="text-xs text-gray-400 py-1 pb-2">No {title.toLowerCase()} found</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5 pt-1 pb-2">
                {visibleItems.map(rawItem => {
                  const active = selected.includes(rawItem);
                  return (
                    <button
                      key={rawItem}
                      onClick={() => onToggle(rawItem)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-all duration-150 font-medium ${
                        active
                          ? 'bg-[#C2185B] text-white border-[#C2185B]'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-[#C2185B] hover:text-[#C2185B]'
                      }`}
                    >
                      {formatLabel(rawItem)}
                    </button>
                  );
                })}
              </div>
              {hasMore && (
                <button
                  onClick={() => onShowMore()}
                  disabled={isLoadingMore}
                  className="text-xs text-[#C2185B] font-medium hover:underline flex items-center gap-1 mt-0.5 disabled:opacity-50"
                >
                  {isLoadingMore ? (
                    <><svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Loading…</>
                  ) : `+ ${nextBatch} more`}
                </button>
              )}
              {visibleCount > PILLS_INITIAL && (
                <button onClick={() => onShowMore('reset')} className="text-xs text-gray-400 hover:text-[#C2185B] font-medium mt-0.5 ml-2">
                  Show less
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
});

// ─── Active filter chip ────────────────────────────────────────
const ActiveChip = memo(function ActiveChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 bg-[#fce4ec] text-[#C2185B] text-xs px-2.5 py-1 rounded-full font-medium">
      {formatLabel(label)}
      <button onClick={onRemove} aria-label={`Remove ${formatLabel(label)} filter`} className="hover:text-[#880E4F] leading-none text-base">&times;</button>
    </span>
  );
});

// ─── Filter Panel ──────────────────────────────────────────────
// FIX #2: React.memo
const FilterPanel = memo(function FilterPanel({
  activeSubcategory,
  selectedBrands, selectedConcerns, selectedIngredients,
  selectedSkinTypes, selectedHairTypes, selectedFinishTypes,
  urlMinPrice, urlMaxPrice,
  filterMeta, filterMetaExpanded, isExpandingFilters,
  isLoadingFilters,
  visibleCounts, onShowMore,
  onToggleMulti, onPriceChange, onSingleFilter, onResetAll,
  isOffers, showSkinType, showHairType, showFinishType, showSubcats,
}) {
  const items = (field) =>
    (filterMetaExpanded?.[field]?.length ?? 0) > 0
      ? filterMetaExpanded[field]
      : (filterMeta?.[field] ?? []);
  const total = (field) => filterMeta?.totals?.[field] ?? (filterMeta?.[field]?.length ?? 0);

  if (isLoadingFilters) {
    return (
      <div className="space-y-0">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-1">
          <p className="text-sm font-bold text-gray-900 tracking-wide">FILTERS</p>
        </div>
        <FilterSectionSkeleton pillCount={5} />
        <FilterSectionSkeleton pillCount={7} />
        <FilterSectionSkeleton pillCount={4} />
        <div className="border-b border-gray-100 pb-3 animate-pulse">
          <div className="h-3.5 bg-gray-100 rounded w-24 py-2.5 my-1" />
          <div className="h-1.5 bg-gray-100 rounded-full mx-2 my-6" />
          <div className="flex justify-between mt-1">
            <div className="h-3 bg-gray-100 rounded w-8" />
            <div className="h-3 bg-gray-100 rounded w-14" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-1">
        <p className="text-sm font-bold text-gray-900 tracking-wide">FILTERS</p>
        <button onClick={onResetAll} className="text-xs text-[#C2185B] font-semibold hover:underline">Clear All</button>
      </div>

      {showSubcats && (
        <FilterSection title="Category" allItems={items('subcategories')}
          selected={activeSubcategory !== 'All' ? [activeSubcategory] : []}
          onToggle={(val) => onSingleFilter('subcategory', val === activeSubcategory ? 'All' : val)}
          visibleCount={visibleCounts.subcategories} totalCount={total('subcategories')}
          onShowMore={(r) => onShowMore('subcategories', r)} isLoadingMore={isExpandingFilters}
        />
      )}
      {filterMeta?.brands !== undefined && (
        <FilterSection title="Brand" allItems={items('brands')} selected={selectedBrands}
          onToggle={(val) => onToggleMulti('brands', val)}
          visibleCount={visibleCounts.brands} totalCount={total('brands')}
          onShowMore={(r) => onShowMore('brands', r)} isLoadingMore={isExpandingFilters}
        />
      )}
      {!isOffers && filterMeta?.concerns !== undefined && (
        <FilterSection title="Concern" allItems={items('concerns')} selected={selectedConcerns}
          onToggle={(val) => onToggleMulti('concerns', val)}
          visibleCount={visibleCounts.concerns} totalCount={total('concerns')}
          onShowMore={(r) => onShowMore('concerns', r)} isLoadingMore={isExpandingFilters}
        />
      )}
      {!isOffers && showSkinType && filterMeta?.skinType !== undefined && (
        <FilterSection title="Skin Type" allItems={items('skinType')} selected={selectedSkinTypes}
          onToggle={(val) => onToggleMulti('skinTypes', val)}
          visibleCount={visibleCounts.skinType} totalCount={total('skinType')}
          onShowMore={(r) => onShowMore('skinType', r)} isLoadingMore={isExpandingFilters}
        />
      )}
      {!isOffers && showHairType && filterMeta?.hairType !== undefined && (
        <FilterSection title="Hair Type" allItems={items('hairType')} selected={selectedHairTypes}
          onToggle={(val) => onToggleMulti('hairTypes', val)}
          visibleCount={visibleCounts.hairType} totalCount={total('hairType')}
          onShowMore={(r) => onShowMore('hairType', r)} isLoadingMore={isExpandingFilters}
        />
      )}
      {!isOffers && showFinishType && filterMeta?.finishType !== undefined && (
        <FilterSection title="Finish Type" allItems={items('finishType')} selected={selectedFinishTypes}
          onToggle={(val) => onToggleMulti('finishTypes', val)}
          visibleCount={visibleCounts.finishType} totalCount={total('finishType')}
          onShowMore={(r) => onShowMore('finishType', r)} isLoadingMore={isExpandingFilters}
        />
      )}
      {!isOffers && filterMeta?.ingredients !== undefined && (
        <FilterSection title="Ingredients" allItems={items('ingredients')} selected={selectedIngredients}
          onToggle={(val) => onToggleMulti('ingredients', val)}
          visibleCount={visibleCounts.ingredients} totalCount={total('ingredients')}
          onShowMore={(r) => onShowMore('ingredients', r)} isLoadingMore={isExpandingFilters}
        />
      )}
      <div className="border-b border-gray-100 pb-3">
        <p className="text-sm font-semibold text-gray-800 py-2.5">Price Range</p>
        <PriceRangeSlider minVal={urlMinPrice} maxVal={urlMaxPrice} onChange={onPriceChange} />
      </div>
    </div>
  );
});

// ═══════════════════════════════════════════════════════════════
// MAIN SHOP PAGE
// ═══════════════════════════════════════════════════════════════
export default function Shop() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locationSearch = searchParams.toString() ? `?${searchParams.toString()}` : '';

  // FIX #11: single consolidated URL parse — 1 memo instead of 7
  const {
    activeCategory, activeSort, activeSubcategory,
    selectedBrands, selectedConcerns, selectedIngredients,
    selectedSkinTypes, selectedHairTypes, selectedFinishTypes,
    urlMinPrice, urlMaxPrice,
  } = useMemo(() => {
    const p = new URLSearchParams(locationSearch);
    return {
      activeCategory:      p.get('category')    || 'All Products',
      activeSort:          p.get('sort')        || 'Best Selling',
      activeSubcategory:   p.get('subcategory') || 'All',
      selectedBrands:      parseMulti(p.get('brands')),
      selectedConcerns:    parseMulti(p.get('concerns')),
      selectedIngredients: parseMulti(p.get('ingredients')),
      selectedSkinTypes:   parseMulti(p.get('skinTypes')),
      selectedHairTypes:   parseMulti(p.get('hairTypes')),
      selectedFinishTypes: parseMulti(p.get('finishTypes')),
      urlMinPrice:         Number(p.get('minPrice') || PRICE_MIN),
      urlMaxPrice:         Number(p.get('maxPrice') || PRICE_MAX),
    };
  }, [locationSearch]);

  const [viewMode,           setViewMode]           = useState('grid');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isMobileSortOpen,   setIsMobileSortOpen]   = useState(false);
  const [visibleCounts,      setVisibleCounts]      = useState(initialCounts);
 
  const handleShowMore = useCallback((section, reset) => {
    setVisibleCounts(prev => ({
      ...prev,
      [section]: reset === 'reset' ? PILLS_INITIAL : prev[section] + PILLS_STEP,
    }));
  }, []);

  useEffect(() => { setVisibleCounts(initialCounts()); }, [activeCategory]);

  const categoryRoute = CATEGORY_MAP[activeCategory] || null;
  const needsExpanded = Object.values(visibleCounts).some(v => v > PILLS_INITIAL);

  const { data: filterMeta,         isFetching: isLoadingFilters   } = useFilterMeta(categoryRoute);
  const { data: filterMetaExpanded, isFetching: isExpandingFilters } = useFilterMetaExpanded(categoryRoute, needsExpanded);

  const {
    data: productData, isLoading, isError,
    fetchNextPage, hasNextPage, isFetchingNextPage,
  } = useProducts(locationSearch);

  const prefetchFilterMeta = usePrefetchFilterMeta();

  // FIX #17: memoize flattenPages — avoids O(n) re-flatten on every render
  const products = useMemo(() => flattenPages(productData),    [productData]);
  const total    = useMemo(() => getTotalFromPages(productData), [productData]);

  const isOffers       = activeCategory === 'Offers';
  const showSkinType   = !['Hair Care','Makeup','Fragrance','Offers','Wellness','Accessories','Electronics'].includes(activeCategory);
  const showHairType   = activeCategory === 'Hair Care';
  const showFinishType = activeCategory === 'Makeup';
  const showSubcats    = activeCategory !== 'All Products' &&
    ((filterMetaExpanded ?? filterMeta)?.subcategories?.length ?? 0) > 0;

  const updateURLParams = useCallback((updates) => {
    const params = new URLSearchParams(locationSearch);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '' ||
          value === 'All' || value === 'All Products' || value === 'Best Selling') {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    router.replace(`/shop${params.toString() ? '?' + params.toString() : ''}`);
  }, [locationSearch, router]);

  const handleToggleMulti = useCallback((paramKey, value) => {
    const current = parseMulti(new URLSearchParams(locationSearch).get(paramKey));
    const next    = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
    updateURLParams({ [paramKey]: serializeMulti(next) });
  }, [locationSearch, updateURLParams]);

  const handleSingleFilter = useCallback((key, value) => {
    if (key === 'category')  updateURLParams({ category: value === 'All Products' ? null : value, subcategory: null });
    else if (key === 'sort') updateURLParams({ sort: value === 'Best Selling' ? null : value });
    else                     updateURLParams({ [key]: value === 'All' ? null : value });
    setIsMobileFilterOpen(false);
    setIsMobileSortOpen(false);
  }, [updateURLParams]);

  const handlePriceChange = useCallback((mn, mx) => {
    updateURLParams({
      minPrice: mn === PRICE_MIN ? null : mn,
      maxPrice: mx === PRICE_MAX ? null : mx,
    });
  }, [updateURLParams]);

  const handleResetAll = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    router.push('/shop');
    setIsMobileFilterOpen(false);
    setVisibleCounts(initialCounts());
  }, [router]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (activeCategory !== 'All Products') n++;
    if (activeSubcategory !== 'All') n++;
    n += selectedBrands.length + selectedConcerns.length + selectedIngredients.length;
    if (!isOffers) {
      if (showSkinType)   n += selectedSkinTypes.length;
      if (showHairType)   n += selectedHairTypes.length;
      if (showFinishType) n += selectedFinishTypes.length;
    }
    if (urlMinPrice !== PRICE_MIN || urlMaxPrice !== PRICE_MAX) n++;
    return n;
  }, [activeCategory, activeSubcategory, selectedBrands, selectedConcerns,
      selectedIngredients, selectedSkinTypes, selectedHairTypes, selectedFinishTypes,
      urlMinPrice, urlMaxPrice, isOffers, showSkinType, showHairType, showFinishType]);

  const categoryContent = CATEGORY_CONTENT[activeCategory]
    ?? { heading:'All Products', description:'Explore our complete collection of beauty essentials.', breadcrumb:'All Products' };

  // FIX #1: memoize filterPanelProps object — prevents FilterPanel from re-rendering on unrelated state changes
  const filterPanelProps = useMemo(() => ({
    activeSubcategory,
    selectedBrands, selectedConcerns, selectedIngredients,
    selectedSkinTypes, selectedHairTypes, selectedFinishTypes,
    urlMinPrice, urlMaxPrice,
    filterMeta, filterMetaExpanded, isExpandingFilters,
    isLoadingFilters,
    visibleCounts,
    onShowMore:     handleShowMore,
    onToggleMulti:  handleToggleMulti,
    onPriceChange:  handlePriceChange,
    onSingleFilter: handleSingleFilter,
    onResetAll:     handleResetAll,
    isOffers, showSkinType, showHairType, showFinishType, showSubcats,
  }), [
    activeSubcategory, selectedBrands, selectedConcerns, selectedIngredients,
    selectedSkinTypes, selectedHairTypes, selectedFinishTypes,
    urlMinPrice, urlMaxPrice, filterMeta, filterMetaExpanded, isExpandingFilters,
    isLoadingFilters, visibleCounts, handleShowMore, handleToggleMulti,
    handlePriceChange, handleSingleFilter, handleResetAll,
    isOffers, showSkinType, showHairType, showFinishType, showSubcats,
  ]);

  // FIX #6: chip data separated from chip actions — stable memo
  const activeChips = useMemo(() => {
    const chips = [];
    if (activeSubcategory !== 'All')
      chips.push({ key:'subcategory', label:activeSubcategory, type:'subcategory', value:activeSubcategory });
    selectedBrands.forEach(v =>      chips.push({ key:`brand-${v}`,  label:v, type:'brands',      value:v }));
    selectedConcerns.forEach(v =>    chips.push({ key:`concern-${v}`,label:v, type:'concerns',    value:v }));
    if (!isOffers) {
      selectedSkinTypes.forEach(v =>   chips.push({ key:`skin-${v}`,  label:v, type:'skinTypes',   value:v }));
      selectedHairTypes.forEach(v =>   chips.push({ key:`hair-${v}`,  label:v, type:'hairTypes',   value:v }));
      selectedFinishTypes.forEach(v => chips.push({ key:`finish-${v}`,label:v, type:'finishTypes', value:v }));
      selectedIngredients.forEach(v => chips.push({ key:`ing-${v}`,   label:v, type:'ingredients', value:v }));
    }
    if (urlMinPrice !== PRICE_MIN || urlMaxPrice !== PRICE_MAX)
      chips.push({ key:'price', label:`₹${urlMinPrice.toLocaleString('en-IN')} – ₹${urlMaxPrice.toLocaleString('en-IN')}`, type:'price' });
    return chips;
  }, [activeSubcategory, selectedBrands, selectedConcerns, selectedIngredients,
      selectedSkinTypes, selectedHairTypes, selectedFinishTypes,
      urlMinPrice, urlMaxPrice, isOffers]);

  const handleChipRemove = useCallback((chip) => {
    if (chip.type === 'subcategory') handleSingleFilter('subcategory', 'All');
    else if (chip.type === 'price')  updateURLParams({ minPrice:null, maxPrice:null });
    else                             handleToggleMulti(chip.type, chip.value);
  }, [handleSingleFilter, updateURLParams, handleToggleMulti]);

  return (
    <div className="bg-white min-h-screen">

      {/* ── Mobile Filter Drawer — FIX #9: CSS transition, no framer-motion ── */}
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-50 lg:hidden bg-black/50 transition-opacity duration-300 ${isMobileFilterOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsMobileFilterOpen(false)}
        aria-hidden="true"
      />
      <div
        className={`fixed left-0 top-0 bottom-0 z-50 w-80 max-w-[90vw] bg-white shadow-2xl overflow-y-auto lg:hidden transition-transform duration-300 ease-out ${isMobileFilterOpen ? 'translate-x-0' : '-translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
      >
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <span className="font-bold text-gray-900">Filters {activeFilterCount > 0 && `(${activeFilterCount})`}</span>
          <button onClick={() => setIsMobileFilterOpen(false)} aria-label="Close filters" className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
            <svg aria-hidden="true" className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div className="px-5 py-4">
          <FilterPanel {...filterPanelProps} />
        </div>
        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-5 py-4">
          <button
            onClick={() => setIsMobileFilterOpen(false)}
            className="w-full py-3 bg-[#C2185B] text-white font-semibold rounded-xl hover:bg-[#a01a4c] transition-colors"
          >
            View {isLoading ? '…' : total} Products
          </button>
        </div>
      </div>

      {/* ── Mobile Sort Drawer — FIX #9: CSS transition ── */}
      <div
        className={`fixed inset-0 z-50 lg:hidden bg-black/50 transition-opacity duration-300 ${isMobileSortOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsMobileSortOpen(false)}
        aria-hidden="true"
      />
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl lg:hidden transition-transform duration-300 ease-out ${isMobileSortOpen ? 'translate-y-0' : 'translate-y-full'}`}
        role="dialog"
        aria-modal="true"
        aria-label="Sort options"
      >
        <div className="p-5">
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4" />
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Sort By</h3>
            <button onClick={() => setIsMobileSortOpen(false)} aria-label="Close sort" className="p-1 hover:bg-gray-100 rounded-full">
              <svg aria-hidden="true" className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <div className="space-y-1 pb-4">
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => { handleSingleFilter('sort', opt); setIsMobileSortOpen(false); }}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors ${activeSort === opt ? 'bg-[#C2185B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Header ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2">
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3 overflow-x-auto no-scrollbar">
          <Link href="/" className="whitespace-nowrap hover:text-[#C2185B]">Home</Link>
          <span aria-hidden="true">›</span>
          <span className="text-gray-500 whitespace-nowrap">{categoryContent.breadcrumb}</span>
          {activeSubcategory !== 'All' && (
            <><span aria-hidden="true">›</span><span className="text-gray-500 whitespace-nowrap">{activeSubcategory}</span></>
          )}
        </div>

        <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
  {activeSubcategory !== 'All'
    ? formatLabel(activeSubcategory)
    : categoryContent.heading}
</h1>
        <p className="text-gray-400 text-xs sm:text-sm mb-4 line-clamp-2 sm:line-clamp-none">
          {categoryContent.description}
        </p>

        <div className="flex items-center gap-2 border-b border-gray-100 pb-4 overflow-x-auto no-scrollbar" role="tablist" aria-label="Product categories">
          {CATEGORIES.map(c => (
            <button
              key={c}
              role="tab"
              aria-selected={activeCategory === c}
              onClick={() => handleSingleFilter('category', c)}
              onMouseEnter={() => prefetchFilterMeta(CATEGORY_MAP[c] || null)}
              className={`whitespace-nowrap px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                activeCategory === c ? 'bg-[#C2185B] text-white' : 'bg-transparent text-gray-600 hover:text-[#C2185B]'
              }`}
            >
              {c}
            </button>
          ))}
          <span className="ml-auto text-xs text-gray-400 hidden sm:block shrink-0" aria-live="polite">
            ({isLoading ? '…' : total} items)
          </span>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <div className="flex flex-col lg:flex-row gap-6">

          <aside className="hidden lg:block w-56 xl:w-64 shrink-0" aria-label="Product filters">
            <div className="sticky top-[116px] max-h-[calc(100vh-116px)] overflow-y-auto [&::-webkit-scrollbar]:hidden pr-1">
              <FilterPanel {...filterPanelProps} />
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            {/* Mobile filter/sort bar */}
            <div className="flex lg:hidden items-center gap-2 mb-4">
              <button
                onClick={() => setIsMobileFilterOpen(true)}
                aria-label={`Open filters${activeFilterCount > 0 ? `, ${activeFilterCount} active` : ''}`}
                className="flex items-center gap-1.5 bg-white border border-gray-200 text-gray-700 px-3.5 py-2 rounded-full text-sm font-medium shadow-sm"
              >
                <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h18M6 8h12M9 12h6"/>
                </svg>
                Filter
                {activeFilterCount > 0 && (
                  <span className="bg-[#C2185B] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{activeFilterCount}</span>
                )}
              </button>
              <button
                onClick={() => setIsMobileSortOpen(true)}
                aria-label={`Sort by: ${activeSort}`}
                className="flex items-center gap-1.5 bg-white border border-gray-200 text-gray-700 px-3.5 py-2 rounded-full text-sm font-medium shadow-sm"
              >
                <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"/>
                </svg>
                {activeSort}
              </button>
              <p className="ml-auto text-xs text-gray-400 whitespace-nowrap" aria-live="polite">{isLoading ? '…' : total} items</p>
            </div>

            {/* Desktop toolbar */}
            <div className="hidden lg:flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500" aria-live="polite">
                {isLoading ? 'Loading…' : `${total} products found`}
              </p>
              <div className="flex items-center gap-3">
                <label htmlFor="sort-select" className="sr-only">Sort products</label>
                <select
                  id="sort-select"
                  value={activeSort}
                  onChange={e => handleSingleFilter('sort', e.target.value)}
                  className="appearance-none border border-gray-200 rounded-full px-4 py-1.5 text-xs text-gray-600 bg-white focus:outline-none cursor-pointer"
                >
                  {SORT_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden" role="group" aria-label="View mode">
                  {['grid','list'].map(mode => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      aria-label={`${mode} view`}
                      aria-pressed={viewMode === mode}
                      className={`p-1.5 transition-colors ${viewMode === mode ? 'bg-[#C2185B] text-white' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      {mode === 'grid' ? (
                        <svg aria-hidden="true" className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M1 2.5A1.5 1.5 0 012.5 1h3A1.5 1.5 0 017 2.5v3A1.5 1.5 0 015.5 7h-3A1.5 1.5 0 011 5.5v-3zm8 0A1.5 1.5 0 0110.5 1h3A1.5 1.5 0 0115 2.5v3A1.5 1.5 0 0113.5 7h-3A1.5 1.5 0 019 5.5v-3zm-8 8A1.5 1.5 0 012.5 9h3A1.5 1.5 0 017 10.5v3A1.5 1.5 0 015.5 15h-3A1.5 1.5 0 011 13.5v-3zm8 0A1.5 1.5 0 0110.5 9h3a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 13.5v-3z"/>
                        </svg>
                      ) : (
                        <svg aria-hidden="true" className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                          <path fillRule="evenodd" d="M2.5 12a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5zm0-4a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5zm0-4a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5z"/>
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active filter chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4" role="list" aria-label="Active filters">
                {activeChips.map(chip => (
                  <div key={chip.key} role="listitem">
                    <ActiveChip label={chip.label} onRemove={() => handleChipRemove(chip)} />
                  </div>
                ))}
                {activeChips.length > 1 && (
                  <button onClick={handleResetAll} className="text-xs text-gray-400 hover:text-[#C2185B] font-medium px-2 py-1">
                    Clear all
                  </button>
                )}
              </div>
            )}

            {/* Error */}
            {isError && !isLoading && (
              <div className="text-center py-16" role="alert">
                <p className="text-4xl mb-3" aria-hidden="true">⚠️</p>
                <p className="text-gray-600 font-medium">Failed to load products. Please try again.</p>
                <button onClick={() => window.location.reload()} className="mt-4 text-[#C2185B] text-sm font-medium hover:underline">Retry</button>
              </div>
            )}

            {/* Skeleton */}
            {isLoading && !isError && (
              <div
                aria-label="Loading products"
                aria-busy="true"
                className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4' : 'flex flex-col gap-3'}
              >
                {Array.from({ length: 20 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            )}

            {/* Products */}
            {!isLoading && !isError && (
              <>
                {products.length > 0 ? (
                  <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4' : 'flex flex-col gap-3'}>
                    {products.map((p, index) =>
                      viewMode === 'grid'
                        ? <GridCard key={p.id ?? p.slug} p={p} index={index} />
                        : <ListCard key={p.id ?? p.slug} p={p} />
                    )}
                  </div>
                ) : (
                  <div className="text-center py-16 sm:py-20">
                    <p className="text-4xl sm:text-5xl mb-4" aria-hidden="true">🔍</p>
                    <p className="font-semibold text-gray-600 text-base sm:text-lg">No products found</p>
                    <p className="text-sm text-gray-400 mt-1">Try adjusting your filters</p>
                    <button onClick={handleResetAll} className="mt-4 text-[#C2185B] text-sm font-medium hover:underline">Reset all filters</button>
                  </div>
                )}

                {hasNextPage && (
                  <div className="flex justify-center mt-8 sm:mt-10">
                    <button
                      onClick={() => fetchNextPage()}
                      disabled={isFetchingNextPage}
                      className="border border-gray-300 text-gray-600 px-8 sm:px-10 py-2.5 rounded-full text-sm font-medium hover:border-[#C2185B] hover:text-[#C2185B] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isFetchingNextPage ? (
                        <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Loading…</>
                      ) : `Load More (${products.length} of ${total})`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}