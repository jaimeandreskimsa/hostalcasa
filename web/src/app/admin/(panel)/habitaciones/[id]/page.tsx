import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Encabezado, Panel } from '@/components/admin/Piezas';
import { Confirmar } from '@/components/admin/Ui';
import FormHabitacion from '@/components/admin/FormHabitacion';
import { habitacion, imagenesDe } from '@/lib/reservas';
import { getDb } from '@/lib/db';
import { clp } from '@/lib/formato';
import { fechaDiaMes, hoy } from '@/lib/fechas';
import { accionGuardarHabitacion, accionEliminarHabitacion, accionEliminarFoto, accionPortada, accionMoverFoto } from '../../../acciones';

export const dynamic = 'force-dynamic';

export default async function EditarHabitacion({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const h = habitacion(Number(id));
  if (!h) notFound();
  const fotos = imagenesDe(h.id);
  const proximas = getDb()
    .prepare("SELECT * FROM reservas WHERE habitacion_id=? AND checkout >= ? AND estado NOT IN ('cancelada','no_show') ORDER BY checkin LIMIT 6")
    .all(h.id, hoy()) as any[];

  return (
    <>
      <Encabezado
        titulo={h.nombre}
        bajada={`${h.tipo} · ${h.unidades} ${h.unidades === 1 ? 'habitación' : 'habitaciones'} · ${clp(h.precio_base)} por noche`}
        accion={
          <div className="flex gap-2">
            <Link href={`/habitaciones/${h.slug}`} target="_blank" className="btn btn-fantasma btn-sm text-cafe">Ver en el sitio</Link>
            <Link href="/admin/habitaciones" className="btn btn-fantasma btn-sm text-cafe">Volver</Link>
          </div>
        }
      />

      <div className="mb-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Panel titulo={`Fotos (${fotos.length})`} sinPadding>
          {fotos.length === 0 ? (
            <p className="p-6 text-sm text-cafe/50">Sin fotos todavía. Súbelas desde el formulario de abajo.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 lg:grid-cols-4">
              {fotos.map((f, i) => (
                <div key={f.id} className="group relative overflow-hidden rounded-xl border border-cafe/10 bg-arena/30">
                  <img src={f.thumb || f.url} alt={f.alt} className="aspect-square w-full object-cover" loading="lazy" />
                  {!!f.portada && (
                    <span className="absolute left-2 top-2 rounded-full bg-cobre px-2 py-0.5 text-[0.6rem] font-bold text-white">PORTADA</span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-espresso/75 p-1.5 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                    <form action={accionMoverFoto}>
                      <input type="hidden" name="id" value={f.id} /><input type="hidden" name="dir" value={-1} />
                      <button disabled={i === 0} className="rounded px-1.5 py-1 text-[0.7rem] text-crema hover:bg-white/15 disabled:opacity-25" title="Mover antes">←</button>
                    </form>
                    {!f.portada && (
                      <form action={accionPortada}>
                        <input type="hidden" name="id" value={f.id} /><input type="hidden" name="habitacion_id" value={h.id} />
                        <button className="rounded px-1.5 py-1 text-[0.7rem] text-crema hover:bg-white/15" title="Usar como portada">★</button>
                      </form>
                    )}
                    <form action={accionEliminarFoto}>
                      <input type="hidden" name="id" value={f.id} />
                      <Confirmar mensaje="¿Eliminar esta foto?" className="rounded px-1.5 py-1 text-[0.7rem] text-crema hover:bg-[#a2412a]">✕</Confirmar>
                    </form>
                    <form action={accionMoverFoto}>
                      <input type="hidden" name="id" value={f.id} /><input type="hidden" name="dir" value={1} />
                      <button disabled={i === fotos.length - 1} className="rounded px-1.5 py-1 text-[0.7rem] text-crema hover:bg-white/15 disabled:opacity-25" title="Mover después">→</button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel titulo="Próximas reservas" sinPadding>
          {proximas.length === 0 ? (
            <p className="p-6 text-sm text-cafe/50">Sin reservas próximas para esta habitación.</p>
          ) : (
            <ul className="divide-y divide-cafe/8">
              {proximas.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/reservas/${r.id}`} className="flex items-center justify-between px-5 py-3 text-[0.84rem] transition-colors hover:bg-crema/60">
                    <span className="font-medium text-espresso">{r.nombre} {r.apellido}</span>
                    <span className="text-[0.75rem] text-cafe/55">{fechaDiaMes(r.checkin)} → {fechaDiaMes(r.checkout)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <h2 className="mb-4 font-display text-xl text-espresso">Datos de la habitación</h2>
      <FormHabitacion accion={accionGuardarHabitacion} hab={h as unknown as Record<string, any>} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[1.25rem] border border-[#e6b8ab] bg-[#fdf0ec] p-5">
        <div>
          <p className="font-semibold text-[#a2412a]">Eliminar habitación</p>
          <p className="text-[0.82rem] text-[#a2412a]/70">Se borran también sus fotos. Las reservas asociadas quedan sin habitación. Si solo quieres sacarla del sitio, desmarca “visible”.</p>
        </div>
        <form action={accionEliminarHabitacion}>
          <input type="hidden" name="id" value={h.id} />
          <Confirmar mensaje={`¿Eliminar "${h.nombre}"? No se puede deshacer.`} className="btn btn-sm bg-[#a2412a] text-white">Eliminar</Confirmar>
        </form>
      </div>
    </>
  );
}
