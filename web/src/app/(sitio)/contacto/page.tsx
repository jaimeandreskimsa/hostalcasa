import type { Metadata } from 'next';
import Cabecera from '@/components/sitio/Cabecera';
import FormularioContacto from '@/components/sitio/FormularioContacto';
import Icono from '@/components/ui/Icono';
import { Kicker, TituloSeccion } from '@/components/ui/Titulo';
import { getAjustes } from '@/lib/db';
import { medios } from '@/lib/contenido';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Contacto',
  description: 'Escríbenos o llámanos. Almirante Simpson 717, Coyhaique, Región de Aysén.',
};

export default function Contacto() {
  const a = getAjustes();
  const portada = medios('exterior').filter((m) => m.tipo === 'imagen')[2];

  const datos = [
    ['pin', 'Dirección', a.contacto_direccion, ''],
    ['telefono', 'Teléfono', a.contacto_telefono, `tel:${a.contacto_telefono.replace(/\s/g, '')}`],
    ['telefono', 'Móvil / WhatsApp', a.contacto_movil || a.contacto_telefono, `https://wa.me/${a.contacto_whatsapp}`],
    ['correo', 'Correo', a.contacto_email, `mailto:${a.contacto_email}`],
    ['reloj', 'Recepción', `Check-in desde ${a.checkin_hora} · Check-out hasta ${a.checkout_hora}`, ''],
    ['corazon', 'Instagram', a.instagram_usuario, a.instagram],
  ];

  return (
    <>
      <Cabecera
        kicker="Contacto"
        titulo="Escríbenos y"
        destacado="te respondemos"
        bajada="Para dudas, grupos grandes, estadías largas o simplemente para preguntar cómo está el clima allá abajo."
        imagen={portada?.url}
        thumb={portada?.thumb}
      />

      <section className="bg-nieve py-20 lg:py-28">
        <div className="contenedor grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div data-reveal="izq">
            <Kicker>Datos de la casa</Kicker>
            <TituloSeccion className="text-espresso">Estamos en Coyhaique todo el año</TituloSeccion>
            <ul className="mt-10 space-y-1">
              {datos.map(([ic, t, v, href]) => (
                <li key={t} className="group flex items-start gap-4 rounded-2xl px-4 py-4 transition-colors hover:bg-crema">
                  <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-crema text-cobre transition-colors group-hover:bg-white">
                    <Icono nombre={ic} className="h-4.5 w-4.5" />
                  </span>
                  <span>
                    <span className="block text-[0.68rem] uppercase tracking-[0.13em] text-cafe/50">{t}</span>
                    {href ? (
                      <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener" className="text-[0.95rem] font-medium text-espresso transition-colors hover:text-canela">
                        {v}
                      </a>
                    ) : (
                      <span className="text-[0.95rem] font-medium text-espresso">{v}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-cafe/10 shadow-[var(--sombra-suave)]">
              <iframe
                title="Mapa"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(a.mapa_lng) - 0.006}%2C${Number(a.mapa_lat) - 0.004}%2C${Number(a.mapa_lng) + 0.006}%2C${Number(a.mapa_lat) + 0.004}&layer=mapnik&marker=${a.mapa_lat}%2C${a.mapa_lng}`}
                className="h-72 w-full"
                loading="lazy"
              />
            </div>
          </div>

          <div className="tarjeta p-8 lg:p-10" data-reveal="der">
            <h2 className="font-display text-2xl text-espresso">Envíanos un mensaje</h2>
            <p className="mt-2 text-sm text-cafe/65">Respondemos dentro del día. Los campos con * son obligatorios.</p>
            <div className="mt-8">
              <FormularioContacto />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
