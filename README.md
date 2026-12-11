# Hostal Casa Arrayán — sitio web + sistema de reservas

Sitio público y panel de administración del Hostal Casa Arrayán
(Almirante Simpson 717, Coyhaique, Aysén).

**En producción:** <https://www.hostalcasaarrayan.cl> · panel en `/admin`

El dominio sin `www` sigue en el hosting de cPanel (ahí vive el correo) y redirige a `www`,
que apunta a Railway por CNAME. La dirección de Railway (<https://web-production-495e28.up.railway.app>) sigue activa.

```
Hostal Casa Arrayan/
├── HOSTAL CASA ARRAYÁN/     ← material original (no se versiona)
├── media-descartados/       ← videos sacados del sitio (no se versiona)
├── scripts/                 ← compresión de fotos y videos
└── web/                     ← la aplicación (Next.js)
    ├── data/                ← base de datos local (no se versiona)
    ├── public/media/        ← fotos y videos optimizados
    └── src/
```

## Desarrollo local

```bash
cd web && npm install && ADMIN_PASS='elige-una' npm run seed && npm run dev
```

El seed crea el usuario administrador solo si la base está vacía. Si no se pasa
`ADMIN_PASS` genera una contraseña al azar y la muestra una única vez.

## Cómo funciona el alojamiento

El hostal vende por **tipo de habitación**, y cada tipo tiene una cantidad de
unidades (hoy: 6 matrimoniales, 2 twin, 1 individual, 1 triple). Un tipo admite
tantas reservas simultáneas como unidades tenga; los bloqueos por mantenimiento
también consumen una unidad.

**Precio por noche**, en este orden:

1. Precio especial cargado para ese tipo y ese día.
2. Temporada activa que contenga la fecha (porcentaje o precio fijo). Las
   temporadas pueden marcarse como **anuales**: se comparan solo por día y mes.
3. Tarifa base — o la tarifa de **una sola persona**, si el tipo la tiene y
   se reserva para un huésped.

## Abono en línea (Flow)

Con las llaves de Flow cargadas, toda reserva web exige un abono (20% por
defecto, editable en *Ajustes*):

1. El huésped llena sus datos; la habitación queda retenida 30 minutos.
2. Paga el abono en Flow (débito, crédito y los medios que tenga la cuenta).
3. Flow avisa a `/api/pago/confirmacion`; el sistema le pregunta a Flow el estado
   real con su firma y, si está pagado, confirma la reserva y envía los correos.
4. Si no paga a tiempo, o el pago se rechaza, la reserva se anula sola.

Sin llaves (desarrollo local) las reservas quedan como solicitud, sin cobro.
Las reservas creadas desde el panel nunca piden abono.

## Panel de administración

| Sección | Qué permite |
|---|---|
| Resumen | Ocupación del día, llegadas y salidas, pendientes, ingresos del mes |
| Reservas | Crear, editar, cambiar estado, registrar pagos y abonos, notas internas |
| Calendario | Habitaciones tomadas por tipo y por día (ej. 3/6) |
| Huéspedes | Historial, noches, gasto y recurrentes |
| Mensajes | Bandeja del formulario de contacto |
| Habitaciones | Tipos, cantidad de unidades, precios, fotos (se convierten a WebP) |
| Tarifas y bloqueos | Temporadas, precios por fecha, bloqueos |
| Fotos y videos | Material de portada, galería y secciones |
| Contenido | Textos, cinta de la portada, servicios, reseñas, panoramas |
| Reportes | Ingresos, ocupación, rendimiento por tipo, exportación CSV |
| Ajustes | Contacto, horarios, avisos por correo, usuarios, respaldos, bitácora |

Roles: **admin** (todo) y **recepción** (operación diaria; no gestiona usuarios,
correo ni respaldos).

## Producción (Railway)

Proyecto `hostal-casa-arrayan`, servicio `web`, volumen de 5 GB montado en `/data`
con la base de datos, las fotos subidas desde el panel y los respaldos.

| Variable | Para qué |
|---|---|
| `DATA_DIR=/data` | Apunta todo lo persistente al volumen |
| `SESSION_SECRET` | Firma las sesiones del panel |
| `SITIO_URL` | URL pública: sitemap, imagen para compartir y enlaces de los correos |
| `ADMIN_EMAIL` / `ADMIN_PASS` | Solo se usan al crear el primer usuario |
| `SMTP_PASSWORD` | Opcional: contraseña del correo (alternativa a guardarla en el panel) |
| `FLOW_API_KEY` / `FLOW_SECRET_KEY` | Llaves de Flow para cobrar el abono |
| `FLOW_ENTORNO` | `produccion` o `sandbox` |

Desplegar cambios:

```bash
cd web && railway up --service web
```

`npm start` corre primero el seed (idempotente: aplica columnas nuevas y no toca
datos existentes) y después la app, así que el arranque no depende de
`railway.json`. El chequeo de salud es `/api/salud`.

Al cambiar de dominio hay que actualizar `SITIO_URL`.

### Respaldos

- Automático: una copia diaria de la base en `/data/respaldos`, se conservan 14.
- Manual: *Ajustes → Respaldos → Descargar respaldo ahora*.
- El contenido editado en el panel vive en la base, no en este repositorio.

## Seguridad

- Contraseñas con scrypt; sesiones en cookie firmada, validadas contra la base
  en cada visita (un usuario eliminado pierde el acceso al instante).
- Límite de intentos en el login y en los formularios públicos.
- Cabeceras de seguridad (HSTS, nosniff, anti-iframe) y panel sin indexar.
- Ningún secreto en el código: todo sale del entorno o del volumen.

## Stack

Next.js 15 · React 19 · Tailwind CSS 4 · SQLite (better-sqlite3) · sharp · nodemailer.
Un solo proceso Node y un archivo de base de datos.
