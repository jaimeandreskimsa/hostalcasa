import { getDb } from './db';
import { noches, rangoFechas, hoy } from './fechas';
import crypto from 'node:crypto';

export type Habitacion = {
  id: number;
  numero: number;
  nombre: string;
  slug: string;
  tipo: string;
  descripcion: string;
  descripcion_corta: string;
  capacidad: number;
  unidades: number;
  camas: string;
  metros: number;
  precio_base: number;
  precio_single: number;
  precio_persona_extra: number;
  amenities: string;
  orden: number;
  activa: number;
  destacada: number;
};

export type Imagen = { id: number; habitacion_id: number; url: string; thumb: string; alt: string; orden: number; portada: number };

export type Reserva = {
  id: number;
  codigo: string;
  habitacion_id: number | null;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  documento: string;
  pais: string;
  checkin: string;
  checkout: string;
  noches: number;
  adultos: number;
  ninos: number;
  total: number;
  desglose: string;
  estado: string;
  pago_estado: string;
  pago_metodo: string;
  monto_pagado: number;
  origen: string;
  notas: string;
  notas_internas: string;
  abono: number;
  flow_token: string | null;
  flow_orden: string | null;
  flow_url: string | null;
  expira_en: string | null;
  creado_en: string;
  actualizado_en: string;
};

export const ESTADOS_OCUPAN = ['pendiente', 'confirmada', 'checkin'];

/**
 * Código que recibe el huésped. Sirve también de "llave" para ver su reserva,
 * así que no debe poder adivinarse: 6 caracteres al azar de un alfabeto de 31
 * (sin 0/O ni 1/I/L, para poder dictarlo por teléfono) dan ~887 millones de
 * combinaciones.
 */
export function codigoReserva(): string {
  const alfabeto = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(6);
  let cod = '';
  for (let i = 0; i < 6; i++) cod += alfabeto[bytes[i] % alfabeto.length];
  return `CA-${cod}`;
}

export function habitaciones(soloActivas = true): Habitacion[] {
  return getDb()
    .prepare(`SELECT * FROM habitaciones ${soloActivas ? 'WHERE activa = 1' : ''} ORDER BY orden, numero`)
    .all() as Habitacion[];
}

export function habitacionPorSlug(slug: string): Habitacion | undefined {
  return getDb().prepare('SELECT * FROM habitaciones WHERE slug = ?').get(slug) as Habitacion | undefined;
}

export function habitacion(id: number): Habitacion | undefined {
  return getDb().prepare('SELECT * FROM habitaciones WHERE id = ?').get(id) as Habitacion | undefined;
}

export function imagenesDe(habitacionId: number): Imagen[] {
  return getDb()
    .prepare('SELECT * FROM habitacion_imagenes WHERE habitacion_id = ? ORDER BY portada DESC, orden, id')
    .all(habitacionId) as Imagen[];
}

export function imagenesTodas(): Record<number, Imagen[]> {
  const rows = getDb()
    .prepare('SELECT * FROM habitacion_imagenes ORDER BY portada DESC, orden, id')
    .all() as Imagen[];
  const out: Record<number, Imagen[]> = {};
  for (const r of rows) (out[r.habitacion_id] ||= []).push(r);
  return out;
}

/* ------------------------- Tarifas ------------------------- */

type Temporada = { id: number; nombre: string; desde: string; hasta: string; tipo_ajuste: string; valor: number; min_noches: number; color: string; anual: number };

/**
 * ¿La fecha cae dentro de la temporada? Las temporadas anuales se comparan
 * solo por mes y día, así no hay que volver a cargarlas cada año; también
 * funcionan si cruzan el año nuevo (ej. 15 dic → 15 mar).
 */
export function enTemporada(t: Pick<Temporada, 'desde' | 'hasta' | 'anual'>, fecha: string): boolean {
  if (!t.anual) return t.desde <= fecha && t.hasta >= fecha;
  const md = fecha.slice(5), a = t.desde.slice(5), b = t.hasta.slice(5);
  return a <= b ? md >= a && md <= b : md >= a || md <= b;
}

