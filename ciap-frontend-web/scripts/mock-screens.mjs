/**
 * Dibuja las pantallas FICTICIAS de los proyectos de ejemplo.
 * Se sustituyen por capturas reales cuando existan proyectos publicados.
 *
 * Uso: node scripts/mock-screens.mjs
 */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const OUT = 'src/assets/ilustrativas';
const font = readFileSync(
  new URL(import.meta.resolve('@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2')),
).toString('base64');
const photo = readFileSync(`${OUT}/club-aula.jpg`).toString('base64');

const base = `<style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 900}
*{box-sizing:border-box;margin:0}body{width:1280px;height:800px;font:500 22px/1.4 A;display:flex;overflow:hidden}
.side{width:210px;padding:32px 24px;display:grid;gap:10px;align-content:start}
.side b{font-size:26px;margin-bottom:18px}.side span{padding:10px 14px;border-radius:10px}
.light{background:#f4f6fb;color:#1e293b}.light .side{background:#fff;border-right:1px solid #dde3ee}.light .on{background:#e3eeff;color:#0053b3}
.dark{background:#0b1120;color:#e2e8f0}.dark .side{background:#0f172a}.dark .on{background:#1e3a5f}
</style>`;
const side = (name, items) =>
  `<div class="side"><b>${name}</b>${items.map((x, i) => `<span class="${i ? '' : 'on'}">${x}</span>`).join('')}</div>`;

const block = (x, y, w, h, c = '#dfe4ec') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}"/>`;
const pin = (x, y, c) =>
  `<path d="M${x} ${y}c-26-32-34-44-34-62a34 34 0 0 1 68 0c0 18-8 30-34 62z" fill="${c}"/><circle cx="${x}" cy="${y - 62}" r="12" fill="#fff"/>`;
const bubble = (text, me) =>
  `<p style="padding:16px 18px;border-radius:16px;max-width:88%;${me ? 'background:#006fe6;color:#fff;margin-left:auto' : 'background:#eef2f8'}">${text}</p>`;

const assistant = `<body class="light">${side('Asistente', ['Mapa', 'Horarios', 'Trámites'])}
<svg width="650" height="800" style="background:#eef1e6">
<path d="M-20 560C160 500 200 660 420 620S640 520 700 540V820H-20z" fill="#cfe6c5"/><ellipse cx="520" cy="170" rx="110" ry="70" fill="#bcdcf2"/>
<g stroke="#fff" stroke-width="30" fill="none"><path d="M-10 300H660M210-10V810M430-10V460L660 640M-10 520H430"/></g>
<path d="M210 700V300H430V120" stroke="#006fe6" stroke-width="10" stroke-dasharray="4 18" stroke-linecap="round" fill="none"/>
${block(30, 60, 140, 90)}${block(30, 180, 140, 80)}${block(250, 50, 140, 100)}${block(250, 180, 120, 80)}${block(30, 340, 140, 150)}${block(250, 340, 145, 140, '#cdd6e4')}${block(480, 340, 130, 110)}${block(40, 580, 120, 100)}
${pin(210, 700, '#006fe6')}${pin(430, 120, '#c2257a')}</svg>
<div style="width:420px;background:#fff;border-left:1px solid #dde3ee;padding:32px 26px;display:flex;flex-direction:column;gap:18px">
<b style="font-size:26px">Pregunta sobre el campus</b>
${bubble('¿Cómo llego a la biblioteca?', 1)}${bubble('Está a 6 minutos a pie. Marqué la ruta en el mapa.')}${bubble('¿Hasta qué hora abre?', 1)}${bubble('El horario de ejemplo dice 20:00.')}
<div style="margin-top:auto;border:2px solid #cbd5e1;border-radius:14px;padding:16px 18px;color:#64748b">Escribe tu pregunta</div></div></body>`;

