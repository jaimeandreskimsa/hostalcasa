'use client';
import { useActionState } from 'react';
import { BotonEnviar, Aviso } from './Ui';
import CampoArchivos from './CampoArchivos';

type Estado = { ok?: boolean; error?: string; mensaje?: string };

const TIPOS = ['Individual', 'Matrimonial', 'Doble Twin', 'Triple', 'Cuádruple', 'Familiar'];

export default function FormHabitacion({
  accion,
  hab,
}: {
  accion: (prev: Estado, fd: FormData) => Promise<Estado>;
  hab?: Record<string, any>;
}) {
  const [estado, enviar] = useActionState(accion, {});
  const h = hab || {};
  const amenities: string[] = h.amenities ? JSON.parse(h.amenities) : ['Baño privado', 'Agua caliente 24 h', 'Ropa de cama y toallas', 'Calefacción central', 'WiFi liberado', 'Desayuno incluido'];

  return (
    <form action={enviar} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      {h.id ? <input type="hidden" name="id" value={h.id} /> : null}

      <div className="space-y-6">
        <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
          <legend className="px-2 font-display text-lg text-espresso">Identidad</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="etiqueta" htmlFor="nombre">Nombre *</label>
              <input id="nombre" name="nombre" required defaultValue={h.nombre} className="campo" placeholder="Matrimonial Arrayán" />
            </div>
            <input type="hidden" name="numero" value={h.numero ?? 0} />
            <div>
              <label className="etiqueta" htmlFor="tipo">Tipo</label>
              <select id="tipo" name="tipo" defaultValue={h.tipo || 'Matrimonial'} className="campo">
                {TIPOS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="etiqueta" htmlFor="slug">URL (slug)</label>
              <input id="slug" name="slug" defaultValue={h.slug} className="campo" placeholder="se genera del nombre" />
            </div>
            <div className="sm:col-span-2">
              <label className="etiqueta" htmlFor="descripcion_corta">Descripción corta (aparece en las tarjetas)</label>
              <input id="descripcion_corta" name="descripcion_corta" defaultValue={h.descripcion_corta} className="campo" maxLength={140} />
            </div>
            <div className="sm:col-span-2">
              <label className="etiqueta" htmlFor="descripcion">Descripción completa</label>
              <textarea id="descripcion" name="descripcion" rows={4} defaultValue={h.descripcion} className="campo resize-none" />
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
          <legend className="px-2 font-display text-lg text-espresso">Capacidad y camas</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="etiqueta" htmlFor="unidades">¿Cuántas hay de este tipo?</label>
              <input id="unidades" name="unidades" type="number" min={1} max={50} defaultValue={h.unidades ?? 1} className="campo" required />
              <p className="mt-1.5 text-[0.72rem] text-cafe/50">Se pueden tomar tantas reservas simultáneas como habitaciones haya.</p>
            </div>
            <div>
              <label className="etiqueta" htmlFor="capacidad">Capacidad (personas por habitación)</label>
              <input id="capacidad" name="capacidad" type="number" min={1} max={10} defaultValue={h.capacidad ?? 2} className="campo" />
            </div>
            <div className="sm:col-span-2">
              <label className="etiqueta" htmlFor="camas">Camas</label>
              <input id="camas" name="camas" defaultValue={h.camas} className="campo" placeholder="1 cama queen" />
            </div>
            <input type="hidden" name="metros" value={h.metros ?? 0} />
          </div>
          <div className="mt-4">
            <label className="etiqueta" htmlFor="amenities">Comodidades (una por línea)</label>
            <textarea id="amenities" name="amenities" rows={6} defaultValue={amenities.join('\n')} className="campo resize-none font-mono text-[0.82rem]" />
          </div>
        </fieldset>
      </div>

      <div className="space-y-6 lg:sticky lg:top-6 lg:h-fit">
        <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
          <legend className="px-2 font-display text-lg text-espresso">Precio</legend>
          <div className="space-y-4">
            <div>
              <label className="etiqueta" htmlFor="precio_base">Tarifa por noche (CLP)</label>
              <input id="precio_base" name="precio_base" type="number" min={0} step={1000} defaultValue={h.precio_base ?? 65000} className="campo" required />
            </div>
            <div>
              <label className="etiqueta" htmlFor="precio_single">Tarifa para 1 sola persona (CLP)</label>
              <input id="precio_single" name="precio_single" type="number" min={0} step={1000} defaultValue={h.precio_single ?? 0} className="campo" />
              <p className="mt-1.5 text-[0.72rem] text-cafe/50">Déjalo en 0 si no aplica. Si lo llenas, se cobra ese valor cuando se aloja una sola persona.</p>
            </div>
            <div>
              <label className="etiqueta" htmlFor="precio_persona_extra">Persona adicional (CLP)</label>
              <input id="precio_persona_extra" name="precio_persona_extra" type="number" min={0} step={1000} defaultValue={h.precio_persona_extra ?? 0} className="campo" />
            </div>
            <p className="rounded-xl bg-crema px-4 py-3 text-[0.75rem] leading-relaxed text-cafe/65">
              Las temporadas y las tarifas por fecha se configuran en <strong>Tarifas y bloqueos</strong> y se aplican sobre este valor base.
            </p>
          </div>
        </fieldset>

        <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
          <legend className="px-2 font-display text-lg text-espresso">Publicación</legend>
          <div className="space-y-4">
            <div>
              <label className="etiqueta" htmlFor="orden">Orden en el listado</label>
              <input id="orden" name="orden" type="number" defaultValue={h.orden ?? 0} className="campo" />
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-crema px-4 py-3">
              <input type="checkbox" name="activa" defaultChecked={h.activa === undefined ? true : !!h.activa} className="h-4 w-4 accent-[#b07d56]" />
              <span className="text-[0.86rem] text-espresso">Visible en el sitio y reservable</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-crema px-4 py-3">
              <input type="checkbox" name="destacada" defaultChecked={!!h.destacada} className="h-4 w-4 accent-[#b07d56]" />
              <span className="text-[0.86rem] text-espresso">Destacar en la portada</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="rounded-[1.5rem] border border-cafe/10 bg-white p-6">
          <legend className="px-2 font-display text-lg text-espresso">Agregar fotos</legend>
          <CampoArchivos
            nombre="fotos"
            ayuda="Se convierten automáticamente a WebP optimizado (máx. 1800 px) al guardar."
          />
        </fieldset>

        <Aviso estado={estado} />
        <BotonEnviar className="btn btn-cobre w-full">{h.id ? 'Guardar cambios' : 'Crear habitación'}</BotonEnviar>
      </div>
    </form>
  );
}
