import Link from 'next/link';
import { Encabezado, Panel } from '@/components/admin/Piezas';
import { BotonEnviar, Confirmar } from '@/components/admin/Ui';
import FormAccion from '@/components/admin/FormAccion';
import Icono from '@/components/ui/Icono';
import { getAjustes } from '@/lib/db';
import { servicios, testimonios, atracciones } from '@/lib/contenido';
import {
  accionGuardarContenido, accionGuardarServicio, accionEliminarServicio,
  accionGuardarTestimonio, accionEliminarTestimonio, accionGuardarAtraccion, accionEliminarAtraccion,
} from '../../acciones';

export const dynamic = 'force-dynamic';

const PESTANAS: [string, string][] = [
  ['textos', 'Textos del sitio'],
  ['servicios', 'Servicios'],
  ['resenas', 'Reseñas'],
  ['lugares', 'Patagonia'],
];

const ICONOS = ['desayuno', 'leña', 'bano', 'wifi', 'auto', 'mapa', 'mochila', 'ropa', 'estrella', 'montana', 'llave', 'reloj', 'corazon', 'cama', 'tv'];

export default async function Contenido({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const tab = sp.tab || 'textos';
  const a = getAjustes();
  const servs = servicios(false);
  const resenas = testimonios(false);
  const lugares = atracciones(false);

  return (
    <>
      <Encabezado titulo="Contenido del sitio" bajada="Todo lo que se lee y se muestra en la web pública." />

      <div className="mb-6 sin-barra flex gap-2 overflow-x-auto">
        {PESTANAS.map(([k, l]) => (
          <Link
            key={k}
            href={`/admin/contenido?tab=${k}`}
            className={`shrink-0 rounded-full px-4 py-2 text-[0.82rem] font-semibold transition-colors ${
              tab === k ? 'bg-cafe text-crema' : 'bg-white text-cafe/65 ring-1 ring-cafe/10 hover:bg-crema'
            }`}
          >
            {l}
          </Link>
        ))}
      </div>

      {tab === 'textos' && (
        <FormAccion accion={accionGuardarContenido} className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-2">
            <Panel titulo="Portada">
              <div className="space-y-4">
                <div>
                  <label className="etiqueta" htmlFor="hero_kicker">Línea superior</label>
                  <input id="hero_kicker" name="hero_kicker" defaultValue={a.hero_kicker} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="hero_titulo">Título principal</label>
                  <input id="hero_titulo" name="hero_titulo" defaultValue={a.hero_titulo} className="campo" />
                  <p className="mt-1.5 text-[0.72rem] text-cafe/50">La última palabra se resalta con degradado automáticamente.</p>
                </div>
                <div>
                  <label className="etiqueta" htmlFor="hero_subtitulo">Bajada</label>
                  <textarea id="hero_subtitulo" name="hero_subtitulo" rows={3} defaultValue={a.hero_subtitulo} className="campo resize-none" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="sitio_tagline">Lema (pie de página)</label>
                  <input id="sitio_tagline" name="sitio_tagline" defaultValue={a.sitio_tagline} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="marquesina_items">Cinta que se desliza bajo la portada</label>
                  <textarea id="marquesina_items" name="marquesina_items" rows={6} defaultValue={a.marquesina_items} className="campo resize-none" />
                  <p className="mt-1.5 text-[0.72rem] text-cafe/50">Una frase por línea. Se repiten en bucle de izquierda a derecha.</p>
                </div>
              </div>
            </Panel>

            <Panel titulo="Sobre la casa">
              <div className="space-y-4">
                <div>
                  <label className="etiqueta" htmlFor="sobre_titulo">Título</label>
                  <input id="sobre_titulo" name="sobre_titulo" defaultValue={a.sobre_titulo} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="sobre_texto">Primer párrafo</label>
                  <textarea id="sobre_texto" name="sobre_texto" rows={4} defaultValue={a.sobre_texto} className="campo resize-none" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="sobre_texto_2">Segundo párrafo</label>
                  <textarea id="sobre_texto_2" name="sobre_texto_2" rows={4} defaultValue={a.sobre_texto_2} className="campo resize-none" />
                </div>
              </div>
            </Panel>

            <Panel titulo="Desayuno">
              <div className="space-y-4">
                <div>
                  <label className="etiqueta" htmlFor="desayuno_titulo">Título</label>
                  <input id="desayuno_titulo" name="desayuno_titulo" defaultValue={a.desayuno_titulo} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="desayuno_texto">Descripción</label>
                  <textarea id="desayuno_texto" name="desayuno_texto" rows={4} defaultValue={a.desayuno_texto} className="campo resize-none" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="desayuno_horario">Horario</label>
                  <input id="desayuno_horario" name="desayuno_horario" defaultValue={a.desayuno_horario} className="campo" />
                </div>
              </div>
            </Panel>

            <Panel titulo="Reservas y avisos">
              <div className="space-y-4">
                <div>
                  <label className="etiqueta" htmlFor="reserva_mensaje">Mensaje al reservar</label>
                  <textarea id="reserva_mensaje" name="reserva_mensaje" rows={3} defaultValue={a.reserva_mensaje} className="campo resize-none" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="politica_cancelacion">Política de cancelación</label>
                  <textarea id="politica_cancelacion" name="politica_cancelacion" rows={3} defaultValue={a.politica_cancelacion} className="campo resize-none" />
                </div>
                <input type="hidden" name="__check_reservas_activas" value="1" />
                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-crema px-4 py-3">
                  <input type="checkbox" name="reservas_activas" value="1" defaultChecked={a.reservas_activas === '1'} className="h-4 w-4 accent-[#b07d56]" />
                  <span className="text-[0.86rem] text-espresso">Aceptar reservas en línea</span>
                </label>
              </div>
            </Panel>
          </div>
          <BotonEnviar className="btn btn-cobre">Guardar textos</BotonEnviar>
        </FormAccion>
      )}

      {tab === 'servicios' && (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
          <Panel titulo="Agregar servicio">
            <FormAccion accion={accionGuardarServicio}>
              <div>
                <label className="etiqueta" htmlFor="s-titulo">Título</label>
                <input id="s-titulo" name="titulo" required className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="s-desc">Descripción</label>
                <textarea id="s-desc" name="descripcion" rows={3} className="campo resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="etiqueta" htmlFor="s-icono">Ícono</label>
                  <select id="s-icono" name="icono" className="campo">{ICONOS.map((i) => <option key={i}>{i}</option>)}</select>
                </div>
                <div>
                  <label className="etiqueta" htmlFor="s-orden">Orden</label>
                  <input id="s-orden" name="orden" type="number" defaultValue={servs.length} className="campo" />
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" name="activo" defaultChecked className="h-4 w-4 accent-[#b07d56]" /><span className="text-[0.85rem]">Visible</span></label>
              <BotonEnviar className="btn btn-cobre btn-sm w-full">Agregar</BotonEnviar>
            </FormAccion>
          </Panel>

          <div className="space-y-3">
            {servs.map((s) => (
              <Panel key={s.id}>
                <FormAccion accion={accionGuardarServicio} className="space-y-3">
                  <input type="hidden" name="id" value={s.id} />
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-crema text-cobre"><Icono nombre={s.icono} className="h-5 w-5" /></span>
                    <input name="titulo" defaultValue={s.titulo} className="campo flex-1" />
                  </div>
                  <textarea name="descripcion" rows={2} defaultValue={s.descripcion} className="campo resize-none" />
                  <div className="flex flex-wrap items-center gap-3">
                    <select name="icono" defaultValue={s.icono} className="campo w-36 py-2 text-[0.8rem]">{ICONOS.map((i) => <option key={i}>{i}</option>)}</select>
                    <input name="orden" type="number" defaultValue={s.orden} className="campo w-20 py-2 text-[0.8rem]" />
                    <label className="flex items-center gap-1.5 text-[0.8rem] text-cafe/70"><input type="checkbox" name="activo" defaultChecked={!!s.activo} className="h-4 w-4 accent-[#b07d56]" />Visible</label>
                    <BotonEnviar className="btn btn-sm btn-cobre ml-auto">Guardar</BotonEnviar>
                  </div>
                </FormAccion>
                <form action={accionEliminarServicio} className="mt-2 text-right">
                  <input type="hidden" name="id" value={s.id} />
                  <Confirmar mensaje={`¿Eliminar "${s.titulo}"?`} className="rounded-lg px-2 py-1 text-[0.75rem] text-[#a2412a] hover:bg-[#fae5e0]">Eliminar</Confirmar>
                </form>
              </Panel>
            ))}
          </div>
        </div>
      )}

      {tab === 'resenas' && (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
          <Panel titulo="Agregar reseña">
            <FormAccion accion={accionGuardarTestimonio}>
              <p className="rounded-xl bg-crema px-4 py-3 text-[0.76rem] leading-relaxed text-cafe/65">
                Carga aquí opiniones reales de tus huéspedes (Booking, Google, libro de visitas). La sección solo aparece
                en la portada si hay al menos una publicada.
              </p>
              <div>
                <label className="etiqueta" htmlFor="r-nombre">Nombre</label>
                <input id="r-nombre" name="nombre" required className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="r-proc">Procedencia</label>
                <input id="r-proc" name="procedencia" className="campo" placeholder="Santiago, Chile" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="r-texto">Comentario</label>
                <textarea id="r-texto" name="texto" rows={4} required className="campo resize-none" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="etiqueta" htmlFor="r-punt">Estrellas</label>
                  <select id="r-punt" name="puntaje" defaultValue={5} className="campo">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}</select>
                </div>
                <div>
                  <label className="etiqueta" htmlFor="r-fecha">Fecha</label>
                  <input id="r-fecha" name="fecha" className="campo" placeholder="Marzo 2026" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="r-orden">Orden</label>
                  <input id="r-orden" name="orden" type="number" defaultValue={resenas.length} className="campo" />
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" name="activo" defaultChecked className="h-4 w-4 accent-[#b07d56]" /><span className="text-[0.85rem]">Publicada</span></label>
              <BotonEnviar className="btn btn-cobre btn-sm w-full">Agregar reseña</BotonEnviar>
            </FormAccion>
          </Panel>

          <div className="space-y-3">
            {resenas.length === 0 && <Panel><p className="text-sm text-cafe/50">Sin reseñas cargadas.</p></Panel>}
            {resenas.map((t) => (
              <Panel key={t.id}>
                <FormAccion accion={accionGuardarTestimonio} className="space-y-3">
                  <input type="hidden" name="id" value={t.id} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input name="nombre" defaultValue={t.nombre} className="campo" />
                    <input name="procedencia" defaultValue={t.procedencia} className="campo" />
                  </div>
                  <textarea name="texto" rows={3} defaultValue={t.texto} className="campo resize-none" />
                  <div className="flex flex-wrap items-center gap-3">
                    <select name="puntaje" defaultValue={t.puntaje} className="campo w-20 py-2 text-[0.8rem]">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}★</option>)}</select>
                    <input name="fecha" defaultValue={t.fecha} className="campo w-32 py-2 text-[0.8rem]" />
                    <input name="orden" type="number" defaultValue={t.orden} className="campo w-20 py-2 text-[0.8rem]" />
                    <label className="flex items-center gap-1.5 text-[0.8rem] text-cafe/70"><input type="checkbox" name="activo" defaultChecked={!!t.activo} className="h-4 w-4 accent-[#b07d56]" />Publicada</label>
                    <BotonEnviar className="btn btn-sm btn-cobre ml-auto">Guardar</BotonEnviar>
                  </div>
                </FormAccion>
                <form action={accionEliminarTestimonio} className="mt-2 text-right">
                  <input type="hidden" name="id" value={t.id} />
                  <Confirmar mensaje="¿Eliminar esta reseña?" className="rounded-lg px-2 py-1 text-[0.75rem] text-[#a2412a] hover:bg-[#fae5e0]">Eliminar</Confirmar>
                </form>
              </Panel>
            ))}
          </div>
        </div>
      )}

      {tab === 'lugares' && (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
          <Panel titulo="Agregar lugar">
            <FormAccion accion={accionGuardarAtraccion}>
              <div>
                <label className="etiqueta" htmlFor="l-titulo">Nombre del lugar</label>
                <input id="l-titulo" name="titulo" required className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="l-desc">Descripción</label>
                <textarea id="l-desc" name="descripcion" rows={3} className="campo resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="etiqueta" htmlFor="l-dist">Distancia</label>
                  <input id="l-dist" name="distancia" className="campo" placeholder="95 km" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="l-orden">Orden</label>
                  <input id="l-orden" name="orden" type="number" defaultValue={lugares.length} className="campo" />
                </div>
              </div>
              <div>
                <label className="etiqueta" htmlFor="l-arch">Foto</label>
                <input id="l-arch" type="file" name="archivo" accept="image/*" className="w-full rounded-xl border border-dashed border-cafe/25 bg-crema/50 p-3 text-[0.8rem] text-cafe/70 file:mr-3 file:rounded-full file:border-0 file:bg-cafe file:px-3 file:py-1.5 file:text-[0.75rem] file:font-semibold file:text-crema" />
              </div>
              <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" name="activo" defaultChecked className="h-4 w-4 accent-[#b07d56]" /><span className="text-[0.85rem]">Visible</span></label>
              <BotonEnviar className="btn btn-cobre btn-sm w-full">Agregar lugar</BotonEnviar>
            </FormAccion>
          </Panel>

          <div className="space-y-3">
            {lugares.map((l) => (
              <Panel key={l.id}>
                <FormAccion accion={accionGuardarAtraccion} className="space-y-3">
                  <input type="hidden" name="id" value={l.id} />
                  <input type="hidden" name="imagen" value={l.imagen} />
                  <div className="flex gap-4">
                    {l.imagen && <img src={l.imagen} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover" />}
                    <div className="min-w-0 flex-1 space-y-2">
                      <input name="titulo" defaultValue={l.titulo} className="campo" />
                      <div className="flex gap-2">
                        <input name="distancia" defaultValue={l.distancia} className="campo w-28 py-2 text-[0.8rem]" />
                        <input name="orden" type="number" defaultValue={l.orden} className="campo w-20 py-2 text-[0.8rem]" />
                        <label className="flex items-center gap-1.5 text-[0.8rem] text-cafe/70"><input type="checkbox" name="activo" defaultChecked={!!l.activo} className="h-4 w-4 accent-[#b07d56]" />Visible</label>
                      </div>
                    </div>
                  </div>
                  <textarea name="descripcion" rows={2} defaultValue={l.descripcion} className="campo resize-none" />
                  <div className="flex items-center gap-3">
                    <input type="file" name="archivo" accept="image/*" className="min-w-0 flex-1 text-[0.75rem] text-cafe/60 file:mr-2 file:rounded-full file:border-0 file:bg-crema file:px-3 file:py-1 file:text-[0.72rem] file:text-cafe" />
                    <BotonEnviar className="btn btn-sm btn-cobre">Guardar</BotonEnviar>
                  </div>
                </FormAccion>
                <form action={accionEliminarAtraccion} className="mt-2 text-right">
                  <input type="hidden" name="id" value={l.id} />
                  <Confirmar mensaje={`¿Eliminar "${l.titulo}"?`} className="rounded-lg px-2 py-1 text-[0.75rem] text-[#a2412a] hover:bg-[#fae5e0]">Eliminar</Confirmar>
                </form>
              </Panel>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
