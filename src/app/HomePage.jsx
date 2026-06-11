'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { InnerCircleSection } from '@/components/Innercircle';
import { submitContact } from "@/service/contact.service"; // path adjust karo
// ── Import centralized product data ──────────────────────────────
import { featuredProducts, signatureProducts } from '@/data/Products';
import { SCRAPPED_PRODUCT_IMAGES_PREFIX, VITE_BACKEND_URL } from '@/config';
import { ANIM_STYLE } from '@/utils/home.js';
import { imageSrc } from '@/utils/image.js';

import SEO from '@/components/Seo'
// ── Asset imports ────────────────────────────────────────────────
import Hello1 from '@/assets/Beauty/hello1.png';
import Hello2 from '@/assets/Beauty/hello2.png';
import Hello3 from '@/assets/Beauty/hello3.png';
import Hello4 from '@/assets/Beauty/hello4.png';

import HairTypeFilled from '@/assets/glamstreet icons/Hairtypefilled.png'
import HairTypeUnfilled from '@/assets/glamstreet icons/HairtypeUnfilled.png'
import HaircareFilled from '@/assets/glamstreet icons/Haircarefilled.png'
import HaircareUnfilled from '@/assets/glamstreet icons/HaircareUnfilled.png'
import IngredientsFilled from '@/assets/glamstreet icons/ingredeintsfilled.png'
import IngredientsUnfilled from '@/assets/glamstreet icons/IngredientsUnfilled.png'
import MakeupFilled from '@/assets/glamstreet icons/makeupFilled.png'
import MakeupUnfilled from '@/assets/glamstreet icons/makeupunfilled.png'
import SelfcareFilled from '@/assets/glamstreet icons/SelcareFilled.png'
import SelfcareUnfilled from '@/assets/glamstreet icons/Selfcareneedsunfilled.png'
import SkinTypeUnfilled from '@/assets/glamstreet icons/SkintypeUnfilled.png'
import SkintypeFilled from '@/assets/glamstreet icons/Skintypefilled.png'
import SkincareFilled from '@/assets/glamstreet icons/Skincarefilled.png'
import SkincareUnfilled from '@/assets/glamstreet icons/Skincareunfilled.png'

import { FaChevronDown } from 'react-icons/fa';



import Banner1Desktop from '@/assets/Glamstreetdesktopbanner1.png';


import Banner1Mobile from '@/assets/GlamstreetMobilebanner1.png';


import Banner1Tablet from '@/assets/GlamstreetTabletbanner1.png';


// ── Global scroll animation styles injected once ─────────────────


// ── Hook: trigger animations when element enters viewport ─────────
function useReveal(ref, threshold = 0.12) {
  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('visible'); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, threshold]);
}

// Animate a list of card refs with stagger
function useRevealCards(containerRef, selector = '.reveal-card', stagger = 80) {
  useEffect(() => {
    if (!containerRef.current) return;
    const cards = containerRef.current.querySelectorAll(selector);
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          cards.forEach((c, i) => {
            setTimeout(() => c.classList.add('visible'), i * stagger);
          });
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [containerRef, selector, stagger]);
}

// ── Banner carousel data (FALLBACK) ─────────────────────────────
// API data milne par override hoga, warna ye fallback use hoga
const FALLBACK_BANNERS = [
  {
    id: 1,
    to: "/shop",
    label: "HairCare",
    desktop: imageSrc(Banner1Desktop),
    tablet: imageSrc(Banner1Tablet),
    mobile: imageSrc(Banner1Mobile),
  },
];

const FALLBACK_BEAUTY_PANELS = [
  { label: 'Hair', bg: 'from-stone-300 to-stone-400', image: imageSrc(Hello2), filter: { category: 'Hair Care' } },
  { label: 'Face', bg: 'from-slate-200 to-slate-300', image: imageSrc(Hello3), filter: { category: 'Skin Care' } },
  { label: 'Body', bg: 'from-amber-100 to-amber-200', image: imageSrc(Hello4), filter: { category: 'Body' } },
  { label: 'Makeup', bg: 'from-rose-200 to-rose-300', image: imageSrc(Hello1), filter: { category: 'Makeup' } },
];

const FALLBACK_INGREDIENTS = [
  { name: 'Neem', filter: 'neem', image: 'https://imgs.search.brave.com/VUsofQaDUoXl-gzscbX7uszOLDrspihSK3FhBp5EOtI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zdGF0/aWMudmVjdGVlenku/Y29tL3N5c3RlbS9y/ZXNvdXJjZXMvdGh1/bWJuYWlscy8wMDIv/ODQwLzA2NS9zbWFs/bC9hemFkaXJhY2h0/YS1pbmRpY2EtYS1i/cmFuY2gtb2YtbmVl/bS10cmVlLWxlYXZl/cy1uYXR1cmFsLW1l/ZGljaW5lLXBob3Rv/LmpwZw' },
  { name: 'Salicylic Acid', filter: 'salicylic acid', image: 'https://imgs.search.brave.com/vg0IlaE0kd1049pbJRVsRW49zq_0X5FaddE8lklZLGQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9jZG4x/MS5iaWdjb21tZXJj/ZS5jb20vcy14M2h1/cjB4ZTRyL2ltYWdl/cy9zdGVuY2lsL29y/aWdpbmFsL2ltYWdl/LW1hbmFnZXIvcHJl/dHR5LXlvdW5nLWFz/aWFuLXdvbWFuLXdp/dGgtYWNuZS1wcm9u/ZS1za2luLWhvbGQt/MjAyNC0wMi0yOC0x/Ny0zMC0xMi11dGMt/MWQucG5nP3Q9MTcy/NTUyMjIxMQ' },
  { name: 'Shea Butter', filter: 'shea butter', image: 'https://imgs.search.brave.com/MDSC6-ayLsh5gCiy_7DIV6kCtUDSYfBo0atsUmUfGh8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly90NC5m/dGNkbi5uZXQvanBn/LzE4Lzk4Lzg5LzM5/LzM2MF9GXzE4OTg4/OTM5NzNfQkxOc212/Vm5BeXNmdkM1Z09Q/TE1vWG5RUUZldVdZ/QWMuanBn' },
  { name: 'Aloe Vera', filter: 'aloe vera', image: 'https://imgs.search.brave.com/o2wp8XdhD5JDlpp9MLk5LYrmVbi5FQsj4mOxrli5kP8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzLzJhLzdi/L2JiLzJhN2JiYjU2/OWUzMTFlZjlmN2M1/YTMzZjZhMzJmZDgw/LmpwZw' },
  { name: 'Vitamin C', filter: 'vitamin c', image: 'https://imgs.search.brave.com/eAMx8odfno1Bv4r4lC0p555Q7mSwGjRuCmfQDvCWNZE/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5pc3RvY2twaG90/by5jb20vaWQvMjAz/NDEwNDQxOC9waG90/by9jaXRydXMtZXNz/ZW50aWFsLW9pbC12/aXRhbWluLWMtc2Vy/dW0td2l0aC1mcmVz/aC1qdWljeS1vcmFu/Z2UtZnJ1aXQtb24t/d2hpdGUtYmFja2dy/b3VuZC5qcGc_cz02/MTJ4NjEyJnc9MCZr/PTIwJmM9cnh2Tk5K/enRoYnRBeERaTmx1/TlFCRmdiMzU2NUti/MkFCTWFfTnJ2ZWt1/az0' },
  { name: 'Green Tea', filter: 'green tea', image: 'https://imgs.search.brave.com/Y1g_U7Nw0QbumpNP5mRat30-fB2g-E1hCUZjiLXs888/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzL2FhLzVk/LzY0L2FhNWQ2NDYz/NGQ0MjEwYTYyNmJh/NjczOTEwNjVhMWEw/LmpwZw' },
   
];



// ── Small Icon Components ────────────────────────────────────────
const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <circle cx="9" cy="9" r="9" fill="#c0175d"/>
    <path d="M5 9l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const CircleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <circle cx="9" cy="9" r="8" stroke="#ddd" strokeWidth="1.5"/>
  </svg>
);
const LockIcon = () => (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
    <rect x="7" y="15" width="22" height="16" rx="3" stroke="#e8a0b8" strokeWidth="1.8"/>
    <path d="M12 15v-4a6 6 0 0112 0v4" stroke="#e8a0b8" strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="18" cy="23" r="2.5" fill="#e8a0b8"/>
  </svg>
);

