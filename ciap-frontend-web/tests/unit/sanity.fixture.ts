/** Documentos tal como los guarda Sanity. La imagen es pública, de la documentación de Sanity. */
const asset = {
  _id: 'image-b2cb65d7be8edd2e277891c0564c82f6510abeb0-359x642-png',
  _type: 'sanity.imageAsset',
  url: 'https://cdn.sanity.io/images/3do82whm/next/b2cb65d7be8edd2e277891c0564c82f6510abeb0-359x642.png',
  metadata: { dimensions: { width: 359, height: 642 } },
};
const image = (extra = {}) => ({ _type: 'image', asset: { _type: 'reference', _ref: asset._id }, ...extra });
const ref = (_ref: string) => ({ _type: 'reference', _ref });
let clock = 0;
const doc = (_type: string, _id: string, fields: object) => ({
  _id,
  _type,
  _createdAt: new Date(Date.UTC(2027, 0, ++clock)).toISOString(),
  ...fields,
});

const event = (id: string, title: string, day: string, extra = {}) =>
  doc('event', id, {
    title,
    category: 'taller',
    audience: 'publico',
    startsAt: `${day}T21:00:00.000Z`,
    endsAt: `${day}T23:00:00.000Z`,
    place: 'Aula 1',
    summary: 'Descripción de prueba.',
    ...extra,
  });
const project = (id: string, title: string, date: string, extra = {}) =>
  doc('project', id, {
    title,
    areas: ['ia'],
    status: 'terminado',
    date,
    summary: 'Resumen de prueba.',
    about: 'Problema de prueba.\n\nSolución de prueba.',
    team: ['Persona Uno'],
    technologies: ['Python'],
    ...extra,
  });
const person = (id: string, firstNames: string, lastNames: string, extra = {}) =>
  doc('person', id, { firstNames, lastNames, faculty: 'FIEC', career: 'Computación', role: 'activo', ...extra });
const photos = (count: number) => Array.from({ length: count }, (_, index) => image({ _key: String(index) }));

export const dataset = [
  asset,
  event('e1', 'Taller de Visión', '2026-03-10', { image: image({ alt: 'Personas en un aula' }), photos: photos(2) }),
  event('e2', 'Taller de Visión', '2028-03-10', { audience: 'miembros', place: 'Zoom', registrationUrl: 'https://example.com/registro' }),
  event('e3', 'Pasados', '2028-04-10', { category: 'jornada', endsAt: '2028-04-12T23:00:00.000Z', image: { _type: 'image' } }),
  event('e4', 'Feria', '2026-08-10', { category: 'feria', photos: [...photos(1), { _type: 'image', _key: 'x' }] }),
  project('p1', 'Proyecto uno', '2025-05-01'),
  project('p2', 'Proyecto dos', '2026-11-20', { areas: ['ia', 'datos'], images: photos(2), repoUrl: 'https://github.com/example/dos' }),
  project('p3', 'Proyecto tres', '2026-02-10', { status: 'desarrollo' }),
  project('p4', 'Proyecto cuatro', '2026-07-10', { areas: ['robotica', 'cloud', 'software'], images: photos(1) }),
  person('m1', 'Zoe', 'Álvarez Prueba', { photo: image({ hotspot: { x: 0.5, y: 0.2, width: 0.4, height: 0.4 } }), linkedin: 'https://www.linkedin.com/in/example' }),
  person('m2', 'Beto', 'Prueba', { role: 'graduado', career: 'otra', otherCareer: 'Física' }),
  person('m3', 'Docente', 'Prueba', { role: 'docente' }),
  doc('board', 'b1', { period: '2025-2026', members: [{ role: 'Presidente', person: ref('m2') }] }),
  doc('board', 'b2', { period: '2026–2027', members: [{ role: 'Tutor', person: ref('m3') }, { role: 'Presidente', person: ref('m1') }, { role: 'Tesorería', person: ref('borrada') }] }),
  doc('partner', 'al1', { name: 'Aliado de prueba', logo: image(), href: 'https://example.com' }),
  doc('recruitment', 'recruitment', { period: '2027-1', opensAt: '2027-05-03T05:00:00.000Z', closesAt: '2027-05-16T04:59:00.000Z' }),
  doc('metrics', 'metrics', { followers: '+1.7K', members: '+40', events: '+25' }),
  doc('texts', 'texts', { about: { mission: 'Misión propia.', vision: ' ', history: [] }, contact: { github: 'https://github.com/example' } }),
];
