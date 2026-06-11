'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-16"
      style={{ background: '#fff5f8', fontFamily: "'Inter', sans-serif" }}>

      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-72 h-72 rounded-full -translate-y-1/2 translate-x-1/2"
        style={{ background: '#f9a8d4', opacity: 0.18, filter: 'blur(60px)' }} />
      <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full translate-y-1/2 -translate-x-1/2"
        style={{ background: '#fbcfe8', opacity: 0.22, filter: 'blur(60px)' }} />

      <div className="relative z-10 text-center max-w-2xl mx-auto w-full">

        {/* Brand tag */}
        <div className="inline-block text-[10px] font-semibold tracking-[3px] uppercase text-[#c0175d] bg-[#fce7f3] px-4 py-1.5 rounded-full mb-6 border border-pink-200">
          ✦ GlamStreet ✦
        </div>

        {/* 404 Number */}
        <div className="relative mb-4">
          <span className="block font-playfair text-[clamp(120px,22vw,200px)] font-bold leading-none text-[#fce7f3] select-none">
            404
          </span>
          <span className="absolute inset-0 flex items-center justify-center font-playfair text-[clamp(120px,22vw,200px)] font-bold leading-none text-[#c0175d] italic" style={{ letterSpacing: '-4px' }}>
            404
          </span>
        </div>

        {/* Headline */}
        <h1 className="font-playfair text-3xl md:text-4xl font-semibold text-gray-900 mb-3 leading-tight">
          This page has gone{' '}
          <em className="text-[#c0175d]">off the shelf.</em>
        </h1>

        <p className="text-sm text-[#6b3a4e] max-w-sm mx-auto mb-8 leading-relaxed">
          Oops! Looks like this page stepped out for a facial. It doesn't exist or has moved — let's get you back to your glow-up.
        </p>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          <Link href="/"
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#c0175d] text-white text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-pink-200">
            🏠 Home
          </Link>
          <Link href="/shop"
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-[#c0175d] text-sm font-medium border border-pink-200 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-pink-100">
            💄 Explore Shop
          </Link>
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#fce7f3] text-[#9d1257] text-sm font-medium transition-all hover:-translate-y-0.5">
            ← Go Back
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 max-w-xs mx-auto mb-5">
          <div className="flex-1 h-px bg-pink-200" />
          <span className="text-[10px] text-[#c084a0] uppercase tracking-widest">popular destinations</span>
          <div className="flex-1 h-px bg-pink-200" />
        </div>

        {/* Quick links */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {[
            { label: 'Skin Care', to: '/shop?category=Skin%20Care' },
            { label: 'Hair Care', to: '/shop?category=Hair%20Care' },
            { label: 'Makeup',    to: '/shop?category=Makeup' },
            { label: 'Blogs',     to: '/blogs' },
            { label: 'About Us',  to: '/about' },
            { label: 'New Arrivals', to: '/shop?sort=New+Arrival' },
          ].map(({ label, to }) => (
            <Link key={label} href={to}
              className="text-xs text-[#c0175d] bg-white border border-pink-200 px-4 py-1.5 rounded-full transition-all hover:bg-[#c0175d] hover:text-white">
              {label}
            </Link>
          ))}
        </div>

     

      </div>
    </div>
  );
}