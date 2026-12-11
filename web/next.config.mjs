const SEGURIDAD = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['better-sqlite3', 'nodemailer'],
  images: { formats: ['image/webp'] },
  eslint: { ignoreDuringBuilds: true },
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Por defecto Next corta en 1 MB, y cualquier foto de teléfono pasa de eso.
      // Con 40 MB se pueden subir varias fotos de una sola vez.
      bodySizeLimit: '40mb',
    },
  },
  async headers() {
    return [
      { source: '/:path*', headers: SEGURIDAD },
      {
        // Fotos y videos del sitio: una semana en el navegador y se revalidan en
        // segundo plano. No es "immutable" porque un archivo puede reemplazarse
        // conservando el nombre.
        source: '/media/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        source: '/:archivo(logo-.*\\.png|logo-.*\\.webp|og\\.jpg)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        // Librería y estilo del mapa
        source: '/vendor/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      // El panel nunca debe quedar en cachés intermedios ni indexarse
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] },
    ];
  },
};
export default nextConfig;
