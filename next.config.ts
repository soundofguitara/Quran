import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/reciters',
        destination: 'https://www.mp3quran.net/api/v3/reciters?language=ar',
      },
    ];
  },
};

export default nextConfig;
