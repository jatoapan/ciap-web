/**
 * Recorta escenas de las capturas de `resources/` como fotos provisionales.
 *
 * Son imágenes generadas con IA: van rotuladas como ilustrativas y se sustituyen
 * por fotos reales del club. Se evitan zonas con logos o textos deformados.
 *
 * Uso: node scripts/reference-scenes.mjs
 */
import sharp from 'sharp';

const file = (n) => `../resources/Gemini_Generated_Image_${n}.jpeg`;
const scenes = {
  'escena-equipo': [file('0dfdaedfda9e233d (6)'), { left: 1765, top: 690, width: 548, height: 312 }],
  'escena-laboratorio': [file('0dfdaedfda9e233d (3)'), { left: 1350, top: 616, width: 852, height: 322 }],
  'escena-taller': [file('0dfdaedfda9e233d (4)'), { left: 1724, top: 778, width: 660, height: 256 }],
  'escena-companeros': [file('e868821bc3a068ba'), { left: 216, top: 2044, width: 392, height: 226 }],
};
for (const [name, [source, area]] of Object.entries(scenes)) {
  await sharp(source)
    .extract(area)
    .resize({ width: Math.round(area.width * 1.7), kernel: 'lanczos3' })
    .sharpen({ sigma: 0.9 })
    .jpeg({ quality: 88 })
    .toFile(`src/assets/ilustrativas/${name}.jpg`);
}

// Auditorio: se tapa el texto deformado de la pantalla y se difuminan los carteles.
const hall = sharp(file('0dfdaedfda9e233d (4)')).extract({ left: 300, top: 700, width: 512, height: 340 });
const base = await hall.png().toBuffer();
const banners = { left: 306, top: 86, width: 74, height: 76 };
const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="340"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#4b63c9"/><stop offset="1" stop-color="#7b4fc4"/></linearGradient></defs><path fill="url(#g)" d="M141 16L298 31L295 135L142 129Z"/></svg>`;
const hallClean = await sharp(base)
  .composite([
    { input: Buffer.from(cover) },
    { input: await sharp(base).extract(banners).blur(3).toBuffer(), left: banners.left, top: banners.top },
  ])
  .png()
  .toBuffer();
await sharp(hallClean)
  .resize({ width: 900, kernel: 'lanczos3' })
  .sharpen({ sigma: 0.9 })
  .jpeg({ quality: 88 })
  .toFile('src/assets/ilustrativas/escena-auditorio.jpg');
