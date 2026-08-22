# Hostal Casa Arrayán — sitio web + sistema de reservas

Sitio público y panel de administración para el Hostal Casa Arrayán (Almirante Simpson 717, Coyhaique, Aysén).

```
Hostal Casa Arrayan/
├── HOSTAL CASA ARRAYÁN/     ← material original, intacto (1,5 GB)
├── scripts/optimize_media.py← script que comprimió fotos y videos
├── web/                     ← la aplicación
│   ├── data/arrayan.db      ← base de datos SQLite (reservas, habitaciones, textos…)
│   ├── public/media/        ← fotos y videos optimizados (88 MB)
│   ├── public/uploads/      ← lo que subas desde el panel
│   └── src/
└── README.md
```

## Cómo levantarlo

```bash
cd web && npm install && npm run dev
```

Sitio: <http://localhost:3000> · Panel: <http://localhost:3000/admin>

(Si el puerto 3000 está ocupado, Next toma el siguiente libre y lo indica en la consola.
Para fijar otro: `PORT=3100 npm run dev`.)

**Acceso al panel.** El usuario se crea la primera vez que corres `npm run seed`.
Elige tú la contraseña:

```bash
cd web && ADMIN_PASS='la-que-tu-quieras' npm run seed
```

Si no pasas `ADMIN_PASS`, el script genera una al azar y la imprime al terminar.
Después puedes cambiarla desde *Ajustes → Mi cuenta*. La contraseña nunca queda
escrita en el código ni en este repositorio.

Para producción:

```bash
cd web && npm run build && npm start
```

Antes de publicar, copia `web/.env.example` a `web/.env.local` y pon un `SESSION_SECRET`
largo y aleatorio (si no, las sesiones del panel se pueden falsificar).

## Compresión de material

| | Antes | Después |
|---|---|---|
| Fotos y videos | **1,5 GB** | **88 MB** (−94%) |
| Fotos | JPG hasta 8 MB | WebP ≤1800 px + miniatura de 900 px |
| Videos | MP4 hasta 216 MB | MP4 H.264 720p/1280p, CRF 30 + póster WebP |

El original no se tocó. Para reprocesar: `python3 scripts/optimize_media.py`.

## Sitio público

- **Portada** con video aéreo de fondo, buscador de disponibilidad, habitaciones destacadas, servicios, desayuno, galería, panoramas de la Patagonia, mapa y contacto.
- **Habitaciones**: listado y ficha con galería, comodidades y tarifa.
- **Reservar**: busca por fechas y huéspedes, muestra solo lo realmente disponible con el total calculado noche a noche, y registra la solicitud.
- **Confirmación** con código (ej. `CA-LV5377`); el huésped puede volver a `/reserva/CÓDIGO` cuando quiera.
- **Galería** con filtros y visor a pantalla completa (fotos y videos).
- **La casa**, **Patagonia**, **Contacto** (formulario que llega al panel) y **Políticas**.
- Botón flotante de WhatsApp, datos estructurados para Google, `sitemap.xml` y `robots.txt`.

## Panel de administración

| Sección | Qué permite |
|---|---|
| **Resumen** | Ocupación de hoy, llegadas y salidas, reservas por confirmar, ingresos del mes, gráfico de 3 semanas |
| **Reservas** | Listar y filtrar, crear a mano (teléfono, WhatsApp, mostrador), editar todo, cambiar estado (pendiente → confirmada → check-in → check-out, cancelada, no show), registrar pagos y abonos, notas internas, eliminar |
| **Calendario** | Planilla habitaciones × días del mes, con colores por estado; clic para abrir o crear |
| **Huéspedes** | Fichero automático con historial, noches, gasto total y quiénes han vuelto |
| **Mensajes** | Bandeja del formulario de contacto, con leído/no leído |
| **Habitaciones** | Crear, editar, ocultar y eliminar; precios, capacidad, camas, m², comodidades, orden, destacada; subir fotos (se convierten solas a WebP), ordenarlas, elegir portada y borrarlas |
| **Tarifas y bloqueos** | Temporadas con % o precio fijo, precios especiales por rango de fechas, y bloqueo de habitaciones por mantenimiento |
| **Fotos y videos** | Subir y administrar el material de portada, espacios comunes, desayuno, exterior y alrededores; mostrar/ocultar, reordenar, recategorizar |
| **Contenido** | Todos los textos del sitio, servicios, reseñas de huéspedes y panoramas de la Patagonia |
| **Reportes** | Ingresos por mes, ocupación anual, ticket promedio, rendimiento por habitación, canal de venta y exportación a CSV |
| **Ajustes** | Contacto, horarios, SEO, aviso destacado, usuarios del panel y bitácora de actividad |

## Cómo se calcula el precio

1. ¿Hay **precio especial** para esa habitación y ese día? Se usa ese.
2. Si no, ¿la fecha cae dentro de una **temporada activa**? Se aplica su % o precio fijo.
3. Si no, la **tarifa base** de la habitación.

Se calcula noche a noche, así que una estadía puede cruzar temporadas sin problema.
Una habitación se considera ocupada si tiene una reserva pendiente, confirmada o en curso
que se solape con las fechas, o un bloqueo manual.

## Cosas que conviene revisar

- **Habitación 3 (Triple Patagonia)** quedó creada pero **oculta**, porque su carpeta no traía
  fotos. Súbelas en *Habitaciones → Triple Patagonia* y marca "visible".
- Las **temporadas** cargadas (alta 15 dic–15 mar +20%, baja jun–ago −10%) son un punto de
  partida: ajústalas en *Tarifas*.
- Los **nombres de las habitaciones** (Arrayán, Coigüe, Ñire, Lenga…) los propuse a partir del
  tipo de cada una; cámbialos si tienen otros.
- Las **reseñas** están vacías a propósito: carga las reales de Booking o Google en
  *Contenido → Reseñas*. La sección solo aparece en la portada si hay al menos una.
- El **teléfono, correo y coordenadas** salieron de tus fichas públicas; confírmalos en *Ajustes*.

## Puesta en producción (Railway)

El sitio está desplegado en Railway: <https://web-production-495e28.up.railway.app>

Proyecto `hostal-casa-arrayan`, servicio `web`, con un **volumen de 5 GB montado en `/data`**.
Ahí viven la base de datos y las fotos que se suben desde el panel, así que sobreviven
a cada redespliegue (probado: una reserva creada antes de redesplegar seguía ahí después).

Variables configuradas en el servicio:

| Variable | Para qué |
|---|---|
| `DATA_DIR=/data` | Apunta la base de datos y las subidas al volumen |
| `SESSION_SECRET` | Firma las sesiones del panel |
| `ADMIN_PASS` / `ADMIN_EMAIL` | Usuario que crea el seed la primera vez |
| `NODE_ENV=production` | |

Para desplegar cambios:

```bash
cd web && railway up --service web
```

El arranque corre `node scripts/seed.mjs && npm start`. El seed es idempotente: crea el
contenido si la base está vacía y no toca nada si ya existe.

**Respaldo en producción**: todo lo que importa está en el volumen. Se puede bajar con
`railway volume files` o abrir con `railway volume browse`.

## Detalles técnicos

Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · SQLite (better-sqlite3) · sharp.
Sesiones con cookie firmada (HMAC) y contraseñas con scrypt. Sin servicios externos:
todo corre en un solo proceso Node y un archivo de base de datos.

**Respaldo**: basta con copiar `web/data/arrayan.db` y la carpeta `web/public/uploads/`.
