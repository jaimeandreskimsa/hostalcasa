export function clp(n: number): string {
  return '$' + Math.round(n || 0).toLocaleString('es-CL');
}

export function numero(n: number): string {
  return Math.round(n || 0).toLocaleString('es-CL');
}

export function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function codigoReserva(): string {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const n = Math.floor(Math.random() * 9000 + 1000);
  const l = letras[Math.floor(Math.random() * letras.length)] + letras[Math.floor(Math.random() * letras.length)];
  return `CA-${l}${n}`;
}

export const ESTADOS: Record<string, { label: string; color: string }> = {
  pendiente: { label: 'Pendiente', color: 'amber' },
  confirmada: { label: 'Confirmada', color: 'verde' },
  checkin: { label: 'En casa', color: 'azul' },
  checkout: { label: 'Finalizada', color: 'gris' },
  cancelada: { label: 'Cancelada', color: 'rojo' },
  no_show: { label: 'No show', color: 'rojo' },
};

export const ESTADOS_PAGO: Record<string, string> = {
  pendiente: 'Pendiente',
  parcial: 'Abono',
  pagado: 'Pagado',
  reembolsado: 'Reembolsado',
};
