/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['better-sqlite3'],
  images: { formats: ['image/webp'] },
  eslint: { ignoreDuringBuilds: true },
};
export default nextConfig;
