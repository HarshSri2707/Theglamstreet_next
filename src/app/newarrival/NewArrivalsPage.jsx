// src/pages/NewArrivals.jsx
//
// Route: /new-arrivals
// Shows all visible products with category = new_arrival
// Filters: brand, price, sort (no badge filter needed here)
// Uses same hooks as Shop.jsx (useProducts, useFilterMeta)

'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { fetchNewArrivalProducts } from '@/service/productService';
import ogimage from '@/assets/logo.png';
import SEO from '@/components/Seo';
import { imageSrc } from '@/utils/image.js';
import { GridCard, ListCard } from '@/components/ProductCards'
// ─── Static data ──────────────────────────────────────────────
const SORT_OPTIONS = [
  'Best Selling', 'New Arrival',
  'Price: Low to High', 'Price: High to Low', 'Top Rated',
];
const PRICE_OPTIONS = ['Under ₹300', '₹300–₹600', 'Above ₹600'];

// new_arrival is NOT in CATEGORY_MAP in productService.js,
// so we need to handle it. We pass it as a special searchStr
// and handle routing in productService via category_type or
// a dedicated path. See note at bottom of file.

// ─── Animation variants ───────────────────────────────────────
const containerVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

// ─── Skeleton ─────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-100" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-4 bg-gray-100 rounded w-4/5" />
        <div className="h-3 bg-gray-100 rounded w-full" />
        <div className="flex justify-between mt-2">
          <div className="h-5 bg-gray-100 rounded w-16" />
          <div className="h-7 bg-gray-100 rounded-full w-16" />
        </div>
      </div>
    </div>
  );
}

