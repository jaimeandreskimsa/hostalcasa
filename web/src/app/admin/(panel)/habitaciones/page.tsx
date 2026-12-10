import Link from 'next/link';
import { Encabezado, Panel, Vacio } from '@/components/admin/Piezas';
import { habitaciones, imagenesTodas } from '@/lib/reservas';
import { getDb } from '@/lib/db';
import { clp } from '@/lib/formato';

export const dynamic = 'force-dynamic';

export default function AdminHabitaciones() {
  const habs = habitaciones(false);
  const imgs = imagenesTodas();
  const conteos = getDb()
    .prepare("SELECT habitacion_id, COUNT(*) c FROM reservas WHERE estado NOT IN ('cancelada','no_show') GROUP BY habitacion_id")
    .all() as { habitacion_id: number; c: number }[];
  const mapa = Object.fromEntries(conteos.map((c) => [c.habitacion_id, c.c]));

  return (
    <>
      <Encabezado
        titulo="Habitaciones"
        bajada={`${habs.filter((h) => h.activa).length} publicadas de ${habs.length} · precios desde ${clp(Math.min(...habs.map((h) => h.precio_base)))}`}
        accion={<Link href="/admin/habitaciones/nueva" className="btn btn-cobre btn-sm">+ Nueva habitación</Link>}
      />

      {habs.length === 0 ? (
        <Panel><Vacio texto="Todavía no hay habitaciones cargadas." icono="cama" /></Panel>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {habs.map((h) => {
            const fotos = imgs[h.id] || [];
            return (
              <Link
                key={h.id}
                href={`/admin/habitaciones/${h.id}`}
                className="img-zoom group overflow-hidden rounded-[1.5rem] border border-cafe/10 bg-white shadow-[var(--sombra-suave)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--sombra-media)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-arena/40">
                  {fotos[0] ? (
                    <img src={fotos[0].thumb || fotos[0].url} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="grid h-full place-items-center text-[0.8rem] text-cafe/40">Sin fotos</div>
                  )}
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    {!h.activa && <span className="rounded-full bg-espresso/70 px-2.5 py-1 text-[0.65rem] font-semibold text-crema backdrop-blur">Oculta</span>}
                    {!!h.destacada && <span className="rounded-full bg-cobre/90 px-2.5 py-1 text-[0.65rem] font-semibold text-white backdrop-blur">Destacada</span>}
                  </div>
                  <span className="absolute bottom-3 right-3 rounded-full bg-crema/92 px-2.5 py-1 text-[0.72rem] font-semibold text-espresso backdrop-blur">
                    {fotos.length} {fotos.length === 1 ? 'foto' : 'fotos'}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg leading-tight text-espresso">{h.nombre}</h3>
                      <p className="mt-0.5 text-[0.75rem] text-cafe/50">{h.tipo} · {h.capacidad} pax · {h.unidades} {h.unidades === 1 ? 'habitación' : 'habitaciones'}</p>
                    </div>
                    <p className="shrink-0 font-display text-lg text-canela">{clp(h.precio_base)}</p>
                  </div>
                  <p className="mt-3 text-[0.78rem] text-cafe/55">{mapa[h.id] || 0} reservas registradas</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
