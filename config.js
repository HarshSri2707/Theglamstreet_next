export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? 'http://localhost:7000/api';

export const SCRAPPED_PRODUCT_IMAGES_PREFIX =
  process.env.NEXT_PUBLIC_SCRAPED_IMAGES_PREFIX ?? 'https://scrape.earnbazzi.com/';

// Legacy alias – used by existing service files during migration
export const VITE_BACKEND_URL = BACKEND_URL;

export const NODE_ENV = process.env.NODE_ENV ?? 'development';
