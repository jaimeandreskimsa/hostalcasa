import type { Metadata } from 'next';
import Cabecera from '@/components/sitio/Cabecera';
import { getAjustes } from '@/lib/db';
import { abonoConfig } from '@/lib/pagos';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Políticas', description: 'Condiciones de reserva, horarios y políticas del Hostal Casa Arrayán.' };

export default function Politicas() {
  const a = getAjustes();
  const cfg = abonoConfig();
  const bloques: [string, string][] = [
    ['Horarios', `Check-in desde las ${a.checkin_hora}. Check-out hasta las ${a.checkout_hora}. Si llegas fuera de horario, avísanos con anticipación y lo coordinamos.`],
    ['Reservas y pago', cfg.activo
      ? `La reserva queda confirmada al pagar en línea un abono del ${cfg.porcentaje}% del total, con débito, crédito u otros medios a través de Flow. El saldo se paga al momento del check-in, en efectivo, transferencia o tarjeta. Si el abono no se paga dentro de ${cfg.minutos} minutos, la solicitud se anula sola y la habitación vuelve a quedar disponible.`
      : 'La reserva en línea es una solicitud: la confirmamos por WhatsApp o correo. No se cobra nada al reservar; el pago se realiza al momento del check-in, en efectivo, transferencia o tarjeta.'],
    ['Cancelaciones', a.politica_cancelacion],
    ['Desayuno', `Incluido en todas las tarifas, servido de ${a.desayuno_horario} en el comedor.`],
    ['Mascotas', 'Consúltanos antes de reservar: evaluamos caso a caso según la disponibilidad y las demás reservas de esos días.'],
    ['No fumadores', 'La casa es 100% libre de humo en todos los espacios interiores.'],
    ['Tarifas e IVA', 'Todos los valores publicados incluyen IVA. Este establecimiento no realiza descuento de IVA a extranjeros.'],
    ['Datos personales', 'Usamos tus datos solo para gestionar la reserva y contactarte. No los compartimos con terceros ni los usamos para publicidad.'],
  ];

  return (
    <>
      <Cabecera kicker="Información" titulo="Políticas" destacado="de la casa" bajada="Todo claro desde el principio para que tu estadía sea simple." />
      <section className="bg-nieve py-20 lg:py-28">
        <div className="contenedor max-w-3xl">
          <div className="space-y-px overflow-hidden rounded-[2rem] bg-cafe/10">
            {bloques.map(([t, d], i) => (
              <div key={t} data-reveal style={{ ['--retraso' as string]: `${i * 50}ms` }} className="bg-white p-7 lg:p-9">
                <h2 className="font-display text-xl text-espresso">{t}</h2>
                <p className="mt-3 leading-relaxed text-cafe/75">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-center text-sm text-cafe/55">
            ¿Alguna duda? {a.contacto_telefono} · {a.contacto_email}
          </p>
        </div>
      </section>
    </>
  );
}