// ── Consistent section heading ────────────────────────────────────
function SectionHeading({ children, className = "" }) {
  return (
    <h2 className={`font-playfair text-2xl md:text-3xl font-semibold text-gray-900 ${className}`}>
      {children}
    </h2>
  );
}

// Helper function to create shop URL with filters
const createShopUrl = (filters) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });
  return `/shop${params.toString() ? '?' + params.toString() : ''}`;
};

// ════════════════════════════════════════════════════════════════
// Sub-Components
// ════════════════════════════════════════════════════════════════

function BannerCarousel({ apiBanners }) {
  const banners = (apiBanners && apiBanners.length > 0)
    ? apiBanners.map((b, i) => ({
        id: i + 1,
        to: b.url || '/shop',
        label: b.label || '',
        desktop: b.image?.src || '',
        tablet: b.image?.src || '',
        mobile: b.image?.src || '',
      }))
    : FALLBACK_BANNERS;

  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);

  const startAutoSlide = (len) => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % len);  // ← len dynamically pass karo
    }, 4000);
  };

  const go = (idx) => {
    setCurrent(idx);
    startAutoSlide(banners.length);
  };

  // ← banners.length change hone par current reset karo aur timer restart karo
  useEffect(() => {
    setCurrent(0);
    startAutoSlide(banners.length);
    return () => clearInterval(timerRef.current);
  }, [banners.length]);  // ← dependency

  return (
    <div className="relative w-full overflow-hidden 
      aspect-[21/8] md:aspect-[16/10] lg:aspect-[18.5/7]">

      {banners.map((b, i) => (
        <Link
          key={b.id}
          href={b.to}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === current
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        >
          {/* 👇 RESPONSIVE IMAGE */}
          <picture>
            <source media="(min-width: 1024px)" srcSet={b.desktop} />
            <source media="(min-width: 768px)" srcSet={b.tablet} />
            <img
              src={b.mobile}
              alt={b.label}
              className="w-full h-full object-cover"
            />
          </picture>
        </Link>
      ))}

      {/* 👇 DOTS */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            className={`rounded-full transition-all duration-300 ${
              i === current
                ? "w-8 h-3 bg-[#c2185b]"
                : "w-4 h-3 bg-white/70 hover:bg-[#c2185b]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Fallback categories ──────────────────────────────────────────
const FALLBACK_CATEGORIES = [
  { name: 'Self-care Needs', to: '/shop?category=Self%20Care', iconFilled: imageSrc(SelfcareFilled), iconUnfilled: imageSrc(SelfcareUnfilled) },
  { name: 'Ingredients', to: '/#ingredients', iconFilled: imageSrc(IngredientsFilled), iconUnfilled: imageSrc(IngredientsUnfilled) },
  { name: 'Skin Type', to: '/shop?skinType=All', iconFilled: imageSrc(SkintypeFilled), iconUnfilled: imageSrc(SkinTypeUnfilled) },
  { name: 'Skin Care', to: '/shop?category=Skin%20Care', iconFilled: imageSrc(SkincareFilled), iconUnfilled: imageSrc(SkincareUnfilled) },
  { name: 'Makeup', to: '/shop?category=Makeup', iconFilled: imageSrc(MakeupFilled), iconUnfilled: imageSrc(MakeupUnfilled) },
  { name: 'Hair Type', to: '/shop?hairType=All', iconFilled: imageSrc(HairTypeFilled), iconUnfilled: imageSrc(HairTypeUnfilled) },
  { name: 'Hair Care', to: '/shop?category=Hair%20Care', iconFilled: imageSrc(HaircareFilled), iconUnfilled: imageSrc(HaircareUnfilled) },
];

function ShopByCategory({ apiCategories }) {
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const sectionRef = useRef(null);
  const cardsRef = useRef(null);
  useReveal(sectionRef);
  useRevealCards(cardsRef, '.reveal-card', 60);

  // API data available ho to use karo, warna fallback
  const categories = (apiCategories && apiCategories.length > 0)
    ? apiCategories.map(cat => ({
        name: cat.name,
        to: cat.link || '/shop',
        iconFilled: cat.iconFilledUrl || imageSrc(IngredientsFilled),
        iconUnfilled: cat.iconUnfilledUrl || imageSrc(IngredientsUnfilled),
      }))
    : FALLBACK_CATEGORIES;


  return (
    <section className=" pt-5 lg:pt-15 pb-4 lg:pb-22 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <div ref={sectionRef} className="reveal-section">
          <SectionHeading className=" text-xl text-center mb-4 lg:mb-8">Shop By Categories</SectionHeading>
        </div>
        
        {/* Desktop View - Flex layout */}
     <div
  ref={cardsRef}
  className="hidden md:grid grid-cols-3 md:grid-cols-4 lg:grid-cols-7 place-items-center"
>
          {categories.map((cat) => {
            const isHovered = hoveredCategory === cat.name;
            return (
             <Link
  key={cat.name}
  href={cat.to}
  className="reveal-card flex flex-col items-center gap-2 group w-full max-w-35"
                onMouseEnter={() => setHoveredCategory(cat.name)}
                onMouseLeave={() => setHoveredCategory(null)}
              >
               <div className="w-30 h-30 flex items-center justify-center transition-all duration-200  rounded-2xl  ">
                  <img src={isHovered ? cat.iconFilled : cat.iconUnfilled} alt={cat.name} className="w-25 h-25 object-cover transition-transform duration-200 group-hover:scale-110"/>
                </div>
                <span className="text-lg text-center  font-medium leading-tight text-gray-600 group-hover:text-[#c2185b] transition-colors duration-200">{cat.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Mobile View - Carousel */}
<div className="sm:hidden overflow-x-auto pb-4 hide-scrollbar">
          <div className="overflow-x-auto pb-4 hide-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            <div className="flex gap-4 min-w-max px-2">
              {categories.map((cat) => {
                const isHovered = hoveredCategory === cat.name;
                return (
                  <Link
                    key={cat.name}
                    href={cat.to}
                    className="flex flex-col items-center gap-2 group"
                    onMouseEnter={() => setHoveredCategory(cat.name)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  >
                    <div className="w-20 h-20 flex items-center justify-center transition-all duration-200 bg-pink-50 rounded-xl border border-pink-100 shadow-sm shadow-pink-100">
                      <img src={isHovered ? cat.iconFilled : cat.iconUnfilled} alt={cat.name} className="w-18 h-18 object-cover"/>
                    </div>
                    <span className="text-[10px] font-medium text-center leading-tight text-gray-600">{cat.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Hide scrollbar styles */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
} 

function BeautyEdits({ apiPanels }) {
  const beautyPanels = (apiPanels && apiPanels.length > 0)
    ? apiPanels.map(p => ({
        label: p.label || '',
        bg: 'from-stone-300 to-stone-400',
        image: p.image?.src || imageSrc(Hello2),
        filter: p.link ? {} : { category: p.label },
        link: p.link || null,
      }))
    : FALLBACK_BEAUTY_PANELS;

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const sectionRef = useRef(null);
  useReveal(sectionRef);

  // Carousel navigation functions
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === beautyPanels.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? beautyPanels.length - 1 : prev - 1));
  };

  return (
    <section className="py-12 bg-rose-50/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <div ref={sectionRef} className="reveal-section lg:w-1/3 flex flex-col justify-start lg:mt-20">
            <p className="text-gray-900 text-lg font-medium italic mb-1">The Beauty Edits</p>
            <h2 className="font-playfair text-4xl sm:text-5xl font-bold text-[#c2185b] leading-none italic">Premium Essentials</h2>
          </div>
          
          <div className="lg:w-2/3 ">
            {/* Mobile/Tablet Carousel (visible on screens smaller than lg) */}
            <div className="lg:hidden relative">
              <div className="overflow-hidden rounded-3xl">
                <div 
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                >
                  {beautyPanels.map((panel) => (
                    <div key={panel.label} className="w-full flex-shrink-0 px-2">
                      <Link href={createShopUrl(panel.filter)} className="relative block rounded-3xl overflow-hidden shadow-lg group" style={{ height: '300px' }}>
                        <div className="relative w-full h-full">
                          <img 
                            src={panel.image} 
                            alt={panel.label} 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500"/>
                          <span className="absolute inset-0 flex items-center justify-center text-white font-semibold text-3xl drop-shadow-2xl">
                            {panel.label}
                          </span>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Carousel Navigation Dots */}
              <div className="flex justify-center gap-2 mt-6">
                {beautyPanels.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      currentSlide === index 
                        ? 'w-6 bg-[#c2185b]' 
                        : 'bg-[#c2185b]/30 hover:bg-[#c2185b]/50'
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
              
              {/* Optional: Previous/Next Buttons */}
              <button 
                onClick={prevSlide}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 bg-white/80 hover:bg-white text-[#c2185b] p-2 rounded-full shadow-lg transition-all duration-300"
                aria-label="Previous slide"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button 
                onClick={nextSlide}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 bg-white/80 hover:bg-white text-[#c2185b] p-2 rounded-full shadow-lg transition-all duration-300"
                aria-label="Next slide"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Desktop Original Layout (visible on lg and above) */}
            <div className="hidden lg:flex gap-4">
              {beautyPanels.map((panel, index) => (
                <div 
                  key={panel.label} 
                  className="flex flex-col transition-all duration-500 ease-in-out" 
                  style={{ flex: hoveredIndex === index ? '2' : hoveredIndex === null ? '0.6' : '0.4' }}
                >
                  <Link 
                    href={createShopUrl(panel.filter)} 
                    className="relative rounded-3xl overflow-hidden shadow-lg group" 
                    style={{ height: '380px' }} 
                    onMouseEnter={() => setHoveredIndex(index)} 
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    <div className="relative w-full h-full">
                      <img 
                        src={panel.image} 
                        alt={panel.label} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {hoveredIndex === index && (
                        <>
                          <div className="absolute inset-0 bg-black/40 transition-opacity duration-500"/>
                          <span className="absolute inset-0 flex items-center justify-center text-white font-semibold text-3xl drop-shadow-2xl z-10">
                            {panel.label}
                          </span>
                        </>
                      )}
                    </div>
                  </Link>
                  {hoveredIndex !== index && (
                    <span className="mt-4 text-center text-[#c2185b] font-semibold text-xl tracking-wide">
                      {panel.label}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
// ── ProductCard ──────────────────────────────────────────────────
function ProductCard({ product, className = "" }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className={`group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col h-full ${className}`}
    >
      <div className="relative w-full h-40 sm:h-48 md:h-56 overflow-hidden flex-shrink-0 bg-pink-50">
        {product.badge && product.badge[0] !== 'none' && (
          <span className="absolute top-2 left-2 bg-black/20 text-white text-[10px] font-bold px-2 py-1 rounded-full z-10">
            {product.badge[0]}
          </span>
        )}
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement.innerHTML += `
                <div class="w-full h-full bg-pink-50 flex items-center justify-center absolute inset-0">
                  <span style="font-size:3rem">🌸</span>
                </div>`;
            }}
          />
        ) : (
          <div className="w-full h-full bg-pink-50 flex items-center justify-center">
            <span style={{ fontSize: '3rem' }}>🌸</span>
          </div>
        )}
      </div>

      <div className="p-3 text-left flex flex-col flex-grow">
        <span className="text-[10px] md:text-xs text-[#c2185b] font-medium uppercase tracking-wider mb-1">
          {product.type}
        </span>
        <h3 className="font-medium text-gray-900 text-xs md:text-sm line-clamp-2 flex-grow">
          {product.name}
        </h3>
        <p className="text-sm md:text-base font-semibold text-[#c2185b] mt-2">
          ₹{product.price}
        </p>
      </div>
    </Link>
  );
}
// ── Featured Products — API se featured+visible products ────────
function FeaturedProducts() {
  const scrollRef = useRef(null);
  const [apiProducts, setApiProducts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${VITE_BACKEND_URL}/products/featured`)
      .then(res => {
        if (!res.ok) throw new Error('API not ok');
        return res.json();
      })
      .then(data => {
        const list = data?.products;
        if (Array.isArray(list) && list.length > 0) {
          setApiProducts(list.map(p => ({
            slug:  p.slug || String(p.id),
            name:  p.title,
            brand: p.brand || '',
            type:  p.categoryType || p.category || '',
            price: p.currentPrice,
            images: Array.isArray(p.images)
              ? p.images.map(img =>
                  typeof img === 'string'
                    ? (img.startsWith('http') ? img : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img}`)
                    : (img?.src?.startsWith('http') ? img.src : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img?.src}`)
                ).filter(Boolean)
              : [],
            badge: Array.isArray(p.badges) && p.badges.length ? p.badges : ['none'],
          })));
        } else {
          setApiProducts([]);
        }
      })
      .catch(() => setApiProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const displayProducts = apiProducts?.length > 0 ? apiProducts : (!loading ? featuredProducts : []);

  if (loading) return (
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex gap-4 overflow-hidden">
          {[1,2,3,4].map(i => (
            <div key={i} className="flex-none w-[calc(25%-12px)] min-w-[180px]">
              <div className="h-60 bg-pink-50 rounded-xl animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-pink-50 rounded animate-pulse w-2/3" />
                <div className="h-4 bg-pink-50 rounded animate-pulse" />
                <div className="h-4 bg-pink-100 rounded animate-pulse w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  if (!displayProducts.length) return null;

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">

        {/* ← sectionRef aur reveal-section HATA diya */}
        <div className="flex items-center justify-between mb-6 md:mb-8">
          <SectionHeading>Featured Products</SectionHeading>
          <Link href="/shop?featured=true" className="text-[#c2185b] text-sm font-medium hover:underline hidden md:block">View all</Link>
        </div>

        {/* ← cardsRef aur reveal-card HATA diya */}
     <div
  ref={scrollRef}
  className="flex items-stretch overflow-x-auto scroll-smooth gap-4 pb-4"
  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
>
  {displayProducts.map((product) => (
    <div key={product.slug} className="flex-none w-48 md:w-65">
      <ProductCard product={product} />
    </div>
  ))}
</div>

      </div>
    </section>
  );
}
// ── Fallback promo banners ───────────────────────────────────────
const FALLBACK_PROMO_BANNERS = [
  {
    heading: 'Summer Glow \nCollection',
    subtext: 'Up to 30% off on all essential sun care products.',
    buttonText: 'Shop Offers',
    buttonLink: '/shop?badge=summer%20glow',
    image: { src: 'https://thumbs.dreamstime.com/b/collection-summer-skincare-products-including-bottles-tubes-beautifully-arranged-sandy-beach-seashells-stylish-sun-411588665.jpg' },
  },
  {
    heading: 'New Arrivals Just In',
    subtext: 'Discover our latest microbiome-friendly launches.',
    buttonText: 'Explore New',
    buttonLink: '/shop?sort=New+Arrival',
    image: { src: 'https://thumbs.dreamstime.com/b/skin-care-beauty-close-up-portrait-young-woman-glowing-skin-applying-skincare-product-hydration-cream-skin-care-407651374.jpg' },
  },
    {
    heading: 'Summer Glow \nCollection',
    subtext: 'Up to 30% off on all essential sun care products.',
    buttonText: 'Shop Offers',
    buttonLink: '/shop?badge=summer%20glow',
    image: { src: 'https://thumbs.dreamstime.com/b/collection-summer-skincare-products-including-bottles-tubes-beautifully-arranged-sandy-beach-seashells-stylish-sun-411588665.jpg' },
  },
];

function PromoBanners() {
  const [promoBanners, setPromoBanners] = useState(FALLBACK_PROMO_BANNERS);
  const [loading, setLoading] = useState(true);
 

  useEffect(() => {
    fetch(`${VITE_BACKEND_URL}/badges`)
      .then(res => {
        if (!res.ok) throw new Error('API not ok');
        return res.json();
      })
      .then(data => {
        const list = data?.badges;
        if (Array.isArray(list) && list.length > 0) {
          const visible = list
            .filter(b => b.isVisible)
            .map(b => ({
              heading:    b.heading    || '',
              subtext:    b.subheading || '',
              buttonText: b.buttonText || 'Shop Now',
              buttonLink: `/offers?badges=${encodeURIComponent(b.name)}`,
              image:      { src: b.banner?.src || '' },
            }))
            .filter(b => b.heading || b.image.src); // skip fully empty
          if (visible.length > 0) setPromoBanners(visible);
        }
      })
      .catch(() => {
        // fallback already set as default state
      })
      .finally(() => setLoading(false));
  }, []);

 

  if (loading) return (
    <section className="py-10 md:py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-5 md:gap-6 lg:gap-8">
          {[1, 2].map(i => (
            <div key={i} className="rounded-2xl h-60 md:h-80 bg-pink-50 animate-pulse" />
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <section className="py-10 md:py-16 bg-gray-50">
      <div  className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
   <div
  className="flex overflow-x-auto gap-5 pb-4 scroll-smooth"
  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
>
  {promoBanners.map((banner, idx) => (
    <div
      key={idx}
      className="group relative rounded-2xl overflow-hidden h-60 md:h-80 shadow-lg flex-none w-[85vw] md:w-[48%]"
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
        style={{ backgroundImage: `url('${banner.image?.src || ''}')` }}
      />

      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />

      <div className="relative h-full flex flex-col justify-between px-8 py-12 text-white">
        <div>
          <h3 className="font-playfair text-3xl md:text-4xl font-bold mb-3 leading-tight">
            {banner.heading}
          </h3>

          <p className="text-base md:text-lg max-w-md">
            {banner.subtext}
          </p>
        </div>

        <div className="flex justify-end">
          <Link
            href={banner.buttonLink || '/shop'}
            className="inline-block text-white bg-pink-700 px-6 py-3 rounded-full text-sm md:text-base font-semibold"
          >
            {banner.buttonText}
          </Link>
        </div>
      </div>
    </div>
  ))}
</div>
      </div>
    </section>
  );
}
// ── Beauty Intelligence — real products from Products.js ─────────
function BeautyIntelligence() {
  const [activeTab, setActiveTab] = useState("Skin Care");
  const [currentQ, setCurrentQ]  = useState(0);
  const [answers, setAnswers]    = useState({});
  const [completed, setCompleted] = useState(false);

  const [quizMeta, setQuizMeta]       = useState(null);  // API meta
  const [apiProducts, setApiProducts] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(true);

  const sectionRef = useRef(null);
  useReveal(sectionRef);

  // ── Icon mapper ───────────────────────────────────────────────
  const getIcon = (val) => {
    const v = val.toLowerCase();
    if (v.includes('oily'))        return '💧';
    if (v.includes('dry'))         return '🌿';
    if (v.includes('combination')) return '☯️';
    if (v.includes('sensitive'))   return '🌸';
    if (v.includes('acne'))        return '🔴';
    if (v.includes('normal'))      return '✨';
    if (v.includes('straight'))    return '〰️';
    if (v.includes('wavy'))        return '🌊';
    if (v.includes('curly'))       return '🌀';
    if (v.includes('coily'))       return '🔁';
    if (v.includes('damaged'))     return '🔥';
    if (v.includes('thin'))        return '🪶';
    if (v.includes('thick'))       return '💪';
    if (v.includes('matte'))       return '🪨';
    if (v.includes('dewy'))        return '💎';
    if (v.includes('satin'))       return '🎀';
    if (v.includes('glossy'))      return '✨';
    if (v.includes('aging'))       return '⏳';
    if (v.includes('bright'))      return '☀️';
    if (v.includes('hydrat'))      return '💦';
    if (v.includes('pore'))        return '🔬';
    if (v.includes('pigment'))     return '🎨';
    if (v.includes('dark'))        return '🌑';
    if (v.includes('frizz'))       return '💨';
    if (v.includes('growth'))      return '🌱';
    if (v.includes('scalp'))       return '🧠';
    if (v.includes('dandruff'))    return '❄️';
    if (v.includes('volume'))      return '📢';
    return '🌟';
  };

  const formatLabel = (val) => {
  return val
    .replace(/[_-]/g, ' ')           // underscore/hyphen → space
    .replace(/\b\w/g, c => c.toUpperCase()); // first letter capitalize
};

 const toOptions = (arr) =>
  arr.map(val => ({
    id:    val,                        // filter ke liye original value
    label: formatLabel(val),           // display ke liye formatted
    icon:  getIcon(val),
    desc:  '',
  }));

  // ── Fetch quiz meta + products ────────────────────────────────
  useEffect(() => {
    Promise.all([
      fetch(`${VITE_BACKEND_URL}/products/beauty-quiz-meta`).then(r => r.json()),
      fetch(`${VITE_BACKEND_URL}/products?visible=true&limit=100`).then(r => r.json()),
    ])
      .then(([meta, prodData]) => {
        if (meta?.success) setQuizMeta(meta.quiz);

        const list = prodData?.products;
        if (Array.isArray(list) && list.length > 0) {
          setApiProducts(list.map(p => ({
            id:         p.id,
            slug:       p.slug || String(p.id),
            name:       p.title,
            brand:      p.brand || '',
            type:       p.categoryType || '',
            category:   p.category || '',
            price:      p.currentPrice,
            rating:     p.ratingValue || 0,
            concerns:   Array.isArray(p.concerns)    ? p.concerns   : [],
            skinType:   Array.isArray(p.skinType)    ? p.skinType   : [],
            hairType:   Array.isArray(p.hairType)    ? p.hairType   : [],
            finishType: Array.isArray(p.finishType)  ? p.finishType : [],
            badges:     Array.isArray(p.badges)      ? p.badges     : [],
          images: Array.isArray(p.images)
  ? p.images
      .filter(img => !(p.hiddenImages || []).includes(
        typeof img === 'string' ? img : img?.src
      ))
      .map(img =>
        typeof img === 'string'
          ? (img.startsWith('http') ? img : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img}`)
          : (img?.src?.startsWith('http') ? img.src : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img?.src}`)
      ).filter(Boolean)
  : [],
          })));
        }
      })
      .catch(() => {})
      .finally(() => setLoadingMeta(false));
  }, []);

  // ── Dynamic quiz data from API meta ──────────────────────────
const dynamicQuizData = {
  "Skin Care": {
    questions: [
      {
        id: "skin_type",          // ← filter mein use hoga
        question: "What is your skin type?",
        options: toOptions(quizMeta?.skinCare?.skinTypes || []),
        isFilter: true,
      },
      {
        id: "concern",            // ← filter mein use hoga
        question: "What is your main skin concern?",
        options: toOptions(quizMeta?.skinCare?.concerns || []),
        isFilter: true,
         isScrollable: true,   // ← yeh add karo concerns wale question mein
      },
      {
        id: "routine",            // ← sirf UX, filter pe impact nahi
        question: "How would you describe your current routine?",
        isFilter: false,
        options: [
          { id: "minimal",  icon: "🚿", label: "Minimal",      desc: "Just cleanser & moisturiser" },
          { id: "basic",    icon: "🧴", label: "Basic",         desc: "A few key steps" },
          { id: "full",     icon: "💎", label: "Full Routine",  desc: "Serums, toners, SPF" },
        ],
      },
      {
        id: "budget",             // ← sirf UX
        question: "What's your budget range?",
        isFilter: false,
        options: [
          { id: "low",    icon: "💰", label: "Under ₹500",   desc: "Affordable picks" },
          { id: "mid",    icon: "💳", label: "₹500 – ₹1500", desc: "Mid range" },
          { id: "high",   icon: "👑", label: "₹1500+",        desc: "Premium" },
        ],
      },
    ],
    filterField:  "skinType",
    concernField: "concerns",
    category:     "skin",
  },
  "Hair Care": {
    questions: [
      {
        id: "hair_type",
        question: "What is your hair type?",
        options: toOptions(quizMeta?.hairCare?.hairTypes || []),
        isFilter: true,
        
      },
      {
        id: "concern",
        question: "What is your main hair concern?",
        options: toOptions(quizMeta?.hairCare?.concerns || []),
        isFilter: true,
         isScrollable: true,   // ← yeh add karo concerns wale question mein

      },
      {
        id: "wash_freq",          // ← sirf UX
        question: "How often do you wash your hair?",
        isFilter: false,

        options: [
          { id: "daily",  icon: "📅", label: "Daily",       desc: "Every day" },
          { id: "few",    icon: "🗓️", label: "2–3x a week", desc: "Regular wash" },
          { id: "weekly", icon: "📆", label: "Weekly",      desc: "Low-poo method" },
        ],
      },
      {
        id: "styling",            // ← sirf UX
        question: "How do you usually style your hair?",
        isFilter: false,
        options: [
          { id: "air_dry",  icon: "🌬️", label: "Air Dry",      desc: "No heat" },
          { id: "blow_dry", icon: "💨", label: "Blow Dry",     desc: "Regular heat" },
          { id: "hot_tools",icon: "🔥", label: "Hot Tools",    desc: "Straightener/curler" },
        ],
      },
    ],
    filterField:  "hairType",
    concernField: "concerns",
    category:     "hair",
  },
  "Makeup": {
    questions: [
      {
        id: "finish_type",
        question: "What finish do you prefer?",
        options: toOptions(quizMeta?.makeup?.finishTypes || []),
        isFilter: true,
      },
      {
        id: "concern",
        question: "What is your main concern?",
        options: toOptions(quizMeta?.makeup?.concerns || []),
        isFilter: true,
         isScrollable: true,   // ← yeh add karo concerns wale question mein
      },
      {
        id: "style",              // ← sirf UX
        question: "What's your go-to makeup style?",
        isFilter: false,
        options: [
          { id: "everyday",  icon: "☀️", label: "Everyday",    desc: "Quick, effortless" },
          { id: "glam",      icon: "💫", label: "Glam",         desc: "Bold looks" },
          { id: "editorial", icon: "🎨", label: "Editorial",    desc: "Creative" },
          { id: "natural",   icon: "🍃", label: "Clean Beauty", desc: "Natural ingredients" },
        ],
      },
      {
        id: "coverage",           // ← sirf UX
        question: "What coverage do you prefer?",
        isFilter: false,
        options: [
          { id: "light",  icon: "☁️", label: "Light",  desc: "Breathable, natural" },
          { id: "medium", icon: "🌓", label: "Medium", desc: "Buildable" },
          { id: "full",   icon: "💄", label: "Full",   desc: "Flawless finish" },
        ],
      },
    ],
    filterField:  "finishType",
    concernField: "concerns",
    category:     "makeup",
  },
};
  const tabData  = dynamicQuizData[activeTab];
  const questions = tabData.questions;
  const question  = questions[currentQ];

  // ── Recommendations — visible products se filter ──────────────
  const getRecommendedProducts = () => {
    const firstAnswer  = answers[questions[0]?.id];
    const secondAnswer = answers[questions[1]?.id];

    let filtered = apiProducts.filter(p =>
      p.category?.toLowerCase() === tabData.category
    );

    // First question — type filter
    if (firstAnswer) {
      const byType = filtered.filter(p =>
        (p[tabData.filterField] || []).some(v =>
          v.toLowerCase() === firstAnswer.toLowerCase()
        )
      );
      if (byType.length >= 1) filtered = byType;
    }

    // Second question — concern filter
    if (secondAnswer) {
      const byConcern = filtered.filter(p =>
        (p[tabData.concernField] || []).some(v =>
          v.toLowerCase() === secondAnswer.toLowerCase()
        )
      );
      if (byConcern.length >= 1) filtered = byConcern;
    }

    return filtered.slice(0, 3);
  };

  const recommendedProducts = completed ? getRecommendedProducts() : [];
  const handleTab = (tab) => {
    setActiveTab(tab);
    setCurrentQ(0);
    setAnswers({});
    setCompleted(false);
  };
  const handleSelect   = (optionId) => setAnswers(prev => ({ ...prev, [question.id]: optionId }));
  const handleContinue = () => {
    if (!answers[question.id]) return;
    if (currentQ < questions.length - 1) setCurrentQ(q => q + 1);
    else setCompleted(true);
  };
  const handleReset = () => { setCurrentQ(0); setAnswers({}); setCompleted(false); };

  // ── Recommended product row ───────────────────────────────────
  const RecommendedCard = ({ p }) => (
    <Link
      href={`/product/${p.slug}`}
      className="flex items-center gap-3 rounded-xl p-3 hover:scale-[1.02] transition-all bg-pink-50 hover:bg-pink-100"
    >
      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-pink-100 flex items-center justify-center">
        {p.images?.[0] ? (
          <img
            src={p.images[0]}
            alt={p.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;font-size:1.4rem">🌸</div>`;
            }}
          />
        ) : (
          <span style={{ fontSize: '1.4rem' }}>🌸</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-gray-800 truncate">{p.name}</p>
        <p className="text-xs text-gray-500">{p.brand}</p>
        <p className="text-xs text-gray-400">{p.type}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-xs font-bold text-gray-800">₹{p.price}</p>
        {p.badges?.[0] && (
          <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "#c0175d", color: "white", fontSize: "0.6rem" }}>
            {p.badges[0]}
          </span>
        )}
        <div className="flex items-center gap-0.5 mt-0.5 justify-end">
          <span className="text-yellow-400 text-xs">★</span>
          <span className="text-xs text-gray-500">{p.rating}</span>
        </div>
      </div>
    </Link>
  );

  // ── Recommended panel ─────────────────────────────────────────
  const RecommendedPanel = ({ minH = false }) => (
    <div
      className="flex flex-col bg-white rounded-2xl p-5"
      style={minH ? { minHeight: 380 } : {}}
    >
      <p className="text-xs font-bold text-gray-700 mb-4 uppercase tracking-widest">Recommended Products</p>
      {!completed ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 min-h-[200px]">
          <LockIcon />
          <p className="text-gray-400 text-xs leading-relaxed">
            Complete the questionnaire to see recommendations based on your profile.
          </p>
        </div>
      ) : loadingMeta ? (
        <div className="flex-1 flex items-center justify-center min-h-[200px]">
          <div className="w-6 h-6 border-2 border-pink-300 border-t-pink-600 rounded-full animate-spin" />
        </div>
      ) : recommendedProducts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 min-h-[200px]">
          <span className="text-3xl">🔍</span>
          <p className="text-gray-400 text-xs">No matching products found.<br/>Try different options.</p>
          <button onClick={handleReset} className="text-xs font-semibold underline mt-1" style={{ color: "#c0175d" }}>
            Retake Quiz
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-3">
          {recommendedProducts.map(p => <RecommendedCard key={p.id} p={p} />)}
        </div>
      )}
      <Link
        href="/shop"
        className="mt-4 w-full py-2.5 rounded-xl text-sm font-semibold hover:bg-pink-50 transition-all text-center block"
        style={{ border: "1.5px solid #c0175d", color: "#c0175d" }}
      >
        View All Products
      </Link>
    </div>
  );

  // ── Quiz panel ────────────────────────────────────────────────
  const QuizPanel = () => (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex gap-2 justify-center md:justify-start mb-6 flex-wrap">
        {Object.keys(dynamicQuizData).map((tab) => (
          <button
            key={tab}
            onClick={() => handleTab(tab)}
            className="px-5 py-2 rounded-full text-sm font-semibold transition-all"
            style={{
              background:  activeTab === tab ? "#c0175d" : "white",
              color:       activeTab === tab ? "white" : "#555",
              border:      "1.5px solid",
              borderColor: activeTab === tab ? "#c0175d" : "#e0c0cc",
              boxShadow:   activeTab === tab ? "0 2px 12px rgba(192,23,93,0.25)" : "none",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {loadingMeta ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-pink-300 border-t-pink-600 rounded-full animate-spin" />
        </div>
      ) : !completed ? (
        <>
          <p className="font-bold text-gray-800 text-lg mb-4">{question.question}</p>

          {question.options.length === 0 ? (
            <p className="text-gray-400 text-sm text-center mt-4">
              No options available for this category.
            </p>
          ) : (
        <div
  className={`flex flex-col gap-2 ${
    question.isScrollable
      ? 'overflow-y-auto pr-1'
      : 'flex-1'
  }`}
  style={question.isScrollable ? { maxHeight: '220px' } : {}}
>
  {question.options.map((opt) => {
    const selected = answers[question.id] === opt.id;
    return (
      <button
        key={opt.id}
        onClick={() => handleSelect(opt.id)}
        className="flex items-center gap-3 rounded-xl px-4 py-3 text-left hover:scale-[1.01] transition-all flex-shrink-0"
        style={{
          background: selected ? "#fff0f6" : "white",
          border:     `1.5px solid ${selected ? "#c0175d" : "#ead0db"}`,
          boxShadow:  selected ? "0 2px 10px rgba(192,23,93,0.12)" : "none",
        }}
      >
        <span className="text-xl">{opt.icon}</span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-800">{opt.label}</p>
          {opt.desc && <p className="text-xs text-gray-400">{opt.desc}</p>}
        </div>
        {selected ? <CheckIcon /> : <CircleIcon />}
      </button>
    );
  })}
</div>
          )}

          <button
            onClick={handleContinue}
            disabled={!answers[question.id]}
            className="mt-5 w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all"
            style={{
              background: answers[question.id] ? "linear-gradient(90deg, #c0175d, #e8386e)" : "#ddd",
              cursor:     answers[question.id] ? "pointer" : "not-allowed",
              boxShadow:  answers[question.id] ? "0 4px 18px rgba(192,23,93,0.3)" : "none",
            }}
          >
            {currentQ < questions.length - 1 ? "Continue →" : "See My Recommendations →"}
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-8">
          <h3 className="text-xl font-bold text-gray-800">Your recommendations are ready!</h3>
          <p className="text-sm text-gray-500 max-w-xs">
            Based on your answers, we've curated the perfect products for you.
          </p>
          <div className="bg-white rounded-xl px-4 py-3 w-full max-w-xs text-left" style={{ border: "1px solid #ead0db" }}>
            {questions.map((q) => (
              <div key={q.id} className="flex justify-between items-center py-1">
                <span className="text-xs text-gray-400">
                  {q.question.replace("What is your ", "").replace("?", "")}
                </span>
                <span className="text-xs font-bold" style={{ color: "#c0175d" }}>
                  {q.options.find(o => o.id === answers[q.id])?.label || "—"}
                </span>
              </div>
            ))}
          </div>
          <button
            onClick={handleReset}
            className="text-sm font-semibold underline"
            style={{ color: "#c0175d" }}
          >
            Retake Quiz
          </button>
        </div>
      )}
    </div>
  );

  return (
    <section id="beauty-intelligence" className="py-16 px-4 bg-white">
      <div ref={sectionRef} className="reveal-section text-center mb-8">
        <SectionHeading className="inline">
          <span style={{ color: "#c0175d" }}>Beauty</span> Intelligence
        </SectionHeading>
        <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto leading-relaxed">
          Expert tips and product recommendations tailored just for you.
        </p>
      </div>

      <div className="max-w-7xl mx-auto md:rounded-3xl md:p-8 md:bg-[#c0175d]/10">
        {/* Mobile */}
        <div className="flex flex-col md:hidden gap-5">
          <div className="flex flex-col bg-white rounded-2xl p-5">
            <QuizPanel />
          </div>
          <RecommendedPanel />
        </div>

        {/* Desktop */}
        <div className="hidden md:grid md:grid-cols-5 gap-5">
          <div className="md:col-span-2">
            <RecommendedPanel minH />
          </div>
          <div className="md:col-span-3">
            <QuizPanel />
          </div>
        </div>
      </div>
    </section>
  );
}
// ── Signature Collection ─────────────────────────────────────────
function SignatureCollection() {
  const scrollRef = useRef(null);
  const cardsRef = useRef(null);
 

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${VITE_BACKEND_URL}/products?badges=signature&visible=true`)
      .then(res => {
        if (!res.ok) throw new Error('API not ok');
        return res.json();
      })
      .then(data => {
        const list = data?.products;
        if (Array.isArray(list) && list.length > 0) {
          setProducts(list.map(p => ({
            id:     p.id,
            slug:   p.slug || String(p.id),
            name:   p.title,
            price:  p.currentPrice,
           images: Array.isArray(p.images)
  ? p.images
      .filter(img => !(p.hiddenImages || []).includes(
        typeof img === 'string' ? img : img?.src
      ))
      .map(img =>
        typeof img === 'string'
          ? (img.startsWith('http') ? img : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img}`)
          : (img?.src?.startsWith('http') ? img.src : `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img?.src}`)
      ).filter(Boolean)
  : [],
          })));
        } else {
          // API se kuch nahi aaya to local fallback
          setProducts(signatureProducts);
        }
      })
      .catch(() => setProducts(signatureProducts))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="flex-none min-w-[200px] w-[calc(25%-12px)]">
              <div className="h-70 bg-pink-50 rounded-2xl animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-pink-50 rounded animate-pulse w-3/4" />
                <div className="h-4 bg-pink-100 rounded animate-pulse w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  if (!products.length) return null;

  return (
    <section>
      <div className="max-w-7xl mx-auto px-6">
        <div className=" flex items-center justify-between mb-8">
          <div>
            <SectionHeading>The Signature Collection</SectionHeading>
            <p className="text-gray-500 text-sm mt-1">Elevate your daily routine with our most-loved essentials.</p>
          </div>
          <Link href="/offers?badges=signature" className="text-[#c2185b] text-sm font-medium hover:underline hidden md:block">View All</Link>
        </div>
        <div ref={cardsRef}>
          <div ref={scrollRef} className="flex overflow-x-auto scroll-smooth gap-4 pb-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {products.map((product) => (
              <Link key={product.id} href={`/product/${product.slug}`} className=" flex-none w-[calc(25%-12px)] min-w-[200px] overflow-hidden transition-shadow">
                <div className="h-70 w-full overflow-hidden">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105 rounded-2xl"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.parentElement.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-pink-50 to-rose-50 flex items-center justify-center rounded-2xl"><span class="text-5xl">🌸</span></div>`;
                    }}
                  />
                </div>
                <div className="p-4 text-left">
                  <h3 className="font-playfair font-semibold text-gray-800 text-sm">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#c2185b]">₹{product.price}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
function SearchByIngredients({ apiIngredients }) {
  const ingredients = (apiIngredients && apiIngredients.length > 0)
    ? apiIngredients.map(item => ({
        name: item.name || '',
        filter: item.filterKey || item.name?.toLowerCase() || '',
        image: item.image?.src || '',
      }))
    : FALLBACK_INGREDIENTS;

  const sectionRef = useRef(null);
  const [paused, setPaused] = useState(false);
  useReveal(sectionRef);

  // Duplicate items for seamless loop
  const doubled = [...ingredients, ...ingredients];

  return (
    <section id="ingredients" className="py-12 bg-white overflow-hidden">
      <style>{`
        @keyframes ingredientScroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .ingredient-track {
          animation: ingredientScroll 18s linear infinite;
        }
        .ingredient-track.paused {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div ref={sectionRef} className="reveal-section mb-8">
          <SectionHeading>Search by Key Ingredients</SectionHeading>
        </div>

        <div
          className="overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
        >
          <div className={`ingredient-track flex gap-4 sm:gap-6 w-max ${paused ? 'paused' : ''}`}>
            {doubled.map((ingredient, index) => (
              <Link
                key={`${ingredient.filter}-${index}`}
                href={`/shop?ingredients=${ingredient.filter}`}
                className="flex flex-col items-center gap-2 group flex-none"
                draggable={false}
              >
                <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 rounded-2xl sm:rounded-3xl overflow-hidden shadow-md group-hover:shadow-xl transition-all duration-300 border border-pink-50">
                  <img
                    src={ingredient.image}
                    alt={ingredient.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                    draggable={false}
                  />
                </div>
                <span className="text-xs sm:text-sm text-center text-gray-700 group-hover:text-[#C2185B] font-medium transition-colors duration-300 w-24 sm:w-32 md:w-40 line-clamp-2 leading-snug">
                  {ingredient.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Fallback hair concerns ───────────────────────────────────────
const FALLBACK_CONCERNS = [
  { name: 'Curl', filter: { hairType: 'Curly Hair' }, image: 'https://imgs.search.brave.com/9_1Rjy19a--BB9CrsTrzsYEFAptztJtjxRx0_35B9gc/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzLzE5Lzhk/L2I4LzE5OGRiODI0/NTJlMTBjZTIyYzI1/Yjg1ZjcxMDlhM2Mx/LmpwZw' },
  { name: 'Straight', filter: { hairType: 'Straight Hair' }, image: 'https://imgs.search.brave.com/WWUbFcC8WIyLRlnXeGu0oEIQI6MeiXCIQ0RthL2Xhxk/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzL2M5L2Rm/LzM1L2M5ZGYzNTMw/MDFlNjYxNzM3ZWM5/NWY4NTRmYmU2MDgx/LmpwZw' },
  { name: 'Wave', filter: { hairType: 'Wavy Hair' }, image: 'https://imgs.search.brave.com/_Geuqref7ijjykD_PdESjIAeVyKQJ9MnTQLyF-QpjyM/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzLzkyLzY5/LzJkLzkyNjkyZDVh/ODM0NmRlZjNjNGE5/MjRjMGRjMTVlZDJi/LmpwZw' },
  { name: 'Frizzy', filter: { hairType: 'Damaged Hair' }, image: 'https://imgs.search.brave.com/0NTz5IIKFFP_FesNqKINRpgMaq831ZXddmHOt8cpIWQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93aW1w/b2xlY2xpbmljLmNv/bS93cC1jb250ZW50/L3VwbG9hZHMvRGFt/YWdlZC1IYWlyLTYw/MHg0MDAuanBn' },
];

function HairConcern({ apiConcerns }) {
  const sectionRef = useRef(null);
  const cardsRef = useRef(null);
  useReveal(sectionRef);
  useRevealCards(cardsRef, '.reveal-card', 80);

  // API concerns available ho to use karo, warna fallback
  const concerns = (apiConcerns && apiConcerns.length > 0)
    ? apiConcerns.map(c => ({
        name: c.name || '',
        filter: c.link ? {} : { hairType: c.name },
        image: c.image?.src || '',
        link: c.link || null,
      }))
    : FALLBACK_CONCERNS;

  return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-6">
        <div ref={sectionRef} className="reveal-section mb-6">
          <SectionHeading>Hair Concern Solutions</SectionHeading>
        </div>
        <div ref={cardsRef} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {concerns.map((concern) => (
            <Link key={concern.name} href={createShopUrl(concern.filter)} className="reveal-card group relative rounded-2xl overflow-hidden aspect-square shadow-lg hover:shadow-xl transition-shadow">
              <img src={concern.image} alt={concern.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy"/>
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors duration-300"/>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-semibold text-xl md:text-2xl text-center px-2 drop-shadow-lg">{concern.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Fallback reviews ─────────────────────────────────────────────
const FALLBACK_REVIEWS = [
  { id: 1, videoId: "bECCGZgkZTs", name: "Aura Glow Serum", price: "₹599", productId: 3 },
  { id: 2, videoId: "QSw2iagAtv8", name: "Nocturnal Repair", price: "₹799", productId: 7 },
  { id: 3, videoId: "YB5HVZdWSpk", name: "Dewy Mist", price: "₹850", productId: 9 },
  { id: 4, videoId: "UJDke1v_Awk", name: "Petal Infusion", price: "₹600", productId: 12 },
];

function Reviews({ apiReviews }) {
  const scrollRef = useRef(null);
  const sectionRef = useRef(null);
  useReveal(sectionRef);

  // API reviews available ho to use karo, warna fallback
  const reviews = (apiReviews && apiReviews.length > 0)
    ? apiReviews.map((r, i) => ({
        id: i + 1,
        videoId: r.videoId || '',
        name: r.name || '',
        price: r.price || '',
        productId: r.productSlug || i,
      }))
    : FALLBACK_REVIEWS;

  const handleIframeClick = (e, videoId) => {
    e.preventDefault();
    e.stopPropagation();
    // Open YouTube video in a new tab
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
  };

  return (
    <section className="py-6">
      <div className="max-w-7xl mx-auto px-6">
        <div ref={sectionRef} className="reveal-section text-center mb-10">
          <SectionHeading>Beauty <span className="text-[#c2185b]">Reviews</span></SectionHeading>
        </div>
        <div ref={scrollRef} className="flex overflow-x-auto scroll-smooth gap-5 pb-6" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {reviews.map((review) => (
            <div 
              key={review.id} 
              className="flex-none w-[280px] sm:w-[300px] overflow-hidden transition-shadow group"
            >
              <div 
                className="cursor-pointer"
                onClick={(e) => handleIframeClick(e, review.videoId)}
              >
                <iframe 
                  width="280" 
                  height="498" 
                  src={`https://www.youtube.com/embed/${review.videoId}`} 
                  title={review.name} 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                  allowFullScreen 
                  className="rounded-2xl pointer-events-auto" // Changed to pointer-events-auto
                />
              </div>
              <Link 
                href={`/product/${review.productId}`}
                className="block p-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 text-sm truncate pr-2 group-hover:text-[#c2185b] transition-colors">
                    {review.name}
                  </h3>
                  <span className="font-bold text-[#c2185b] text-sm">{review.price}</span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Fallback stats ───────────────────────────────────────────────
const FALLBACK_STATS = [
  { value: '100k+', label: 'Happy Customers' },
  { value: '50+',   label: 'Expert Estheticians' },
  { value: '15+',   label: 'Awards Won' },
  { value: '0%',    label: 'Animal Cruelty' },
];

function ContactCTA({ apiStats }) {
  const sectionRef = useRef(null);
  useReveal(sectionRef);

  // API stats available ho to use karo, warna fallback
  const stats = (apiStats && apiStats.length > 0) ? apiStats : FALLBACK_STATS;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [formStatus, setFormStatus] = useState(null); // 'success', 'error', 'loading', null
  const [isAnimating, setIsAnimating] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };



const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Validation
  if (!formData.name || !formData.email || !formData.message) {
    setFormStatus('error');
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      setTimeout(() => setFormStatus(null), 300);
    }, 2000);
    return;
  }

  if (!formData.email.includes('@')) {
    setFormStatus('error');
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      setTimeout(() => setFormStatus(null), 300);
    }, 2000);
    return;
  }

  setFormStatus('loading');

  try {
    await submitContact(formData);  // ← real API call
    setFormStatus('success');
    setIsAnimating(true);
    setFormData({ name: '', email: '', message: '' });
    setTimeout(() => {
      setIsAnimating(false);
      setTimeout(() => setFormStatus(null), 300);
    }, 3000);
  } catch (err) {
    setFormStatus('error',err);
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      setTimeout(() => setFormStatus(null), 300);
    }, 2000);
  }
};
  return (
    <section className="py-16 text-white" style={{ background: "radial-gradient(ellipse at center, #3d0a1e 0%, #1a0610 60%, #0f0409 100%)" }}>
      <div ref={sectionRef} className="reveal-section max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 md:gap-16 items-center">
        <div className="text-center md:text-left">
          <h2 className="font-playfair text-3xl md:text-4xl font-semibold mb-4">Let's talk beauty.</h2>
          <div className="grid grid-cols-2 gap-8 my-10 md:my-12">
            {stats.map((item) => (
              <div key={item.label || item.value}>
                <p className="text-4xl font-bold text-pink-500">{item.value}</p>
                <p className="text-gray-300 mt-2 text-sm md:text-base">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="text-gray-300 text-lg leading-relaxed max-w-xl mx-auto md:mx-0">Our team is here to help you navigate your skincare journey. Reach out for a complimentary consultation or any questions.</p>
        </div>
        
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-3xl p-8 md:p-10 border border-gray-700 shadow-xl">
          <h3 className="text-2xl font-semibold mb-6 text-center md:text-left">Reach out to us</h3>
          
          {/* Success Message Overlay */}
          {formStatus === 'success' && isAnimating && (
            <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-xl animate-slide-down">
              <p className="text-green-400 text-center font-medium">✨ Message sent successfully! We'll get back to you soon.</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="relative">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your Name"
                className={`w-full bg-gray-600 border rounded-xl px-5 py-4 text-white placeholder-gray-300 focus:outline-none focus:border-pink-500 transition-all duration-300 ${
                  formStatus === 'error' && !formData.name && isAnimating
                    ? 'border-red-500 animate-shake bg-red-900/20'
                    : 'border-gray-700'
                }`}
                disabled={formStatus === 'loading' || formStatus === 'success'}
              />
            </div>
            
            <div className="relative">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email Address"
                className={`w-full bg-gray-600 border rounded-xl px-5 py-4 text-white placeholder-gray-300 focus:outline-none focus:border-pink-500 transition-all duration-300 ${
                  formStatus === 'error' && (!formData.email || !formData.email.includes('@')) && isAnimating
                    ? 'border-red-500 animate-shake bg-red-900/20'
                    : 'border-gray-700'
                }`}
                disabled={formStatus === 'loading' || formStatus === 'success'}
              />
            </div>
            
            <div className="relative">
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Your Message"
                rows={4}
                className={`w-full bg-gray-600 border rounded-xl px-5 py-4 text-white placeholder-gray-300 focus:outline-none focus:border-pink-500 transition-all duration-300 resize-none ${
                  formStatus === 'error' && !formData.message && isAnimating
                    ? 'border-red-500 animate-shake bg-red-900/20'
                    : 'border-gray-700'
                }`}
                disabled={formStatus === 'loading' || formStatus === 'success'}
              />
            </div>
            
            <button
              type="submit"
              disabled={formStatus === 'loading' || formStatus === 'success'}
              className={`relative overflow-hidden w-full text-white font-semibold py-4 rounded-xl transition-all duration-300 text-base uppercase tracking-wide ${
                formStatus === 'success'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-pink-600 hover:bg-pink-700'
              } ${formStatus === 'loading' ? 'cursor-wait' : ''}`}
            >
              <span className={`transition-all duration-300 inline-block ${
                formStatus === 'loading' ? 'opacity-0 scale-0' : 'opacity-100 scale-100'
              }`}>
                {formStatus === 'success' ? 'Message Sent!' : 'Send Message'}
              </span>
              
              {/* Loading Spinner */}
              {formStatus === 'loading' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-down {
          animation: slide-down 0.4s ease-out;
        }
      `}</style>
    </section>
  );
}

// ── Fallback FAQ ─────────────────────────────────────────────────
const FALLBACK_FAQS = [
  { q: 'How do I get product recommendations for my skin or hair type?', a: 'Simply fill out your beauty profile—our system will match you with products tailored to your skin, hair, and personal concerns.' },
  { q: 'Can I get suggestions for sensitive or acne-prone skin?', a: 'Absolutely! We have a wide range of products formulated specifically for sensitive and acne-prone skin, all dermatologist-approved.' },
  { q: 'Can I get recommendations based on Indian skin tones and concerns?', a: 'Yes! Our system is designed specifically for Indian women, considering skin tones, climate, and unique concerns like hyperpigmentation and humidity.' },
  { q: 'Do I need to create an account to get personalized recommendations?', a: 'You can explore recommendations as a guest, but creating an account lets you save your profile and get more personalized suggestions over time.' },
];

function FAQ({ apiFaqs }) {
  const sectionRef = useRef(null);
  useReveal(sectionRef);

  const faqs = (apiFaqs && apiFaqs.length > 0)
    ? apiFaqs.map(f => ({ q: f.question, a: f.answer }))
    : FALLBACK_FAQS;

  return (
    <section className="py-16 md:py-10 bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <div ref={sectionRef} className="reveal-section mb-10 md:mb-12 text-center">
          <SectionHeading className="text-[#c2185b]">Frequently Asked Questions</SectionHeading>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <details key={i} className="group border border-pink-100 rounded-3xl px-3 py-5 md:py-6 transition-all duration-300">
              <summary className="flex justify-between items-center cursor-pointer list-none font-medium text-gray-800 text-base md:text-lg hover:text-pink-600 transition-colors duration-200">
                <span>{faq.q}</span>
                <span className="text-gray-900 text-sm group-open:rotate-180 transition-transform duration-300 ease-out"><FaChevronDown/></span>
              </summary>
              <p className="mt-4 text-gray-600 text-sm md:text-base leading-relaxed pl-1 pr-8">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}


// ── Main Export ───────────────────────────────────────────────────


export default function Home() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const router = useRouter();

  // ── API data state ────────────────────────────────────────────
  const [pageData, setPageData] = useState(null);
useEffect(() => {
  console.log("Backend URL:", VITE_BACKEND_URL);

  fetch(`${VITE_BACKEND_URL}/home`)
    .then(res => {
      console.log("Status:", res.status);

      if (!res.ok) throw new Error("API response not ok");

      return res.json();
    })
   .then(data => {
  console.log("Homepage Data:", data);
  setPageData(data.data);
})
    .catch(err => {
      console.error("API ERROR:", err);
      setPageData(null);
    });
}, []);

  // ── Helper: section enabled check ────────────────────────────
  // Agar API data hai aur section disabled hai to null return karo
  const isEnabled = (sectionKey) => {
    if (!pageData) return true; // fallback mode mein sab enabled
    return pageData[sectionKey]?.enabled !== false;
  };

  // Inject animation styles once
  useEffect(() => {
    if (!document.getElementById('glamstreet-anim')) {
      const style = document.createElement('style');
      style.id = 'glamstreet-anim';
      style.textContent = ANIM_STYLE;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <div>
        <SEO
      title={pageData?.seo?.metaTitle }
      description={pageData?.seo?.metaDescription }
      keywords={pageData?.seo?.metaKeywords?.join(', ') || ''}
      canonicalUrl={pageData?.seo?.canonicalUrl }
      ogImage={pageData?.seo?.Image?.src || undefined}
      robots={`${pageData?.seo?.index !== false ? 'index' : 'noindex'},${pageData?.seo?.follow !== false ? 'follow' : 'nofollow'}`}
    />
      {isEnabled('hero') && (
        <BannerCarousel apiBanners={pageData?.hero?.banners} />
      )}
      {isEnabled('shopByCategory') && (
        <ShopByCategory apiCategories={pageData?.shopByCategory?.categories} />
      )}
      {isEnabled('beautyEdits') && (
        <BeautyEdits apiPanels={pageData?.beautyEdits?.panels} />
      )}
      {isEnabled('featuredProducts') && <FeaturedProducts />}
      {isEnabled('promoBanners') && (
        <PromoBanners  />
      )}
      <BeautyIntelligence />
      {isEnabled('signatureCollection') && <SignatureCollection />}
      {isEnabled('searchIngredients') && (
        <SearchByIngredients apiIngredients={pageData?.searchIngredients?.items} />
      )}
      {isEnabled('reviews') && (
        <Reviews apiReviews={pageData?.reviews?.items} />
      )}
      <div className="max-w-7xl mx-auto">
        <div className="group relative md:rounded-2xl overflow-hidden h-50 lg:h-80 shadow-lg">
          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" onClick={() => router.push('/blogs')} style={{ backgroundImage: `url('https://imgs.search.brave.com/Nt57vFtgsU_awOS5tPn2js-obuhYk9RNje2sQk70N1o/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9jZG4u/c2hvcGlmeS5jb20v/cy9maWxlcy8xLzA2/NTcvODU2OS8yMzc1/L2ZpbGVzL0Jsb2df/SW1hZ2UtMV8tY3V0/ZS1hbmQtYWVzdGhl/dGljLXNraW5jYXJl/LWJyYW5kcy15b3Vf/bGwtd2FudC1vbi15/b3VyLXZhbml0eV9D/b21wcmVzc2VkLndl/YnA_dj0xNzUwODA5/ODU3')` }}/>
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/30 to-transparent"/>
          <div className="relative h-full flex flex-col justify-between px-8 py-12 text-white">
            <div/>
            <div className="flex justify-end">
              <Link href="/blogs" className="inline-block text-white bg-pink-700 px-6 py-3 rounded-full text-sm md:text-base font-semibold hover:bg-pink-50 hover:text-pink-800 transition-all shadow-md hover:shadow-lg">know more</Link>
            </div>
          </div>
        </div>
      </div>
      {isEnabled('hairConcern') && (
        <HairConcern apiConcerns={pageData?.hairConcern?.concerns} />
      )}
      <ContactCTA apiStats={pageData?.stats?.items} />
      {isEnabled('faq') && (
        <FAQ apiFaqs={pageData?.faq?.items} />
      )}
      <div className='pb-10'>
        <InnerCircleSection />
      </div>
    </div>
  );
}