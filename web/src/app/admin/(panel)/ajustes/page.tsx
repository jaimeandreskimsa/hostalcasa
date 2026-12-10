import { Encabezado, Panel } from '@/components/admin/Piezas';
import { BotonEnviar, Confirmar } from '@/components/admin/Ui';
import FormAccion from '@/components/admin/FormAccion';
import { getAjustes, getDb } from '@/lib/db';
import { sesionActual } from '@/lib/auth';
import { fechaLarga } from '@/lib/fechas';
import { listarRespaldos } from '@/lib/respaldos';
import { accionGuardarContenido, accionCrearUsuario, accionCambiarPassword, accionEliminarUsuario, accionProbarCorreo } from '../../acciones';

export const dynamic = 'force-dynamic';

export default async function Ajustes() {
  const a = getAjustes();
  const sesion = await sesionActual();
  const usuarios = getDb().prepare('SELECT id, email, nombre, rol, creado_en FROM usuarios ORDER BY id').all() as any[];
  const respaldos = listarRespaldos();
  const bitacora = getDb().prepare('SELECT * FROM bitacora ORDER BY id DESC LIMIT 12').all() as any[];

  return (
    <>
      <Encabezado titulo="Ajustes" bajada="Datos de contacto, horarios y accesos al panel." />

      <div className="grid gap-6 xl:grid-cols-2">
        <FormAccion accion={accionGuardarContenido} className="space-y-6 xl:col-span-2">
          <div className="grid gap-6 xl:grid-cols-2">
            <Panel titulo="Contacto y ubicación">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="etiqueta" htmlFor="sitio_nombre">Nombre del hostal</label>
                  <input id="sitio_nombre" name="sitio_nombre" defaultValue={a.sitio_nombre} className="campo" />
                </div>
                <div className="sm:col-span-2">
                  <label className="etiqueta" htmlFor="contacto_direccion">Dirección</label>
                  <input id="contacto_direccion" name="contacto_direccion" defaultValue={a.contacto_direccion} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="contacto_telefono">Teléfono fijo</label>
                  <input id="contacto_telefono" name="contacto_telefono" defaultValue={a.contacto_telefono} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="contacto_movil">Móvil</label>
                  <input id="contacto_movil" name="contacto_movil" defaultValue={a.contacto_movil} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="contacto_whatsapp">WhatsApp (solo números, con código país)</label>
                  <input id="contacto_whatsapp" name="contacto_whatsapp" defaultValue={a.contacto_whatsapp} className="campo" placeholder="56947355982" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="contacto_email">Correo</label>
                  <input id="contacto_email" name="contacto_email" type="email" defaultValue={a.contacto_email} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="instagram">Instagram (URL)</label>
                  <input id="instagram" name="instagram" defaultValue={a.instagram} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="instagram_usuario">Usuario de Instagram</label>
                  <input id="instagram_usuario" name="instagram_usuario" defaultValue={a.instagram_usuario} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="mapa_lat">Latitud</label>
                  <input id="mapa_lat" name="mapa_lat" defaultValue={a.mapa_lat} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="mapa_lng">Longitud</label>
                  <input id="mapa_lng" name="mapa_lng" defaultValue={a.mapa_lng} className="campo" />
                </div>
              </div>
            </Panel>

            <Panel titulo="Operación">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="etiqueta" htmlFor="checkin_hora">Hora de check-in</label>
                  <input id="checkin_hora" name="checkin_hora" defaultValue={a.checkin_hora} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="checkout_hora">Hora de check-out</label>
                  <input id="checkout_hora" name="checkout_hora" defaultValue={a.checkout_hora} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="min_noches">Mínimo de noches</label>
                  <input id="min_noches" name="min_noches" type="number" min={1} defaultValue={a.min_noches} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="max_anticipacion_dias">Anticipación máxima (días)</label>
                  <input id="max_anticipacion_dias" name="max_anticipacion_dias" type="number" min={1} defaultValue={a.max_anticipacion_dias} className="campo" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="abono_porcentaje">Abono para confirmar (%)</label>
                  <input id="abono_porcentaje" name="abono_porcentaje" type="number" min={0} max={100} defaultValue={a.abono_porcentaje} className="campo" />
                  <p className="mt-1.5 text-[0.72rem] text-cafe/50">Se cobra en línea con Flow al reservar. Con 0 no se cobra abono.</p>
                </div>
                <div>
                  <label className="etiqueta" htmlFor="abono_minutos">Plazo para pagarlo (minutos)</label>
                  <input id="abono_minutos" name="abono_minutos" type="number" min={5} max={1440} defaultValue={a.abono_minutos} className="campo" />
                  <p className="mt-1.5 text-[0.72rem] text-cafe/50">Pasado ese tiempo la reserva se anula sola.</p>
                </div>
                <div className="sm:col-span-2">
                  <label className="etiqueta" htmlFor="seo_titulo">Título SEO</label>
                  <input id="seo_titulo" name="seo_titulo" defaultValue={a.seo_titulo} className="campo" />
                </div>
                <div className="sm:col-span-2">
                  <label className="etiqueta" htmlFor="seo_descripcion">Descripción SEO</label>
                  <textarea id="seo_descripcion" name="seo_descripcion" rows={3} defaultValue={a.seo_descripcion} className="campo resize-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="etiqueta" htmlFor="banner_texto">Aviso en el sitio (opcional)</label>
                  <input id="banner_texto" name="banner_texto" defaultValue={a.banner_texto} className="campo" placeholder="Cerrado por vacaciones del 1 al 10 de julio" />
                </div>
                <input type="hidden" name="__check_banner_activo" value="1" />
                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-crema px-4 py-3 sm:col-span-2">
                  <input type="checkbox" name="banner_activo" value="1" defaultChecked={a.banner_activo === '1'} className="h-4 w-4 accent-[#b07d56]" />
                  <span className="text-[0.86rem] text-espresso">Mostrar el aviso en el sitio</span>
                </label>
              </div>
            </Panel>
          </div>
          <BotonEnviar className="btn btn-cobre">Guardar ajustes</BotonEnviar>
        </FormAccion>

        <Panel titulo="Avisos de nuevas reservas" className="xl:col-span-2">
          <div className="grid gap-8 lg:grid-cols-2">
            <FormAccion accion={accionGuardarContenido} className="space-y-4">
              <p className="text-[0.84rem] leading-relaxed text-cafe/70">
                Cada vez que entre una reserva por la web se envía un correo con los datos del huésped.
                Sirve cualquier casilla: la del hostal, Gmail o la de tu proveedor.
              </p>
              <div>
                <label className="etiqueta" htmlFor="notificar_email">Avisar a este correo</label>
                <input id="notificar_email" name="notificar_email" type="email" defaultValue={a.notificar_email} className="campo" placeholder={a.contacto_email} />
              </div>
              <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
                <div>
                  <label className="etiqueta" htmlFor="smtp_host">Servidor de salida (SMTP)</label>
                  <input id="smtp_host" name="smtp_host" defaultValue={a.smtp_host} className="campo" placeholder="smtp.gmail.com" />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="smtp_puerto">Puerto</label>
                  <input id="smtp_puerto" name="smtp_puerto" defaultValue={a.smtp_puerto} className="campo" placeholder="587" />
                </div>
              </div>
              <div>
                <label className="etiqueta" htmlFor="smtp_usuario">Usuario</label>
                <input id="smtp_usuario" name="smtp_usuario" defaultValue={a.smtp_usuario} className="campo" autoComplete="off" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="smtp_password">Contraseña</label>
                <input id="smtp_password" name="smtp_password" type="password" className="campo" autoComplete="new-password" placeholder={a.smtp_password ? '•••••••• (guardada — escribe solo para cambiarla)' : ''} />
                <p className="mt-1.5 text-[0.72rem] text-cafe/50">
                  Con Gmail no sirve la contraseña normal: hay que crear una “contraseña de aplicación”.
                </p>
              </div>
              <div>
                <label className="etiqueta" htmlFor="smtp_desde">Remitente (opcional)</label>
                <input id="smtp_desde" name="smtp_desde" defaultValue={a.smtp_desde} className="campo" placeholder={'"Casa Arrayán" <reservas@hostalcasaarrayan.cl>'} />
              </div>
              <input type="hidden" name="__check_notificar_activo" value="1" />
              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-crema px-4 py-3">
                <input type="checkbox" name="notificar_activo" value="1" defaultChecked={a.notificar_activo === '1'} className="h-4 w-4 accent-[#b07d56]" />
                <span className="text-[0.86rem] text-espresso">Enviar aviso al recibir una reserva</span>
              </label>
              <BotonEnviar className="btn btn-cobre btn-sm">Guardar avisos</BotonEnviar>
            </FormAccion>

            <div>
              <FormAccion accion={accionProbarCorreo} className="space-y-4">
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.13em] text-cafe/45">Probar</p>
                <div>
                  <label className="etiqueta" htmlFor="destino">Enviar un correo de prueba a</label>
                  <input id="destino" name="destino" type="email" defaultValue={a.notificar_email || sesion?.email} className="campo" />
                </div>
                <BotonEnviar className="btn btn-fantasma btn-sm text-cafe" cargando="Enviando…">Enviar prueba</BotonEnviar>
                <p className="text-[0.74rem] leading-relaxed text-cafe/55">
                  Guarda primero la configuración y después envía la prueba. Si no llega, revisa el spam.
                </p>
              </FormAccion>

              <div className="mt-6 rounded-xl bg-crema p-4 text-[0.78rem] leading-relaxed text-cafe/70">
                <strong className="text-espresso">¿Y por WhatsApp?</strong> WhatsApp no deja enviar mensajes
                automáticos sin una cuenta de WhatsApp Business API (Twilio o Meta), que tiene costo por mensaje
                y un trámite de verificación. El correo funciona desde hoy y sin costo.
              </div>
            </div>
          </div>
        </Panel>

        <Panel titulo="Mi cuenta">
          <FormAccion accion={accionCambiarPassword}>
            <p className="text-[0.84rem] text-cafe/65">Sesión iniciada como <strong className="text-espresso">{sesion?.email}</strong></p>
            <div>
              <label className="etiqueta" htmlFor="pw1">Nueva contraseña</label>
              <input id="pw1" name="password" type="password" minLength={8} required className="campo" autoComplete="new-password" />
            </div>
            <div>
              <label className="etiqueta" htmlFor="pw2">Repetir contraseña</label>
              <input id="pw2" name="password2" type="password" minLength={8} required className="campo" autoComplete="new-password" />
            </div>
            <BotonEnviar className="btn btn-cobre btn-sm">Cambiar contraseña</BotonEnviar>
          </FormAccion>
        </Panel>

        <Panel titulo="Usuarios del panel">
          <FormAccion accion={accionCrearUsuario}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="etiqueta" htmlFor="u-nombre">Nombre</label>
                <input id="u-nombre" name="nombre" className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="u-rol">Rol</label>
                <select id="u-rol" name="rol" className="campo">
                  <option value="admin">Administrador</option>
                  <option value="recepcion">Recepción</option>
                </select>
              </div>
              <div>
                <label className="etiqueta" htmlFor="u-email">Correo</label>
                <input id="u-email" name="email" type="email" required className="campo" />
              </div>
              <div>
                <label className="etiqueta" htmlFor="u-pw">Contraseña</label>
                <input id="u-pw" name="password" type="password" minLength={8} required className="campo" autoComplete="new-password" />
              </div>
            </div>
            <BotonEnviar className="btn btn-cobre btn-sm">Crear usuario</BotonEnviar>
          </FormAccion>

          <ul className="mt-6 divide-y divide-cafe/8">
            {usuarios.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[0.86rem] font-medium text-espresso">{u.nombre}</p>
                  <p className="truncate text-[0.74rem] text-cafe/55">{u.email} · {u.rol}</p>
                </div>
                {usuarios.length > 1 && u.id !== sesion?.id && (
                  <form action={accionEliminarUsuario}>
                    <input type="hidden" name="id" value={u.id} />
                    <Confirmar mensaje={`¿Eliminar el acceso de ${u.email}?`} className="rounded-lg px-2 py-1 text-[0.75rem] text-[#a2412a] hover:bg-[#fae5e0]">Eliminar</Confirmar>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel titulo="Respaldos" className="xl:col-span-2">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-[0.86rem] leading-relaxed text-cafe/70">
                El sistema guarda solo una copia diaria de todas las reservas, habitaciones y textos, y conserva las
                últimas 14. Además puedes bajar una copia al computador cuando quieras: conviene hacerlo una vez al mes
                y guardarla fuera del sistema.
              </p>
              <a href="/api/respaldo" className="btn btn-cobre btn-sm mt-5">Descargar respaldo ahora</a>
            </div>
            <div>
              <p className="mb-2 text-[0.7rem] font-bold uppercase tracking-[0.13em] text-cafe/45">Copias guardadas</p>
              {respaldos.length === 0 ? (
                <p className="text-sm text-cafe/50">La primera copia se crea al iniciar el sistema.</p>
              ) : (
                <ul className="max-h-44 space-y-1 overflow-y-auto text-[0.8rem]">
                  {respaldos.map((r) => (
                    <li key={r.nombre} className="flex justify-between rounded-lg bg-crema px-3 py-1.5 text-cafe/75">
                      <span>{fechaLarga(r.fecha)}</span>
                      <span className="tabular-nums text-cafe/50">{Math.round(r.bytes / 1024)} KB</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Panel>

        <Panel titulo="Actividad reciente" className="xl:col-span-2" sinPadding>
          {bitacora.length === 0 ? (
            <p className="p-6 text-sm text-cafe/50">Sin actividad registrada.</p>
          ) : (
            <ul className="divide-y divide-cafe/8">
              {bitacora.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 text-[0.82rem]">
                  <span className="text-espresso">
                    <strong className="font-medium">{b.accion}</strong>
                    {b.detalle && <span className="text-cafe/60"> · {b.detalle}</span>}
                  </span>
                  <span className="text-[0.74rem] text-cafe/45">{b.usuario} · {fechaLarga(b.creado_en.slice(0, 10))}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
