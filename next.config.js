/** @type {import('next').NextConfig} */
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
    ],
  },
  reactStrictMode: true,
  experimental: {
    // Room for image uploads from the editor (Vercel caps requests at 4.5 MB).
    serverActions: { bodySizeLimit: '4.5mb' },
  },
  swcMinify: true,
}

module.exports = nextConfig