// Cajas sobre la foto real del aula, en % del recuadro.
const box = (x, y, w, h, label, c) =>
  `<div style="position:absolute;left:${x}%;top:${y}%;width:${w}%;height:${h}%;border:4px solid ${c}"><b style="position:absolute;left:-4px;bottom:100%;background:${c};color:#0b1120;font-size:20px;padding:2px 10px;white-space:nowrap">${label}</b></div>`;
const vision = `<body class="dark">${side('Laboratorio', ['Cámara 1', 'Cámara 2', 'Avisos'])}
<div style="flex:1;padding:32px;display:flex;flex-direction:column;gap:22px"><b style="font-size:28px">Cámara 1</b>
<div style="position:relative;flex:1;border-radius:14px;overflow:hidden;background:url(data:image/jpeg;base64,${photo}) center 70%/cover">
${box(1, 45, 15, 25, 'monitor', '#2dd4bf')}${box(27, 48, 14, 27, 'monitor', '#2dd4bf')}${box(76, 61, 15, 32, 'silla', '#fbbf24')}${box(91, 22, 4.5, 15, 'extintor', '#f472b6')}</div>
<div style="display:flex;gap:16px">${['Extintor visible', 'Paso despejado', 'Sin personas'].map((x) => `<span style="flex:1;background:#0f172a;border:1px solid #334155;border-radius:12px;padding:16px 18px">${x}</span>`).join('')}</div></div></body>`;

const hours = [18, 30, 52, 70, 84, 78, 64, 72, 90, 76, 48, 26];
const line = hours.map((v, i) => `${i ? 'L' : 'M'}${40 + i * 80} ${270 - v * 2.4}`).join('');
const heat = Array.from({ length: 60 }, (_, i) => {
  const v = hours[i % 12] * (0.55 + ((i * 7) % 5) / 10);
  return `<rect x="${(i % 12) * 38}" y="${Math.floor(i / 12) * 44}" width="34" height="40" rx="6" fill="#0e7490" opacity="${(0.12 + (v / 90) * 0.85).toFixed(2)}"/>`;
}).join('');
const card = (title, body, flex = 1) =>
  `<div style="flex:${flex};background:#fff;border:1px solid #dde3ee;border-radius:16px;padding:22px 24px"><b>${title}</b>${body}</div>`;
const data = `<body class="light">${side('Biblioteca', ['Resumen', 'Por hora', 'Por día'])}
<div style="flex:1;padding:32px;display:flex;flex-direction:column;gap:20px"><b style="font-size:28px">Ocupación estimada</b>
${card('Durante el día', `<svg viewBox="0 0 960 290" width="100%" style="margin-top:10px"><g stroke="#e2e8f0" stroke-width="2"><path d="M40 30H920M40 110H920M40 190H920M40 270H920"/></g><path d="${line}L920 270H40z" fill="#006fe6" opacity=".14"/><path d="${line}" fill="none" stroke="#006fe6" stroke-width="7" stroke-linejoin="round"/></svg>`)}
<div style="display:flex;gap:20px">${card('Por sala', `<svg viewBox="0 0 460 220" width="100%" style="margin-top:14px">${[150, 205, 118, 176, 92].map((h, i) => `<rect x="${i * 94}" y="${220 - h}" width="66" height="${h}" rx="8" fill="${i === 1 ? '#7c3aed' : '#b9a3ee'}"/>`).join('')}</svg>`)}
${card('Por día y hora', `<svg viewBox="0 0 456 220" width="100%" style="margin-top:14px">${heat}</svg>`)}</div></div></body>`;

// Dibujo que recuerda a un QR; no contiene ningún enlace.
const N = 21;
const corner = (x, y) => [[0, 0], [N - 7, 0], [0, N - 7]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7);
const cells = Array.from({ length: N * N }, (_, i) => [i % N, Math.floor(i / N)])
  .filter(([x, y]) => !corner(x, y) && (x * 7 + y * 13 + x * y * 3) % 5 < 2)
  .map(([x, y]) => `<rect x="${x}" y="${y}" width="1.03" height="1.03"/>`)
  .join('');
