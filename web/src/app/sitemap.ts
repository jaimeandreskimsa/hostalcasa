import type { MetadataRoute } from 'next';
import { habitaciones } from '@/lib/reservas';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.SITIO_URL || 'https://www.hostalcasaarrayan.cl';
  const fijas = ['', '/habitaciones', '/la-casa', '/galeria', '/patagonia', '/contacto', '/reservar', '/politicas'];
  return [
    ...fijas.map((r) => ({ url: `${base}${r}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: r === '' ? 1 : 0.8 })),
    ...habitaciones(true).map((h) => ({
      url: `${base}/habitaciones/${h.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
