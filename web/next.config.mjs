/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['better-sqlite3'],
  images: { formats: ['image/webp'] },
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    serverActions: {
      // Por defecto Next corta en 1 MB, y cualquier foto de teléfono pasa de eso.
      // Con 40 MB se pueden subir varias fotos de una sola vez.
      bodySizeLimit: '40mb',
    },
  },
};
export default nextConfig;
