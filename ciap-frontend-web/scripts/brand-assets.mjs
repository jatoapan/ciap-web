/**
 * Genera los derivados de marca a partir de `resources/`, sin tocar los originales.
 *
 * El logo negativo es PROVISIONAL: solo cambia el azul marino por blanco y
 * conserva formas, tortuga y azul. Sustitúyelo cuando CIAP entregue el oficial.
 *
 * Uso: node scripts/brand-assets.mjs
 */
import sharp from 'sharp';

const LOGO = '../resources/Logo CIAP.png';
const TURTLE = '../resources/Sticker Oficial.png';
const BACKGROUND = '#060a16';
const WORDMARK_X = 680; // A la izquierda de esta columna solo está la tortuga.

const { data, info } = await sharp(LOGO).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const x = (i / 4) % info.width;
  // El original trae restos casi transparentes del recorte; sobre oscuro se verían.
  if (data[i + 3] < 24) {
    data[i + 3] = 0;
    continue;
  }
  if (x < WORDMARK_X) continue;
  const isBrandBlue = data[i + 1] > 90 && data[i + 2] > 170;
  if (!isBrandBlue) data.fill(255, i, i + 3);
}
const negative = await sharp(data, { raw: info })
  .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
  .png()
  .toBuffer();
await sharp(negative).toFile('src/assets/brand/logo-negativo-provisional.png');

const turtle = (size) =>
  sharp(TURTLE).resize(size, size, { fit: 'contain', background: '#00000000' });
await turtle(64).png().toFile('public/favicon.png');
await sharp({ create: { width: 180, height: 180, channels: 4, background: BACKGROUND } })
  .composite([{ input: await turtle(148).toBuffer() }])
  .png()
  .toFile('public/apple-touch-icon.png');
await sharp({ create: { width: 1200, height: 630, channels: 4, background: BACKGROUND } })
  .composite([{ input: await sharp(negative).resize({ width: 860 }).toBuffer() }])
  .png()
  .toFile('public/og.png');
