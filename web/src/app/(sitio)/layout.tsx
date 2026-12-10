import type { Metadata } from 'next';
import Nav from '@/components/sitio/Nav';
import Footer from '@/components/sitio/Footer';
import Animaciones from '@/components/ui/Animaciones';
import BotonWhatsapp from '@/components/sitio/BotonWhatsapp';
import { getAjustes } from '@/lib/db';

export async function generateMetadata(): Promise<Metadata> {
  const a = getAjustes();
  return {
    title: { default: a.seo_titulo || a.sitio_nombre, template: `%s · ${a.sitio_nombre}` },
    description: a.seo_descripcion,
    openGraph: {
      title: a.seo_titulo || a.sitio_nombre,
      description: a.seo_descripcion,
      type: 'website',
      locale: 'es_CL',
      siteName: a.sitio_nombre,
      images: [{ url: '/og.jpg', width: 1200, height: 630, alt: a.sitio_nombre }],
    },
    twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
  };
}

export default function SitioLayout({ children }: { children: React.ReactNode }) {
  const a = getAjustes();
  const banner = a.banner_activo === '1' && a.banner_texto.trim();

  return (
    <>
      <Animaciones />
      {banner && (
        <div className="fixed inset-x-0 top-0 z-[60] bg-[linear-gradient(90deg,var(--color-cafe),var(--color-canela),var(--color-cobre))] px-4 py-2 text-center text-[0.8rem] font-medium text-crema">
          {a.banner_texto}
        </div>
      )}
      <Nav transparente />
      <main className={banner ? 'pt-9' : ''}>{children}</main>
      <Footer />
      <BotonWhatsapp
        numero={a.contacto_whatsapp}
        mensaje="¡Hola! Quiero consultar por disponibilidad en Hostal Casa Arrayán."
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'LodgingBusiness',
            name: a.sitio_nombre,
            description: a.seo_descripcion,
            image: `${(process.env.SITIO_URL || '').replace(/\/$/, '')}/og.jpg`,
            priceRange: '$$',
            address: {
              '@type': 'PostalAddress',
              streetAddress: a.contacto_direccion,
              addressLocality: 'Coyhaique',
              addressRegion: 'Aysén',
              addressCountry: 'CL',
            },
            geo: { '@type': 'GeoCoordinates', latitude: a.mapa_lat, longitude: a.mapa_lng },
            telephone: a.contacto_telefono,
            email: a.contacto_email,
            sameAs: [a.instagram, a.facebook].filter(Boolean),
            checkinTime: a.checkin_hora,
            checkoutTime: a.checkout_hora,
            amenityFeature: [
              { '@type': 'LocationFeatureSpecification', name: 'Desayuno incluido', value: true },
              { '@type': 'LocationFeatureSpecification', name: 'WiFi gratis', value: true },
              { '@type': 'LocationFeatureSpecification', name: 'Estacionamiento', value: true },
              { '@type': 'LocationFeatureSpecification', name: 'Baño privado', value: true },
            ],
          }),
        }}
      />
    </>
  );
}
