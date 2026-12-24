/** Textos de la web, una sección plegable por página. Se abren con lo que ya dice el sitio. */
import { EditIcon } from '@sanity/icons/Edit';
import { defineArrayMember, defineField, defineType, type FieldDefinition } from 'sanity';
import { defaultTexts } from '../../ciap-frontend-web/src/config/texts';
import { linkField } from './fields';

const line = (name: string, title: string, max = 50) =>
  defineField({ name, title, type: 'string', validation: (rule) => rule.max(max) });
const paragraph = (name: string, title: string, max = 200) =>
  defineField({ name, title, type: 'text', rows: 3, validation: (rule) => rule.max(max) });

const heading = [line('title', 'Título'), paragraph('intro', 'Introducción')];
const closing = [line('closingTitle', 'Invitación final: título'), paragraph('closingText', 'Invitación final: texto')];

/** Cuatro tarjetas fijas: cada una tiene su icono en la web. */
const cards = (name: string, title: string) =>
  defineField({
    name,
    title,
    description: 'Son cuatro y cada una tiene su icono: cambia los textos, no la cantidad.',
    type: 'array',
    of: [
      defineArrayMember({
        name: 'card',
        title: 'Tarjeta',
        type: 'object',
        fields: [
          defineField({ name: 'title', title: 'Título', type: 'string', validation: (rule) => rule.required().max(30) }),
          defineField({ name: 'text', title: 'Texto', type: 'text', rows: 2, validation: (rule) => rule.required().max(120) }),
        ],
      }),
    ],
    validation: (rule) =>
      rule.custom((items) => !items?.length || items.length === 4 || 'Deben ser cuatro, o ninguna para volver a las originales.'),
  });

const page = (name: string, title: string, fields: FieldDefinition[]) =>
  defineField({ name, title, type: 'object', options: { collapsible: true, collapsed: true }, fields });

/** Las listas del editor necesitan una clave por elemento. */
const keyed = <T extends object>(items: T[], type: string) =>
  items.map((item, index) => ({ _type: type, _key: `${type}-${index}`, ...item }));

export const texts = defineType({
  name: 'texts',
  title: 'Textos de la web',
  type: 'document',
  icon: EditIcon,
  description: 'Todo ya está escrito. Cambia solo lo que haga falta; si borras un texto, vuelve el original.',
  initialValue: {
    ...defaultTexts,
    about: { ...defaultTexts.about, history: keyed(defaultTexts.about.history, 'milestone') },
    join: {
      ...defaultTexts.join,
      requirements: keyed(defaultTexts.join.requirements, 'card'),
      benefits: keyed(defaultTexts.join.benefits, 'card'),
    },
    contact: {
      // Una red sin enlace se deja sin valor: la dirección vacía no es válida.
      ...Object.fromEntries(Object.entries(defaultTexts.contact).filter(([, value]) => value !== '')),
      ways: keyed(defaultTexts.contact.ways, 'card'),
    },
  },
  fields: [
    page('home', 'Portada', [
      paragraph('description', 'Descripción del club', 220),
      paragraph('areas', 'Introducción de las áreas'),
      defineField({ name: 'rank', title: 'Puesto entre los clubes de ESPOL', description: 'Por ejemplo: 3.er', type: 'string', validation: (rule) => rule.max(6) }),
      line('rankPeriods', 'Periodos de ese puesto'),
      line('closingTitle', 'Invitación a aliados: título'),
      paragraph('closingText', 'Invitación a aliados: texto'),
    ]),
    page('about', 'Nosotros', [
      ...heading,
      paragraph('mission', 'Misión', 300),
      paragraph('vision', 'Visión', 300),
      defineField({
        name: 'history',
        title: 'Historia',
        description: 'Los momentos importantes, del más antiguo al más reciente.',
        type: 'array',
        of: [
          defineArrayMember({
            name: 'milestone',
            title: 'Momento',
            type: 'object',
            fields: [
              defineField({ name: 'period', title: 'Año', type: 'string', validation: (rule) => rule.required().max(12) }),
              defineField({ name: 'title', title: 'Qué pasó', type: 'string', validation: (rule) => rule.required().max(40) }),
              defineField({ name: 'description', title: 'En una frase', type: 'text', rows: 2, validation: (rule) => rule.required().max(140) }),
            ],
            preview: { select: { title: 'title', subtitle: 'period' } },
          }),
        ],
      }),
    ]),
    page('join', 'Convocatoria', [...heading, cards('requirements', 'Requisitos'), cards('benefits', 'Qué te llevas del club'), ...closing]),
    page('contact', 'Contacto', [
      ...heading,
      defineField({ name: 'email', title: 'Correo', type: 'string', validation: (rule) => rule.email() }),
      linkField('instagram', 'Instagram'),
      linkField('linkedin', 'LinkedIn'),
      linkField('youtube', 'YouTube'),
      linkField('github', 'GitHub'),
      linkField('tiktok', 'TikTok'),
      linkField('linktree', 'Linktree'),
      cards('ways', 'Cómo colaboramos'),
      ...closing,
    ]),
    page('projects', 'Proyectos', [...heading, ...closing]),
    page('events', 'Eventos', [...heading, ...closing]),
    page('past', 'Eventos pasados', [...heading, ...closing]),
    page('gallery', 'Galería', [...heading, ...closing]),
    page('board', 'Directiva', [...heading, ...closing]),
    page('members', 'Miembros', [...heading, ...closing]),
    page('footer', 'Pie de página', [paragraph('phrase', 'Frase', 120)]),
  ],
  preview: { prepare: () => ({ title: 'Textos de la web' }) },
});
