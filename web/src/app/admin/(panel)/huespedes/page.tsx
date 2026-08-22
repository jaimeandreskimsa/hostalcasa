import Link from 'next/link';
import { Encabezado, Panel, Vacio } from '@/components/admin/Piezas';
import { getDb } from '@/lib/db';
import { clp } from '@/lib/formato';
import { fechaDiaMes } from '@/lib/fechas';

export const dynamic = 'force-dynamic';

export default async function Huespedes({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const q = (sp.q || '').trim();

  const lista = getDb()
    .prepare(
      `SELECT
         lower(trim(nombre || ' ' || apellido)) clave,
         MAX(nombre) nombre, MAX(apellido) apellido,
         MAX(email) email, MAX(telefono) telefono, MAX(pais) pais, MAX(documento) documento,
         COUNT(*) estadias, SUM(noches) noches, SUM(total) gastado,
         MAX(checkin) ultima, MIN(checkin) primera
       FROM reservas
       WHERE estado NOT IN ('cancelada','no_show')
         ${q ? "AND (nombre LIKE @q OR apellido LIKE @q OR email LIKE @q OR telefono LIKE @q)" : ''}
       GROUP BY clave
       ORDER BY ultima DESC
       LIMIT 300`
    )
    .all(q ? { q: `%${q}%` } : {}) as any[];

  const recurrentes = lista.filter((h) => h.estadias > 1).length;

  return (
    <>
      <Encabezado
        titulo="Huéspedes"
        bajada={`${lista.length} personas registradas · ${recurrentes} han vuelto más de una vez`}
        accion={
          <form action="/admin/huespedes" className="flex gap-2">
            <input name="q" defaultValue={q} placeholder="Buscar…" className="campo w-52 py-2 text-[0.85rem]" />
            <button className="btn btn-fantasma btn-sm text-cafe">Buscar</button>
          </form>
        }
      />
      <Panel sinPadding>
        {lista.length === 0 ? (
          <Vacio texto="Aún no hay huéspedes registrados." icono="personas" />
        ) : (
          <div className="overflow-x-auto">
            <table className="tabla-admin">
              <thead>
                <tr><th>Huésped</th><th>Contacto</th><th>País</th><th>Estadías</th><th>Noches</th><th>Gastado</th><th>Última visita</th></tr>
              </thead>
              <tbody>
                {lista.map((h) => (
                  <tr key={h.clave}>
                    <td>
                      <Link href={`/admin/reservas?q=${encodeURIComponent(h.nombre)}`} className="font-medium text-espresso hover:text-canela">
                        {h.nombre} {h.apellido}
                      </Link>
                      {h.estadias > 1 && <span className="ml-2 rounded-full bg-[#e4f0e4] px-2 py-0.5 text-[0.62rem] font-bold text-[#38663a]">RECURRENTE</span>}
                    </td>
                    <td className="text-[0.8rem] text-cafe/65">
                      {h.email && <span className="block truncate">{h.email}</span>}
                      {h.telefono && <span className="block">{h.telefono}</span>}
                    </td>
                    <td className="text-cafe/65">{h.pais}</td>
                    <td className="text-cafe/65">{h.estadias}</td>
                    <td className="text-cafe/65">{h.noches}</td>
                    <td className="tabular-nums font-medium text-espresso">{clp(h.gastado)}</td>
                    <td className="whitespace-nowrap text-cafe/65">{fechaDiaMes(h.ultima)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
