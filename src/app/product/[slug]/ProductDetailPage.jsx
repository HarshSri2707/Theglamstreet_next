'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { getProductBySlug, getRelatedProducts } from '@/service/ProductPage.service.js';
import { getAllBlogs } from '@/service/BlogPage.service';
import { VITE_BACKEND_URL, SCRAPPED_PRODUCT_IMAGES_PREFIX } from '@/config';
import SEO from '@/components/Seo.jsx';

// --- Animation Variants ---
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const staggerContainer = {
  visible: { transition: { staggerChildren: 0.1 } }
};

const formatLabel = (text = '') =>
  text
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

const FALLBACK_IMAGE =
  'https://burst.shopifycdn.com/photos/beauty-set.jpg?width=1000&format=pjpg&exif=0&iptc=0';

// ── Helper: resolve blog image URL ───────────────────────────────────────────
const getBlogImageUrl = (banner) => {
  if (!banner) return FALLBACK_IMAGE;
  if (typeof banner === 'string') {
    if (!banner.trim()) return FALLBACK_IMAGE;
    if (banner.startsWith('http') || banner.startsWith('data:')) return banner;
    return banner.startsWith('/') ? `${VITE_BACKEND_URL}${banner}` : `${VITE_BACKEND_URL}/${banner}`;
  }
  if (typeof banner === 'object') {
    if (banner.mode === 'url' && banner.src) return banner.src;
    if (banner.src) {
      const src = banner.src;
      if (!src.trim()) return FALLBACK_IMAGE;
      if (src.startsWith('http') || src.startsWith('data:')) return src;
      return src.startsWith('/') ? `${VITE_BACKEND_URL}${src}` : `${VITE_BACKEND_URL}/${src}`;
    }
  }
  return FALLBACK_IMAGE;
};

// ── Helper: resolve product image URL ────────────────────────────────────────
const getProductImageUrl = (img) => {
  if (!img) return FALLBACK_IMAGE;
  if (img.startsWith('http') || img.startsWith('data:')) return img;
  return `${SCRAPPED_PRODUCT_IMAGES_PREFIX}${img.startsWith('/') ? img.slice(1) : img}`;
};

// ── Helper: normalise API product → component shape ──────────────────────────
const normaliseProduct = (p) => {
  const rawImages = Array.isArray(p.images)
    ? p.images
    : (() => { try { return JSON.parse(p.images || '[]'); } catch { return []; } })();
  const hiddenImages = Array.isArray(p.hiddenImages) ? p.hiddenImages : [];
  const images = rawImages.length
    ? rawImages
        .filter(img => !hiddenImages.includes(img))
        .map(getProductImageUrl)
    : ['https://burst.shopifycdn.com/photos/beauty-set.jpg?width=1000&format=pjpg&exif=0&iptc=0'];

  const retailers = Array.isArray(p.retailers)
    ? p.retailers
    : (() => { try { return JSON.parse(p.retailers || '[]'); } catch { return []; } })();

  const targets = Array.isArray(p.concerns)
    ? p.concerns
    : (() => { try { return JSON.parse(p.concerns || '[]'); } catch { return String(p.concerns || '').split(',').map(s => s.trim()).filter(Boolean); } })();

  const skinType   = Array.isArray(p.skinType)   ? p.skinType   : (() => { try { return JSON.parse(p.skinType   || '[]'); } catch { return []; } })();
  const hairType   = Array.isArray(p.hairType)   ? p.hairType   : (() => { try { return JSON.parse(p.hairType   || '[]'); } catch { return []; } })();
  const finishType = Array.isArray(p.finishType) ? p.finishType : (() => { try { return JSON.parse(p.finishType || '[]'); } catch { return []; } })();
  const suitableFor = [...skinType, ...hairType, ...finishType];

  return {
    ...p,
    images,
    retailers,
    targets,
    suitableFor,
    name:          p.title,
    category:      p.category,
    type:          p.categoryType || '',
    price:         p.currentPrice,
    originalPrice: p.originalPrice || null,
    rating:        p.ratingValue   || 0,
    reviewCount:   p.totalReviews  || 0,
    inStock:       p.stockAvailability === 'in_stock' || p.stockAvailability === true || p.stockAvailability === 'true',
    description:   p.fullDescription || '',
    ingredients:   Array.isArray(p.ingredients)
      ? p.ingredients.join(', ')
      : (typeof p.ingredients === 'string' ? p.ingredients : ''),
    howToUse: p.howToUse || '',
  };
};

