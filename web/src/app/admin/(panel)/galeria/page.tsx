import { Encabezado, Panel, Vacio } from '@/components/admin/Piezas';
import { BotonEnviar, Confirmar } from '@/components/admin/Ui';
import FormAccion from '@/components/admin/FormAccion';
import { medios } from '@/lib/contenido';
import { accionSubirMedios, accionEliminarMedio, accionAlternarMedio, accionActualizarMedio } from '../../acciones';

export const dynamic = 'force-dynamic';

const CATEGORIAS: [string, string][] = [
  ['hero', 'Portada (videos del inicio)'],
  ['comunes', 'Espacios comunes'],
  ['desayuno', 'Desayuno'],
  ['exterior', 'Exterior y fachada'],
  ['alrededores', 'Alrededores y Patagonia'],
  ['reel', 'Reel / video destacado'],
];

export default async function Galeria({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const cat = sp.cat || 'comunes';
  const lista = medios(cat, false);
  const totales = Object.fromEntries(CATEGORIAS.map(([k]) => [k, medios(k, false).length]));

  return (
    <>
      <Encabezado
        titulo="Fotos y videos del sitio"
        bajada="Lo que se ve en la portada, la galería y las secciones. Las fotos de habitaciones se administran dentro de cada habitación."
      />

      <div className="mb-6 sin-barra flex gap-2 overflow-x-auto">
        {CATEGORIAS.map(([k, l]) => (
          <a
            key={k}
            href={`/admin/galeria?cat=${k}`}
            className={`shrink-0 rounded-full px-4 py-2 text-[0.8rem] font-semibold transition-colors ${
              cat === k ? 'bg-cafe text-crema' : 'bg-white text-cafe/65 ring-1 ring-cafe/10 hover:bg-crema'
            }`}
          >
            {l} <span className="opacity-50">{totales[k] || 0}</span>
          </a>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_2fr]">
        <Panel titulo="Subir archivos">
          <FormAccion accion={accionSubirMedios}>
            <input type="hidden" name="categoria" value={cat} />
            <div>
              <label className="etiqueta" htmlFor="g-titulo">Título / descripción</label>
              <input id="g-titulo" name="titulo" className="campo" placeholder="Living con estufa a leña" />
            </div>
            <div>
              <label className="etiqueta" htmlFor="g-arch">Imágenes o videos</label>
              <input
                id="g-arch"
                type="file"
                name="archivos"
                multiple
                accept="image/*,video/mp4,video/webm"
                required
                className="w-full rounded-xl border border-dashed border-cafe/25 bg-crema/50 p-4 text-[0.82rem] text-cafe/70 file:mr-3 file:rounded-full file:border-0 file:bg-cafe file:px-4 file:py-2 file:text-[0.78rem] file:font-semibold file:text-crema hover:file:bg-canela"
              />
            </div>
            <BotonEnviar className="btn btn-cobre btn-sm w-full" cargando="Procesando…">Subir a “{CATEGORIAS.find(([k]) => k === cat)?.[1]}”</BotonEnviar>
            <p className="text-[0.73rem] leading-relaxed text-cafe/55">
              Las imágenes se convierten solas a WebP (máx. 1800 px) y se genera miniatura. Los videos se guardan tal cual:
              súbelos ya comprimidos, idealmente MP4 de menos de 10 MB.
            </p>
          </FormAccion>
        </Panel>

        <Panel titulo={`${lista.length} ${lista.length === 1 ? 'archivo' : 'archivos'}`} sinPadding>
          {lista.length === 0 ? (
            <Vacio texto="Nada cargado en esta categoría todavía." icono="mapa" />
          ) : (
            <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 lg:grid-cols-4">
              {lista.map((m) => (
                <div key={m.id} className={`group overflow-hidden rounded-xl border border-cafe/10 bg-white ${m.activo ? '' : 'opacity-45'}`}>
                  <div className="relative aspect-square bg-arena/30">
                    {m.tipo === 'video' ? (
                      m.poster ? (
                        <img src={m.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <video src={m.url} muted className="h-full w-full object-cover" />
                      )
                    ) : (
                      <img src={m.thumb || m.url} alt={m.alt} className="h-full w-full object-cover" loading="lazy" />
                    )}
                    {m.tipo === 'video' && (
                      <span className="absolute left-2 top-2 rounded-full bg-espresso/70 px-2 py-0.5 text-[0.6rem] font-bold text-crema backdrop-blur">VIDEO</span>
                    )}
                  </div>
                  <form action={accionActualizarMedio} className="space-y-2 p-2.5">
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="alt" value={m.alt} />
                    <input name="titulo" defaultValue={m.titulo} placeholder="Título" className="w-full rounded-lg border border-cafe/12 px-2 py-1.5 text-[0.72rem] outline-none focus:border-cobre" />
                    <div className="flex items-center gap-1.5">
                      <select name="categoria" defaultValue={m.categoria} className="min-w-0 flex-1 rounded-lg border border-cafe/12 px-1.5 py-1 text-[0.68rem] outline-none focus:border-cobre">
                        {CATEGORIAS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                      </select>
                      <input name="orden" type="number" defaultValue={m.orden} className="w-12 rounded-lg border border-cafe/12 px-1.5 py-1 text-[0.68rem] outline-none focus:border-cobre" />
                    </div>
                    <label className="flex items-center gap-1.5 text-[0.68rem] text-cafe/60">
                      <input type="checkbox" name="activo" defaultChecked={!!m.activo} className="h-3.5 w-3.5 accent-[#b07d56]" />
                      Visible
                    </label>
                    <button className="w-full rounded-lg bg-cafe py-1.5 text-[0.68rem] font-semibold text-crema transition-colors hover:bg-canela">Guardar</button>
                  </form>
                  <div className="flex border-t border-cafe/8">
                    <form action={accionAlternarMedio} className="flex-1">
                      <input type="hidden" name="id" value={m.id} />
                      <button className="w-full py-1.5 text-[0.66rem] text-cafe/60 transition-colors hover:bg-crema">{m.activo ? 'Ocultar' : 'Mostrar'}</button>
                    </form>
                    <form action={accionEliminarMedio} className="flex-1 border-l border-cafe/8">
                      <input type="hidden" name="id" value={m.id} />
                      <Confirmar mensaje="¿Eliminar este archivo del sitio?" className="w-full py-1.5 text-[0.66rem] text-[#a2412a] transition-colors hover:bg-[#fae5e0]">Eliminar</Confirmar>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
