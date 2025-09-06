import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        child_process: false,
      }
    }
    return config
  },
  experimental: {
    serverComponentsExternalPackages: ['sharp']
  }
};

export default nextConfig;
