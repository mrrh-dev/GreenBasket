import type { NextConfig } from 'next';

const apiUrl = (process.env.API_URL ?? 'http://localhost:5000').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      // Filled after filesystem and dynamic routes, so /api/auth/[...all] is handled by Next
      // (BetterAuth) and every other /api/* request is proxied to the Express API.
      fallback: [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }],
    };
  },
};

export default nextConfig;