/** Temporada vigente para una fecha (si hay varias, manda la más reciente). */
export function temporadaDe(fecha: string): Temporada | undefined {
  const todas = getDb().prepare('SELECT * FROM temporadas WHERE activa = 1 ORDER BY id DESC').all() as Temporada[];
  return todas.find((t) => enTemporada(t, fecha));
}

/** Tarifa base de la habitación según cuántas personas se alojen. */
export function tarifaBase(hab: Habitacion, huespedes = 0): number {
  if (huespedes === 1 && hab.precio_single > 0) return hab.precio_single;
  return hab.precio_base;
}

export function precioNoche(hab: Habitacion, fecha: string, huespedes = 0): { precio: number; temporada?: string } {
  const db = getDb();
  const base = tarifaBase(hab, huespedes);

  const override = db
    .prepare('SELECT precio FROM tarifas_dia WHERE habitacion_id = ? AND fecha = ?')
    .get(hab.id, fecha) as { precio: number } | undefined;
  if (override) return { precio: override.precio, temporada: 'Tarifa especial' };

  const t = temporadaDe(fecha);
  if (!t) return { precio: base };
  if (t.tipo_ajuste === 'fijo') return { precio: t.valor, temporada: t.nombre };
  return { precio: Math.round(base * (1 + t.valor / 100)), temporada: t.nombre };
}

/** Temporadas activas con el precio que deja cada una, para mostrarlas en la ficha. */
export function temporadasDe(hab: Habitacion, huespedes = 0) {
  const base = tarifaBase(hab, huespedes);
  const hoyISO = new Date().toISOString().slice(0, 10);
  return (
    getDb()
      .prepare('SELECT * FROM temporadas WHERE activa = 1 AND (anual = 1 OR hasta >= ?) ORDER BY substr(desde, 6)')
      .all(hoyISO) as Temporada[]
  ).map((t) => ({
    ...t,
    precio: t.tipo_ajuste === 'fijo' ? t.valor : Math.round(base * (1 + t.valor / 100)),
  }));
}

export type LineaTarifa = { fecha: string; precio: number; temporada?: string };

export function cotizar(hab: Habitacion, checkin: string, checkout: string, huespedes = 1) {
  const dias = rangoFechas(checkin, checkout);
  const lineas: LineaTarifa[] = dias.map((f) => {
    const { precio, temporada } = precioNoche(hab, f, huespedes);
    return { fecha: f, precio, temporada };
  });
  const extra = Math.max(0, huespedes - hab.capacidad) * hab.precio_persona_extra;
  const subtotal = lineas.reduce((a, l) => a + l.precio, 0);
  return { lineas, noches: dias.length, subtotal, extra, total: subtotal + extra };
}

/* ---------------------- Disponibilidad ---------------------- */

/**
 * Cuántas unidades de cada tipo de habitación están tomadas en ese rango.
 * Cada reserva y cada bloqueo ocupa una unidad, así que un tipo con 6
 * habitaciones admite 6 reservas simultáneas.
 */
export function ocupacionEntre(checkin: string, checkout: string, excluirReserva?: number): Map<number, number> {
  const db = getDb();
  const marcadores = ESTADOS_OCUPAN.map(() => '?').join(',');
  const reservas = db
    .prepare(
      `SELECT habitacion_id, COUNT(*) n FROM reservas
       WHERE habitacion_id IS NOT NULL AND estado IN (${marcadores})
         AND checkin < ? AND checkout > ? ${excluirReserva ? 'AND id <> ?' : ''}
         AND NOT (estado = 'pendiente' AND pago_estado = 'pendiente' AND expira_en IS NOT NULL AND expira_en < ?)
       GROUP BY habitacion_id`
    )
    .all(...ESTADOS_OCUPAN, checkout, checkin, ...(excluirReserva ? [excluirReserva] : []), new Date().toISOString()) as
    { habitacion_id: number; n: number }[];
  const bloqueos = db
    .prepare('SELECT habitacion_id, COUNT(*) n FROM bloqueos WHERE desde < ? AND hasta > ? GROUP BY habitacion_id')
    .all(checkout, checkin) as { habitacion_id: number; n: number }[];

  const mapa = new Map<number, number>();
  for (const r of [...reservas, ...bloqueos]) {
    mapa.set(r.habitacion_id, (mapa.get(r.habitacion_id) || 0) + r.n);
  }
  return mapa;
}

