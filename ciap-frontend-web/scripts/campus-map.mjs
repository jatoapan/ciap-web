/**
 * Dibuja el mapa del campus con datos de OpenStreetMap (licencia ODbL: la página
 * que lo muestre debe citar "© colaboradores de OpenStreetMap").
 *
 * Uso: node scripts/campus-map.mjs [respuesta-overpass.json]
 */
import { readFileSync, writeFileSync } from 'node:fs';

const area = { south: -2.1482, north: -2.1428, west: -79.9702, east: -79.9632 };
const W = 1200;
const scale = W / (area.east - area.west);
const H = Math.round((area.north - area.south) * scale);
const bbox = `(${area.south},${area.west},${area.north},${area.east})`;
const query = `[out:json][timeout:25];(${['"building"', '"highway"', '"leisure"', '"natural"', '"amenity"="parking"'].map((tag) => `way[${tag}]${bbox};`).join('')}way["name"~"^11D"]${bbox};);out geom tags;`;

async function load() {
  if (process.argv[2]) return JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'User-Agent': 'static-map/1.0' },
    body: new URLSearchParams({ data: query }),
  });
  if (!response.ok) throw new Error(`Overpass respondió ${response.status}`);
  return response.json();
}

const point = ({ lat, lon }) => [(lon - area.west) * scale, (area.north - lat) * scale];
const layers = { green: [], parking: [], paths: [], roads: [], buildings: [], main: [] };
for (const { tags, geometry } of (await load()).elements) {
  const points = geometry.map(point);
  if (!points.some(([x, y]) => x > -50 && x < W + 50 && y > -50 && y < H + 50)) continue;
  const d = `M${points.map(([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`).join('L')}`;
  const minor = /footway|path|steps|cycleway|track/.test(tags.highway ?? '');
  if (/^11D/.test(tags.name ?? '')) layers.main.push(`${d}Z`);
  else if (tags.building) layers['buildings'].push(`${d}Z`);
  else if (tags.highway) layers[minor ? 'paths' : 'roads'].push(d);
  else if (tags.amenity) layers.parking.push(`${d}Z`);
  else if (!/water|sand/.test(tags.natural ?? '')) layers.green.push(`${d}Z`);
}
const path = (key, attributes) => `<path d="${layers[key].join('')}" ${attributes}/>`;
const line = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
writeFileSync(
  'src/assets/mapa-campus.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path fill="#141d31" d="M0 0h${W}v${H}H0z"/>${path('green', 'fill="#17352f"')}${path('parking', 'fill="#202c45"')}${path('paths', `${line} stroke="#3a4763" stroke-width="2.5"`)}${path('roads', `${line} stroke="#46546f" stroke-width="11"`)}${path('buildings', 'fill="#2f3d59" stroke="#4a5a7a" stroke-width="1.5"')}${path('main', 'fill="#0a4fa3" stroke="#6db4ff" stroke-width="2.5"')}</svg>\n`,
);
const at = (lat, lon) => point({ lat, lon }).map((v, i) => ((v / (i ? H : W)) * 100).toFixed(1));
console.log({ W, H, sede: at(-2.14542, -79.96603), fiec: at(-2.14465, -79.96771), biblioteca: at(-2.14721, -79.96613), rectorado: at(-2.14763, -79.96445) });
