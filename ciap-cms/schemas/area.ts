import { defineField, defineType } from 'sanity';

export const area = defineType({
  name: 'area',
  title: 'Área de trabajo',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Nombre',
      type: 'string',
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: 'shortName',
      title: 'Nombre corto',
      description: 'Para filtros y etiquetas, p. ej. «IA».',
      type: 'string',
      validation: (rule) => rule.required().max(15),
    }),
    defineField({
      name: 'slug',
      title: 'Identificador en la URL',
      type: 'slug',
      options: { source: 'title', maxLength: 60 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'order',
      title: 'Orden',
      type: 'number',
      validation: (rule) => rule.required().integer().min(1),
    }),
  ],
  orderings: [{ title: 'Orden', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
});