/** Unidades que quedan libres de un tipo de habitación en ese rango. */
export function unidadesLibres(hab: Habitacion, checkin: string, checkout: string, excluirReserva?: number): number {
  const tomadas = ocupacionEntre(checkin, checkout, excluirReserva).get(hab.id) || 0;
  return Math.max(0, (hab.unidades || 1) - tomadas);
}

export function disponibles(checkin: string, checkout: string, huespedes = 1) {
  const ocupacion = ocupacionEntre(checkin, checkout);
  return habitaciones(true)
    .filter((h) => h.capacidad >= huespedes && (h.unidades || 1) - (ocupacion.get(h.id) || 0) > 0)
    .map((h) => ({
      habitacion: h,
      cotizacion: cotizar(h, checkin, checkout, huespedes),
      libres: (h.unidades || 1) - (ocupacion.get(h.id) || 0),
    }));
}

export function estaDisponible(habitacionId: number, checkin: string, checkout: string, excluirReserva?: number) {
  const hab = habitacion(habitacionId);
  if (!hab) return false;
  return unidadesLibres(hab, checkin, checkout, excluirReserva) > 0;
}

/* ------------------------- Reservas ------------------------- */

export type NuevaReserva = {
  habitacion_id: number;
  nombre: string;
  apellido?: string;
  email?: string;
  telefono?: string;
  documento?: string;
  pais?: string;
  checkin: string;
  checkout: string;
  adultos: number;
  ninos?: number;
  notas?: string;
  notas_internas?: string;
  origen?: string;
  estado?: string;
  pago_estado?: string;
  pago_metodo?: string;
  monto_pagado?: number;
  total?: number;
};

export function crearReserva(data: NuevaReserva): { ok: true; codigo: string; id: number } | { ok: false; error: string } {
  const hab = habitacion(data.habitacion_id);
  if (!hab) return { ok: false, error: 'La habitación no existe.' };
  const n = noches(data.checkin, data.checkout);
  if (n < 1) return { ok: false, error: 'El check-out debe ser posterior al check-in.' };
  if (!estaDisponible(hab.id, data.checkin, data.checkout))
    return { ok: false, error: 'No quedan habitaciones de ese tipo en las fechas elegidas.' };

  const huespedes = (data.adultos || 1) + (data.ninos || 0);
  const cot = cotizar(hab, data.checkin, data.checkout, huespedes);
  let codigo = codigoReserva();
  for (let i = 0; i < 5 && getDb().prepare('SELECT 1 FROM reservas WHERE codigo = ?').get(codigo); i++) {
    codigo = codigoReserva();
  }
  const info = getDb()
    .prepare(
      `INSERT INTO reservas (codigo, habitacion_id, nombre, apellido, email, telefono, documento, pais,
        checkin, checkout, noches, adultos, ninos, total, desglose, estado, pago_estado, pago_metodo,
        monto_pagado, origen, notas, notas_internas)
       VALUES (@codigo,@habitacion_id,@nombre,@apellido,@email,@telefono,@documento,@pais,
        @checkin,@checkout,@noches,@adultos,@ninos,@total,@desglose,@estado,@pago_estado,@pago_metodo,
        @monto_pagado,@origen,@notas,@notas_internas)`
    )
    .run({
      codigo,
      habitacion_id: hab.id,
      nombre: data.nombre,
      apellido: data.apellido || '',
      email: data.email || '',
      telefono: data.telefono || '',
      documento: data.documento || '',
      pais: data.pais || 'Chile',
      checkin: data.checkin,
      checkout: data.checkout,
      noches: n,
      adultos: data.adultos || 1,
      ninos: data.ninos || 0,
      total: data.total ?? cot.total,
      desglose: JSON.stringify(cot.lineas),
      estado: data.estado || 'pendiente',
      pago_estado: data.pago_estado || 'pendiente',
      pago_metodo: data.pago_metodo || '',
      monto_pagado: data.monto_pagado || 0,
      origen: data.origen || 'web',
      notas: data.notas || '',
      notas_internas: data.notas_internas || '',
    });
  return { ok: true, codigo, id: Number(info.lastInsertRowid) };
}

