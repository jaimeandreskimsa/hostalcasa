import { getAjustes, getDb, log } from './db';
import { crearPago, estadoPago, flowConfigurado } from './flow';
import { habitacion, unidadesLibres, type Reserva } from './reservas';
import { avisarNuevaReserva, confirmarAlHuesped } from './avisos';

type ReservaPago = Reserva & {
  abono: number;
  flow_token: string | null;
  flow_orden: string | null;
  flow_url: string | null;
  expira_en: string | null;
  habitacion_nombre?: string;
};

/** El abono se exige cuando Flow está configurado y el porcentaje es mayor que cero. */
export function abonoConfig() {
  const a = getAjustes();
  const porcentaje = Math.min(100, Math.max(0, Number(a.abono_porcentaje) || 0));
  const minutos = Math.max(5, Number(a.abono_minutos) || 30);
  return { activo: flowConfigurado() && porcentaje > 0, porcentaje, minutos };
}

export function calcularAbono(total: number, porcentaje: number): number {
  return Math.max(350, Math.round((total * porcentaje) / 100)); // Flow no acepta menos de $350
}

function baseUrl(): string {
  return (process.env.SITIO_URL || '').replace(/\/$/, '');
}

function porToken(token: string): ReservaPago | undefined {
  return getDb()
    .prepare(
      `SELECT r.*, h.nombre AS habitacion_nombre FROM reservas r
       LEFT JOIN habitaciones h ON h.id = r.habitacion_id WHERE r.flow_token = ?`
    )
    .get(token) as ReservaPago | undefined;
}

function anotar(id: number, texto: string) {
  getDb()
    .prepare(
      `UPDATE reservas SET notas_internas = CASE WHEN COALESCE(notas_internas,'') = '' THEN ?
         ELSE notas_internas || char(10) || ? END,
       actualizado_en = datetime('now') WHERE id = ?`
    )
    .run(texto, texto, id);
}

/**
 * Deja la reserva retenida por unos minutos y abre la orden de pago en Flow.
 * Devuelve la URL a la que hay que mandar al huésped.
 */
export async function iniciarAbono(reservaId: number): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const cfg = abonoConfig();
  const db = getDb();
  const r = db.prepare('SELECT * FROM reservas WHERE id = ?').get(reservaId) as ReservaPago | undefined;
  if (!r) return { ok: false, error: 'Reserva no encontrada.' };
  if (!baseUrl()) return { ok: false, error: 'Falta configurar la dirección pública del sitio (SITIO_URL).' };

  const abono = Math.min(r.total, calcularAbono(r.total, cfg.porcentaje));
  const expira = new Date(Date.now() + cfg.minutos * 60 * 1000).toISOString();
  // La retención se guarda antes de hablar con Flow: si algo falla a medio
  // camino, la habitación igual se libera sola al vencer.
  db.prepare('UPDATE reservas SET abono = ?, expira_en = ? WHERE id = ?').run(abono, expira, r.id);

  try {
    const pago = await crearPago({
      orden: r.codigo,
      asunto: `Abono reserva ${r.codigo} - ${getAjustes().sitio_nombre}`,
      monto: abono,
      email: r.email,
      urlConfirmacion: `${baseUrl()}/api/pago/confirmacion`,
      urlRetorno: `${baseUrl()}/api/pago/retorno`,
      expiraSegundos: cfg.minutos * 60,
    });
    const url = `${pago.url}?token=${pago.token}`;
    db.prepare('UPDATE reservas SET flow_token = ?, flow_orden = ?, flow_url = ? WHERE id = ?')
      .run(pago.token, pago.flowOrder, url, r.id);
    return { ok: true, url };
  } catch (e) {
    log('sistema', 'No se pudo abrir el pago en Flow', `${r.codigo}: ${e instanceof Error ? e.message : 'error'}`);
    return { ok: false, error: 'No pudimos iniciar el pago. Intenta de nuevo en un momento.' };
  }
}

/**
 * Consulta a Flow el estado real del pago y lo aplica a la reserva.
 * Es idempotente: Flow puede avisar más de una vez y el huésped puede volver
 * varias veces a la página de retorno.
 */
