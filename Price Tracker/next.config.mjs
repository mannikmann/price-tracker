/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow images from product shops
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.alternate.de' },
      { protocol: 'https', hostname: '**.cyberport.de' },
      { protocol: 'https', hostname: '**.notebooksbilliger.de' },
      { protocol: 'https', hostname: '**.mindfactory.de' },
      { protocol: 'https', hostname: '**.computeruniverse.net' },
      { protocol: 'https', hostname: '**.coolblue.de' },
    ],
  },
};

export default nextConfig;
