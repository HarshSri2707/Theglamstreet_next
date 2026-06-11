'use client';

// src/components/Navbar.jsx
import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { blogData } from '../data/Blogs';
import { brandsData } from '../data/brandsData';
import logo from '../assets/logo.png';
import { useNavbarFilters, useNavbarSearch } from '../service/navbarFilterService';

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Home',     path: '/' },
  { label: 'Shop',     path: '/shop' },
  { label: 'About us', path: '/about' },
  { label: 'Blogs',    path: '/blogs' },
];

const ALPHABET = '#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const MAKEUP_GROUPS = ['Makeup Essential', 'Lipstick', 'Eyes', 'Makeup Remover', 'Nails'];
const SEARCH_DEBOUNCE_MS = 350;
const BRAND_TABS = [
  { key: 'newBrands',      label: 'New Brands' },
  { key: 'topBrands',      label: 'Top Brands' },
  { key: 'featuredBrands', label: 'Featured' },
];

const CATEGORY_BAR_ITEMS = [
  { key: 'brand',       label: 'Brand' },
  { key: 'makeup',      label: 'Makeup' },
  { key: 'skinCare',    label: 'Skin Care' },
  { key: 'skinType',    label: 'Skin Type' },
  { key: 'hairType',    label: 'Hair Type' },
  { key: 'hairCare',    label: 'Hair Care' },
  { key: 'fragrance',   label: 'Fragrance' },
  { key: 'wellness',    label: 'Wellness' },
  { key: 'accessories', label: 'Accessories' },
  { key: 'electronics', label: 'Electronics' },
];

// ─────────────────────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────────────────────
const formatLabel = (str = '') =>
  str
    .replace(/[_-]/g, ' ')      // _ aur - ko space se replace karo
    .replace(/\s+/g, ' ')       // extra spaces hatao
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const searchBlogs = (query) => {
  const q = query.toLowerCase();
  return blogData
    .filter((b) =>
      b.heading.toLowerCase().includes(q) ||
      b.excerpt?.toLowerCase().includes(q) ||
      b.category?.toLowerCase().includes(q) ||
      b.tags?.some((t) => t.toLowerCase().includes(q))
    )
    .slice(0, 2)
    .map((b) => ({
      id: `blog-${b.id}`,
      name: b.heading,
      brand: 'Blog',
      category: b.category,
      type: 'Article',
      price: null,
      images: [b.image],
      resultType: 'blog',
      slug: b.slug,
      excerpt: b.excerpt,
    }));
};

// Check if point (x,y) is inside a DOMRect with optional padding
const isInsideRect = (x, y, rect, padding = 0) =>
  rect &&
  x >= rect.left - padding &&
  x <= rect.right + padding &&
  y >= rect.top - padding &&
  y <= rect.bottom + padding;

// ─────────────────────────────────────────────────────────────
// SHARED STYLES
// ─────────────────────────────────────────────────────────────
// Note: no 'absolute'/'top-full' here — the wrapper W in renderDropdown handles positioning.
const DROPDOWN_BASE =
  'bg-white shadow-2xl border border-pink-100 rounded-b-2xl overflow-hidden';

const BTN_ROW =
  'w-full text-left px-4 py-2.5 text-sm text-gray-600 hover:bg-pink-50 hover:text-[#c2185b] transition-colors';

