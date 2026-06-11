
export const products = [
  // ============================================
  // EXISTING PRODUCTS (16 products - KEEP AS IS)
  // ============================================
  {
    id: 16,
    slug: "petal-infusion",
    name: "Petal Infusion",
    brand: "The Glam Street",
    category: "Lip",
    subcategory: ["dryskin", "sensitiveskin"],
    type: "Serum",
    price: 599,
    rating: 4.9,
    reviewCount: 211,
    desc: "A floral-infused brightening serum for a petal-soft, luminous complexion.",
    description:
      "A luxurious serum distilled from 100 fresh rose petals per bottle, enriched with precious flower extracts — jasmine, cherry blossom, and peony. Petal Infusion delivers an instant flush of radiance and long-term brightening for a complexion that blooms.",
    ingredients:
      "Rosa Damascena Distillate, Jasmine Extract, Cherry Blossom Extract, Peony Root Extract, Vitamin C, Niacinamide, Hyaluronic Acid",
    howToUse:
      "Apply 4-5 drops to clean skin after toning. Layer under moisturizer. Can be mixed with foundation for an all-over dewy glow. Use morning and/or evening.",
    suitableFor: ["All Skin Types"],
    targets: ["Brightening", "Radiance", "Hydration"],
    inStock: true,
    retailers: [
      { name: "Nykaa", price: 569, redirect: "https://www.nykaa.com/the-glam-street-petal-infusion/p/123471" },
      { name: "Sephora", price: 589, redirect: "https://www.sephora.com/the-glam-street-petal-infusion-P123471" },
      { name: "Amazon", price: 549, redirect: "https://www.amazon.in/dp/B0ABC12352" },
    ],
    images: [
      "https://imgs.search.brave.com/ThEB6ICsePjz1EkaqN2fnBCFCqv-TLvQv4LsXoUDkyQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzL2I5L2E0/LzFjL2I5YTQxYzJk/NmM5MWI3YWZiMmM5/NzZkYTk0ZDczNjI4/LmpwZw",
    ],
    featured: false,
    signature: true,
    badge: ["none"]
  },
  // ============================================
  // NEW PRODUCTS - WELLNESS CATEGORY
  // ============================================
  {
    id: 17,
    slug: "immunity-booster-tablets",
    name: "Immunity Booster Tablets",
    brand: "HealthFirst",
    category: "Wellness",
    subcategory: ["immunity", "general"],
    type: "Supplements",
    price: 499,
    rating: 4.7,
    reviewCount: 856,
    desc: "Natural immunity booster with Vitamin C, Zinc, and Elderberry extract.",
    description:
      "Strengthen your body's natural defense system with our powerful immunity booster formula. Enriched with Vitamin C, Zinc, and Elderberry extract, these tablets help fight seasonal illnesses and keep you healthy all year round.",
    ingredients:
      "Vitamin C (500mg), Zinc (15mg), Elderberry Extract, Echinacea, Ginger Root Extract, Turmeric",
    howToUse:
      "Take one tablet daily with food or as directed by your healthcare provider. Do not exceed recommended dosage.",
    suitableFor: ["Adults", "Teens"],
    targets: ["Immunity", "Overall Health"],
    inStock: true,
    retailers: [
      { name: "Nykaa", price: 479, redirect: "https://www.nykaa.com/healthfirst-immunity-booster/p/123472" },
      { name: "Amazon", price: 459, redirect: "https://www.amazon.in/dp/B0ABC12353" },
      { name: "Purplle", price: 469, redirect: "https://www.purplle.com/product/healthfirst-immunity-booster" },
    ],
    images: [
      "https://tse1.mm.bing.net/th/id/OIP.5AfCwOILxUMq86KFlfnSPgHaHu?pid=ImgDet&w=474&h=494&rs=1&o=7&rm=3",
    ],
    featured: true,
    signature: false,
    badge: ["best seller"],
  },

  // ============================================
  // NEW PRODUCTS - FRAGRANCE CATEGORY
  // ============================================
  {
    id: 21,
    slug: "midnight-rose-perfume",
    name: "Midnight Rose Perfume",
    brand: "Aroma Luxe",
    category: "Fragrance",
    subcategory: ["women", "premium"],
    type: "Perfume",
    price: 2499,
    rating: 4.8,
    reviewCount: 234,
    desc: "Luxurious rose and oud perfume with long-lasting sillage.",
    description:
      "A captivating oriental fragrance that opens with fresh bergamot and rose, heart notes of oud and jasmine, and a warm base of amber, vanilla, and patchouli. Perfect for evening wear and special occasions.",
    ingredients:
      "Alcohol Denat, Fragrance Oil (Rose, Oud, Jasmine, Amber, Vanilla, Bergamot), Water, Limonene, Linalool",
    howToUse:
      "Spray on pulse points - wrists, neck, behind ears, and inside elbows. Do not rub. Reapply as desired.",
    suitableFor: ["Women", "Unisex"],
    targets: ["Long-lasting Scent", "Luxury Fragrance"],
    inStock: true,
    retailers: [
      { name: "Nykaa", price: 2399, redirect: "https://www.nykaa.com/aroma-luxe-midnight-rose/p/123476" },
      { name: "Sephora", price: 2599, redirect: "https://www.sephora.com/aroma-luxe-midnight-rose-P123476" },
    ],
    images: [
      "https://imgs.search.brave.com/sTcYyTi-wp7pJ7HRFrzXI_DMSucWiJncEOytKBA8yU8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9wbHVt/Z29vZG5lc3MuY29t/L2Nkbi9zaG9wL2Zp/bGVzL25pYS1nZWwt/Xy1uaWEtc2VydW0x/LmpwZz92PTE3MzA5/NzQ0MTgmd2lkdGg9/NDYw",
    ],
    featured: true,
    signature: false,
    badge: ["summer glow"],
  },
 
  // ============================================
  // NEW PRODUCTS - ACCESSORIES CATEGORY
  // ============================================
  {
    id: 24,
    slug: "gold-plated-necklace",
    name: "Gold Plated Necklace Set",
    brand: "Glam Jewels",
    category: "Accessories",
    subcategory: ["necklace", "women"],
    type: "Jewelry",
    price: 1499,
    rating: 4.7,
    reviewCount: 345,
    desc: "Elegant gold-plated necklace with cubic zirconia stones.",
    description:
      "Add a touch of elegance to any outfit with this stunning gold-plated necklace set. Features high-quality cubic zirconia stones in an intricate floral design. Tarnish-resistant and hypoallergenic - perfect for sensitive skin.",
    ingredients:
      "Brass Base, 18k Gold Plating, Cubic Zirconia Stones, Hypoallergenic Coating",
    howToUse:
      "Store in the provided pouch when not in use. Avoid contact with perfumes, lotions, and water. Clean with a soft cloth.",
    suitableFor: ["Women", "Gift Giving"],
    targets: ["Style", "Elegance"],
    inStock: true,
    retailers: [
      { name: "Amazon", price: 1399, redirect: "https://www.amazon.in/dp/B0ABC12359" },
      { name: "Nykaa", price: 1449, redirect: "https://www.nykaa.com/glam-jewels-gold-necklace/p/123479" },
    ],
    images: [
      "https://imgs.search.brave.com/ogVsvq3hPh2_afzwtJt0eTIVh-tYb-P5yc3vdPBvXnc/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/ZG90YW5ka2V5LmNv/bS9jZG4vc2hvcC9m/aWxlcy9BcnRib2Fy/ZF8yXzJiZGEwZmQy/LTA3ZTktNGMwYi1h/MmNhLTgxYjExN2Fm/NWVlZC5qcGc_dj0x/NzczMzgyMDk0",
    ],
    featured: true,
    signature: false,
    badge: ["summer glow"],
  },
 

  // ============================================
  // NEW PRODUCTS - ELECTRONICS / BEAUTY TOOLS
  // ============================================
  {
    id: 28,
    slug: "ionic-hair-straightener",
    name: "Ionic Hair Straightener",
    brand: "BeautyTech",
    category: "Electronics",
    subcategory: ["hair", "styling"],
    type: "Hair Tool",
    price: 2499,
    rating: 4.8,
    reviewCount: 1234,
    desc: "Ceramic ionic straightener with adjustable temperature up to 230°C.",
    description:
      "Achieve salon-quality straight hair at home with our advanced ionic straightener. Features floating ceramic plates that glide smoothly, negative ion technology to reduce frizz, and 5 adjustable temperature settings for all hair types.",
    ingredients:
      "Ceramic Plates, PTC Heating Element, ABS Plastic Body, 360° Swivel Cord",
    howToUse:
      "Section dry hair. Set temperature based on hair type (low for fine hair, high for thick/coarse). Glide through small sections from roots to ends. Use heat protectant spray before styling.",
    suitableFor: ["All Hair Types", "Curly Hair", "Fine Hair"],
    targets: ["Hair Straightening", "Frizz Control"],
    inStock: true,
    retailers: [
      { name: "Amazon", price: 2299, redirect: "https://www.amazon.in/dp/B0ABC12363" },
      { name: "Nykaa", price: 2399, redirect: "https://www.nykaa.com/beautytech-ionic-straightener/p/123483" },
    ],
    images: [
      "https://imgs.search.brave.com/I2YzkkqWcziXzPvfVqEPqE6bptYNmNLMCOJ2lCIDav0/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/ZG90YW5ka2V5LmNv/bS9jZG4vc2hvcC9m/aWxlcy8xLTFfMS5q/cGc_dj0xNzYxODg4/ODY4JndpZHRoPTM2MA",
    ],
    featured: true,
    signature: false,
    badge: ["summer glow"],
  },
];

