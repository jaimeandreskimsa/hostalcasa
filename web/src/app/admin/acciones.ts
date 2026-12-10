'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { permitir, limpiar, ipDe } from '@/lib/limite';
import { getDb, setAjustes, log } from '@/lib/db';
import { iniciarSesion, cerrarSesion, requireSesion, hashPassword } from '@/lib/auth';
import { crearReserva, estaDisponible, habitacion, cotizar } from '@/lib/reservas';
import { noches } from '@/lib/fechas';
import { slugify } from '@/lib/formato';
import { guardarImagen, guardarVideo, borrarArchivo } from '@/lib/subidas';
import { enviarPrueba } from '@/lib/avisos';

type Estado = { ok?: boolean; error?: string; mensaje?: string };

const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const n = (fd: FormData, k: string) => Number(String(fd.get(k) ?? '0').replace(/[^\d-]/g, '')) || 0;
const b = (fd: FormData, k: string) => (fd.get(k) ? 1 : 0);

function refrescar(...rutas: string[]) {
  for (const r of rutas) revalidatePath(r, 'page');
  revalidatePath('/', 'layout');
}

/* =============================== Sesión =============================== */

export async function accionEntrar(_prev: Estado, fd: FormData): Promise<Estado> {
  const email = s(fd, 'email').toLowerCase();
  const ip = ipDe(await headers());
  // 8 intentos cada 15 minutos por IP, y 8 por cuenta: frena la fuerza bruta
  const porIp = permitir(`login:ip:${ip}`, 8, 15 * 60 * 1000);
  const porCuenta = permitir(`login:cuenta:${email}`, 8, 15 * 60 * 1000);
  if (!porIp.ok || !porCuenta.ok) {
    const min = Math.ceil(Math.max(porIp.esperaSeg, porCuenta.esperaSeg) / 60);
    log(email, 'Login bloqueado por demasiados intentos', ip);
    return { error: `Demasiados intentos. Espera ${min} ${min === 1 ? 'minuto' : 'minutos'} y vuelve a probar.` };
  }

  const u = await iniciarSesion(email, String(fd.get('password') ?? ''));
  if (!u) return { error: 'Correo o contraseña incorrectos.' };
  limpiar(`login:ip:${ip}`);
  limpiar(`login:cuenta:${email}`);
  log(u.email, 'Inició sesión');
  redirect('/admin');
}

export async function accionSalir() {
  await cerrarSesion();
  redirect('/admin/login');
}

/* ============================== Reservas ============================== */

export async function accionCrearReserva(_prev: Estado, fd: FormData): Promise<Estado> {
  const u = await requireSesion();
  const habId = n(fd, 'habitacion_id');
  const checkin = s(fd, 'checkin');
  const checkout = s(fd, 'checkout');
  if (!habId || !checkin || !checkout) return { error: 'Faltan datos obligatorios.' };
  if (noches(checkin, checkout) < 1) return { error: 'El check-out debe ser posterior al check-in.' };

  const totalManual = n(fd, 'total');
  const res = crearReserva({
    habitacion_id: habId,
    nombre: s(fd, 'nombre'),
    apellido: s(fd, 'apellido'),
    email: s(fd, 'email'),
    telefono: s(fd, 'telefono'),
    documento: s(fd, 'documento'),
    pais: s(fd, 'pais') || 'Chile',
    checkin,
    checkout,
    adultos: Math.max(1, n(fd, 'adultos')),
    ninos: n(fd, 'ninos'),
    notas: s(fd, 'notas'),
    notas_internas: s(fd, 'notas_internas'),
    origen: s(fd, 'origen') || 'recepcion',
    estado: s(fd, 'estado') || 'confirmada',
    pago_estado: s(fd, 'pago_estado') || 'pendiente',
    pago_metodo: s(fd, 'pago_metodo'),
    monto_pagado: n(fd, 'monto_pagado'),
    total: totalManual > 0 ? totalManual : undefined,
  });
  if (!res.ok) return { error: res.error };
  log(u.email, 'Creó reserva', res.codigo);
  refrescar('/admin', '/admin/reservas', '/admin/calendario');
  redirect(`/admin/reservas/${res.id}`);
}

