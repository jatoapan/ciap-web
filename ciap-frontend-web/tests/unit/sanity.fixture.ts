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
    type: 'taller',
    mode: 'presencial',
    startsAt: `${day}T21:00:00.000Z`,
    endsAt: `${day}T23:00:00.000Z`,
    summary: 'Descripción de prueba.',
    ...extra,
  });
const project = (id: string, title: string, extra = {}) =>
  doc('project', id, {
    title,
    area: 'ia',
    summary: 'Resumen de prueba.',
    image: image(),
    problem: 'Problema de prueba.',
    solution: ['Paso uno.', 'Paso dos.'],
    authors: ['Persona Uno'],
    ...extra,
  });

export const dataset = [
  asset,
  event('e1', 'Taller de Visión', '2026-03-10', { image: image({ alt: 'Personas en un aula' }) }),
  event('e2', 'Taller de Visión', '2028-03-10', { mode: 'virtual', place: 'Aula 1', registrationUrl: 'https://example.com/registro' }),
  event('e3', 'Pasados', '2028-04-10', { type: 'charla', place: 'Aula 2', image: { _type: 'image' } }),
  doc('album', 'a1', { title: 'Fotos del taller', category: 'talleres', year: 2026, event: ref('e1'), photos: [image({ _key: '1' }), image({ _key: '2' })] }),
  doc('album', 'a2', { title: 'Sin fotos', category: 'i3awards', year: 2027, photos: [{ _type: 'image', _key: '1' }] }),
  project('p1', 'Proyecto uno'),
  project('p2', 'Proyecto dos', { alsoIn: ['ia', 'datos'], technologies: ['Python'], repoUrl: 'https://github.com/example/dos' }),
  project('p3', 'Proyecto tres'),
  project('p4', 'Proyecto cuatro', { alsoIn: ['cloud', 'software'] }),
  doc('person', 'm1', { name: 'Ana Prueba', career: 'Computación', group: 'activo', photo: image({ hotspot: { x: 0.5, y: 0.2, width: 0.4, height: 0.4 } }), linkedin: 'https://www.linkedin.com/in/example' }),
  doc('person', 'm2', { name: 'Beto Prueba', career: 'computacion', group: 'graduado' }),
  doc('person', 'm3', { name: 'Docente Prueba', career: 'FIEC', group: 'docente' }),
  doc('board', 'b1', { period: '2025-2026', members: [{ role: 'Presidente', person: ref('m2') }] }),
  doc('board', 'b2', { period: '2026–2027', members: [{ role: 'Tutor', person: ref('m3') }, { role: 'Presidente', person: ref('m1') }, { role: 'Tesorería', person: ref('borrada') }] }),
  doc('partner', 'al1', { name: 'Aliado de prueba', logo: image() }),
  doc('recruitment', 'recruitment', { period: '2027-1', opensAt: '2027-05-03T05:00:00.000Z', closesAt: '2027-05-16T04:59:00.000Z' }),
  doc('home', 'home', { followers: '+1.7K', people: '+40', activities: '+25', photos: Array.from({ length: 5 }, (_, i) => image({ _key: String(i) })) }),
  doc('about', 'about', { mission: 'Misión.', vision: 'Visión.', history: [{ period: '2021', title: 'Fundación', description: 'Inicio.' }] }),
];