export function reservaPorCodigo(codigo: string): (Reserva & { habitacion_nombre?: string }) | undefined {
  return getDb()
    .prepare(
      `SELECT r.*, h.nombre AS habitacion_nombre, h.slug AS habitacion_slug
       FROM reservas r LEFT JOIN habitaciones h ON h.id = r.habitacion_id
       WHERE upper(r.codigo) = upper(?)`
    )
    .get(codigo) as (Reserva & { habitacion_nombre?: string }) | undefined;
}

/* ------------------------ Estadísticas ------------------------ */

export function metricas() {
  const db = getDb();
  const h = hoy();
  const totalHab = (db.prepare('SELECT COALESCE(SUM(unidades),0) c FROM habitaciones WHERE activa = 1').get() as { c: number }).c || 1;
  const ocupadasHoy = (
    db
      .prepare(
        `SELECT COUNT(*) c FROM reservas
         WHERE estado IN ('confirmada','checkin') AND checkin <= ? AND checkout > ?`
      )
      .get(h, h) as { c: number }
  ).c;
  const llegadas = db
    .prepare(
      `SELECT r.*, h.nombre habitacion_nombre FROM reservas r LEFT JOIN habitaciones h ON h.id=r.habitacion_id
       WHERE r.checkin = ? AND r.estado IN ('pendiente','confirmada') ORDER BY r.creado_en`
    )
    .all(h) as (Reserva & { habitacion_nombre: string })[];
  const salidas = db
    .prepare(
      `SELECT r.*, h.nombre habitacion_nombre FROM reservas r LEFT JOIN habitaciones h ON h.id=r.habitacion_id
       WHERE r.checkout = ? AND r.estado IN ('checkin','confirmada') ORDER BY r.creado_en`
    )
    .all(h) as (Reserva & { habitacion_nombre: string })[];
  const pendientes = (db.prepare("SELECT COUNT(*) c FROM reservas WHERE estado = 'pendiente'").get() as { c: number }).c;
  const mes = h.slice(0, 7);
  const ingresosMes = (
    db
      .prepare(
        `SELECT COALESCE(SUM(total),0) s FROM reservas
         WHERE estado IN ('confirmada','checkin','checkout') AND substr(checkin,1,7) = ?`
      )
      .get(mes) as { s: number }
  ).s;
  const cobradoMes = (
    db
      .prepare(
        `SELECT COALESCE(SUM(monto_pagado),0) s FROM reservas WHERE substr(checkin,1,7) = ?`
      )
      .get(mes) as { s: number }
  ).s;
  const mensajesNuevos = (db.prepare('SELECT COUNT(*) c FROM mensajes WHERE leido = 0').get() as { c: number }).c;
  const proximas = db
    .prepare(
      `SELECT r.*, h.nombre habitacion_nombre FROM reservas r LEFT JOIN habitaciones h ON h.id=r.habitacion_id
       WHERE r.checkin >= ? AND r.estado NOT IN ('cancelada','no_show') ORDER BY r.checkin LIMIT 8`
    )
    .all(h) as (Reserva & { habitacion_nombre: string })[];
  return {
    totalHab,
    ocupadasHoy,
    ocupacion: Math.round((ocupadasHoy / totalHab) * 100),
    llegadas,
    salidas,
    pendientes,
    ingresosMes,
    cobradoMes,
    mensajesNuevos,
    proximas,
  };
}

export function ocupacionPorDia(desde: string, dias: number) {
  const db = getDb();
  const total = (db.prepare('SELECT COALESCE(SUM(unidades),0) c FROM habitaciones WHERE activa = 1').get() as { c: number }).c || 1;
  const out: { fecha: string; ocupadas: number; pct: number }[] = [];
  let f = desde;
  for (let i = 0; i < dias; i++) {
    const c = (
      db
        .prepare(
          `SELECT COUNT(*) c FROM reservas
           WHERE estado IN ('pendiente','confirmada','checkin','checkout') AND checkin <= ? AND checkout > ?`
        )
        .get(f, f) as { c: number }
    ).c;
    out.push({ fecha: f, ocupadas: c, pct: Math.round((c / total) * 100) });
    const d = new Date(f + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    f = d.toISOString().slice(0, 10);
  }
  return out;
}
