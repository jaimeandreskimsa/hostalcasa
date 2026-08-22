// Convierte una imagen a WebP respetando la orientación EXIF.
// Uso: node convertir_imagen.mjs <origen> <salida.webp> <maxPx> <calidad>
import sharp from 'sharp';

const [, , origen, salida, maxPx = '1800', calidad = '78'] = process.argv;

const img = sharp(origen, { failOn: 'none' }).rotate(); // .rotate() sin argumentos aplica el EXIF
await img
  .resize({ width: Number(maxPx), height: Number(maxPx), fit: 'inside', withoutEnlargement: true })
  .webp({ quality: Number(calidad), effort: 6 })
  .toFile(salida);

const meta = await sharp(salida).metadata();
process.stdout.write(`${meta.width}x${meta.height}`);
