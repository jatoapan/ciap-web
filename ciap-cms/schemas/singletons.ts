/** Fichas únicas: existen una sola vez y no se pueden duplicar. */
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import { HomeIcon } from '@sanity/icons/Home';
import { InfoOutlineIcon } from '@sanity/icons/InfoOutline';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { guayaquil, linkField, photoItem } from './fields';

export const recruitment = defineType({
  name: 'recruitment',
  title: 'Convocatoria',
  type: 'document',
  icon: CheckmarkCircleIcon,
  fields: [
    defineField({
      name: 'period',
      title: 'Periodo',
      description: 'Por ejemplo: 2027-1.',
      type: 'string',
      validation: (rule) => rule.required().max(20),
    }),
    defineField({
      name: 'opensAt',
      title: 'Abre',
      description: 'El botón «Unirme al club» aparece y desaparece solo según estas fechas.',
      type: 'datetime',
      options: guayaquil,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'closesAt',
      title: 'Cierra',
      type: 'datetime',
      options: guayaquil,
      validation: (rule) => rule.required().min(rule.valueOfField('opensAt')).error('Debe ser posterior a la fecha en que abre.'),
    }),
    linkField('formUrl', 'Enlace del formulario (opcional)', 'Sin enlace, se postula por correo.'),
  ],
  preview: { prepare: () => ({ title: 'Convocatoria' }) },
});

const metric = (name: string, title: string, example: string) =>
  defineField({
    name,
    title,
    description: `Por ejemplo: ${example}`,
    type: 'string',
    validation: (rule) => rule.required().max(8),
  });

export const home = defineType({
  name: 'home',
  title: 'Portada',
  type: 'document',
  icon: HomeIcon,
  fields: [
    metric('followers', 'Seguidores en Instagram', '+1.7K'),
    metric('people', 'Miembros y graduados', '+40'),
    metric('activities', 'Talleres y proyectos', '+25'),
    defineField({
      name: 'photos',
      title: 'Fotos de «Vida en el club»',
      description: 'Cinco fotos. La primera sale más grande y también en Nosotros; la segunda, en Convocatoria.',
      type: 'array',
      of: [defineArrayMember(photoItem)],
      options: { layout: 'grid' },
      validation: (rule) => rule.required().length(5).error('Hacen falta cinco fotos.'),
    }),
  ],
  preview: { prepare: () => ({ title: 'Portada' }) },
});

export const about = defineType({
  name: 'about',
  title: 'Nosotros',
  type: 'document',
  icon: InfoOutlineIcon,
  fields: [
    defineField({ name: 'mission', title: 'Misión', type: 'text', rows: 3, validation: (rule) => rule.required().max(300) }),
    defineField({ name: 'vision', title: 'Visión', type: 'text', rows: 3, validation: (rule) => rule.required().max(300) }),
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
            defineField({ name: 'title', title: 'Qué pasó', type: 'string', validation: (rule) => rule.required().max(50) }),
            defineField({ name: 'description', title: 'En una frase', type: 'text', rows: 2, validation: (rule) => rule.required().max(160) }),
          ],
          preview: { select: { title: 'title', subtitle: 'period' } },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: { prepare: () => ({ title: 'Nosotros' }) },
});
