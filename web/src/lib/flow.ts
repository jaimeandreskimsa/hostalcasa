import crypto from 'node:crypto';

/**
 * Cliente mínimo de Flow (flow.cl). Las llaves salen solo del entorno:
 * FLOW_API_KEY, FLOW_SECRET_KEY y FLOW_ENTORNO (produccion | sandbox).
 */
function config() {
  const apiKey = process.env.FLOW_API_KEY || '';
  const secret = process.env.FLOW_SECRET_KEY || '';
  const base =
    process.env.FLOW_API_URL ||
    (process.env.FLOW_ENTORNO === 'sandbox' ? 'https://sandbox.flow.cl/api' : 'https://www.flow.cl/api');
  return { apiKey, secret, base };
}

export function flowConfigurado(): boolean {
  const c = config();
  return !!(c.apiKey && c.secret);
}

/** Firma de Flow: parámetros ordenados por nombre, concatenados nombre+valor, HMAC-SHA256 en hex. */
function firmar(params: Record<string, string>, secret: string): string {
  const cadena = Object.keys(params).sort().map((k) => k + params[k]).join('');
  return crypto.createHmac('sha256', secret).update(cadena).digest('hex');
}

export type PagoCreado = { url: string; token: string; flowOrder: string };

export async function crearPago(datos: {
  orden: string;
  asunto: string;
  monto: number;
  email: string;
  urlConfirmacion: string;
  urlRetorno: string;
  expiraSegundos: number;
}): Promise<PagoCreado> {
  const c = config();
  const params: Record<string, string> = {
    apiKey: c.apiKey,
    commerceOrder: datos.orden,
    subject: datos.asunto,
    currency: 'CLP',
    amount: String(Math.round(datos.monto)),
    email: datos.email,
    urlConfirmation: datos.urlConfirmacion,
    urlReturn: datos.urlRetorno,
    timeout: String(datos.expiraSegundos),
  };
  const cuerpo = new URLSearchParams({ ...params, s: firmar(params, c.secret) });
  const r = await fetch(`${c.base}/payment/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: cuerpo,
    signal: AbortSignal.timeout(20000),
  });
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok || !j.url || !j.token) {
    throw new Error(`Flow rechazó el pago: ${String(j.message || r.status)}`);
  }
  return { url: String(j.url), token: String(j.token), flowOrder: String(j.flowOrder ?? '') };
}

/** 1 = pendiente · 2 = pagado · 3 = rechazado · 4 = anulado */
export type EstadoPago = {
  status: number;
  commerceOrder: string;
  flowOrder: string;
  amount: number;
  medio: string;
};

export async function estadoPago(token: string): Promise<EstadoPago> {
  const c = config();
  const params = { apiKey: c.apiKey, token };
  const qs = new URLSearchParams({ ...params, s: firmar(params, c.secret) });
  const r = await fetch(`${c.base}/payment/getStatus?${qs}`, { signal: AbortSignal.timeout(20000) });
  const j = (await r.json().catch(() => ({}))) as Record<string, any>;
  if (!r.ok || typeof j.status === 'undefined') {
    throw new Error(`Flow no entregó el estado: ${String(j.message || r.status)}`);
  }
  return {
    status: Number(j.status),
    commerceOrder: String(j.commerceOrder ?? ''),
    flowOrder: String(j.flowOrder ?? ''),
    amount: Number(j.amount ?? 0),
    medio: String(j.paymentData?.media ?? ''),
  };
}