// ─────────────────────────────────────────────────────────────
// DROPDOWN COMPONENTS
// ─────────────────────────────────────────────────────────────
function GenericDropdown({ title, categories, onCategoryClick, width = '220px', loading }) {
  return (
    <div className={DROPDOWN_BASE} style={{ width, minWidth: 200, marginTop: 0 }}>
      <div className="py-2">
        <div className="px-4 py-2 border-b border-pink-100">
          <h3 className="text-sm font-bold text-gray-800">{title}</h3>
        </div>
        <div className="max-h-[400px] overflow-y-auto">
          {loading ? (
            <p className="px-4 py-6 text-center text-xs text-gray-400">Loading…</p>
          ) : categories.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-gray-400">No items found</p>
          ) : (
            categories.map((cat, i) => (
              <button
                key={i}
                onClick={() => onCategoryClick(cat)}
                className={`${BTN_ROW} flex items-center justify-between group`}
              >
               <span>{formatLabel(cat)}</span>
                <svg
                  className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#c2185b] transition-colors"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function OptionsDropdown({ options, loading, onSelect }) {
  return (
    <div className={`${DROPDOWN_BASE} py-2 min-w-48`} style={{ marginTop: 0 }}>
      {loading ? (
        <p className="px-4 py-4 text-center text-xs text-gray-400">Loading…</p>
      ) : (
        ['All', ...options].map((opt) => (
          <button key={opt} onClick={() => onSelect(opt)} className={BTN_ROW}>
            {formatLabel(opt)}
          </button>
        ))
      )}
    </div>
  );
}

function MakeupDropdown({ categoryTypes, onCategoryClick, loading }) {
  const perGroup = Math.ceil(categoryTypes.length / MAKEUP_GROUPS.length);
  const grouped = MAKEUP_GROUPS.map((group, i) => ({
    group,
    items: categoryTypes.slice(i * perGroup, (i + 1) * perGroup),
  }));

  return (
    <div className={DROPDOWN_BASE} style={{ width: 750, marginTop: 0 }}>
      {loading ? (
        <p className="px-6 py-8 text-center text-sm text-gray-400">Loading…</p>
      ) : (
        <div className="grid grid-cols-5 gap-6 p-6">
          {grouped.map(({ group, items }) => (
            <div key={group}>
              <h3 className="text-sm font-bold text-gray-800 mb-3 border-b border-pink-100 pb-2">
                {group}
              </h3>
              <ul className="space-y-2">
                {items.map((cat, i) => (
                  <li key={i}>
                    <button
                      onClick={() => onCategoryClick(cat)}
                      className="text-sm text-gray-600 hover:text-[#c2185b] cursor-pointer transition-colors text-left"
                    >
                     {formatLabel(cat)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function BrandPanel({
  brandTab, setBrandTab,
  brandSearch, setBrandSearch,
  brandAlphaFilter, setBrandAlphaFilter,
  filteredAllBrands, featuredBrands,
  loading, onBrandClick,
}) {
  const hasActive = brandSearch !== '' || brandAlphaFilter !== '';

  const getTabItems = () => {
    if (brandTab === 'featuredBrands') return featuredBrands.map((name, i) => ({ id: i, name }));
    return brandsData[brandTab] ?? [];
  };

  return (
    <div className={DROPDOWN_BASE} style={{ width: 900, minHeight: 380, marginTop: 0 }}>
      <div className="flex h-full">
        {/* Left */}
        <div className="w-56 border-r border-pink-50 flex flex-col shrink-0">
          <div className="p-3 border-b border-pink-50">
            <div className="relative">
              <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text" value={brandSearch}
                onChange={(e) => { setBrandSearch(e.target.value); setBrandAlphaFilter(''); }}
                placeholder="Search Brands"
                className="w-full pl-8 pr-8 py-1.5 text-sm rounded-full border border-pink-200
                           focus:outline-none focus:border-[#c2185b] focus:ring-2 focus:ring-[#c2185b]/10"
              />
              {brandSearch && (
                <button onClick={() => setBrandSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center
                             justify-center rounded-full bg-gray-300 hover:bg-pink-400 text-white
                             text-[8px] font-bold transition-colors">✕</button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-0.5 p-2 border-b border-pink-50">
            {ALPHABET.map((letter) => (
              <button key={letter}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { setBrandAlphaFilter((p) => (p === letter ? '' : letter)); setBrandSearch(''); }}
                className={`w-6 h-6 text-[11px] font-semibold rounded transition-colors ${
                  brandAlphaFilter === letter
                    ? 'bg-[#c2185b] text-white'
                    : 'text-gray-500 hover:text-[#c2185b] hover:bg-pink-50'
                }`}>
                {letter}
              </button>
            ))}
          </div>

          {hasActive && (
            <div className="px-3 py-2 border-b border-pink-50 bg-pink-50/30">
              <button onClick={() => { setBrandSearch(''); setBrandAlphaFilter(''); }}
                className="w-full flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-semibold
                           text-[#c2185b] bg-white rounded-lg border border-pink-200
                           hover:bg-pink-50 hover:border-[#c2185b] transition-all">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Clear Filters
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto py-1" style={{ maxHeight: 240 }}>
            {loading ? (
              <p className="text-center py-8 text-xs text-gray-400">Loading brands…</p>
            ) : filteredAllBrands.length === 0 ? (
              <p className="text-center py-8 text-xs text-gray-400">No brands found</p>
            ) : (
              filteredAllBrands.map((brand, i) => (
                <button key={i} onClick={() => onBrandClick(brand)}
                  className="w-full text-left px-4 py-1.5 text-sm text-gray-700
                             hover:bg-pink-50 hover:text-[#c2185b] transition-colors">
                  {brand}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right */}
        <div className="flex-1 flex flex-col p-4 min-w-0">
          <div className="flex gap-2 mb-4 flex-wrap">
            {BRAND_TABS.map((tab) => (
              <button key={tab.key} onClick={() => setBrandTab(tab.key)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
                  brandTab === tab.key
                    ? 'bg-[#c2185b] text-white border-[#c2185b]'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-[#c2185b] hover:text-[#c2185b]'
                }`}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="grid gap-3 overflow-y-auto"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', maxHeight: 300 }}>
            {loading && brandTab === 'featuredBrands' ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-12 rounded-xl bg-gray-100 animate-pulse" />
              ))
            ) : getTabItems().length === 0 ? (
              <p className="text-xs text-gray-400 col-span-full py-4">No brands found</p>
            ) : (
              getTabItems().map((brand) => (
                <button key={brand.id ?? brand.name} onClick={() => onBrandClick(brand.name)}
                  className="flex items-center justify-center bg-white border border-gray-100
                             rounded-xl p-3 hover:border-[#c2185b] hover:shadow-md transition-all group">
                  <span className="text-sm font-medium text-gray-700 group-hover:text-[#c2185b]
                                   transition-colors text-center">{brand.name}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SEARCH COMPONENTS
// ─────────────────────────────────────────────────────────────
function SearchResultItem({ result, onSelect }) {
  const image = Array.isArray(result.images) ? result.images[0] : result.images;
  const isProduct = result.resultType === 'product';
  const subtitle = isProduct
    ? [result.brand, result.categoryType || result.category].filter(Boolean).join(' · ')
    : result.excerpt?.substring(0, 55) + '…';

  return (
    <button
      onMouseDown={(e) => { e.preventDefault(); onSelect(result); }}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-pink-50 transition-colors
                 text-left group border-b border-pink-50/70 last:border-0"
    >
      <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-pink-50 border border-pink-100">
        {image ? (
          <img src={image} alt={result.name} className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-lg">
            {isProduct ? '🧴' : '📝'}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-[#c2185b] transition-colors">
            {result.name ?? result.title}
          </p>
          {!isProduct && (
            <span className="shrink-0 text-[9px] bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded-full font-medium">
              Blog
            </span>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-0.5 truncate">{subtitle}</p>
        {isProduct && result.concerns?.length > 0 && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {result.concerns.slice(0, 2).map((c) => (
              <span key={c} className="text-[9px] bg-pink-50 text-pink-500 px-1.5 py-0.5 rounded-full">{c}</span>
            ))}
          </div>
        )}
      </div>
      {isProduct && (result.currentPrice ?? result.price) && (
        <p className="shrink-0 text-sm font-bold text-[#c2185b]">₹{result.currentPrice ?? result.price}</p>
      )}
      <svg className="w-4 h-4 text-gray-300 group-hover:text-[#c2185b] shrink-0 transition-colors"
        fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
}

function SearchDropdown({ open, isLoading, isFetching, results, query, onSelect, onViewAll }) {
  if (!open) return null;
  const showSkeleton = (isLoading || isFetching) && results.length === 0;

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl
                    border border-pink-100 z-[999] overflow-hidden">
      {showSkeleton && (
        <div className="divide-y divide-pink-50/70">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3 animate-pulse">
              <div className="w-11 h-11 rounded-xl bg-gray-100 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-gray-100 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}
      {!showSkeleton && results.length > 0 && (
        <>
          <div className="px-4 py-2 border-b border-pink-50">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">
              {results.length} result{results.length !== 1 ? 's' : ''} for &quot;{query}&quot;
            </span>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {results.map((r) => (
              <SearchResultItem key={r.slug ?? r.id} result={r} onSelect={onSelect} />
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-pink-50">
            <button onMouseDown={onViewAll}
              className="text-xs text-[#c2185b] font-semibold hover:underline flex items-center gap-1">
              View all results for &quot;{query}&quot;
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </>
      )}
      {!showSkeleton && results.length === 0 && query.trim().length >= 2 && (
        <div className="px-4 py-8 text-center">
          <p className="text-2xl mb-2">🔍</p>
          <p className="text-sm font-semibold text-gray-600">No results found</p>
          <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MOBILE ACCORDION
// ─────────────────────────────────────────────────────────────
function MobileAccordion({ label, isOpen, onToggle, children }) {
  return (
    <div className="border-b border-pink-100 pb-3">
      <button onClick={onToggle}
        className="w-full flex items-center justify-between py-3 text-base font-medium text-gray-700">
        <span>{label}</span>
        <svg className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && <div className="mt-1">{children}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN NAVBAR
// ─────────────────────────────────────────────────────────────
export default function Navbar() {
  const {
    isLoading: filtersLoading,
    allBrands, featuredBrands,
    skinTypes, hairTypes,
    makeupCategoryTypes, skinCareCategoryTypes,
    hairCareCategoryTypes, fragranceCategoryTypes,
    wellnessCategoryTypes, accessoriesCategoryTypes,
    electronicsCategoryTypes,
  } = useNavbarFilters();

  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  // ── Search ───────────────────────────────────────────────────
  const [query, setQuery]                   = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [dropdownOpen, setDropdownOpen]     = useState(false);
  const debounceRef      = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef  = useRef(null);

  const { data: productResults = [], isLoading: searchIsLoading, isFetching: searchIsFetching } =
    useNavbarSearch(debouncedQuery);

  const combinedResults =
    debouncedQuery.trim().length >= 2
      ? [...productResults.slice(0, 5), ...searchBlogs(debouncedQuery).slice(0, 2)]
      : [];

  // ── UI state ─────────────────────────────────────────────────
  const [menuOpen, setMenuOpen]               = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen]           = useState({});

  // ── Hover panel — pointer-position based (no timer races) ────
  //
  // HOW IT WORKS (Nykaa / Amazon style):
  // We track actual pointer X/Y on every mousemove instead of relying on
  // mouseenter/mouseleave events (which misfire during fast diagonal moves).
  //
  // Logic on each mousemove:
  //   1. Cursor inside trigger bounding box?  → keep open
  //   2. Cursor inside dropdown bounding box? → keep open
  //   3. Neither AND cursor has been inside dropdown at least once?
  //      → start a short grace timer before closing (lets user click items)
  //   4. Never entered dropdown + cursor left trigger → close immediately
  //
  // "cursorEnteredDropdown" flag is the key addition:
  //   Once the cursor enters the dropdown, we never close immediately —
  //   we always give a grace period so the user can move to and click items.
  //
  const [openPanel, setOpenPanel]    = useState(null);
  const openPanelRef                 = useRef(null);  // mirrors state for callbacks
  const triggerRefsMap               = useRef({});    // key → trigger wrapper DOM node
  const dropdownRefsMap              = useRef({});    // key → actual dropdown panel DOM node
  const mouseMoveListenerRef         = useRef(null);  // cleanup handle
  const cursorEnteredDropdownRef     = useRef(false); // did cursor enter the dropdown panel?
  const gracefulCloseTimerRef        = useRef(null);  // short delay before closing
  const GRACE_MS                     = 120;           // ms to wait before closing after cursor leaves

  const cancelGrace = useCallback(() => {
    clearTimeout(gracefulCloseTimerRef.current);
    gracefulCloseTimerRef.current = null;
  }, []);



  const stopTracking = useCallback(() => {
    cancelGrace();
    cursorEnteredDropdownRef.current = false;
    if (mouseMoveListenerRef.current) {
      document.removeEventListener('mousemove', mouseMoveListenerRef.current);
      mouseMoveListenerRef.current = null;
    }
  }, []);

    // Register/unregister the global mousemove listener
  const startTracking = useCallback(() => {
    if (mouseMoveListenerRef.current) return; // already listening

    const onMouseMove = (e) => {
      const key = openPanelRef.current;
      if (!key) return;

      const triggerEl  = triggerRefsMap.current[key];
      const dropdownEl = dropdownRefsMap.current[key];

      const triggerRect  = triggerEl?.getBoundingClientRect();
      const dropdownRect = dropdownEl?.getBoundingClientRect();

      const { clientX: x, clientY: y } = e;

      // 6px padding: absorbs sub-pixel rendering gaps + border widths
      const inTrigger  = isInsideRect(x, y, triggerRect, 6);
      const inDropdown = isInsideRect(x, y, dropdownRect, 6);

      if (inDropdown) {
        // Cursor is inside dropdown — mark it and cancel any pending close
        cursorEnteredDropdownRef.current = true;
        cancelGrace();
        return;
      }

      if (inTrigger) {
        // Cursor back on trigger — cancel any pending close
        cancelGrace();
        return;
      }

      // Cursor is outside both
      if (gracefulCloseTimerRef.current) return; // already counting down

      if (cursorEnteredDropdownRef.current) {
        // Cursor WAS inside dropdown — give a grace period before closing
        // so a slow click doesn't disappear the panel mid-motion
        gracefulCloseTimerRef.current = setTimeout(() => {
          openPanelRef.current = null;
          cursorEnteredDropdownRef.current = false;
          setOpenPanel(null);
          stopTracking();
        }, GRACE_MS);
      } else {
        // Cursor never entered dropdown (just hovered trigger and left)
        openPanelRef.current = null;
        cursorEnteredDropdownRef.current = false;
        setOpenPanel(null);
        stopTracking();
      }
    };

    mouseMoveListenerRef.current = onMouseMove;
    document.addEventListener('mousemove', onMouseMove, { passive: true });
  }, [cancelGrace]);

  const openPanelFor = useCallback((key) => {
    openPanelRef.current = key;
    setOpenPanel(key);
    startTracking();
  }, [startTracking]);



  // Cleanup on unmount
  useEffect(() => () => stopTracking(), [stopTracking]);

  // Close panel on route change
  useEffect(() => {
    openPanelRef.current = null;
    setOpenPanel(null);
    stopTracking();
  }, [pathname, stopTracking]);

  // ── Brand panel state ─────────────────────────────────────────
  const [brandTab, setBrandTab]               = useState('newBrands');
  const [brandSearch, setBrandSearch]         = useState('');
  const [brandAlphaFilter, setBrandAlphaFilter] = useState('');

  const filteredAllBrands = allBrands.filter((b) => {
    if (!brandSearch && !brandAlphaFilter) return true;
    if (brandSearch) return b.toLowerCase().includes(brandSearch.toLowerCase());
    if (brandAlphaFilter === '#') return /^[^A-Za-z]/.test(b);
    return b.toUpperCase().startsWith(brandAlphaFilter);
  });

  // ── Close search dropdown on outside click ────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (
        desktopSearchRef.current?.contains(e.target) ||
        mobileSearchRef.current?.contains(e.target)
      ) return;
      setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Handlers ──────────────────────────────────────────────────
  const handleQueryChange = useCallback((value) => {
    setQuery(value);
    clearTimeout(debounceRef.current);
    if (value.trim().length < 2) {
      setDebouncedQuery('');
      setDropdownOpen(false);
      return;
    }
    setDropdownOpen(true);
    debounceRef.current = setTimeout(() => setDebouncedQuery(value.trim()), SEARCH_DEBOUNCE_MS);
  }, []);

  const closeAll = useCallback(() => {
    setMenuOpen(false);
    openPanelRef.current = null;
    setOpenPanel(null);
    stopTracking();
    setMobileSearchOpen(false);
  }, [stopTracking]);

  const handleBrandClick = useCallback((name) => {
    router.push(`/shop?brands=${encodeURIComponent(name)}`);
    closeAll();
    setMobileOpen({});
  }, [router, closeAll]);

  const handleCategoryTypeClick = useCallback((category, subcategory) => {
    router.push(`/shop?category=${encodeURIComponent(category)}&subcategory=${encodeURIComponent(subcategory)}`);
    closeAll();
    setMobileOpen({});
  }, [router, closeAll]);

const handleTypeFilter = useCallback((filterKey, value) => {
  // Existing params preserve karo, sirf relevant key update karo
  const sp = new URLSearchParams(searchParams.toString());
  const paramKey = filterKey === 'skinType' ? 'skinTypes' : 'hairTypes';
  
  if (value !== 'All') {
    sp.set(paramKey, value);
  } else {
    sp.delete(paramKey); // ← sirf yeh wala delete karo
  }
  
  router.push(`/shop${sp.toString() ? '?' + sp.toString() : ''}`);
  closeAll();
  setMobileOpen({});
}, [router, closeAll, searchParams]);

  const handleOffersClick = useCallback(() => {
    router.push('/offers');
    closeAll();
  }, [router, closeAll]);

  const handleNewArrivalsClick = useCallback(() => {
    router.push('/newarrival');
    closeAll();
  }, [router, closeAll]);

  const handleSearchSelect = useCallback((result) => {
    setQuery('');
    setDebouncedQuery('');
    setDropdownOpen(false);
    setMobileSearchOpen(false);
    router.push(result.resultType === 'product' ? `/product/${result.slug}` : `/blog/${result.slug}`);
  }, [router.push]);

  const handleSearchViewAll = useCallback(() => {
    router.push(`/shop?search=${encodeURIComponent(debouncedQuery)}`);
    setDropdownOpen(false);
    setQuery('');
    setDebouncedQuery('');
  }, [router, debouncedQuery]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && combinedResults.length > 0) handleSearchSelect(combinedResults[0]);
    if (e.key === 'Escape') { setDropdownOpen(false); setQuery(''); setDebouncedQuery(''); }
  };

  const handleClear = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setQuery('');
    setDebouncedQuery('');
    setDropdownOpen(false);
  };

  const toggleMobile = (key) => setMobileOpen((p) => ({ ...p, [key]: !p[key] }));

  // ── Shared search input props ─────────────────────────────────
  const searchInputProps = {
    type: 'text',
    value: query,
    onChange: (e) => handleQueryChange(e.target.value),
    onKeyDown: handleKeyDown,
    onFocus: () => { if (debouncedQuery.length >= 2) setDropdownOpen(true); },
    placeholder: 'Search products, brands, ingredients…',
    autoComplete: 'off',
    className: `w-full pl-10 pr-8 py-2.5 rounded-full border border-pink-200 text-sm
                placeholder:text-gray-400 bg-white transition-all hover:border-pink-300
                focus:outline-none focus:border-[#c2185b] focus:ring-2 focus:ring-[#c2185b]/10`,
  };

  // ── Sub-components ────────────────────────────────────────────
  const CatBarBtn = ({ label, panelKey }) => (
    <button className={`text-sm font-medium whitespace-nowrap flex items-center gap-1 transition-colors py-3 ${
      openPanel === panelKey ? 'text-[#c2185b]' : 'text-gray-700 hover:text-[#c2185b]'
    }`}>
      {label}
      <svg className={`w-4 h-4 transition-transform duration-200 ${openPanel === panelKey ? 'rotate-180' : ''}`}
        fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );

  const SearchIcon = () => (
    <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );

  const ClearBtn = () => (
    <button type="button" onMouseDown={handleClear}
      className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center
                 justify-center rounded-full bg-gray-200 hover:bg-pink-200 text-gray-600
                 text-[10px] font-bold transition-colors">✕</button>
  );

  // ── Mobile category grid ──────────────────────────────────────
  const MobileCatGrid = ({ items, cols = 2 }) => (
    <div className={`grid grid-cols-${cols} gap-1.5`}>
      {items.map((item, i) => (
        <button key={i} onClick={item.onClick}
          className="text-left px-3 py-2 text-sm text-gray-600 hover:bg-pink-50
                     hover:text-[#c2185b] rounded-lg transition-colors">
         {formatLabel(item.label)}
        </button>
      ))}
    </div>
  );

  const mobileCats = [
    { label: 'Makeup',   key: 'makeup',      items: makeupCategoryTypes.map((c) => ({ label: c, onClick: () => handleCategoryTypeClick('Makeup', c) })) },
    { label: 'Skin Care',key: 'skinCare',     items: skinCareCategoryTypes.map((c) => ({ label: c, onClick: () => handleCategoryTypeClick('Skin Care', c) })) },
    { label: 'Skin Type',key: 'skinType',     items: ['All', ...skinTypes].map((v) => ({ label: v, onClick: () => handleTypeFilter('skinType', v) })) },
    { label: 'Hair Type',key: 'hairType',     items: ['All', ...hairTypes].map((v) => ({ label: v, onClick: () => handleTypeFilter('hairType', v) })) },
    { label: 'Hair Care',key: 'hairCare',     items: hairCareCategoryTypes.map((c) => ({ label: c, onClick: () => handleCategoryTypeClick('Hair Care', c) })) },
    { label: 'Fragrance',key: 'fragrance',    items: fragranceCategoryTypes.map((c) => ({ label: c, onClick: () => handleCategoryTypeClick('Fragrance', c) })) },
    { label: 'Wellness', key: 'wellness',     items: wellnessCategoryTypes.map((c) => ({ label: c, onClick: () => handleCategoryTypeClick('Wellness', c) })) },
    { label: 'Accessories', key: 'accessories', items: accessoriesCategoryTypes.map((c) => ({ label: c, onClick: () => handleCategoryTypeClick('Accessories', c) })) },
    { label: 'Electronics / Beauty Tools', key: 'electronics', items: electronicsCategoryTypes.map((c) => ({ label: c, onClick: () => handleCategoryTypeClick('Electronics', c) })) },
  ];

  // ── Dropdown renderer ─────────────────────────────────────────
  // The global mousemove tracker measures the dropdown's bounding box via
  // dropdownRefsMap. We wrap each panel in a single <div> whose ref we store.
  // The wrapper is styled to match the panel's position exactly so
  // getBoundingClientRect() returns the true visible area.
  const renderDropdown = (key) => {
    // setRef stores the wrapper element. The wrapper is sized to exactly cover
    // the dropdown panel so getBoundingClientRect() returns the visible area.
    // It is position:absolute so it doesn't push layout, and its size is
    // driven by the child panel (display:inline-block shrink-wraps the child).
    const setRef = (el) => { dropdownRefsMap.current[key] = el; };
    const W = ({ children }) => (
      <div ref={setRef} style={{ position: 'absolute', top: '100%', left: 0, display: 'inline-block', zIndex: 997 }}>
        {children}
      </div>
    );

    switch (key) {
      case 'brand':
        return (
          <W>
            <BrandPanel
              brandTab={brandTab} setBrandTab={setBrandTab}
              brandSearch={brandSearch} setBrandSearch={setBrandSearch}
              brandAlphaFilter={brandAlphaFilter} setBrandAlphaFilter={setBrandAlphaFilter}
              filteredAllBrands={filteredAllBrands} featuredBrands={featuredBrands}
              loading={filtersLoading} onBrandClick={handleBrandClick}
            />
          </W>
        );
      case 'makeup':
        return (
          <W>
            <MakeupDropdown
              categoryTypes={makeupCategoryTypes} loading={filtersLoading}
              onCategoryClick={(cat) => handleCategoryTypeClick('Makeup', cat)}
            />
          </W>
        );
      case 'skinCare':
        return (
          <W>
            <GenericDropdown title="Skin Care" width="280px"
              categories={skinCareCategoryTypes} loading={filtersLoading}
              onCategoryClick={(cat) => handleCategoryTypeClick('Skin Care', cat)}
            />
          </W>
        );
      case 'skinType':
        return (
          <W>
            <OptionsDropdown options={skinTypes} loading={filtersLoading}
              onSelect={(val) => handleTypeFilter('skinType', val)}
            />
          </W>
        );
      case 'hairType':
        return (
          <W>
            <OptionsDropdown options={hairTypes} loading={filtersLoading}
              onSelect={(val) => handleTypeFilter('hairType', val)}
            />
          </W>
        );
      case 'hairCare':
        return (
          <W>
            <GenericDropdown title="Hair Care" width="280px"
              categories={hairCareCategoryTypes} loading={filtersLoading}
              onCategoryClick={(cat) => handleCategoryTypeClick('Hair Care', cat)}
            />
          </W>
        );
      case 'fragrance':
        return (
          <W>
            <GenericDropdown title="Fragrance"
              categories={fragranceCategoryTypes} loading={filtersLoading}
              onCategoryClick={(cat) => handleCategoryTypeClick('Fragrance', cat)}
            />
          </W>
        );
      case 'wellness':
        return (
          <W>
            <GenericDropdown title="Wellness"
              categories={wellnessCategoryTypes} loading={filtersLoading}
              onCategoryClick={(cat) => handleCategoryTypeClick('Wellness', cat)}
            />
          </W>
        );
      case 'accessories':
        return (
          <W>
            <GenericDropdown title="Accessories" width="250px"
              categories={accessoriesCategoryTypes} loading={filtersLoading}
              onCategoryClick={(cat) => handleCategoryTypeClick('Accessories', cat)}
            />
          </W>
        );
      case 'electronics':
        return (
          <W>
            <GenericDropdown title="Electronics" width="250px"
              categories={electronicsCategoryTypes} loading={filtersLoading}
              onCategoryClick={(cat) => handleCategoryTypeClick('Electronics', cat)}
            />
          </W>
        );
      default:
        return null;
    }
  };

  // ─────────────────────────────────────────────────────────────
  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm ">
      <div className="max-w-7xl mx-auto px-3 md:px-4">

        {/* ── TOP BAR ─────────────────────────────────────── */}
        <div className="flex items-center justify-between h-16 gap-3">
          <Link href="/" className="shrink-0" onClick={closeAll}>
            <img src={logo.src ?? logo} alt="Glamstreet Logo" className="w-auto h-10 md:h-12" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center justify-center gap-6 xl:gap-7 flex-1 mx-2">
            {NAV_ITEMS.map((item) => (
              <Link key={item.path} href={item.path} onClick={closeAll}
                className={`text-base xl:text-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  pathname === item.path ? 'text-[#c2185b]' : 'text-gray-700 hover:text-[#c2185b]'
                }`}>{item.label}</Link>
            ))}
          </nav>

          {/* Tablet nav */}
          <nav className="hidden md:flex lg:hidden items-center gap-4 flex-1 mx-2">
            {NAV_ITEMS.map((item) => (
              <Link key={item.path} href={item.path} onClick={closeAll}
                className={`text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  pathname === item.path ? 'text-[#c2185b]' : 'text-gray-700 hover:text-[#c2185b]'
                }`}>{item.label}</Link>
            ))}
          </nav>

          {/* Desktop/tablet search */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <div className="relative w-52 lg:w-72 xl:w-96" ref={desktopSearchRef}>
              <SearchIcon />
              <input {...searchInputProps} />
              {(query || searchIsLoading || searchIsFetching) && <ClearBtn />}
              <SearchDropdown
                open={dropdownOpen} isLoading={searchIsLoading} isFetching={searchIsFetching}
                results={combinedResults} query={debouncedQuery}
                onSelect={handleSearchSelect} onViewAll={handleSearchViewAll}
              />
            </div>
          </div>

          {/* Mobile icons */}
          <div className="flex items-center gap-2 md:hidden">
            <button onClick={() => setMobileSearchOpen((v) => !v)}
              className="p-2 text-gray-600 hover:text-[#c2185b] rounded-full hover:bg-pink-50 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            <button onClick={() => setMenuOpen((v) => !v)}
              className="p-2 text-gray-600 hover:text-[#c2185b] rounded-full hover:bg-pink-50 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile search bar */}
        {mobileSearchOpen && (
          <div className="md:hidden px-1 pb-3 border-t border-pink-50 pt-3">
            <div className="relative" ref={mobileSearchRef}>
              <SearchIcon />
              <input {...searchInputProps} autoFocus />
              {(query || searchIsLoading || searchIsFetching) && <ClearBtn />}
              <SearchDropdown
                open={dropdownOpen} isLoading={searchIsLoading} isFetching={searchIsFetching}
                results={combinedResults} query={debouncedQuery}
                onSelect={handleSearchSelect} onViewAll={handleSearchViewAll}
              />
            </div>
          </div>
        )}

        {/* ── DESKTOP CATEGORY BAR (lg+) ───────────────────── */}
        {/*
          HOVER FIX — POINTER POSITION TRACKING
          ───────────────────────────────────────
          Each trigger div registers itself in triggerRefsMap and calls
          openPanelFor(key) on mouseenter. No mouseleave handler needed here
          because the global mousemove listener (startTracking) continuously
          checks whether the cursor is still inside the trigger or dropdown
          bounding boxes, and closes only when it has truly left both.

          This eliminates the classic "fast diagonal cursor" flicker completely:
          • No close timers racing with enter events
          • No dependency on mouseleave event accuracy
          • Works even when cursor skips over the trigger-to-dropdown gap
        */}
        <div className="hidden lg:flex items-center cursor-pointer px-2 xl:px-4 gap-3 xl:gap-5
                        border-t border-pink-100 bg-white relative overflow-visible">
          {CATEGORY_BAR_ITEMS.map(({ key, label }) => (
            <div
              key={key}
              className="relative"
              ref={(el) => { triggerRefsMap.current[key] = el; }}
              onMouseEnter={() => openPanelFor(key)}
            >
              <CatBarBtn label={label} panelKey={key} />
              {openPanel === key && renderDropdown(key)}
            </div>
          ))}

          <button onClick={handleOffersClick}
            className="text-sm font-medium whitespace-nowrap transition-colors text-gray-700 hover:text-[#c2185b] py-3">
            Offers
          </button>
          <button onClick={handleNewArrivalsClick}
            className="text-sm font-medium whitespace-nowrap transition-colors text-gray-700 hover:text-[#c2185b] py-3">
            New Arrivals
          </button>
        </div>

        {/* ── TABLET CATEGORY BAR (md–lg) ─────────────────── */}
        <div className="hidden md:flex lg:hidden items-center border-t border-pink-100
                        overflow-x-auto no-scrollbar gap-1 py-0.5">
          {[
            { label: 'Brand',        onClick: () => setMenuOpen(true) },
            { label: 'Makeup',       onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('makeup'), 50); } },
            { label: 'Skin Care',    onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('skinCare'), 50); } },
            { label: 'Skin Type',    onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('skinType'), 50); } },
            { label: 'Hair Type',    onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('hairType'), 50); } },
            { label: 'Hair Care',    onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('hairCare'), 50); } },
            { label: 'Fragrance',    onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('fragrance'), 50); } },
            { label: 'Wellness',     onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('wellness'), 50); } },
            { label: 'Accessories',  onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('accessories'), 50); } },
            { label: 'Electronics',  onClick: () => { setMenuOpen(true); setTimeout(() => toggleMobile('electronics'), 50); } },
            { label: 'Offers',       onClick: handleOffersClick },
            { label: 'New Arrivals', onClick: handleNewArrivalsClick },
          ].map(({ label, onClick }) => (
            <button key={label} onClick={onClick}
              className="shrink-0 text-xs font-medium px-3 py-2 text-gray-600 hover:text-[#c2185b]
                         hover:bg-pink-50 rounded-full transition-colors whitespace-nowrap">
              {label}
            </button>
          ))}
        </div>

      </div>

      {/* ── MOBILE MENU (< md) ───────────────────────────── */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-pink-100 px-5 py-4 space-y-1
                        max-h-[80vh] overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <Link key={item.path} href={item.path} onClick={closeAll}
              className={`block py-3 text-base font-semibold border-b border-pink-100 ${
                pathname === item.path ? 'text-[#c2185b]' : 'text-gray-700'
              }`}>{item.label}</Link>
          ))}
          {mobileCats.map(({ label, key, items }) => (
            <MobileAccordion key={key} label={label} isOpen={!!mobileOpen[key]} onToggle={() => toggleMobile(key)}>
              {filtersLoading
                ? <p className="text-xs text-gray-400 py-3">Loading…</p>
                : <MobileCatGrid items={items} />}
            </MobileAccordion>
          ))}
          <div className="border-b border-pink-100">
            <button onClick={handleOffersClick}
              className="w-full text-left py-3 text-base font-medium text-gray-700 hover:text-[#c2185b] transition-colors">
              Offers
            </button>
          </div>
          <div className="border-b border-pink-100">
            <button onClick={handleNewArrivalsClick}
              className="w-full text-left py-3 text-base font-medium text-gray-700 hover:text-[#c2185b] transition-colors">
              New Arrivals
            </button>
          </div>
          <MobileAccordion label="Brands" isOpen={!!mobileOpen['brands']} onToggle={() => toggleMobile('brands')}>
            <div className="mt-1 max-h-52 overflow-y-auto">
              {filtersLoading
                ? <p className="text-xs text-gray-400 py-3">Loading brands…</p>
                : allBrands.length === 0
                  ? <p className="text-xs text-gray-400 py-3">No brands found</p>
                  : allBrands.map((brand, idx) => (
                      <button key={idx} onClick={() => handleBrandClick(brand)}
                        className="w-full text-left px-3 py-2 text-sm text-gray-600
                                   hover:bg-pink-50 hover:text-[#c2185b] rounded-lg transition-colors">
                    {formatLabel(brand)}
                      </button>
                    ))
              }
            </div>
          </MobileAccordion>
        </div>
      )}

      {/* ── TABLET MENU (md–lg) ──────────────────────────── */}
      {menuOpen && (
        <div className="hidden md:block lg:hidden bg-white border-t border-pink-100
                        px-6 py-4 max-h-[70vh] overflow-y-auto shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-gray-700">Categories</span>
            <button onClick={() => setMenuOpen(false)}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100
                         hover:bg-pink-100 text-gray-500 hover:text-[#c2185b] transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {mobileCats.map(({ label, key, items }) => (
            <MobileAccordion key={key} label={label} isOpen={!!mobileOpen[key]} onToggle={() => toggleMobile(key)}>
              {filtersLoading
                ? <p className="text-xs text-gray-400 py-3">Loading…</p>
                : <MobileCatGrid items={items} cols={3} />}
            </MobileAccordion>
          ))}
          <MobileAccordion label="Brands" isOpen={!!mobileOpen['brands']} onToggle={() => toggleMobile('brands')}>
            <div className="mt-1 max-h-52 overflow-y-auto">
              {filtersLoading
                ? <p className="text-xs text-gray-400 py-3">Loading…</p>
                : allBrands.map((brand, i) => (
                    <button key={i} onClick={() => handleBrandClick(brand)}
                      className="w-full text-left px-3 py-2 text-sm text-gray-600
                                 hover:bg-pink-50 hover:text-[#c2185b] rounded-lg transition-colors">
                      {brand}
                    </button>
                  ))
              }
            </div>
          </MobileAccordion>
        </div>
      )}

    </header>
  );
}