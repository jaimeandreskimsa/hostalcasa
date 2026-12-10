export const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
export const DIAS = ['dom','lun','mar','mié','jue','vie','sáb'];

/** Fecha local de hoy en formato YYYY-MM-DD */
export function hoy(): string {
  const d = new Date();
  return iso(d);
}

export function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Parsea YYYY-MM-DD como fecha local (sin corrimiento de zona horaria) */
export function parse(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function sumarDias(s: string, n: number): string {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d);
}

export function noches(checkin: string, checkout: string): number {
  const a = parse(checkin).getTime();
  const b = parse(checkout).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

export function rangoFechas(checkin: string, checkout: string): string[] {
  const out: string[] = [];
  let cur = checkin;
  while (cur < checkout) {
    out.push(cur);
    cur = sumarDias(cur, 1);
  }
  return out;
}

export function fechaLarga(s: string): string {
  if (!s) return '';
  const d = parse(s);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

export function fechaCorta(s: string): string {
  if (!s) return '';
  const d = parse(s);
  return `${String(d.getDate()).padStart(2, '0')} ${MESES[d.getMonth()].slice(0, 3)}`;
}

export function fechaDiaMes(s: string): string {
  if (!s) return '';
  const d = parse(s);
  return `${DIAS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
}

export function esValida(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parse(s).getTime());
}

/** "1 de enero" — para temporadas que se repiten todos los años. */
export function fechaSinAnio(s: string): string {
  if (!s) return '';
  const d = parse(s);
  return `${d.getDate()} de ${MESES[d.getMonth()]}`;
}
