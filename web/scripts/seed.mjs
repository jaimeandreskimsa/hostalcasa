import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const raiz = process.cwd();
const DATA_DIR = process.env.DATA_DIR || path.join(raiz, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'arrayan.db'));
db.pragma('journal_mode = WAL');

// Reutiliza el esquema creado por la app
const esquema = fs.readFileSync(path.join(raiz, 'src', 'lib', 'db.ts'), 'utf8');
const sql = esquema.split('db.exec(`')[1].split('`);')[0];
db.exec(sql);

// CREATE TABLE IF NOT EXISTS no toca las tablas que ya existen: las columnas
// nuevas hay que agregarlas a mano. Debe coincidir con migrar() en db.ts.
for (const [tabla, columna, tipo] of [['habitaciones', 'precio_single', 'INTEGER NOT NULL DEFAULT 0'], ['habitaciones', 'unidades', 'INTEGER NOT NULL DEFAULT 1'], ['temporadas', 'anual', 'INTEGER DEFAULT 0'], ['reservas', 'abono', 'INTEGER NOT NULL DEFAULT 0'], ['reservas', 'flow_token', 'TEXT'], ['reservas', 'flow_orden', 'TEXT'], ['reservas', 'flow_url', 'TEXT'], ['reservas', 'expira_en', 'TEXT']]) {
  const cols = db.prepare(`PRAGMA table_info(${tabla})`).all().map((c) => c.name);
  if (!cols.includes(columna)) {
    db.exec(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${tipo}`);
    console.log(`→ columna agregada: ${tabla}.${columna}`);
  }
}

const hash = (pass) => {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(pass, salt, 64).toString('hex')}`;
};

const manifest = JSON.parse(fs.readFileSync(path.join(raiz, 'public', 'media', 'manifest.json'), 'utf8'));

/* ------------------------------ Usuario ------------------------------ */
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@hostalcasaarrayan.cl';
// Sin ADMIN_PASS se genera una al azar y se imprime al final. Nunca se escribe en el código.
const ADMIN_PASS = process.env.ADMIN_PASS || crypto.randomBytes(9).toString('base64url');
let adminCreado = false;
if ((db.prepare('SELECT COUNT(*) c FROM usuarios').get()).c === 0) {
  db.prepare('INSERT INTO usuarios (email, password_hash, nombre, rol) VALUES (?,?,?,?)').run(
    ADMIN_EMAIL, hash(ADMIN_PASS), 'Administración', 'admin'
  );
  adminCreado = true;
  console.log('→ usuario admin creado');
}

/* ------------------------------ Ajustes ------------------------------ */
const ajustes = {
  sitio_nombre: 'Hostal Casa Arrayán',
  sitio_tagline: 'El calor del sur, en el corazón de Coyhaique.',
  hero_kicker: 'Coyhaique · Aysén · Patagonia chilena',
  hero_titulo: 'El calor del sur',
  hero_subtitulo:
    'Una casa familiar en Coyhaique donde la estufa a leña, el pan recién horneado y la vista a la montaña te esperan al final del camino.',
  sobre_titulo: 'Una casa que abraza',
  sobre_texto:
    'Casa Arrayán nació del gusto por recibir. Después de un día entre montañas, ríos y ventisqueros, aquí encuentras un living con estufa encendida, agua caliente sin apuro y gente que conoce el sur porque vive en él.',
  sobre_texto_2:
    'Diez habitaciones con baño privado, desayuno buffet casero cada mañana y un mural que pintamos con las montañas que vas a recorrer. Estás a minutos del centro de Coyhaique y a un paso de la Carretera Austral.',
  contacto_direccion: 'Almirante Simpson 717, Coyhaique, Región de Aysén',
  contacto_telefono: '+56 67 223 1112',
  contacto_movil: '+56 9 4735 5982',
  contacto_whatsapp: '56947355982',
  contacto_email: 'contacto@hostalcasaarrayan.cl',
  instagram: 'https://www.instagram.com/casa_arrayan_coyhaique/',
  instagram_usuario: '@casa_arrayan_coyhaique',
  facebook: 'https://www.facebook.com/p/Hostal-Casa-Arrayán-Coyhaique-100029397195072/',
  mapa_lat: '-45.5752',
  mapa_lng: '-72.0662',
  checkin_hora: '14:00',
  checkout_hora: '11:00',
  moneda: 'CLP',
  min_noches: '1',
  max_anticipacion_dias: '365',
  politica_cancelacion:
    'Cancelación sin costo hasta 48 horas antes del check-in. Dentro de ese plazo se cobra el valor de la primera noche. El pago se realiza al momento del check-in.',
  reserva_mensaje:
    'Tu solicitud queda registrada al instante. Te confirmamos por WhatsApp o correo dentro de las próximas horas. El pago se realiza al momento del check-in.',
  desayuno_titulo: 'Desayuno buffet, como en casa',
  desayuno_texto:
    'Pan amasado recién salido del horno, mermeladas caseras, huevos, fiambres, quesos, fruta, cereales, café de grano y té. Servido cada mañana en el comedor con vista al cerro.',
  desayuno_horario: '08:00 a 10:30',
  banner_activo: '0',
  banner_texto: '',
  reservas_activas: '1',
  seo_titulo: 'Hostal Casa Arrayán · Coyhaique, Patagonia',
  seo_descripcion:
    'Hostal familiar en Coyhaique. Habitaciones con baño privado, desayuno casero incluido y living con estufa a leña, a minutos del centro y la Carretera Austral.',
};
const upAjuste = db.prepare(
  'INSERT INTO ajustes (clave, valor) VALUES (?,?) ON CONFLICT(clave) DO NOTHING'
);
for (const [k, v] of Object.entries(ajustes)) upAjuste.run(k, v);

/* ---------------------------- Habitaciones ---------------------------- */
const AMEN = [
  'Baño privado', 'Agua caliente 24 h', 'Ropa de cama y toallas', 'Calefacción central',
  'WiFi liberado', 'TV pantalla plana', 'Clóset', 'Desayuno incluido',
];

const defs = [
  { n: 1,  nombre: 'Individual Cordillera',  tipo: 'Individual',  cap: 1, camas: '1 cama de plaza y media', precio: 55000, m2: 12,
    corta: 'Compacta y luminosa, pensada para quien viaja solo por la Patagonia.',
    desc: 'Una habitación acogedora con cama de plaza y media, escritorio, clóset y baño privado. Ventana con vista a la calle y calefacción central para las mañanas frías de Coyhaique.' },
  { n: 2,  nombre: 'Matrimonial Arrayán',    tipo: 'Matrimonial', cap: 2, camas: '1 cama queen', precio: 65000, single: 55000, m2: 18,
    corta: 'Cama queen, madera tibia y luz de la tarde entrando por la ventana.',
    desc: 'Habitación matrimonial con cama queen, ropa de cama de algodón, clóset amplio y baño privado con ducha. Espacio tranquilo, ideal para descansar después de la ruta.' },
  { n: 3,  nombre: 'Triple Patagonia',       tipo: 'Triple',      cap: 3, camas: '1 cama queen + 1 individual', precio: 85000, m2: 22,
    corta: 'La más amplia de la casa, perfecta para familias o grupos de tres.',
    desc: 'Habitación triple con cama queen y una individual, baño privado y espacio de sobra para mochilas y equipo de viaje.' },
  { n: 4,  nombre: 'Matrimonial Coigüe',     tipo: 'Matrimonial', cap: 2, camas: '1 cama queen', precio: 65000, single: 55000, m2: 17,
    corta: 'Silenciosa, con piso de madera y ventana al patio.',
    desc: 'Matrimonial con cama queen y baño privado. Una de las habitaciones más silenciosas de la casa, con piso de madera y buena luz natural.' },
  { n: 5,  nombre: 'Matrimonial Ñire',       tipo: 'Matrimonial', cap: 2, camas: '1 cama queen', precio: 65000, single: 55000, m2: 17,
    corta: 'Amplia, con velador, escritorio y baño privado con ducha.',
    desc: 'Habitación matrimonial cómoda y luminosa, con cama queen, veladores, escritorio y baño privado con ducha de agua caliente permanente.' },
  { n: 6,  nombre: 'Matrimonial Lenga',      tipo: 'Matrimonial', cap: 2, camas: '1 cama queen', precio: 65000, single: 55000, m2: 19,
    corta: 'La favorita de quienes vuelven: espaciosa y muy tibia.',
    desc: 'Matrimonial amplia con cama queen, buena aislación y baño privado. Una de las preferidas por su temperatura y su vista.' },
  { n: 7,  nombre: 'Matrimonial Calafate',   tipo: 'Matrimonial', cap: 2, camas: '1 cama queen', precio: 65000, single: 55000, m2: 16,
    corta: 'Sencilla y cálida, con todo lo necesario para dos.',
    desc: 'Habitación matrimonial con cama queen, clóset, TV y baño privado. Simple, limpia y cálida.' },
  { n: 8,  nombre: 'Matrimonial Mañío',      tipo: 'Matrimonial', cap: 2, camas: '1 cama queen', precio: 65000, single: 55000, m2: 17,
    corta: 'Ventanal grande y mucha luz durante el largo verano austral.',
    desc: 'Matrimonial con cama queen y ventanal amplio que llena la pieza de luz en los días largos del verano patagónico. Baño privado con ducha.' },
  { n: 9,  nombre: 'Doble Twin Simpson',     tipo: 'Doble Twin',  cap: 2, camas: '2 camas individuales', precio: 67000, single: 55000, m2: 18,
    corta: 'Dos camas separadas: ideal para amigos o compañeros de ruta.',
    desc: 'Habitación doble con dos camas individuales, baño privado y espacio para equipaje. La opción preferida por quienes viajan acompañados sin compartir cama.' },
  { n: 10, nombre: 'Doble Twin Baguales',    tipo: 'Doble Twin',  cap: 2, camas: '2 camas individuales', precio: 67000, single: 55000, m2: 18,
    corta: 'Cómoda, tranquila y con baño privado propio.',
    desc: 'Doble con dos camas individuales, clóset, TV y baño privado. Buena elección para estadías largas.' },
];

const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const insHab = db.prepare(`INSERT INTO habitaciones
  (numero, nombre, slug, tipo, descripcion, descripcion_corta, capacidad, camas, metros, precio_base, precio_single, precio_persona_extra, amenities, orden, activa, destacada)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const insImg = db.prepare('INSERT INTO habitacion_imagenes (habitacion_id, url, thumb, alt, orden, portada) VALUES (?,?,?,?,?,?)');

if ((db.prepare('SELECT COUNT(*) c FROM habitaciones').get()).c === 0) {
  for (const d of defs) {
    const key = `hab-${String(d.n).padStart(2, '0')}`;
    const fotos = manifest.habitaciones[key]?.images || [];
    const activa = fotos.length > 0 ? 1 : 0;
    const destacada = [2, 6, 9].includes(d.n) ? 1 : 0;
    const info = insHab.run(
      d.n, d.nombre, slugify(d.nombre), d.tipo, d.desc, d.corta, d.cap, d.camas, d.m2,
      d.precio, d.single ?? 0, 0, JSON.stringify(AMEN), d.n, activa, destacada
    );
    fotos.forEach((f, i) => {
      insImg.run(info.lastInsertRowid, `/media/habitaciones/${key}/${f.src}`, `/media/habitaciones/${key}/${f.thumb}`,
        `${d.nombre} — Hostal Casa Arrayán, Coyhaique`, i, i === 0 ? 1 : 0);
    });
    console.log(`→ ${d.nombre}: ${fotos.length} fotos${activa ? '' : ' (oculta, sin fotos)'}`);
  }
}

/* -------------------------------- Medios -------------------------------- */
const insMedio = db.prepare(
  'INSERT INTO medios (categoria, tipo, url, thumb, poster, titulo, alt, ancho, alto, orden, activo) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
);
// Fotos con contenido no publicable (capturas de pantalla) que dejamos fuera de la galería
const EXCLUIR = new Set(['comunes-19.webp']);

const TITULOS = {
  exterior: 'La casa por fuera',
  comunes: 'Espacios comunes',
  desayuno: 'Desayuno buffet',
  alrededores: 'Alrededores',
};

if ((db.prepare('SELECT COUNT(*) c FROM medios').get()).c === 0) {
  for (const [cat, data] of Object.entries(manifest.categorias)) {
    if (cat === 'info') continue;
    data.images.forEach((f, i) => {
      if (EXCLUIR.has(f.src)) return;
      insMedio.run(cat, 'imagen', `/media/${cat}/${f.src}`, `/media/${cat}/${f.thumb}`, null,
        TITULOS[cat] || cat, `${TITULOS[cat] || cat} — Hostal Casa Arrayán`, f.w, f.h, i, 1);
    });
    data.videos.forEach((f, i) => {
      // Solo los videos que siguen publicados: los descartados se movieron fuera de public/
      if (!fs.existsSync(path.join(raiz, 'public', 'media', cat, f.src))) return;
      insMedio.run(cat, 'video', `/media/${cat}/${f.src}`, `/media/${cat}/${f.poster}`, `/media/${cat}/${f.poster}`,
        TITULOS[cat] || cat, `${TITULOS[cat] || cat} — Hostal Casa Arrayán`, f.w, f.h, i, 1);
    });
  }
  // Video de portada (toma aérea de la casa). Se puede cambiar o agregar más
  // desde el panel, en Fotos y videos -> Portada.
  const hero = ['exterior-video-06.mp4'];
  hero.forEach((v, i) => {
    const meta = manifest.categorias.exterior.videos.find((x) => x.src === v);
    if (!meta || !fs.existsSync(path.join(raiz, 'public', 'media', 'exterior', meta.src))) return;
    insMedio.run('hero', 'video', `/media/exterior/${meta.src}`, `/media/exterior/${meta.poster}`,
      `/media/exterior/${meta.poster}`, 'Coyhaique desde el aire', 'Vista aérea de Coyhaique, Patagonia', meta.w, meta.h, i, 1);
  });
  if (manifest.destacados?.reel && fs.existsSync(path.join(raiz, 'public', 'media', 'destacados', manifest.destacados.reel.src))) {
    const r = manifest.destacados.reel;
    insMedio.run('reel', 'video', `/media/destacados/${r.src}`, `/media/destacados/${r.poster}`,
      `/media/destacados/${r.poster}`, 'Casa Arrayán', 'Reel Hostal Casa Arrayán', r.w, r.h, 0, 1);
  }
  console.log('→ medios cargados');
}

/* ------------------------------- Servicios ------------------------------- */
const servicios = [
  ['desayuno', 'Desayuno buffet casero', 'Pan amasado del día, mermeladas caseras, huevos, fiambres, fruta y café de grano. Incluido en toda tarifa.'],
  ['leña', 'Calefacción central', 'Toda la casa temperada, también las habitaciones. Llegas de la ruta y entras en calor de inmediato.'],
  ['bano', 'Baño privado en cada pieza', 'Todas las habitaciones tienen baño propio con ducha y agua caliente las 24 horas.'],
  ['wifi', 'WiFi liberado', 'Conexión en toda la casa, también en las habitaciones. Escritorio disponible si necesitas trabajar.'],
  ['auto', 'Estacionamiento', 'Espacio propio dentro del terreno para dejar el auto o la camioneta con tranquilidad.'],
  ['mapa', 'Datos de la ruta', 'Te ayudamos con horarios de barcazas, estado de la Carretera Austral y los mejores desvíos.'],
  ['mochila', 'Guardaequipaje', 'Deja las mochilas antes del check-in o después del check-out mientras recorres la ciudad.'],
  ['ropa', 'Lavandería cercana', 'Coordinamos lavado de ropa a pocos metros: clave si vienes de varios días en carpa.'],
];
if ((db.prepare('SELECT COUNT(*) c FROM servicios').get()).c === 0) {
  const s = db.prepare('INSERT INTO servicios (icono, titulo, descripcion, orden, activo) VALUES (?,?,?,?,1)');
  servicios.forEach((x, i) => s.run(x[0], x[1], x[2], i));
  console.log('→ servicios cargados');
}

/* ------------------------------ Atracciones ------------------------------ */
const atracciones = [
  ['Reserva Nacional Coyhaique', 'Bosques de lenga y coigüe, laguna Verde y miradores sobre la ciudad. Se llega caminando desde el centro.', '5 km'],
  ['Piedra del Indio', 'El perfil de roca sobre el río Simpson, uno de los símbolos de Coyhaique. Ideal al atardecer.', '3 km'],
  ['Cerro Castillo', 'Trekking de montaña entre los más bellos de la Patagonia, con laguna glaciar al pie de las agujas.', '95 km'],
  ['Ventisquero Colgante del Queulat', 'Un glaciar suspendido entre dos paredes de roca, con cascadas cayendo al lago.', '165 km'],
  ['Capillas de Mármol', 'Cavernas de mármol pulidas por el agua turquesa del lago General Carrera.', '220 km'],
  ['Río Simpson y pesca con mosca', 'Uno de los mejores ríos de trucha del mundo, a minutos de la casa.', '10 km'],
];
if ((db.prepare('SELECT COUNT(*) c FROM atracciones').get()).c === 0) {
  const imgs = (manifest.categorias.alrededores.images || []).concat(manifest.categorias.exterior.images || []);
  const a = db.prepare('INSERT INTO atracciones (titulo, descripcion, distancia, imagen, orden, activo) VALUES (?,?,?,?,?,1)');
  atracciones.forEach((x, i) => {
    const im = imgs[i % imgs.length];
    const cat = i < (manifest.categorias.alrededores.images || []).length ? 'alrededores' : 'exterior';
    a.run(x[0], x[1], x[2], im ? `/media/${cat}/${im.src}` : '', i);
  });
  console.log('→ atracciones cargadas');
}

/* ------------------------------- Temporadas ------------------------------- */
if ((db.prepare('SELECT COUNT(*) c FROM temporadas').get()).c === 0) {
  const t = db.prepare('INSERT INTO temporadas (nombre, desde, hasta, tipo_ajuste, valor, min_noches, color, activa, anual) VALUES (?,?,?,?,?,?,?,1,1)');
  const y = new Date().getFullYear();
  t.run('Temporada alta (enero a marzo)', `${y + 1}-01-01`, `${y + 1}-03-31`, 'porcentaje', 20, 1, '#c96a3f');
  t.run('Temporada baja (invierno)', `${y}-06-01`, `${y}-08-31`, 'porcentaje', -10, 1, '#2f4b5c');
  console.log('→ temporadas cargadas');
}

if (adminCreado) {
  console.log('\nUsuario inicial creado. Entra al panel con:');
  console.log('  correo:      ' + ADMIN_EMAIL);
  console.log('  contraseña:  ' + (process.env.ADMIN_PASS ? '(la definida en ADMIN_PASS)' : ADMIN_PASS));
  console.log('Cámbiala apenas entres, en Ajustes → Mi cuenta.');
} else {
  console.log('Base de datos al día.');
}
db.close();
