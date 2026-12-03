import { getDb } from './db';

export type Medio = {
  id: number;
  categoria: string;
  tipo: string;
  url: string;
  thumb: string | null;
  poster: string | null;
  titulo: string;
  alt: string;
  ancho: number;
  alto: number;
  orden: number;
  activo: number;
};

export type Servicio = { id: number; icono: string; titulo: string; descripcion: string; orden: number; activo: number };
export type Testimonio = { id: number; nombre: string; procedencia: string; texto: string; puntaje: number; fecha: string; orden: number; activo: number };
export type Atraccion = { id: number; titulo: string; descripcion: string; distancia: string; imagen: string; orden: number; activo: number };

export function medios(categoria?: string, soloActivos = true): Medio[] {
  const cond = [soloActivos ? 'activo = 1' : '', categoria ? 'categoria = ?' : ''].filter(Boolean).join(' AND ');
  const sql = `SELECT * FROM medios ${cond ? 'WHERE ' + cond : ''} ORDER BY orden, id`;
  return (categoria ? getDb().prepare(sql).all(categoria) : getDb().prepare(sql).all()) as Medio[];
}

/**
 * Medios de la galería general. Se dejan fuera la portada y el desayuno:
 * el desayuno tiene su propia sección en "La casa" y repetirlo aquí
 * hacía la galería monótona.
 */
export function mediosGaleria(): Medio[] {
  return getDb()
    .prepare("SELECT * FROM medios WHERE activo = 1 AND categoria NOT IN ('hero','desayuno') ORDER BY categoria, orden, id")
    .all() as Medio[];
}

export function servicios(soloActivos = true): Servicio[] {
  return getDb()
    .prepare(`SELECT * FROM servicios ${soloActivos ? 'WHERE activo = 1' : ''} ORDER BY orden, id`)
    .all() as Servicio[];
}

export function testimonios(soloActivos = true): Testimonio[] {
  return getDb()
    .prepare(`SELECT * FROM testimonios ${soloActivos ? 'WHERE activo = 1' : ''} ORDER BY orden, id`)
    .all() as Testimonio[];
}

export function atracciones(soloActivas = true): Atraccion[] {
  return getDb()
    .prepare(`SELECT * FROM atracciones ${soloActivas ? 'WHERE activo = 1' : ''} ORDER BY orden, id`)
    .all() as Atraccion[];
}
