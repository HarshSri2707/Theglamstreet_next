/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cms.theglamstreet.in' },
      { protocol: 'https', hostname: 'scrape.earnbazzi.com' },
      { protocol: 'https', hostname: 'imgs.search.brave.com' },
    ],
  },
};

export default nextConfig;