export async function accionActualizarReserva(_prev: Estado, fd: FormData): Promise<Estado> {
  const u = await requireSesion();
  const id = n(fd, 'id');
  const habId = n(fd, 'habitacion_id');
  const checkin = s(fd, 'checkin');
  const checkout = s(fd, 'checkout');
  if (!id) return { error: 'Reserva no encontrada.' };
  if (noches(checkin, checkout) < 1) return { error: 'El check-out debe ser posterior al check-in.' };
  if (!estaDisponible(habId, checkin, checkout, id))
    return { error: 'Esa habitación ya está ocupada en las nuevas fechas.' };

  const hab = habitacion(habId);
  const totalManual = n(fd, 'total');
  const total = totalManual > 0 || !hab ? totalManual : cotizar(hab, checkin, checkout, n(fd, 'adultos') + n(fd, 'ninos')).total;

  getDb()
    .prepare(
      `UPDATE reservas SET habitacion_id=?, nombre=?, apellido=?, email=?, telefono=?, documento=?, pais=?,
        checkin=?, checkout=?, noches=?, adultos=?, ninos=?, total=?, estado=?, pago_estado=?, pago_metodo=?,
        monto_pagado=?, notas=?, notas_internas=?, actualizado_en=datetime('now') WHERE id=?`
    )
    .run(
      habId, s(fd, 'nombre'), s(fd, 'apellido'), s(fd, 'email'), s(fd, 'telefono'), s(fd, 'documento'),
      s(fd, 'pais'), checkin, checkout, noches(checkin, checkout), Math.max(1, n(fd, 'adultos')), n(fd, 'ninos'),
      total, s(fd, 'estado'), s(fd, 'pago_estado'), s(fd, 'pago_metodo'), n(fd, 'monto_pagado'),
      s(fd, 'notas'), s(fd, 'notas_internas'), id
    );
  log(u.email, 'Editó reserva', String(id));
  refrescar('/admin', '/admin/reservas', `/admin/reservas/${id}`, '/admin/calendario');
  return { ok: true, mensaje: 'Reserva actualizada.' };
}

export async function accionCambiarEstado(fd: FormData) {
  const u = await requireSesion();
  const id = n(fd, 'id');
  const estado = s(fd, 'estado');
  getDb().prepare("UPDATE reservas SET estado=?, actualizado_en=datetime('now') WHERE id=?").run(estado, id);
  log(u.email, 'Cambió estado de reserva', `${id} → ${estado}`);
  refrescar('/admin', '/admin/reservas', `/admin/reservas/${id}`, '/admin/calendario');
}

export async function accionRegistrarPago(fd: FormData) {
  const u = await requireSesion();
  const id = n(fd, 'id');
  const monto = n(fd, 'monto_pagado');
  const r = getDb().prepare('SELECT total FROM reservas WHERE id=?').get(id) as { total: number } | undefined;
  const estado = !r || monto <= 0 ? 'pendiente' : monto >= r.total ? 'pagado' : 'parcial';
  getDb()
    .prepare("UPDATE reservas SET monto_pagado=?, pago_metodo=?, pago_estado=?, actualizado_en=datetime('now') WHERE id=?")
    .run(monto, s(fd, 'pago_metodo'), estado, id);
  log(u.email, 'Registró pago', `reserva ${id}: ${monto}`);
  refrescar('/admin', '/admin/reservas', `/admin/reservas/${id}`);
}

export async function accionEliminarReserva(fd: FormData) {
  const u = await requireSesion();
  const id = n(fd, 'id');
  getDb().prepare('DELETE FROM reservas WHERE id=?').run(id);
  log(u.email, 'Eliminó reserva', String(id));
  refrescar('/admin', '/admin/reservas', '/admin/calendario');
  redirect('/admin/reservas');
}