// ─── FilterSelect ─────────────────────────────────────────────
function FilterSelect({ label, value, options, onChange }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full appearance-none bg-white border border-gray-200 rounded-lg
                   px-3 py-2 pr-8 text-sm text-gray-600 focus:outline-none
                   focus:border-[#C2185B] cursor-pointer"
      >
        <option value="All">{label}</option>
        {options.filter(o => o !== 'All').map(o => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

// ─── ActiveTag ────────────────────────────────────────────────
const ActiveTag = ({ label, onRemove }) => (
  <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
    {label}
    <button onClick={onRemove} className="hover:text-[#C2185B] leading-none">×</button>
  </span>
);


// ═══════════════════════════════════════════════════════════════
// MAIN — New Arrivals Page
// ═══════════════════════════════════════════════════════════════
export default function NewArrivals() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locationSearch = searchParams.toString() ? `?${searchParams.toString()}` : '';

  // ── URL as source of truth ────────────────────────────────
  const urlParams = new URLSearchParams(locationSearch);
  const activeSort         = urlParams.get('sort')  || 'New Arrival';   // default: newest first
  const selectedBrand      = urlParams.get('brand') || 'All';
  const selectedPriceRange = urlParams.get('price') || 'All';

  // ── UI state ──────────────────────────────────────────────
  const [viewMode,           setViewMode]           = useState('grid');
  const [setIsMobileFilterOpen] = useState(false);
  const [isMobileSortOpen,   setIsMobileSortOpen]   = useState(false);


const {
  data,
  isLoading,
  isError,
} = useQuery({
  queryKey: ['new-arrivals'],
  queryFn: fetchNewArrivalProducts,
});

const products = data?.products || [];
const total = data?.total || 0;

  // ── URL updater ───────────────────────────────────────────
  const updateURLParams = useCallback((updates) => {
    const params = new URLSearchParams(locationSearch);
    Object.entries(updates).forEach(([key, value]) => {
      const isEmpty = !value || value === 'All' || value === '' ||
        (Array.isArray(value) && !value.length);
      if (isEmpty) params.delete(key);
      else params.set(key, Array.isArray(value) ? value.join(',') : value);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    router.replace(`/newarrival${params.toString() ? '?' + params.toString() : ''}`);
  }, [locationSearch, router]);

 const handleFilterChange = useCallback((type, value) => {
  updateURLParams({ [type]: value });
  setIsMobileFilterOpen(false);
}, [updateURLParams, setIsMobileFilterOpen]);


  const activeFilterCount = [
    selectedBrand !== 'All',
    selectedPriceRange !== 'All',
  ].filter(Boolean).length;

  // ─────────────────────────────────────────────────────────
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white min-h-screen">
<SEO
      title="theglamstreet — Premium Beauty Products Online"
      description="Discover premium skincare, makeup, hair care, fragrances and wellness products. Dermatologist-tested formulas for every skin and hair type."
      canonicalUrl="https://theglamstreet.in/newarrival"
      ogImage={imageSrc(ogimage)}
      author="theglamstreet.in"
    />
      {/* Mobile Sort Drawer */}
      <AnimatePresence>
        {isMobileSortOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileSortOpen(false)} />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'tween' }}
              className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl">
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Sort By</h3>
                  <button onClick={() => setIsMobileSortOpen(false)} className="p-1 hover:bg-gray-100 rounded-full">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="space-y-1 pb-4">
                  {SORT_OPTIONS.map(opt => (
                    <button key={opt} onClick={() => { handleFilterChange('sort', opt); setIsMobileSortOpen(false); }}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors ${
                        activeSort === opt ? 'bg-[#C2185B] text-white' : 'text-gray-600 hover:bg-gray-100'
                      }`}>{opt}</button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ──────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2">
       
        <motion.h1 initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
         className="font-playfair text-2xl sm:text-3xl font-bold text-gray-900 mt-3 mb-1">
          New Arrivals 
        </motion.h1>
        <p className="text-gray-400 text-xs sm:text-sm mb-4">
          Be the first to explore the freshest additions to our collection.
        </p>
       
      </div>

      {/* ── Body ────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <div className="flex flex-col lg:flex-row gap-6">


          {/* ── PRODUCT AREA ─────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Mobile filter/sort bar */}
            <div className="flex lg:hidden items-center justify-between gap-2 mb-4">
              <button onClick={() => setIsMobileFilterOpen(true)}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Filter
                {activeFilterCount > 0 && (
                  <span className="bg-[#C2185B] text-white text-xs px-1.5 py-0.5 rounded-full">{activeFilterCount}</span>
                )}
              </button>
              <button onClick={() => setIsMobileSortOpen(true)}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                </svg>
                Sort: {activeSort}
              </button>
              <p className="text-xs text-gray-500 whitespace-nowrap">{isLoading ? '…' : total} items</p>
            </div>

            {/* Desktop toolbar */}
            <div className="hidden lg:flex items-center justify-between mb-5">
              <p className="text-sm text-gray-500">
               
              </p>
              <div className="flex items-center gap-3">
                <select value={activeSort} onChange={e => handleFilterChange('sort', e.target.value)}
                  className="appearance-none border border-gray-200 rounded-full px-4 py-1.5 text-xs text-gray-600 bg-white focus:outline-none cursor-pointer">
                  {SORT_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  {['grid', 'list'].map(mode => (
                    <button key={mode} onClick={() => setViewMode(mode)}
                      className={`p-1.5 ${viewMode === mode ? 'bg-[#C2185B] text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                      {mode === 'grid'
                        ? <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16"><path d="M1 2.5A1.5 1.5 0 012.5 1h3A1.5 1.5 0 017 2.5v3A1.5 1.5 0 015.5 7h-3A1.5 1.5 0 011 5.5v-3zm8 0A1.5 1.5 0 0110.5 1h3A1.5 1.5 0 0115 2.5v3A1.5 1.5 0 0113.5 7h-3A1.5 1.5 0 019 5.5v-3zm-8 8A1.5 1.5 0 012.5 9h3A1.5 1.5 0 017 10.5v3A1.5 1.5 0 015.5 15h-3A1.5 1.5 0 011 13.5v-3zm8 0A1.5 1.5 0 0110.5 9h3a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 13.5v-3z" /></svg>
                        : <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16"><path fillRule="evenodd" d="M2.5 12a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5zm0-4a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5zm0-4a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5z" /></svg>
                      }
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Error */}
            {isError && !isLoading && (
              <div className="text-center py-16">
                <p className="text-4xl mb-3">⚠️</p>
                <p className="text-gray-600 font-medium">Failed to load products. Please try again.</p>
                <button onClick={() => window.location.reload()} className="mt-4 text-[#C2185B] text-sm font-medium hover:underline">Retry</button>
              </div>
            )}

            {/* Skeleton */}
            {isLoading && !isError && (
              <div className={viewMode === 'grid'
                ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4'
                : 'flex flex-col gap-3'}>
                {Array.from({ length: 20 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            )}

            {/* Products */}
            {!isLoading && !isError && (
              <>
                <AnimatePresence mode="wait">
                  {products.length > 0 ? (
                    <motion.div
                      key={viewMode }
                      variants={containerVariants} initial="hidden" animate="visible"
                      className={viewMode === 'grid'
                        ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4'
                        : 'flex flex-col gap-3'}>
                      {products.map(p => (
                        <motion.div key={p.id ?? p.slug} variants={itemVariants} layout>
                          {viewMode === 'grid' ? <GridCard p={p} /> : <ListCard p={p} />}
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="text-center py-16 sm:py-20 text-gray-400">
                      <motion.p animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}
                        className="text-4xl sm:text-5xl mb-4">✨</motion.p>
                      <p className="font-semibold text-gray-600 text-base sm:text-lg">No new arrivals yet</p>
                      <p className="text-sm text-gray-400 mt-1">Check back soon for fresh picks!</p>
                     
                    </motion.div>
                  )}
                </AnimatePresence>

          
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
