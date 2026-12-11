import Database from 'better-sqlite3';
import path from 'node:path';
import { DATA_DIR, asegurarCarpetas } from './rutas';

asegurarCarpetas();

declare global {
  // eslint-disable-next-line no-var
  var __arrayanDb: Database.Database | undefined;
}

function init(db: Database.Database) {
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nombre TEXT NOT NULL,
      rol TEXT NOT NULL DEFAULT 'admin',
      creado_en TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ajustes (
      clave TEXT PRIMARY KEY,
      valor TEXT
    );

    CREATE TABLE IF NOT EXISTS habitaciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      tipo TEXT NOT NULL,
      descripcion TEXT DEFAULT '',
      descripcion_corta TEXT DEFAULT '',
      capacidad INTEGER NOT NULL DEFAULT 2,
      unidades INTEGER NOT NULL DEFAULT 1,
      camas TEXT DEFAULT '',
      metros INTEGER DEFAULT 0,
      precio_base INTEGER NOT NULL DEFAULT 0,
      precio_single INTEGER NOT NULL DEFAULT 0,
      precio_persona_extra INTEGER NOT NULL DEFAULT 0,
      amenities TEXT DEFAULT '[]',
      orden INTEGER DEFAULT 0,
      activa INTEGER DEFAULT 1,
      destacada INTEGER DEFAULT 0,
      creado_en TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS habitacion_imagenes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habitacion_id INTEGER NOT NULL REFERENCES habitaciones(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      thumb TEXT,
      alt TEXT DEFAULT '',
      orden INTEGER DEFAULT 0,
      portada INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reservas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigo TEXT UNIQUE NOT NULL,
      habitacion_id INTEGER REFERENCES habitaciones(id) ON DELETE SET NULL,
      nombre TEXT NOT NULL,
      apellido TEXT DEFAULT '',
      email TEXT DEFAULT '',
      telefono TEXT DEFAULT '',
      documento TEXT DEFAULT '',
      pais TEXT DEFAULT 'Chile',
      checkin TEXT NOT NULL,
      checkout TEXT NOT NULL,
      noches INTEGER NOT NULL DEFAULT 1,
      adultos INTEGER NOT NULL DEFAULT 1,
      ninos INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0,
      desglose TEXT DEFAULT '[]',
      estado TEXT NOT NULL DEFAULT 'pendiente',
      pago_estado TEXT NOT NULL DEFAULT 'pendiente',
      pago_metodo TEXT DEFAULT '',
      monto_pagado INTEGER NOT NULL DEFAULT 0,
      origen TEXT DEFAULT 'web',
      notas TEXT DEFAULT '',
      notas_internas TEXT DEFAULT '',
      abono INTEGER NOT NULL DEFAULT 0,
      flow_token TEXT,
      flow_orden TEXT,
      flow_url TEXT,
      expira_en TEXT,
      creado_en TEXT NOT NULL DEFAULT (datetime('now')),
      actualizado_en TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_reservas_fechas ON reservas(checkin, checkout);
    CREATE INDEX IF NOT EXISTS idx_reservas_hab ON reservas(habitacion_id);

    CREATE TABLE IF NOT EXISTS bloqueos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habitacion_id INTEGER REFERENCES habitaciones(id) ON DELETE CASCADE,
      desde TEXT NOT NULL,
      hasta TEXT NOT NULL,
      motivo TEXT DEFAULT 'Mantenimiento',
      creado_en TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS temporadas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      desde TEXT NOT NULL,
      hasta TEXT NOT NULL,
      tipo_ajuste TEXT NOT NULL DEFAULT 'porcentaje',
      valor INTEGER NOT NULL DEFAULT 0,
      min_noches INTEGER DEFAULT 1,
      color TEXT DEFAULT '#B07D56',
      activa INTEGER DEFAULT 1,
      anual INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tarifas_dia (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habitacion_id INTEGER NOT NULL REFERENCES habitaciones(id) ON DELETE CASCADE,
      fecha TEXT NOT NULL,
      precio INTEGER NOT NULL,
      UNIQUE(habitacion_id, fecha)
    );

    CREATE TABLE IF NOT EXISTS mensajes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      email TEXT DEFAULT '',
      telefono TEXT DEFAULT '',
      asunto TEXT DEFAULT '',
      mensaje TEXT NOT NULL,
      leido INTEGER DEFAULT 0,
      creado_en TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS medios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      categoria TEXT NOT NULL,
      tipo TEXT NOT NULL DEFAULT 'imagen',
      url TEXT NOT NULL,
      thumb TEXT,
      poster TEXT,
      titulo TEXT DEFAULT '',
      alt TEXT DEFAULT '',
      ancho INTEGER DEFAULT 0,
      alto INTEGER DEFAULT 0,
      orden INTEGER DEFAULT 0,
      activo INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS servicios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      icono TEXT DEFAULT 'estrella',
      titulo TEXT NOT NULL,
      descripcion TEXT DEFAULT '',
      orden INTEGER DEFAULT 0,
      activo INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS testimonios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      procedencia TEXT DEFAULT '',
      texto TEXT NOT NULL,
      puntaje INTEGER DEFAULT 5,
      fecha TEXT DEFAULT '',
      orden INTEGER DEFAULT 0,
      activo INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS atracciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      descripcion TEXT DEFAULT '',
      distancia TEXT DEFAULT '',
      imagen TEXT DEFAULT '',
      orden INTEGER DEFAULT 0,
      activo INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS bitacora (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT DEFAULT '',
      accion TEXT NOT NULL,
      detalle TEXT DEFAULT '',
      creado_en TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

/** Agrega columnas nuevas a bases que se crearon con una versión anterior. */
function migrar(db: Database.Database) {
  const columnas = (tabla: string) =>
    (db.prepare(`PRAGMA table_info(${tabla})`).all() as { name: string }[]).map((c) => c.name);
  const faltantes: [string, string, string][] = [
    ['habitaciones', 'precio_single', 'INTEGER NOT NULL DEFAULT 0'],
    ['habitaciones', 'unidades', 'INTEGER NOT NULL DEFAULT 1'],
    ['temporadas', 'anual', 'INTEGER DEFAULT 0'],
    ['reservas', 'abono', 'INTEGER NOT NULL DEFAULT 0'],
    ['reservas', 'flow_token', 'TEXT'],
    ['reservas', 'flow_orden', 'TEXT'],
    ['reservas', 'flow_url', 'TEXT'],
    ['reservas', 'expira_en', 'TEXT'],
  ];
  for (const [tabla, col, tipo] of faltantes) {
    if (!columnas(tabla).includes(col)) db.exec(`ALTER TABLE ${tabla} ADD COLUMN ${col} ${tipo}`);
  }
}

export function getDb(): Database.Database {
  if (!global.__arrayanDb) {
    const db = new Database(path.join(DATA_DIR, 'arrayan.db'));
    init(db);
    migrar(db);
    global.__arrayanDb = db;
  }
  return global.__arrayanDb;
}

export const db = new Proxy({} as Database.Database, {
  get(_t, prop) {
    const real = getDb() as unknown as Record<string | symbol, unknown>;
    const v = real[prop];
    return typeof v === 'function' ? v.bind(real) : v;
  },
});

/* ---------- Ajustes (contenido y configuración del sitio) ---------- */

export type Ajustes = Record<string, string>;

export function getAjustes(): Ajustes {
  const rows = getDb().prepare('SELECT clave, valor FROM ajustes').all() as { clave: string; valor: string }[];
  const out: Ajustes = {};
  for (const r of rows) out[r.clave] = r.valor ?? '';
  return { ...AJUSTES_DEFAULT, ...out };
}

export function setAjuste(clave: string, valor: string) {
  getDb()
    .prepare('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor')
    .run(clave, valor);
}

export function setAjustes(obj: Record<string, string>) {
  const tx = getDb().transaction((o: Record<string, string>) => {
    for (const [k, v] of Object.entries(o)) setAjuste(k, v);
  });
  tx(obj);
}

export function log(usuario: string, accion: string, detalle = '') {
  try {
    getDb().prepare('INSERT INTO bitacora (usuario, accion, detalle) VALUES (?,?,?)').run(usuario, accion, detalle);
  } catch {}
}

export const AJUSTES_DEFAULT: Ajustes = {
  sitio_nombre: 'Hostal Casa Arrayán',
  sitio_tagline: 'Calidez patagónica en el corazón de Coyhaique',
  hero_kicker: 'Coyhaique · Patagonia Chilena',
  hero_titulo: 'Tu casa en la Patagonia',
  hero_subtitulo:
    'Un hostal familiar donde la leña, el pan recién horneado y la vista al cerro te reciben como en casa.',
  sobre_titulo: 'Una casa que abraza',
  sobre_texto:
    'Casa Arrayán nació del sueño de compartir la calidez del sur. Cada rincón está pensado para que después de un día entre montañas, ríos y ventisqueros, encuentres un lugar tibio donde descansar. Habitaciones con baño privado, desayuno casero abundante y living con estufa para conversar hasta tarde.',
  sobre_texto_2:
    'Estamos a pasos del centro de Coyhaique, la puerta de entrada a la Carretera Austral, la Reserva Nacional Coyhaique y los ríos con mejor pesca con mosca del mundo.',
  contacto_direccion: 'Coyhaique, Región de Aysén, Chile',
  contacto_telefono: '+56 9 0000 0000',
  contacto_whatsapp: '56900000000',
  contacto_email: 'contacto@hostalcasaarrayan.cl',
  instagram: 'https://www.instagram.com/casa_arrayan_coyhaique/',
  instagram_usuario: '@casa_arrayan_coyhaique',
  facebook: '',
  mapa_lat: '-45.5780177',
  mapa_lng: '-72.0673443',
  checkin_hora: '14:00',
  checkout_hora: '11:00',
  moneda: 'CLP',
  min_noches: '1',
  max_anticipacion_dias: '365',
  politica_cancelacion:
    'Cancelación sin costo hasta 48 horas antes del check-in. Después de ese plazo se cobra la primera noche.',
  reserva_mensaje:
    'Tu solicitud queda registrada al instante. Te confirmamos por WhatsApp o correo dentro de las próximas horas. El pago se realiza al momento del check-in.',
  desayuno_titulo: 'Desayuno buffet casero',
  desayuno_texto:
    'Pan amasado recién salido del horno, mermeladas de calafate y rosa mosqueta, huevos, frutas, quesos, café de grano y té. Servido cada mañana de 8:00 a 10:30.',
  marquesina_items:
    'Desayuno incluido\nBaño privado\nCalefacción autónoma\nWiFi liberado\nA pasos del centro\nCarretera Austral',
  abono_porcentaje: '20',
  abono_minutos: '30',
  notificar_activo: '0',
  notificar_email: '',
  smtp_host: '',
  smtp_puerto: '587',
  smtp_usuario: '',
  smtp_password: '',
  smtp_desde: '',
  banner_activo: '0',
  banner_texto: '',
  reservas_activas: '1',
};
