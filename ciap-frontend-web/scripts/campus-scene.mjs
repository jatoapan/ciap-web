/**
 * Dibujo del campus para el pie: cerros, FIEC, monumento de ESPOL y palmeras.
 * Es una ilustración libre, no un plano.
 *
 * Uso: node scripts/campus-scene.mjs
 */
import { writeFileSync } from 'node:fs';

let seed = 11;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const W = 1920;
const GROUND = 300;
const out = [];
const add = (markup) => out.push(markup);

const ridge = (base, sizes, fill) => {
  const step = W / (sizes.length - 1);
  let d = `M0 ${GROUND + 40}V${base - sizes[0]}`;
  sizes.slice(1).forEach((h, i) => {
    const x = step * (i + 1);
    d += `C${(x - step / 2).toFixed(0)} ${base - sizes[i]} ${(x - step / 2).toFixed(0)} ${base - h} ${x.toFixed(0)} ${base - h}`;
  });
  add(`<path fill="${fill}" d="${d}V${GROUND + 40}Z"/>`);
};
const palm = (x, h, tone, lean = 0) => {
  const top = GROUND - h;
  const cx = x + lean;
  add(`<path fill="none" stroke="${tone}" stroke-width="${(h / 26).toFixed(1)}" stroke-linecap="round" d="M${x} ${GROUND + 4}Q${x + lean * 0.2} ${GROUND - h / 2} ${cx} ${top}"/>`);
  const r = h * 0.34;
  const leaves = [-172, -145, -112, -68, -35, -8].map((deg) => {
    const a = (deg * Math.PI) / 180;
    const [mx, my] = [cx + Math.cos(a) * r * 0.62, top + Math.sin(a) * r * 0.75 - r * 0.12];
    const [ex, ey] = [cx + Math.cos(a) * r, top + Math.sin(a) * r * 0.45 + r * 0.42];
    return `M${cx} ${top}Q${mx.toFixed(1)} ${(my - 3).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${mx.toFixed(1)} ${(my + r * 0.2).toFixed(1)} ${cx} ${top + 3}Z`;
  });
  add(`<path fill="${tone}" d="${leaves.join('')}"/>`);
};
const tree = (x, r, tone) => {
  add(`<path stroke="#0a1430" stroke-width="${(r / 6).toFixed(1)}" d="M${x} ${GROUND + 2}V${GROUND - r}"/>`);
  add(`<path fill="${tone}" d="M${x - r} ${GROUND - r * 0.8}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.35} ${-r * 0.75}a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 1.25} 0a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.4} ${r * 0.75}Z"/>`);
};
/** Bloque de aulas: franjas de ventanas y corredores, con algunas luces encendidas. */
const block = (x, floors, bays, { wall, side, bay = 22, floor = 30 }) => {
  const w = bays * bay + 16;
  const h = floors * floor + 14;
  const y = GROUND - h;
  add(`<path fill="${side}" d="M${x + w} ${y}l18 10V${GROUND}h-18Z"/><path fill="${wall}" d="M${x} ${y}h${w}v${h}h${-w}Z"/><path fill="#5b86d8" opacity=".5" d="M${x - 5} ${y - 5}h${w + 10}v5h${-w - 10}Z"/>`);
  for (let f = 0; f < floors; f += 1) {
    const top = y + 12 + f * floor;
    add(`<path fill="#0a1533" d="M${x + 6} ${top}h${w - 12}v${floor - 13}h${-(w - 12)}Z"/>`);
    for (let b = 0; b < bays; b += 1) {
      const lit = random();
      const fill = lit > 0.62 ? '#ffd27a' : lit > 0.45 ? '#7fb7ff' : '#1c2f60';
      add(`<path fill="${fill}" d="M${x + 10 + b * bay} ${top + 2}h${bay - 5}v${floor - 17}h${-(bay - 5)}Z"/>`);
    }
  }
  return w;
};

add('<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#3a1d6e"/><stop offset="1" stop-color="#1a1b52"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#23206a"/><stop offset="1" stop-color="#121a48"/></linearGradient><linearGradient id="c" x2="0" y2="1"><stop stop-color="#ff7ab8"/><stop offset="1" stop-color="#b43bc9"/></linearGradient><linearGradient id="d" x2="0" y2="1"><stop stop-color="#e83a94"/><stop offset=".55" stop-color="#8a54e8"/><stop offset="1" stop-color="#2a8cf5"/></linearGradient></defs>');
add('<circle cx="1330" cy="150" r="62" fill="url(#c)"/>');
ridge(GROUND, [120, 176, 128, 196, 150, 214, 138, 178, 120], 'url(#a)');
ridge(GROUND, [84, 58, 118, 72, 104, 60, 126, 82, 98], 'url(#b)');
for (let x = 20; x < W; x += 34 + random() * 46) tree(Math.round(x), 16 + random() * 14, '#13265a');

block(250, 3, 9, { wall: '#2350a8', side: '#173878' });
block(505, 4, 7, { wall: '#2b62c9', side: '#1b428c' });
block(1160, 3, 12, { wall: '#2350a8', side: '#173878' });
block(1490, 2, 8, { wall: '#2b62c9', side: '#1b428c' });

// Monumento: esfera de aros con la tortuga sobre un pedestal.
const [mx, my, r] = [915, 176, 58];
add(`<path fill="#3a63b8" d="M${mx - 60} ${GROUND}l10 -44h100l10 44Z"/><path fill="#6c96e6" d="M${mx - 66} ${GROUND - 52}h132v10h-132Z"/>`);
add(`<circle cx="${mx}" cy="${my}" r="${r}" fill="#101a44"/><g fill="none" stroke="#ffc861" stroke-width="3"><circle cx="${mx}" cy="${my}" r="${r}"/><ellipse cx="${mx}" cy="${my}" rx="${r}" ry="20"/><ellipse cx="${mx}" cy="${my}" rx="24" ry="${r}"/><path d="M${mx - 47} ${my - 34}Q${mx} ${my - 18} ${mx + 47} ${my - 34}M${mx - 47} ${my + 34}Q${mx} ${my + 18} ${mx + 47} ${my + 34}"/></g>`);
add(`<g transform="translate(${mx - 33} ${my - 33}) scale(.0645)"><path fill="url(#d)" stroke="#fff" stroke-width="22" stroke-linejoin="round" d="M505 14L590 60L606 130L590 195L690 230L725 290L810 275L950 365L1000 470L960 508L780 455L775 515L725 650L790 740L820 920L800 955L650 830L620 770L505 850L390 770L360 830L215 955L195 920L225 740L290 650L240 515L235 455L60 508L15 470L65 365L205 275L290 290L325 230L425 195L405 130L420 60Z"/></g>`);

[[60, 96], [132, 128, 10], [214, 84], [740, 120, -8], [800, 88, 6], [1035, 92, -6], [1096, 132, 10], [1452, 118, -8], [1735, 128, 8], [1800, 92, -6], [1868, 118, 8]].forEach(([x, h, lean]) => palm(x, h, '#0c5b74', lean));
for (let x = 0; x < W; x += 22 + random() * 26) add(`<ellipse cx="${x.toFixed(0)}" cy="${GROUND + 4}" rx="${(16 + random() * 12).toFixed(0)}" ry="${(9 + random() * 8).toFixed(0)}" fill="${random() > 0.5 ? '#0b3a55' : '#0d2c52'}"/>`);
add(`<path fill="#0b1120" d="M0 ${GROUND + 6}h${W}v34H0Z"/>`);
writeFileSync('src/assets/campus-escena.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${GROUND + 24}">${out.join('')}</svg>`);
