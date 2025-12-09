/** @type {import('next').NextConfig} */
const nextConfig = {
  // Note: Remove 'output: export' for development
  // Add it back only when building for static deployment
  images: {
    unoptimized: true,
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        crypto: false,
      };
    }
    return config;
  },
};

export default nextConfig;
