import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.SITIO_URL || 'https://hostalcasaarrayan.cl';
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/reserva/'] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