/* ============================ Habitaciones ============================ */

export async function accionGuardarHabitacion(_prev: Estado, fd: FormData): Promise<Estado> {
  const u = await requireSesion();
  const id = n(fd, 'id');
  const nombre = s(fd, 'nombre');
  if (!nombre) return { error: 'La habitación necesita un nombre.' };

  const amenities = JSON.stringify(
    s(fd, 'amenities').split('\n').map((x) => x.trim()).filter(Boolean)
  );
  const datos = {
    numero: n(fd, 'numero'),
    nombre,
    slug: slugify(s(fd, 'slug') || nombre),
    tipo: s(fd, 'tipo') || 'Matrimonial',
    descripcion: s(fd, 'descripcion'),
    descripcion_corta: s(fd, 'descripcion_corta'),
    capacidad: Math.max(1, n(fd, 'capacidad')),
    unidades: Math.max(1, n(fd, 'unidades') || 1),
    camas: s(fd, 'camas'),
    metros: n(fd, 'metros'),
    precio_base: n(fd, 'precio_base'),
    precio_single: n(fd, 'precio_single'),
    precio_persona_extra: n(fd, 'precio_persona_extra'),
    amenities,
    orden: n(fd, 'orden'),
    activa: b(fd, 'activa'),
    destacada: b(fd, 'destacada'),
  };

  const db = getDb();
  let habId = id;
  try {
    if (id) {
      db.prepare(
        `UPDATE habitaciones SET numero=@numero, nombre=@nombre, slug=@slug, tipo=@tipo, descripcion=@descripcion,
          descripcion_corta=@descripcion_corta, capacidad=@capacidad, unidades=@unidades, camas=@camas, metros=@metros,
          precio_base=@precio_base, precio_single=@precio_single, precio_persona_extra=@precio_persona_extra, amenities=@amenities,
          orden=@orden, activa=@activa, destacada=@destacada WHERE id=@id`
      ).run({ ...datos, id });
    } else {
      const info = db
        .prepare(
          `INSERT INTO habitaciones (numero,nombre,slug,tipo,descripcion,descripcion_corta,capacidad,unidades,camas,metros,
            precio_base,precio_single,precio_persona_extra,amenities,orden,activa,destacada)
           VALUES (@numero,@nombre,@slug,@tipo,@descripcion,@descripcion_corta,@capacidad,@unidades,@camas,@metros,
            @precio_base,@precio_single,@precio_persona_extra,@amenities,@orden,@activa,@destacada)`
        )
        .run(datos);
      habId = Number(info.lastInsertRowid);
    }
  } catch (e) {
    return { error: 'Ya existe una habitación con esa URL (slug). Cámbiala.' };
  }

  // Fotos nuevas
  const archivos = fd.getAll('fotos').filter((f): f is File => f instanceof File && f.size > 0);
  if (archivos.length) {
    const maxOrden =
      (db.prepare('SELECT COALESCE(MAX(orden),-1) m FROM habitacion_imagenes WHERE habitacion_id=?').get(habId) as { m: number }).m + 1;
    const hayPortada = (db.prepare('SELECT COUNT(*) c FROM habitacion_imagenes WHERE habitacion_id=?').get(habId) as { c: number }).c > 0;
    let i = 0;
    for (const f of archivos) {
      const r = await guardarImagen(f, nombre);
      if (!r) continue;
      db.prepare('INSERT INTO habitacion_imagenes (habitacion_id,url,thumb,alt,orden,portada) VALUES (?,?,?,?,?,?)')
        .run(habId, r.url, r.thumb, `${nombre} — Hostal Casa Arrayán`, maxOrden + i, !hayPortada && i === 0 ? 1 : 0);
      i++;
    }
  }

  log(u.email, id ? 'Editó habitación' : 'Creó habitación', nombre);
  refrescar('/admin/habitaciones', `/admin/habitaciones/${habId}`, '/habitaciones', '/');
  if (!id) redirect(`/admin/habitaciones/${habId}`);
  return { ok: true, mensaje: 'Habitación guardada.' };
}

