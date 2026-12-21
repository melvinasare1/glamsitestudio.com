/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@glamsite/shared"],
  images: {
    // Optimized images are cached by browsers and Vercel's CDN for 31 days.
    // Uploaded photos get a new file name each time, so nothing goes stale.
    minimumCacheTTL: 2678400,
    // AVIF is about a fifth smaller than WebP for photos; browsers that
    // can't show it get WebP. Phones on mobile data feel the difference most.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "**.googleusercontent.com" },
      // Free-licence Unsplash photos in template demos (and any owner who pastes one).
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

module.exports = nextConfig;
