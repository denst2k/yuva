import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    serverActions: {
      // 写真アップロード用。ブラウザ側で縮小してから送るので通常はこれで十分
      bodySizeLimit: '10mb',
    },
  },
};

export default nextConfig;
