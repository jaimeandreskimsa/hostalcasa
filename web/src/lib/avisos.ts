import nodemailer from 'nodemailer';
import { getAjustes, log } from './db';
import { clp } from './formato';
import { fechaLarga } from './fechas';

export type DatosAviso = {
  codigo: string;
  nombre: string;
  apellido?: string;
  email?: string;
  telefono?: string;
  habitacion: string;
  checkin: string;
  checkout: string;
  noches: number;
  adultos: number;
  ninos: number;
  total: number;
  notas?: string;
  origen?: string;
  /** Abono ya pagado en línea, si lo hubo */
  abono?: number;
};

/** Lo que escribe el huésped nunca se inserta crudo en el HTML del correo. */
function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function transporte() {
  const a = getAjustes();
  const host = a.smtp_host?.trim();
  const usuario = a.smtp_usuario?.trim();
  // La contraseña puede venir del entorno (preferible) o de los ajustes
  const password = process.env.SMTP_PASSWORD || a.smtp_password || '';
  if (!host || !usuario || !password) return null;

  const puerto = Number(a.smtp_puerto) || 587;
  return nodemailer.createTransport({
    host,
    port: puerto,
    secure: puerto === 465,
    auth: { user: usuario, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export function correoConfigurado(): boolean {
  return transporte() !== null;
}

function cuerpo(r: DatosAviso, a: Record<string, string>) {
  const lineas = [
    ['Código', r.codigo],
    ['Huésped', `${r.nombre} ${r.apellido || ''}`.trim()],
    ['Teléfono', r.telefono || '—'],
    ['Correo', r.email || '—'],
    ['Habitación', r.habitacion],
    ['Llegada', `${fechaLarga(r.checkin)} (desde ${a.checkin_hora})`],
    ['Salida', `${fechaLarga(r.checkout)} (hasta ${a.checkout_hora})`],
    ['Noches', String(r.noches)],
    ['Huéspedes', `${r.adultos} adulto(s)${r.ninos ? ` · ${r.ninos} niño(s)` : ''}`],
    ['Total', clp(r.total)],
    ...(r.abono ? [['Abono pagado', clp(r.abono)], ['Saldo al check-in', clp(r.total - r.abono)]] : []),
    ['Origen', r.origen || 'web'],
  ];

  const texto =
    `Nueva reserva en ${a.sitio_nombre}\n\n` +
    lineas.map(([k, v]) => `${k}: ${v}`).join('\n') +
    (r.notas ? `\n\nComentario del huésped:\n${r.notas}` : '');

  const filas = lineas
    .map(
      ([k, v]) =>
        `<tr><td style="padding:7px 14px 7px 0;color:#8a7768;font-size:13px;white-space:nowrap">${esc(k)}</td>` +
        `<td style="padding:7px 0;color:#2b1a12;font-size:14px;font-weight:600">${esc(v)}</td></tr>`
    )
    .join('');

  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f6efe6;padding:28px">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden;border:1px solid #e6dbcd">
    <div style="background:#442115;padding:20px 24px">
      <p style="margin:0;color:#d3a37c;font-size:11px;letter-spacing:.16em;text-transform:uppercase">Nueva reserva</p>
      <p style="margin:6px 0 0;color:#fff;font-size:22px;font-weight:700">${esc(r.codigo)}</p>
    </div>
    <div style="padding:22px 24px">
      <table style="border-collapse:collapse;width:100%">${filas}</table>
      ${
        r.notas
          ? `<div style="margin-top:18px;padding:14px;background:#fdf6ee;border-radius:12px">
               <p style="margin:0 0 6px;color:#8a7768;font-size:11px;text-transform:uppercase;letter-spacing:.12em">Comentario</p>
               <p style="margin:0;color:#4a2c1d;font-size:14px;line-height:1.5">${esc(r.notas)}</p>
             </div>`
          : ''
      }
      <a href="${process.env.SITIO_URL || ''}/admin/reservas" style="display:inline-block;margin-top:20px;background:#8b5e3c;color:#fff;text-decoration:none;padding:11px 20px;border-radius:999px;font-size:14px;font-weight:600">Abrir el panel</a>
    </div>
  </div>
</div>`;

  return { texto, html };
}

/**
 * Avisa por correo que entró una reserva. Nunca lanza: si el correo falla,
 * la reserva ya quedó guardada y eso es lo que importa.
 */
export async function avisarNuevaReserva(r: DatosAviso): Promise<void> {
  const a = getAjustes();
  if (a.notificar_activo !== '1') return;
  const destino = (a.notificar_email || a.contacto_email || '').trim();
  if (!destino) return;

  const t = transporte();
  if (!t) return;

  const { texto, html } = cuerpo(r, a);
  try {
    await t.sendMail({
      from: a.smtp_desde || `"${a.sitio_nombre}" <${a.smtp_usuario}>`,
      to: destino,
      replyTo: r.email || undefined,
      subject: `Nueva reserva ${r.codigo} · ${r.nombre} · ${fechaLarga(r.checkin)}`.replace(/[\r\n]+/g, ' ').slice(0, 160),
      text: texto,
      html,
    });
    log('sistema', 'Aviso de reserva enviado', `${r.codigo} → ${destino}`);
  } catch (e) {
    log('sistema', 'Falló el aviso de reserva', `${r.codigo}: ${e instanceof Error ? e.message : 'error'}`);
  }
}

/**
 * Acuse de recibo para el huésped, con su código y el enlace para ver la
 * reserva. Solo se envía si dejó correo y el servidor está configurado.
 */
export async function confirmarAlHuesped(r: DatosAviso): Promise<void> {
  const a = getAjustes();
  if (a.notificar_activo !== '1' || !r.email) return;
  const t = transporte();
  if (!t) return;

  const base = (process.env.SITIO_URL || '').replace(/\/$/, '');
  const enlace = `${base}/reserva/${encodeURIComponent(r.codigo)}`;
  const filas = [
    ['Habitación', r.habitacion],
    ['Llegada', `${fechaLarga(r.checkin)} · desde ${a.checkin_hora}`],
    ['Salida', `${fechaLarga(r.checkout)} · hasta ${a.checkout_hora}`],
    ['Noches', String(r.noches)],
    ...(r.abono
      ? [['Total', clp(r.total)], ['Abono pagado', clp(r.abono)], ['Saldo al check-in', clp(r.total - r.abono)]]
      : [['Total', `${clp(r.total)} (se paga al check-in)`]]),
  ];
  const texto =
    `Hola ${r.nombre}:\n\n` + (r.abono ? `Recibimos tu abono y tu reserva en ${a.sitio_nombre} quedó confirmada.` : `Recibimos tu solicitud de reserva en ${a.sitio_nombre}. Te confirmaremos a la brevedad.`) + `\n\n` +
    `Código: ${r.codigo}\n` + filas.map(([k, v]) => `${k}: ${v}`).join('\n') +
    `\n\nPuedes ver tu reserva en: ${enlace}\n\n${a.contacto_direccion}\n${a.contacto_telefono}`;
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f6efe6;padding:28px">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:18px;overflow:hidden;border:1px solid #e6dbcd">
    <div style="background:#442115;padding:22px 24px">
      <p style="margin:0;color:#d3a37c;font-size:11px;letter-spacing:.16em;text-transform:uppercase">${r.abono ? 'Reserva confirmada' : 'Solicitud recibida'}</p>
      <p style="margin:6px 0 0;color:#fff;font-size:20px;font-weight:700">${esc(a.sitio_nombre)}</p>
    </div>
    <div style="padding:22px 24px">
      <p style="margin:0 0 14px;color:#4a2c1d;font-size:15px;line-height:1.55">Hola ${esc(r.nombre)}, ${r.abono ? 'recibimos tu abono y tu reserva quedó confirmada. ¡Te esperamos!' : 'recibimos tu solicitud de reserva. Te confirmaremos a la brevedad por correo o WhatsApp.'}</p>
      <p style="margin:0 0 16px;padding:12px 16px;background:#f6efe6;border-radius:12px;color:#2b1a12;font-size:14px">Tu código: <strong style="font-size:17px;letter-spacing:.04em">${esc(r.codigo)}</strong></p>
      <table style="border-collapse:collapse;width:100%">${filas
        .map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#8a7768;font-size:13px;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;color:#2b1a12;font-size:14px;font-weight:600">${esc(v)}</td></tr>`)
        .join('')}</table>
      ${base ? `<a href="${esc(enlace)}" style="display:inline-block;margin-top:20px;background:#8b5e3c;color:#fff;text-decoration:none;padding:11px 20px;border-radius:999px;font-size:14px;font-weight:600">Ver mi reserva</a>` : ''}
      <p style="margin:22px 0 0;color:#8a7768;font-size:12.5px;line-height:1.5">${esc(a.contacto_direccion)}<br>${esc(a.contacto_telefono)}</p>
    </div>
  </div>
</div>`;
  try {
    await t.sendMail({
      from: a.smtp_desde || `"${a.sitio_nombre}" <${a.smtp_usuario}>`,
      to: r.email,
      replyTo: a.contacto_email || undefined,
      subject: `${r.abono ? 'Reserva confirmada' : 'Recibimos tu reserva'} ${r.codigo} · ${a.sitio_nombre}`,
      text: texto,
      html,
    });
    log('sistema', 'Acuse enviado al huésped', r.codigo);
  } catch (e) {
    log('sistema', 'Falló el acuse al huésped', `${r.codigo}: ${e instanceof Error ? e.message : 'error'}`);
  }
}

/** Envía un correo de prueba para verificar la configuración. */
export async function enviarPrueba(destino: string): Promise<{ ok: boolean; error?: string }> {
  const a = getAjustes();
  const t = transporte();
  if (!t) return { ok: false, error: 'Faltan datos del servidor de correo (servidor, usuario o contraseña).' };
  try {
    await t.sendMail({
      from: a.smtp_desde || `"${a.sitio_nombre}" <${a.smtp_usuario}>`,
      to: destino,
      subject: `Prueba de avisos · ${a.sitio_nombre}`,
      text: 'Si recibes este correo, los avisos de nuevas reservas están bien configurados.',
      html: '<p style="font-family:system-ui;font-size:15px">Si recibes este correo, los avisos de nuevas reservas están bien configurados.</p>',
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'No se pudo enviar.' };
  }
}
