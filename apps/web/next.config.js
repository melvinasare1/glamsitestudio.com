/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@glamsite/shared"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "**.googleusercontent.com" },
      // Free-licence Unsplash photos in template demos (and any owner who pastes one).
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

module.exports = nextConfig;