// ============================================
// DERIVED HELPERS (Updated with new products)
// ============================================

/** All products as a lookup map by id */
export const productsById = products.reduce((acc, p) => {
  acc[p.id] = p;
  return acc;
}, {});

/** All products as a lookup map by slug */
export const productsBySlug = products.reduce((acc, p) => {
  acc[p.slug] = p;
  return acc;
}, {});

/** Products shown in Featured Products section on Home */
export const featuredProducts = products.filter((p) => p.featured);

/** Products shown in The Signature Collection carousel on Home */
export const signatureProducts = products.filter((p) => p.signature);

/** Products used in "You Might Also Love" related section on Product Detail */
export function getRelatedProducts(currentId, count = 4) {
  return products.filter((p) => p.id !== currentId).slice(0, count);
}

/** Get product by slug */
export function getProductBySlug(slug) {
  return productsBySlug[slug] || null;
}

/** Get product by id */
export function getProductById(id) {
  return productsById[id] || null;
}

/** New arrivals for sidebar widget on Shop page - based on summer glow badge */
export const newArrivals = products.filter((p) => p.badge.includes("summer glow")).slice(0, 3);

/** Best sellers for filtering or widgets */
export const bestSellers = products.filter((p) => p.badge.includes("best seller"));

/** Category-wise product getters for navbar dropdowns */
export const wellnessProducts = products.filter((p) => p.category === "Wellness");
export const fragranceProducts = products.filter((p) => p.category === "Fragrance");
export const accessoriesProducts = products.filter((p) => p.category === "Accessories");
export const electronicsProducts = products.filter((p) => p.category === "Electronics");
export const makeupProducts = products.filter((p) => p.category === "Makeup");
export const skinCareProducts = products.filter((p) => p.category === "Skin Care");
export const hairCareProducts = products.filter((p) => p.category === "Hair Care");