export async function accionEliminarHabitacion(fd: FormData) {
  const u = await requireSesion();
  const id = n(fd, 'id');
  const db = getDb();
  const fotos = db.prepare('SELECT url, thumb FROM habitacion_imagenes WHERE habitacion_id=?').all(id) as { url: string; thumb: string }[];
  for (const f of fotos) {
    await borrarArchivo(f.url);
    await borrarArchivo(f.thumb);
  }
  db.prepare('DELETE FROM habitaciones WHERE id=?').run(id);
  log(u.email, 'Eliminó habitación', String(id));
  refrescar('/admin/habitaciones', '/habitaciones', '/');
  redirect('/admin/habitaciones');
}

export async function accionEliminarFoto(fd: FormData) {
  await requireSesion();
  const id = n(fd, 'id');
  const db = getDb();
  const f = db.prepare('SELECT * FROM habitacion_imagenes WHERE id=?').get(id) as { habitacion_id: number; url: string; thumb: string; portada: number } | undefined;
  if (!f) return;
  await borrarArchivo(f.url);
  await borrarArchivo(f.thumb);
  db.prepare('DELETE FROM habitacion_imagenes WHERE id=?').run(id);
  if (f.portada) {
    const siguiente = db.prepare('SELECT id FROM habitacion_imagenes WHERE habitacion_id=? ORDER BY orden LIMIT 1').get(f.habitacion_id) as { id: number } | undefined;
    if (siguiente) db.prepare('UPDATE habitacion_imagenes SET portada=1 WHERE id=?').run(siguiente.id);
  }
  refrescar('/admin/habitaciones', `/admin/habitaciones/${f.habitacion_id}`, '/habitaciones', '/');
}

export async function accionPortada(fd: FormData) {
  await requireSesion();
  const id = n(fd, 'id');
  const hab = n(fd, 'habitacion_id');
  const db = getDb();
  db.prepare('UPDATE habitacion_imagenes SET portada=0 WHERE habitacion_id=?').run(hab);
  db.prepare('UPDATE habitacion_imagenes SET portada=1 WHERE id=?').run(id);
  refrescar('/admin/habitaciones', `/admin/habitaciones/${hab}`, '/habitaciones', '/');
}

export async function accionMoverFoto(fd: FormData) {
  await requireSesion();
  const id = n(fd, 'id');
  const dir = n(fd, 'dir');
  const db = getDb();
  const f = db.prepare('SELECT * FROM habitacion_imagenes WHERE id=?').get(id) as { habitacion_id: number; orden: number } | undefined;
  if (!f) return;
  const vecino = db
    .prepare(`SELECT id, orden FROM habitacion_imagenes WHERE habitacion_id=? AND orden ${dir < 0 ? '<' : '>'} ? ORDER BY orden ${dir < 0 ? 'DESC' : 'ASC'} LIMIT 1`)
    .get(f.habitacion_id, f.orden) as { id: number; orden: number } | undefined;
  if (!vecino) return;
  db.prepare('UPDATE habitacion_imagenes SET orden=? WHERE id=?').run(vecino.orden, id);
  db.prepare('UPDATE habitacion_imagenes SET orden=? WHERE id=?').run(f.orden, vecino.id);
  refrescar(`/admin/habitaciones/${f.habitacion_id}`, '/habitaciones');
}

/* ======================= Tarifas y disponibilidad ======================= */

