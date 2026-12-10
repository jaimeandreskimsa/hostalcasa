import { verificarPago } from '@/lib/pagos';

export const dynamic = 'force-dynamic';

/**
 * Flow llama aquí, de servidor a servidor, cuando cambia el estado de un pago.
 * Solo manda un token: el estado real se le pregunta a Flow con nuestra firma,
 * así que una llamada falsa a esta ruta no puede marcar nada como pagado.
 */
export async function POST(req: Request) {
  let token = '';
  try {
    token = String((await req.formData()).get('token') || '');
  } catch {}
  if (!token) return new Response('falta token', { status: 400 });
  await verificarPago(token);
  return new Response('ok');
}
