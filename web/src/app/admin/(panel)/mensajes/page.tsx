import { Encabezado, Panel, Vacio } from '@/components/admin/Piezas';
import { Confirmar } from '@/components/admin/Ui';
import { getDb } from '@/lib/db';
import { fechaLarga } from '@/lib/fechas';
import { accionLeerMensaje, accionEliminarMensaje } from '../../acciones';

export const dynamic = 'force-dynamic';

export default function Mensajes() {
  const lista = getDb().prepare('SELECT * FROM mensajes ORDER BY leido, creado_en DESC LIMIT 200').all() as any[];
  const nuevos = lista.filter((m) => !m.leido).length;

  return (
    <>
      <Encabezado titulo="Mensajes" bajada={`${lista.length} recibidos · ${nuevos} sin leer`} />
      {lista.length === 0 ? (
        <Panel><Vacio texto="Todavía no llegan mensajes del formulario de contacto." icono="correo" /></Panel>
      ) : (
        <div className="space-y-3">
          {lista.map((m) => (
            <article key={m.id} className={`rounded-[1.25rem] border p-5 transition-colors ${m.leido ? 'border-cafe/10 bg-white' : 'border-cobre/30 bg-[#fdf6ee]'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium text-espresso">
                    {m.nombre}
                    {!m.leido && <span className="rounded-full bg-fuego px-2 py-0.5 text-[0.6rem] font-bold text-white">NUEVO</span>}
                  </p>
                  <p className="mt-0.5 text-[0.76rem] text-cafe/55">
                    {m.email && <a href={`mailto:${m.email}`} className="text-canela hover:text-fuego">{m.email}</a>}
                    {m.email && m.telefono && ' · '}
                    {m.telefono && <a href={`tel:${m.telefono}`} className="text-canela hover:text-fuego">{m.telefono}</a>}
                    {(m.email || m.telefono) && ' · '}
                    {fechaLarga(m.creado_en.slice(0, 10))}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <form action={accionLeerMensaje}>
                    <input type="hidden" name="id" value={m.id} />
                    <button className="rounded-lg px-2.5 py-1.5 text-[0.75rem] font-semibold text-canela hover:bg-crema">
                      {m.leido ? 'Marcar sin leer' : 'Marcar leído'}
                    </button>
                  </form>
                  <form action={accionEliminarMensaje}>
                    <input type="hidden" name="id" value={m.id} />
                    <Confirmar mensaje="¿Eliminar este mensaje?" className="rounded-lg px-2.5 py-1.5 text-[0.75rem] font-semibold text-[#a2412a] hover:bg-[#fae5e0]">Eliminar</Confirmar>
                  </form>
                </div>
              </div>
              {m.asunto && <p className="mt-3 text-[0.82rem] font-semibold text-cafe/75">{m.asunto}</p>}
              <p className="mt-2 whitespace-pre-line text-[0.9rem] leading-relaxed text-cafe/80">{m.mensaje}</p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