export async function accionGuardarTemporada(_prev: Estado, fd: FormData): Promise<Estado> {
  await requireSesion();
  const id = n(fd, 'id');
  const datos = {
    nombre: s(fd, 'nombre'),
    desde: s(fd, 'desde'),
    hasta: s(fd, 'hasta'),
    tipo_ajuste: s(fd, 'tipo_ajuste') || 'porcentaje',
    valor: n(fd, 'valor'),
    min_noches: Math.max(1, n(fd, 'min_noches')),
    color: s(fd, 'color') || '#b07d56',
    activa: b(fd, 'activa'),
    anual: b(fd, 'anual'),
  };
  if (!datos.nombre || !datos.desde || !datos.hasta) return { error: 'Completa nombre y fechas.' };
  if (!datos.anual && datos.hasta < datos.desde) return { error: 'La fecha final debe ser posterior a la inicial.' };

  const db = getDb();
  if (id) {
    db.prepare(
      `UPDATE temporadas SET nombre=@nombre, desde=@desde, hasta=@hasta, tipo_ajuste=@tipo_ajuste,
        valor=@valor, min_noches=@min_noches, color=@color, activa=@activa, anual=@anual WHERE id=@id`
    ).run({ ...datos, id });
  } else {
    db.prepare(
      `INSERT INTO temporadas (nombre,desde,hasta,tipo_ajuste,valor,min_noches,color,activa,anual)
       VALUES (@nombre,@desde,@hasta,@tipo_ajuste,@valor,@min_noches,@color,@activa,@anual)`
    ).run(datos);
  }
  refrescar('/admin/tarifas', '/habitaciones', '/reservar');
  return { ok: true, mensaje: 'Temporada guardada.' };
}

export async function accionEliminarTemporada(fd: FormData) {
  await requireSesion();
  getDb().prepare('DELETE FROM temporadas WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/tarifas');
}

