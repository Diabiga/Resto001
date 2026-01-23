import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
  // Le serveur écoute déjà sur 0.0.0.0 grâce à -H 0.0.0.0 dans package.json
  // Cela permet l'accès depuis toutes les adresses IP du réseau
};

export default nextConfig;
