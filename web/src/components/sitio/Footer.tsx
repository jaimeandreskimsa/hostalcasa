import Link from 'next/link';
import { getAjustes } from '@/lib/db';
import { Marca } from '../ui/Logo';

export default function Footer() {
  const a = getAjustes();
  const anio = new Date().getFullYear();
  return (
    <footer className="seccion-oscura grano relative overflow-hidden">
      <div className="aurora opacity-25" />
      <div className="contenedor relative pb-10 pt-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div data-reveal>
            <Marca tono="claro" size="lg" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-arena/75">{a.sitio_tagline}</p>
            <p className="script mt-5 text-2xl text-cobre-claro">El calor del sur</p>
          </div>

          <div data-reveal style={{ ['--retraso' as string]: '80ms' }}>
            <h4 className="kicker text-cobre-claro">Navegar</h4>
            <ul className="mt-5 space-y-2.5 text-sm text-arena/75">
              {[
                ['/habitaciones', 'Habitaciones'],
                ['/la-casa', 'La casa'],
                ['/galeria', 'Galería'],
                ['/patagonia', 'Patagonia'],
                ['/reservar', 'Reservar'],
                ['/contacto', 'Contacto'],
              ].map(([h, l]) => (
                <li key={h}>
                  <Link href={h} className="transition-colors hover:text-white">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div data-reveal style={{ ['--retraso' as string]: '160ms' }}>
            <h4 className="kicker text-cobre-claro">La casa</h4>
            <ul className="mt-5 space-y-2.5 text-sm text-arena/75">
              <li>Check-in desde {a.checkin_hora}</li>
              <li>Check-out hasta {a.checkout_hora}</li>
              <li>Desayuno incluido</li>
              <li>Baño privado</li>
              <li>WiFi liberado</li>
              <li>Estacionamiento</li>
            </ul>
          </div>

          <div data-reveal style={{ ['--retraso' as string]: '240ms' }}>
            <h4 className="kicker text-cobre-claro">Contacto</h4>
            <ul className="mt-5 space-y-2.5 text-sm text-arena/75">
              <li>{a.contacto_direccion}</li>
              <li>
                <a href={`tel:${a.contacto_telefono.replace(/\s/g, '')}`} className="transition-colors hover:text-white">
                  {a.contacto_telefono}
                </a>
              </li>
              <li>
                <a href={`mailto:${a.contacto_email}`} className="transition-colors hover:text-white">
                  {a.contacto_email}
                </a>
              </li>
              <li>
                <a href={a.instagram} target="_blank" rel="noopener" className="transition-colors hover:text-white">
                  {a.instagram_usuario}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-arena/50 sm:flex-row">
          <p>© {anio} {a.sitio_nombre}. Coyhaique, Región de Aysén, Patagonia chilena.</p>
          <div className="flex items-center gap-5">
            <Link href="/politicas" className="transition-colors hover:text-arena">Políticas</Link>
            <Link href="/admin" className="transition-colors hover:text-arena">Administración</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
