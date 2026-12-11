import type { Metadata, Viewport } from 'next';
import { Fraunces, Manrope, Yellowtail } from 'next/font/google';
import './globals.css';

const display = Fraunces({
  subsets: ['latin'],
  variable: '--fuente-display',
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});
const sans = Manrope({ subsets: ['latin'], variable: '--fuente-sans', display: 'swap' });
const script = Yellowtail({ subsets: ['latin'], variable: '--fuente-script', weight: '400', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITIO_URL || 'https://www.hostalcasaarrayan.cl'),
  title: 'Hostal Casa Arrayán · Coyhaique, Patagonia',
  description:
    'El calor del sur en Coyhaique. Habitaciones con baño privado, desayuno incluido y calefacción autónoma, a pasos del centro y de la Carretera Austral.',
  keywords: ['hostal Coyhaique', 'alojamiento Patagonia', 'Casa Arrayán', 'Aysén', 'Carretera Austral', 'hospedaje Coyhaique'],
  openGraph: {
    type: 'website',
    locale: 'es_CL',
    siteName: 'Hostal Casa Arrayán',
    title: 'Hostal Casa Arrayán · El calor del sur',
    description: 'Hostal familiar en Coyhaique, Patagonia chilena. Desayuno incluido, baño privado y calidez sureña.',
  },
};

export const viewport: Viewport = {
  themeColor: '#2f1b12',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={`${display.variable} ${sans.variable} ${script.variable}`}>
      <head>
        <noscript>
          <style>{`[data-reveal],.revelar-lineas span > i{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