export async function accionTarifaDia(_prev: Estado, fd: FormData): Promise<Estado> {
  await requireSesion();
  const hab = n(fd, 'habitacion_id');
  const desde = s(fd, 'desde');
  const hasta = s(fd, 'hasta');
  const precio = n(fd, 'precio');
  if (!hab || !desde || !hasta || precio <= 0) return { error: 'Completa habitación, rango y precio.' };

  const db = getDb();
  const stmt = db.prepare(
    'INSERT INTO tarifas_dia (habitacion_id, fecha, precio) VALUES (?,?,?) ON CONFLICT(habitacion_id,fecha) DO UPDATE SET precio=excluded.precio'
  );
  const tx = db.transaction(() => {
    const d = new Date(desde + 'T00:00');
    const fin = new Date(hasta + 'T00:00');
    while (d <= fin) {
      stmt.run(hab, `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, precio);
      d.setDate(d.getDate() + 1);
    }
  });
  tx();
  refrescar('/admin/tarifas', '/reservar');
  return { ok: true, mensaje: 'Tarifas aplicadas.' };
}

export async function accionEliminarTarifaDia(fd: FormData) {
  await requireSesion();
  getDb().prepare('DELETE FROM tarifas_dia WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/tarifas');
}

export async function accionBloquear(_prev: Estado, fd: FormData): Promise<Estado> {
  await requireSesion();
  const hab = n(fd, 'habitacion_id');
  const desde = s(fd, 'desde');
  const hasta = s(fd, 'hasta');
  if (!hab || !desde || !hasta) return { error: 'Completa habitación y fechas.' };
  if (hasta <= desde) return { error: 'La fecha de término debe ser posterior.' };
  getDb().prepare('INSERT INTO bloqueos (habitacion_id, desde, hasta, motivo) VALUES (?,?,?,?)')
    .run(hab, desde, hasta, s(fd, 'motivo') || 'Bloqueo manual');
  refrescar('/admin/tarifas', '/admin/calendario', '/reservar');
  return { ok: true, mensaje: 'Fechas bloqueadas.' };
}

export async function accionDesbloquear(fd: FormData) {
  await requireSesion();
  getDb().prepare('DELETE FROM bloqueos WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/tarifas', '/admin/calendario', '/reservar');
}

/* =============================== Medios =============================== */

export async function accionSubirMedios(_prev: Estado, fd: FormData): Promise<Estado> {
  const u = await requireSesion();
  const categoria = s(fd, 'categoria') || 'comunes';
  const archivos = fd.getAll('archivos').filter((f): f is File => f instanceof File && f.size > 0);
  if (!archivos.length) return { error: 'Selecciona al menos un archivo.' };

  const db = getDb();
  const maxOrden = (db.prepare('SELECT COALESCE(MAX(orden),-1) m FROM medios WHERE categoria=?').get(categoria) as { m: number }).m + 1;
  let i = 0;
  for (const f of archivos) {
    if (f.type.startsWith('video/')) {
      const v = await guardarVideo(f, categoria);
      if (v) {
        db.prepare('INSERT INTO medios (categoria,tipo,url,thumb,poster,titulo,alt,orden,activo) VALUES (?,?,?,?,?,?,?,?,1)')
          .run(categoria, 'video', v.url, null, null, s(fd, 'titulo'), s(fd, 'titulo'), maxOrden + i++);
      }
    } else {
      const r = await guardarImagen(f, categoria);
      if (r) {
        db.prepare('INSERT INTO medios (categoria,tipo,url,thumb,poster,titulo,alt,ancho,alto,orden,activo) VALUES (?,?,?,?,?,?,?,?,?,?,1)')
          .run(categoria, 'imagen', r.url, r.thumb, null, s(fd, 'titulo'), s(fd, 'titulo'), r.ancho, r.alto, maxOrden + i++);
      }
    }
  }
  log(u.email, 'Subió medios', `${i} archivos a ${categoria}`);
  refrescar('/admin/galeria', '/galeria', '/', '/la-casa');
  return { ok: true, mensaje: `${i} ${i === 1 ? 'archivo subido' : 'archivos subidos'}.` };
}

export async function accionActualizarMedio(fd: FormData) {
  await requireSesion();
  getDb()
    .prepare('UPDATE medios SET titulo=?, alt=?, categoria=?, orden=?, activo=? WHERE id=?')
    .run(s(fd, 'titulo'), s(fd, 'alt') || s(fd, 'titulo'), s(fd, 'categoria'), n(fd, 'orden'), b(fd, 'activo'), n(fd, 'id'));
  refrescar('/admin/galeria', '/galeria', '/', '/la-casa');
}

export async function accionEliminarMedio(fd: FormData) {
  await requireSesion();
  const id = n(fd, 'id');
  const m = getDb().prepare('SELECT url, thumb, poster FROM medios WHERE id=?').get(id) as { url: string; thumb: string; poster: string } | undefined;
  if (m) {
    await borrarArchivo(m.url);
    await borrarArchivo(m.thumb);
    await borrarArchivo(m.poster);
  }
  getDb().prepare('DELETE FROM medios WHERE id=?').run(id);
  refrescar('/admin/galeria', '/galeria', '/', '/la-casa');
}

export async function accionAlternarMedio(fd: FormData) {
  await requireSesion();
  getDb().prepare('UPDATE medios SET activo = 1 - activo WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/galeria', '/galeria', '/');
}

/* ============================== Contenido ============================== */

export async function accionGuardarContenido(_prev: Estado, fd: FormData): Promise<Estado> {
  const u = await requireSesion();
  const datos: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v === 'string' && k !== 'seccion') datos[k] = v;
  }
  // La configuración del servidor de correo solo la toca un administrador
  if (u.rol !== 'admin' && Object.keys(datos).some((k) => k.startsWith('smtp_') || k.startsWith('notificar_'))) {
    return { error: 'Solo un administrador puede cambiar la configuración de avisos.' };
  }
  // Las casillas no marcadas no llegan en el FormData: las forzamos a 0
  // Campo vacío = conservar la contraseña de correo que ya estaba guardada
  if ('smtp_password' in datos && !datos.smtp_password) delete datos.smtp_password;
  for (const k of ['banner_activo', 'reservas_activas', 'notificar_activo']) {
    if (fd.has(`__check_${k}`)) datos[k] = fd.get(k) ? '1' : '0';
    delete datos[`__check_${k}`];
  }
  setAjustes(datos);
  log(u.email, 'Actualizó contenido del sitio');
  refrescar('/', '/la-casa', '/contacto', '/habitaciones', '/politicas', '/admin/contenido', '/admin/ajustes');
  return { ok: true, mensaje: 'Cambios guardados.' };
}

/* ================= Servicios / testimonios / atracciones ================= */

export async function accionGuardarServicio(_prev: Estado, fd: FormData): Promise<Estado> {
  await requireSesion();
  const id = n(fd, 'id');
  const d = { icono: s(fd, 'icono') || 'estrella', titulo: s(fd, 'titulo'), descripcion: s(fd, 'descripcion'), orden: n(fd, 'orden'), activo: b(fd, 'activo') };
  if (!d.titulo) return { error: 'Falta el título.' };
  const db = getDb();
  if (id) db.prepare('UPDATE servicios SET icono=@icono,titulo=@titulo,descripcion=@descripcion,orden=@orden,activo=@activo WHERE id=@id').run({ ...d, id });
  else db.prepare('INSERT INTO servicios (icono,titulo,descripcion,orden,activo) VALUES (@icono,@titulo,@descripcion,@orden,@activo)').run(d);
  refrescar('/admin/contenido', '/', '/la-casa');
  return { ok: true, mensaje: 'Servicio guardado.' };
}

export async function accionEliminarServicio(fd: FormData) {
  await requireSesion();
  getDb().prepare('DELETE FROM servicios WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/contenido', '/', '/la-casa');
}

export async function accionGuardarTestimonio(_prev: Estado, fd: FormData): Promise<Estado> {
  await requireSesion();
  const id = n(fd, 'id');
  const d = {
    nombre: s(fd, 'nombre'), procedencia: s(fd, 'procedencia'), texto: s(fd, 'texto'),
    puntaje: Math.min(5, Math.max(1, n(fd, 'puntaje') || 5)), fecha: s(fd, 'fecha'),
    orden: n(fd, 'orden'), activo: b(fd, 'activo'),
  };
  if (!d.nombre || !d.texto) return { error: 'Falta el nombre o el texto.' };
  const db = getDb();
  if (id) db.prepare('UPDATE testimonios SET nombre=@nombre,procedencia=@procedencia,texto=@texto,puntaje=@puntaje,fecha=@fecha,orden=@orden,activo=@activo WHERE id=@id').run({ ...d, id });
  else db.prepare('INSERT INTO testimonios (nombre,procedencia,texto,puntaje,fecha,orden,activo) VALUES (@nombre,@procedencia,@texto,@puntaje,@fecha,@orden,@activo)').run(d);
  refrescar('/admin/contenido', '/');
  return { ok: true, mensaje: 'Reseña guardada.' };
}

export async function accionEliminarTestimonio(fd: FormData) {
  await requireSesion();
  getDb().prepare('DELETE FROM testimonios WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/contenido', '/');
}

export async function accionGuardarAtraccion(_prev: Estado, fd: FormData): Promise<Estado> {
  await requireSesion();
  const id = n(fd, 'id');
  let imagen = s(fd, 'imagen');
  const archivo = fd.get('archivo');
  if (archivo instanceof File && archivo.size > 0) {
    const r = await guardarImagen(archivo, s(fd, 'titulo') || 'lugar');
    if (r) imagen = r.url;
  }
  const d = { titulo: s(fd, 'titulo'), descripcion: s(fd, 'descripcion'), distancia: s(fd, 'distancia'), imagen, orden: n(fd, 'orden'), activo: b(fd, 'activo') };
  if (!d.titulo) return { error: 'Falta el título.' };
  const db = getDb();
  if (id) db.prepare('UPDATE atracciones SET titulo=@titulo,descripcion=@descripcion,distancia=@distancia,imagen=@imagen,orden=@orden,activo=@activo WHERE id=@id').run({ ...d, id });
  else db.prepare('INSERT INTO atracciones (titulo,descripcion,distancia,imagen,orden,activo) VALUES (@titulo,@descripcion,@distancia,@imagen,@orden,@activo)').run(d);
  refrescar('/admin/contenido', '/', '/patagonia');
  return { ok: true, mensaje: 'Lugar guardado.' };
}

export async function accionEliminarAtraccion(fd: FormData) {
  await requireSesion();
  getDb().prepare('DELETE FROM atracciones WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/contenido', '/', '/patagonia');
}

/* ============================== Mensajes ============================== */

export async function accionLeerMensaje(fd: FormData) {
  await requireSesion();
  getDb().prepare('UPDATE mensajes SET leido = 1 - leido WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/mensajes', '/admin');
}

export async function accionEliminarMensaje(fd: FormData) {
  await requireSesion();
  getDb().prepare('DELETE FROM mensajes WHERE id=?').run(n(fd, 'id'));
  refrescar('/admin/mensajes', '/admin');
}

/* ============================== Usuarios ============================== */

export async function accionCrearUsuario(_prev: Estado, fd: FormData): Promise<Estado> {
  const u = await requireSesion();
  if (u.rol !== 'admin') return { error: 'Solo un administrador puede crear usuarios.' };
  const email = s(fd, 'email').toLowerCase();
  const pass = String(fd.get('password') ?? '');
  if (!email || pass.length < 8) return { error: 'Correo válido y contraseña de al menos 8 caracteres.' };
  try {
    getDb().prepare('INSERT INTO usuarios (email,password_hash,nombre,rol) VALUES (?,?,?,?)')
      .run(email, hashPassword(pass), s(fd, 'nombre') || email, s(fd, 'rol') || 'admin');
  } catch {
    return { error: 'Ya existe un usuario con ese correo.' };
  }
  log(u.email, 'Creó usuario', email);
  refrescar('/admin/ajustes');
  return { ok: true, mensaje: 'Usuario creado.' };
}

export async function accionCambiarPassword(_prev: Estado, fd: FormData): Promise<Estado> {
  const u = await requireSesion();
  const pass = String(fd.get('password') ?? '');
  const rep = String(fd.get('password2') ?? '');
  if (pass.length < 8) return { error: 'La contraseña debe tener al menos 8 caracteres.' };
  if (pass !== rep) return { error: 'Las contraseñas no coinciden.' };
  // Cada persona cambia solo su propia contraseña; un administrador puede cambiar la de otros
  const objetivo = n(fd, 'id') || u.id;
  if (objetivo !== u.id && u.rol !== 'admin') return { error: 'No puedes cambiar la contraseña de otra cuenta.' };
  getDb().prepare('UPDATE usuarios SET password_hash=? WHERE id=?').run(hashPassword(pass), objetivo);
  log(u.email, 'Cambió una contraseña');
  refrescar('/admin/ajustes');
  return { ok: true, mensaje: 'Contraseña actualizada.' };
}

export async function accionEliminarUsuario(fd: FormData) {
  const u = await requireSesion();
  const id = n(fd, 'id');
  if (u.rol !== 'admin') return;
  const total = (getDb().prepare('SELECT COUNT(*) c FROM usuarios').get() as { c: number }).c;
  if (total <= 1 || id === u.id) return;
  getDb().prepare('DELETE FROM usuarios WHERE id=?').run(id);
  log(u.email, 'Eliminó usuario', String(id));
  refrescar('/admin/ajustes');
}


/* ======================= Avisos de reservas ======================= */

export async function accionProbarCorreo(_prev: Estado, fd: FormData): Promise<Estado> {
  const u = await requireSesion();
  if (u.rol !== 'admin') return { error: 'Solo un administrador puede probar el correo.' };
  const destino = s(fd, 'destino') || u.email;
  const r = await enviarPrueba(destino);
  if (!r.ok) return { error: r.error || 'No se pudo enviar el correo de prueba.' };
  log(u.email, 'Envió correo de prueba', destino);
  return { ok: true, mensaje: `Correo de prueba enviado a ${destino}. Revisa la bandeja y el spam.` };
}
