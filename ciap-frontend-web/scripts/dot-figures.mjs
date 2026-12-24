/**
 * Prepara las figuras de DotBoard.astro: cada píxel es un punto del tablero.
 * La tortuga sale del emblema oficial con sus colores; el resto, de iconos de Lucide.
 *
 * Uso: node scripts/dot-figures.mjs
 */
import { mkdirSync } from 'node:fs';
import * as lucide from 'lucide-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';

const OUT = 'src/assets/puntos';
const ICON = 80;
const TURTLE = 84;
mkdirSync(OUT, { recursive: true });

const icons = {
  datos: 'ChartColumnIncreasing',
  agentes: 'Workflow',
  software: 'CodeXml',
  cloud: 'CloudUpload',
  robotica: 'Bot',
  investigacion: 'Microscope',
  eventos: 'CalendarDays',
  archivo: 'History',
  proyectos: 'Rocket',
  galeria: 'Camera',
  directiva: 'Compass',
  miembros: 'GraduationCap',
  unirme: 'UserPlus',
  alianza: 'Handshake',
  empresa: 'Building2',
  ponente: 'Presentation',
  idea: 'Lightbulb',
  mision: 'Target',
  vision: 'Eye',
  perdido: 'SearchX',
};
for (const [name, icon] of Object.entries(icons)) {
  const svg = renderToStaticMarkup(createElement(lucide[icon], { size: ICON * 8, color: '#fff', strokeWidth: 1.9 }));
  await sharp(Buffer.from(svg)).resize(ICON, ICON, { kernel: 'cubic' }).png({ compressionLevel: 9 }).toFile(`${OUT}/${name}.png`);
}
// La IA es una red como la de su pieza en «En qué trabajamos».
const layers = [[4, [6, 12, 18]], [12, [3.5, 9.2, 14.8, 20.5]], [20, [8, 16]]];
const nodes = layers.flatMap(([x, ys]) => ys.map((y) => `<circle cx="${x}" cy="${y}" r="2"/>`)).join('');
const links = layers.slice(1).flatMap(([x, ys], i) => layers[i][1].flatMap((from) => ys.filter((y) => Math.abs(y - from) < 9).map((y) => `M${layers[i][0]} ${from}L${x} ${y}`))).join('');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${ICON * 8}" height="${ICON * 8}" fill="#fff"><path d="${links}" stroke="#fff" stroke-width=".55"/>${nodes}</svg>`))
  .resize(ICON, ICON, { kernel: 'cubic' })
  .png()
  .toFile(`${OUT}/ia.png`);

const trimmed = await sharp('src/assets/brand/tortuga.png').trim().toBuffer();
await sharp(trimmed)
  .resize(TURTLE, TURTLE, { fit: 'contain', background: '#0000', kernel: 'cubic' })
  .modulate({ saturation: 1.35 })
  .png()
  .toFile(`${OUT}/tortuga.png`);
