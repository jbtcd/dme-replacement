import type { NextConfig } from 'next';

const rawBasePath =
  process.env.NEXT_PUBLIC_BASE_PATH ?? process.env.BASE_PATH ?? '';

const normalizedBasePath = rawBasePath
  .trim()
  .replace(/\/+$/, '')
  .replace(/^([^/])/, '/$1');

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  ...(normalizedBasePath.length > 0
    ? {
        basePath: normalizedBasePath,
        assetPrefix: normalizedBasePath,
      }
    : {}),
  trailingSlash: true,
};

export default nextConfig;