const eye = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z" fill-rule="evenodd"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
const qr = `<svg viewBox="-1 -1 23 23" width="330" style="background:#fff;border-radius:18px" fill="#0b1b3f">${cells}${eye(0, 0)}${eye(14, 0)}${eye(0, 14)}</svg>`;
const attendance = `<body class="light">${side('Asistencia', ['Taller de hoy', 'Listas', 'Descargas'])}
<div style="flex:1;padding:36px;display:grid;grid-template-columns:1fr 1.05fr;gap:28px">
<div style="background:linear-gradient(160deg,#006fe6,#0b3a8c);color:#fff;border-radius:24px;padding:36px;display:grid;gap:22px;justify-items:center;align-content:center;text-align:center"><b style="font-size:30px">Escanea para registrarte</b>${qr}<span style="font-size:24px">Taller de agentes</span></div>
<div style="background:#fff;border:1px solid #dde3ee;border-radius:24px;padding:30px;display:flex;flex-direction:column;gap:14px"><b style="font-size:28px">18 asistentes</b>
${[1, 2, 3, 4, 5, 6].map((n) => `<div style="display:flex;align-items:center;gap:16px;padding:12px 0;border-top:1px solid #e8edf5"><i style="width:44px;height:44px;border-radius:50%;background:${['#c2257a', '#0f766e', '#7c3aed'][n % 3]}"></i>Asistente ${n}<span style="margin-left:auto;color:#0f766e;background:#dcf5ef;border-radius:99px;padding:4px 16px;font-size:19px">Presente</span></div>`).join('')}</div></div></body>`;

const waves = [[46, 60, 52, 70, 58, 66, 50, 74, 62, 68, 56, 64], [20, 28, 24, 34, 26, 30, 88, 40, 30, 26, 32, 28]];
const curve = (values, c) => `<path d="${values.map((v, i) => `${i ? 'L' : 'M'}${i * 84} ${210 - v * 2}`).join('')}" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`;
const deploys = `<body class="dark">${side('Servicios', ['Estado', 'Versiones', 'Avisos'])}
<div style="flex:1;padding:32px;display:flex;flex-direction:column;gap:22px"><b style="font-size:28px">Estado de los servicios</b>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px">${[['Asistente', '142 ms', 1], ['Biblioteca', '98 ms', 1], ['Laboratorio', 'Sin respuesta', 0]].map(([n, t, ok]) => `<div style="background:#0f172a;border:1px solid ${ok ? '#24506a' : '#8a5a1c'};border-radius:18px;padding:24px"><span style="display:flex;align-items:center;gap:12px"><i style="width:16px;height:16px;border-radius:50%;background:${ok ? '#2dd4bf' : '#fbbf24'}"></i>${n}</span><b style="display:block;font-size:32px;margin-top:12px;white-space:nowrap">${t}</b></div>`).join('')}</div>
<div style="flex:1;background:#0f172a;border:1px solid #334155;border-radius:18px;padding:24px 28px"><b>Tiempo de respuesta</b><svg viewBox="0 0 930 230" width="100%" style="margin-top:14px"><g stroke="#22304d" stroke-width="2"><path d="M0 30H930M0 90H930M0 150H930M0 210H930"/></g>${curve(waves[0], '#38bdf8')}${curve(waves[1], '#a78bfa')}</svg></div>
<div style="display:flex;gap:16px">${['Versión 2.4 publicada', 'Versión 1.9 publicada'].map((x) => `<span style="flex:1;background:#0f172a;border:1px solid #334155;border-radius:12px;padding:16px 18px">${x}</span>`).join('')}</div></div></body>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
for (const [name, html] of Object.entries({ asistente: assistant, vision, datos: data, asistencia: attendance, despliegues: deploys })) {
  await page.setContent(base + html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/proyecto-${name}.jpg`, quality: 90, type: 'jpeg' });
}
await browser.close();