// ── Image error fallback helper ───────────────────────────────────────────────
const handleImgError = (emoji = '🌸') => (e) => {
  const parent = e.currentTarget.parentElement;
  e.currentTarget.style.display = 'none';
  const div = document.createElement('div');
  div.className = 'w-full h-full flex items-center justify-center bg-pink-50';
  div.innerHTML = `<span style="font-size:3rem">${emoji}</span>`;
  parent.appendChild(div);
};

// ── Loading skeleton ──────────────────────────────────────────────────────────
function ProductSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-48 mb-5" />
      <div className="grid md:grid-cols-2 gap-8 mb-10">
        {/* On mobile: square image placeholder */}
        <div className="w-full max-w-sm mx-auto aspect-square rounded-2xl bg-gray-200 md:max-w-none" />
        <div className="flex flex-col gap-4">
          <div className="h-7 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-6 bg-gray-200 rounded w-1/4" />
          <div className="h-20 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function ProductDetail() {
  const { slug } = useParams();

  const [product, setProduct]           = useState(null);
  const [related, setRelated]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  const [activeTab, setActiveTab]       = useState('description');
  const [activeImage, setActiveImage]   = useState(0);
  const [allBlogs, setAllBlogs]         = useState([]);
  const [relatedBlogs, setRelatedBlogs] = useState([]);

  useEffect(() => { window.scrollTo(0, 0); }, [slug]);
  useEffect(() => { setActiveImage(0); setActiveTab('description'); }, [slug]);

  useEffect(() => {
    let cancelled = false;
    const fetch_ = async () => {
      setLoading(true);
      setError(null);
      try {
        const raw = await getProductBySlug(slug);
        if (cancelled) return;
        const normalised = normaliseProduct(raw);
        setProduct(normalised);
        const relatedRaw = await getRelatedProducts(normalised.category, slug, 4);
        if (!cancelled) setRelated(relatedRaw.map(normaliseProduct));
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load product');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetch_();
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const data = await getAllBlogs();
        const raw = data.blogs || [];
        const formatted = raw
          .filter(b => b.status === 'published')
          .map(b => ({
            id: b._id,
            slug: b.slug?.trim() || b.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
            heading: b.title,
            image: getBlogImageUrl(b.banner),
            excerpt: b.content?.replace(/<[^>]+>/g, '').slice(0, 120) || '',
            category: b.category,
            concern: b.concern || [],
            tags: b.tags || [],
            readTime: b.readTime || '',
          }));
        setAllBlogs(formatted);
      } catch (err) {
        console.error('Blog fetch error:', err);
      }
    };
    fetchBlogs();
  }, []);

  useEffect(() => {
    if (!allBlogs.length || !product) return;
    const productTargets = product.targets.length ? product.targets : [];
    if (!productTargets.length) { setRelatedBlogs(allBlogs.slice(0, 3)); return; }
    const scored = allBlogs.map(blog => {
      let score = 0;
      const concerns = Array.isArray(blog.concern) ? blog.concern : [blog.concern || ''];
      score += concerns.filter(c => productTargets.some(t => t.toLowerCase().includes(c.toLowerCase()))).length * 100;
      score += (blog.tags || []).filter(tag => productTargets.some(t => tag.toLowerCase().includes(t.toLowerCase()))).length * 10;
      return { blog, score };
    });
    setRelatedBlogs(scored.sort((a, b) => b.score - a.score).slice(0, 3).map(i => i.blog));
  }, [allBlogs, product]);

  if (loading) return <ProductSkeleton />;

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <p className="text-red-500 text-sm mb-3">{error}</p>
        <Link href="/shop" className="text-[#C2185B] text-sm underline">← Back to Shop</Link>
      </div>
    );
  }

  if (!product) return null;

  const tabContent = {
    description: product.description,
    ingredients: product.ingredients,
    howToUse:    product.howToUse,
  };

  const visibleTabs = Object.entries(tabContent).filter(([, v]) => v && v.trim());

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white min-h-screen"
    >
      <SEO
        title={`${product.name} | ${product.brand ?? 'theglamstreet.in'}`}
        description={product.description?.slice(0, 155) || `Buy ${product.name} by ${product.brand}. Available at YourStore.`}
        canonicalUrl={`https://theglamstreet.in/product/${slug}`}
        ogImage={product.images[0]}
        author="theglamstreet.in"
      />

      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-3 sm:py-6">

        {/* ── Breadcrumb ── */}
        <nav className="flex items-center gap-1 text-[11px] sm:text-xs text-gray-400 mb-4 flex-wrap leading-relaxed">
          <Link href="/" className="hover:text-[#C2185B] shrink-0">Products</Link>
          <span className="shrink-0">›</span>
          <Link href="/shop" className="hover:text-[#C2185B] truncate max-w-[100px] sm:max-w-none">{product.category}</Link>
          <span className="shrink-0">›</span>
          <span className="text-gray-500 truncate max-w-[120px] sm:max-w-none">{product.brand}</span>
        </nav>

        {/* ── Main Product Layout ── */}
        {/*
          Mobile:  image on top (smaller, centered), info below — single column
          Desktop: side-by-side two-column grid
        */}
        <div className="flex flex-col md:grid md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 mb-8 sm:mb-10">

          {/* LEFT: Image Gallery */}
          <div className="flex flex-col gap-2 sm:gap-3">
            {/* Main Image — constrained height on mobile so info stays visible */}
            <div className="w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#f5ede6] relative
                            aspect-square
                            max-h-[300px] sm:max-h-none">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage}
                  src={product.images[activeImage]}
                  alt={product.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover"
                  onError={handleImgError('🌸')}
                />
              </AnimatePresence>
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {product.images.map((img, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveImage(i)}
                    className={`w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-lg sm:rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      i === activeImage ? 'border-[#C2185B]' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={img}
                      alt="thumb"
                      className="w-full h-full object-cover"
                      onError={handleImgError('🌸')}
                    />
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Product Info */}
          <div className="flex flex-col">

            {/* Title + Brand/Category */}
            <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="mb-1">
              <h1 className="font-playfair text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                {product.name}
              </h1>
              {(product.brand || product.category || product.type) && (
                <p className="text-gray-400 text-xs sm:text-sm mt-0.5">
                  {[product.brand, product.category, product.type]
                    .filter(Boolean)
                    .map(formatLabel)
                    .join(' | ')}
                </p>
              )}
            </motion.div>

            {/* Rating */}
            {product.rating > 0 && (
              <div className="flex items-center gap-1.5 sm:gap-2 mb-3 mt-1.5 sm:mt-2">
                <div className="flex text-yellow-400 text-sm sm:text-base">
                  {'★'.repeat(Math.floor(product.rating))}
                  {product.rating % 1 >= 0.5 ? '☆' : ''}
                </div>
                {product.reviewCount > 0 && (
                  <span className="text-gray-400 text-xs sm:text-sm">
                    ({product.reviewCount.toLocaleString()} Reviews)
                  </span>
                )}
              </div>
            )}

            {/* Price */}
            <div className="flex items-center flex-wrap gap-2 sm:gap-3 mb-4 sm:mb-5 mt-1 sm:mt-2">
              {product.price != null && (
                <span className="font-playfair text-2xl sm:text-3xl font-bold text-gray-900">
                  ₹{product.price}
                </span>
              )}
              {product.originalPrice && (
                <span className="text-gray-400 text-sm sm:text-base line-through">
                  ₹{product.originalPrice}
                </span>
              )}
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                product.inStock ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
              }`}>
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            {/* Suitable For + Targets */}
            {(product.suitableFor.length > 0 || product.targets.length > 0) && (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-5">
                {product.suitableFor.length > 0 && (
                  <div>
                    <p className="text-[10px] sm:text-[12px] font-semibold text-gray-400 uppercase tracking-widest mb-1 sm:mb-1.5">
                      Suitable For
                    </p>
                    <div className="flex flex-col gap-0.5 sm:gap-1">
                      {product.suitableFor.map(s => (
                        <span key={s} className="text-xs sm:text-sm font-medium text-gray-700">
                          {formatLabel(s)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {product.targets.length > 0 && (
                  <div>
                    <p className="text-[10px] sm:text-[12px] font-semibold text-gray-400 uppercase tracking-widest mb-1 sm:mb-1.5">
                      Target Addresses
                    </p>
                    <div className="flex flex-col gap-0.5 sm:gap-1">
                      {product.targets.map(t => (
                        <span key={t} className="text-xs sm:text-sm font-medium text-gray-700">
                          {formatLabel(t)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Retailers */}
            {product.retailers?.length > 0 && (
              <div className="mb-4 sm:mb-5">
                <p className="text-xs sm:text-sm font-semibold text-gray-500 mb-2">Shop via Retailers</p>
                {/*
                  Mobile:  max 2 columns so buttons don't get too narrow
                  Desktop: up to 3 columns as before
                */}
                <div
                  className="grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(product.retailers.length, window.innerWidth < 480 ? 2 : 3)}, 1fr)`
                  }}
                >
                  {product.retailers.map(r => (
                    <motion.button
                      key={r.name}
                      whileHover={{ y: -2 }}
                      onClick={() => r.url && window.open(r.url, '_blank')}
                      className="flex items-center justify-center gap-1.5 sm:gap-2.5 w-full
                                 bg-[#C2185B] border border-[#C2185B] rounded-full
                                 px-2 sm:px-4 py-2 sm:py-2.5
                                 text-xs sm:text-sm font-bold text-white
                                 hover:bg-[#a3154b] hover:border-[#a3154b]
                                 transition-all leading-tight text-center"
                    >
                      <span className="truncate">{r.name}</span>
                      {r.price && (
                        <span className="font-bold text-white whitespace-nowrap">₹{r.price}</span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Tabs */}
            {visibleTabs.length > 0 && (
              <>
                {/* Tab headers — horizontal scroll on mobile if many tabs */}
                <div className="border-b border-gray-200 mb-3 sm:mb-4 flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
                  {visibleTabs.map(([tab]) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`pb-2 sm:pb-2.5 text-[10px] sm:text-xs font-semibold tracking-wide border-b-2
                                  transition-all relative uppercase whitespace-nowrap shrink-0 ${
                        activeTab === tab
                          ? 'text-[#C2185B] border-[#C2185B]'
                          : 'text-gray-400 border-transparent'
                      }`}
                    >
                      {tab.replace(/([A-Z])/g, ' $1')}
                      {activeTab === tab && (
                        <motion.div
                          layoutId="tabUnderline"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C2185B]"
                        />
                      )}
                    </button>
                  ))}
                </div>

                <div className="min-h-[80px] sm:min-h-[100px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="text-gray-500 text-xs sm:text-sm leading-relaxed"
                    >
                      {activeTab === 'howToUse' ? (
                        <ul className="pl-4 sm:pl-5 space-y-1">
                          {String(tabContent[activeTab])
                            .split(/\r?\n/)
                            .filter(Boolean)
                            .map((step, index) => (
                              <li key={index}>{step}</li>
                            ))}
                        </ul>
                      ) : (
                        <p>{tabContent[activeTab]}</p>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Related Sections ── */}
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }}>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="mb-8 sm:mb-10">
              <h2 className="font-playfair text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
                You Might also Love
              </h2>
              {/*
                Mobile:  2 columns
                sm+:     4 columns
                Tighter gap on mobile
              */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {related.map(p => (
                  <motion.div key={p.slug} variants={fadeInUp}>
                    <Link href={`/product/${p.slug}`} className="group block">
                      <div className="aspect-square rounded-lg sm:rounded-xl overflow-hidden bg-[#f5ede6] mb-1.5 sm:mb-2">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-full h-full object-cover transition-transform group-hover:scale-110"
                          onError={handleImgError('🌸')}
                        />
                      </div>
                      <p className="text-[#C2185B] text-[10px] sm:text-xs font-medium">{p.brand}</p>
                      <h3 className="text-gray-800 text-[11px] sm:text-xs font-semibold line-clamp-2 leading-snug">
                        {p.name}
                      </h3>
                      {p.price != null && (
                        <span className="font-bold text-gray-900 text-xs sm:text-sm">₹{p.price}</span>
                      )}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Related Blogs */}
          {relatedBlogs.length > 0 && (
            <div>
              <h2 className="font-playfair text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
                Related Guide
              </h2>
              {/*
                Mobile:  1 column (full-width cards, more readable)
                sm+:     3 columns
              */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3">
                {relatedBlogs.map(blog => (
                  <motion.div key={blog.id} variants={fadeInUp}>
                    <Link href={`/blog/${blog.slug}`} className="group flex sm:flex-col gap-3 sm:gap-0">
                      {/* On mobile: image left, text right (horizontal card) */}
                      <div className="w-28 h-20 sm:w-full sm:aspect-[4/3] sm:h-auto rounded-lg sm:rounded-xl overflow-hidden shrink-0 sm:mb-2 bg-gray-100">
                        <img
                          src={blog.image}
                          alt={blog.heading}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          onError={handleImgError('✍️')}
                        />
                      </div>
                      <div className="flex flex-col justify-center min-w-0">
                        <p className="text-[#C2185B] text-[10px] font-semibold uppercase mb-0.5">{blog.category}</p>
                        <h3 className="text-gray-800 text-xs sm:text-xs font-semibold line-clamp-2 leading-snug">
                          {blog.heading}
                        </h3>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

        </motion.div>

      </div>
    </motion.div>
  );
}