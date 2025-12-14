import type { NextConfig } from "next";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://nestjs-amparado-ace-1.onrender.com';

const nextConfig: NextConfig = {
  /* config options here */
  // reactCompiler: true,
  
  // Proxy API requests to avoid CORS issues in development
  async rewrites() {
    return [
      {
        source: '/api/proxy/:path*',
        destination: `${API_BASE}/:path*`,
      },
    ];
  },
  
  // Headers for CORS (in case proxy doesn't work)
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
