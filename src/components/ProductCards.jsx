'use client';

// src/components/ProductCards.jsx

import { useState, useId, memo } from 'react';
import Link from 'next/link';

// ─── Star Rating ───────────────────────────────────────────────
export const StarRating = memo(function StarRating({ value, count }) {
  const uid    = useId();
  const rating = parseFloat(value) || 0;
  const stars  = Array.from({ length: 5 }, (_, i) => ({
    filled: rating >= i + 1,
    half:   rating >= i + 0.5 && rating < i + 1,
  }));

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {stars.map(({ filled, half }, i) => (
          <svg key={i} aria-hidden="true"
            className={`w-3 h-3 ${filled || half ? 'text-yellow-400' : 'text-gray-200'}`}
            viewBox="0 0 20 20" fill="currentColor">
            {half ? (
              <>
                <defs><clipPath id={`${uid}-h${i}`}><rect x="0" y="0" width="10" height="20" /></clipPath></defs>
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" className="text-gray-200" />
                <path clipPath={`url(#${uid}-h${i})`} d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" className="text-yellow-400" />
              </>
            ) : (
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            )}
          </svg>
        ))}
      </div>
      <span className="text-[10px] sm:text-xs font-semibold text-gray-700">
        {rating > 0 ? rating.toFixed(1) : '—'}
      </span>
      {count != null && (
        <span className="text-[8px] sm:text-[10px] text-gray-400">
          ({Number(count).toLocaleString('en-IN')})
        </span>
      )}
    </div>
  );
});

// ─── Grid Card ─────────────────────────────────────────────────
export const GridCard = memo(function GridCard({ p, index = 99 }) {
  const badge       = p.badges?.length ? p.badges[0] : null;
  const image       = Array.isArray(p.images) ? p.images[0] : p.images;
  const isAboveFold = index < 4;
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/product/${p.slug}`}
      className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-gray-100 flex flex-col hover:shadow-lg transition-shadow duration-300"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-gray-50">
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center bg-pink-50">
            <span style={{ fontSize: '3rem' }}>🌸</span>
          </div>
        ) : (
          <img
            src={image}
            srcSet={image ? `${image}?w=200&fm=webp 200w, ${image}?w=400&fm=webp 400w` : undefined}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            alt={p.title ?? p.name}
            width={400} height={400}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading={isAboveFold ? 'eager' : 'lazy'}
            fetchpriority={index === 0 ? 'high' : undefined}
            decoding={isAboveFold ? 'sync' : 'async'}
            onError={() => setImgError(true)}
          />
        )}
        {badge && badge !== 'none' && (
          <span className={`absolute top-2 left-2 text-white text-[8px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full ${
            badge.toLowerCase() === 'best seller' ? 'bg-gray-800' : 'bg-[#C2185B]'
          }`}>
            {badge.toUpperCase()}
          </span>
        )}
      </div>

      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1">
        {p.brand && (
          <p className="text-[#C2185B] text-[11px] md:text-[13px] font-bold uppercase tracking-wider mb-0.5 truncate">
            {p.brand}
          </p>
        )}
        <div className="mb-1">
          <StarRating value={p.ratingValue ?? p.rating} count={p.totalReviews ?? p.reviewCount} />
        </div>
        <h3 className="font-semibold text-gray-900 text-xs sm:text-sm leading-snug mb-1 line-clamp-2 min-h-[2.5rem] sm:min-h-[2.75rem]">
          {p.title ?? p.name}
        </h3>
        <div className="flex items-center justify-between  pt-2">
          <div className="flex items-baseline gap-1">
            <span className="font-bold  text-[#C2185B] text-[12px] md:text-[18px]">₹{p.currentPrice ?? p.price}</span>
            {p.originalPrice && p.originalPrice !== p.currentPrice && (
              <span className="text-[15px] text-gray-400 line-through">₹{p.originalPrice}</span>
            )}
          </div>
          <button className="bg-[#C2185B] hover:bg-[#880E4F] text-white text-[10px] md:text-[15px] px-2 sm:px-4 py-1  rounded-full font-medium transition-colors">
            View
          </button>
        </div>
      </div>
    </Link>
  );
});

// ─── List Card ─────────────────────────────────────────────────
export const ListCard = memo(function ListCard({ p }) {
  const badge = p.badges?.length ? p.badges[0] : null;
  const image = Array.isArray(p.images) ? p.images[0] : p.images;
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/product/${p.slug}`}
      className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-gray-100 flex hover:shadow-md transition-shadow"
    >
      <div className="relative w-24 sm:w-36 shrink-0 bg-gray-50 overflow-hidden aspect-square">
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center bg-pink-50">
            <span style={{ fontSize: '3rem' }}>🌸</span>
          </div>
        ) : (
          <img
            src={image}
            srcSet={image ? `${image}?w=144&fm=webp 1x, ${image}?w=288&fm=webp 2x` : undefined}
            alt={p.title ?? p.name}
            width={144} height={144}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}
        {badge && badge !== 'none' && (
          <span className="absolute top-1 left-1 bg-[#C2185B] text-white text-[8px] font-bold px-1 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 items-start justify-between p-2 sm:p-4">
        <div className="flex-1 min-w-0 pr-2 sm:pr-4">
          {p.brand && (
            <p className="text-[#C2185B] text-[11px] md:text-[13px] font-semibold uppercase tracking-wide mb-0.5 truncate">
              {p.brand}
            </p>
          )}
          <h3 className="font-semibold text-gray-900 text-xs sm:text-sm mb-1 line-clamp-2">
            {p.title ?? p.name}
          </h3>
          <div className="mb-1">
            <StarRating value={p.ratingValue ?? p.rating} count={p.totalReviews ?? p.reviewCount} />
          </div>
          {p.fullDescription && (
            <p className="text-gray-400 text-[10px] sm:text-xs line-clamp-2 hidden sm:block">
              {p.fullDescription.substring(0, 120)}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 sm:gap-2 shrink-0">
          <div className="flex items-baseline gap-1">
            <span className="font-bold text-gray-900 text-xs sm:text-sm">₹{p.currentPrice ?? p.price}</span>
            {p.originalPrice && p.originalPrice !== p.currentPrice && (
              <span className="text-[10px] text-gray-400 line-through">₹{p.originalPrice}</span>
            )}
          </div>
          <button className="bg-[#C2185B] hover:bg-[#880E4F] text-white text-[10px] sm:text-xs px-2 sm:px-4 py-1 sm:py-1.5 rounded-full font-medium transition-colors whitespace-nowrap">
            View
          </button>
        </div>
      </div>
    </Link>
  );
});