export async function verificarPago(token: string): Promise<ReservaPago | undefined> {
  const r = porToken(token);
  if (!r) return undefined;

  let e;
  try {
    e = await estadoPago(token);
  } catch (err) {
    log('sistema', 'No se pudo consultar el pago', `${r.codigo}: ${err instanceof Error ? err.message : 'error'}`);
    return r;
  }
  const db = getDb();

  if (e.status === 2) {
    if (r.monto_pagado > 0 && r.pago_estado !== 'pendiente') return porToken(token); // ya estaba aplicado
    if (e.commerceOrder !== r.codigo || e.amount < r.abono) {
      anotar(r.id, `ATENCIÓN: Flow informó un pago que no calza (orden ${e.commerceOrder}, monto ${e.amount}).`);
      log('sistema', 'Pago de Flow no calza con la reserva', r.codigo);
      return porToken(token);
    }

    // Caso raro: el pago llega cuando la retención ya había vencido
    let estado = r.estado;
    if (r.estado === 'pendiente') estado = 'confirmada';
    else if (r.estado === 'cancelada') {
      const hab = r.habitacion_id ? habitacion(r.habitacion_id) : undefined;
      if (hab && unidadesLibres(hab, r.checkin, r.checkout, r.id) > 0) estado = 'confirmada';
      else anotar(r.id, 'ATENCIÓN: el abono llegó después de vencer la retención y ya no hay disponibilidad. Contactar al huésped.');
    }

    db.prepare(
      `UPDATE reservas SET estado = ?, pago_estado = ?, pago_metodo = ?, monto_pagado = ?, flow_orden = ?,
       expira_en = NULL, actualizado_en = datetime('now') WHERE id = ?`
    ).run(estado, e.amount >= r.total ? 'pagado' : 'parcial', e.medio ? `flow (${e.medio})` : 'flow', e.amount, e.flowOrder || r.flow_orden, r.id);
    log('sistema', 'Abono recibido por Flow', `${r.codigo}: ${e.amount}`);

    const aviso = {
      codigo: r.codigo, nombre: r.nombre, apellido: r.apellido, email: r.email, telefono: r.telefono,
      habitacion: r.habitacion_nombre || '', checkin: r.checkin, checkout: r.checkout, noches: r.noches,
      adultos: r.adultos, ninos: r.ninos, total: r.total, notas: r.notas, origen: r.origen, abono: e.amount,
    };
    void avisarNuevaReserva(aviso);
    void confirmarAlHuesped(aviso);
  } else if ((e.status === 3 || e.status === 4) && r.estado === 'pendiente' && r.pago_estado === 'pendiente') {
    db.prepare("UPDATE reservas SET estado = 'cancelada', expira_en = NULL, actualizado_en = datetime('now') WHERE id = ?").run(r.id);
    anotar(r.id, e.status === 3 ? 'El pago del abono fue rechazado en Flow.' : 'El pago del abono fue anulado en Flow.');
  }
  return porToken(token);
}

/**
 * Cancela las reservas cuya retención venció sin pago. Antes de soltar la
 * habitación se le pregunta a Flow, por si el aviso de pago se perdió.
 */
export async function expirarVencidas(): Promise<void> {
  const db = getDb();
  const ahora = new Date().toISOString();
  const vencidas = db
    .prepare("SELECT id, codigo, flow_token, expira_en FROM reservas WHERE estado = 'pendiente' AND pago_estado = 'pendiente' AND expira_en IS NOT NULL AND expira_en < ?")
    .all(ahora) as { id: number; codigo: string; flow_token: string | null; expira_en: string }[];

  for (const v of vencidas) {
    if (v.flow_token) {
      const tras = await verificarPago(v.flow_token);
      if (tras && tras.estado !== 'pendiente') continue; // quedó pagada o cancelada por Flow
    }
    db.prepare("UPDATE reservas SET estado = 'cancelada', expira_en = NULL, actualizado_en = datetime('now') WHERE id = ? AND estado = 'pendiente' AND pago_estado = 'pendiente'").run(v.id);
    anotar(v.id, 'Cancelada automáticamente: no se pagó el abono dentro del plazo.');
    log('sistema', 'Reserva vencida sin abono', v.codigo);
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __arrayanExpiracion: NodeJS.Timeout | undefined;
}

export function programarExpiracion() {
  if (global.__arrayanExpiracion) return;
  global.__arrayanExpiracion = setInterval(() => void expirarVencidas().catch(() => {}), 2 * 60 * 1000);
  global.__arrayanExpiracion.unref?.();
}
