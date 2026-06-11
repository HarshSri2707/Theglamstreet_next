// src/service/ProductPage.service.js
import { VITE_BACKEND_URL } from '../../config';

/**
 * Fetch a single product by its slug (or numeric id).
 * Calls:  GET /api/products/:slug
 * Returns the product object or throws on error.
 */
export const getProductBySlug = async (slug) => {
  const res = await fetch(`${VITE_BACKEND_URL}/products/${slug}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Product not found: ${slug}`);
  }
  const data = await res.json();
  return data.product;
};

/**
 * Fetch related products for a given category.
 * Calls:  GET /api/products/:category?limit=4
 * Excludes the current product slug from results.
 */
export const getRelatedProducts = async (category, currentSlug, limit = 5) => {
  if (!category) return [];
  try {
    const res = await fetch(
      `${VITE_BACKEND_URL}/products/${category}?limit=${limit + 1}&visible=true`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const products = data.products || [];
    return products
      .filter((p) => p.slug !== currentSlug)
      .slice(0, limit);
  } catch {
    return [];
  }
};
