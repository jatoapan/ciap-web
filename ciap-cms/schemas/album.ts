import { ImagesIcon } from '@sanity/icons/Images';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { photoItem } from './fields';
import { albumCategories } from './options';

export const album = defineType({
  name: 'album',
  title: 'Álbum de fotos',
  type: 'document',
  icon: ImagesIcon,
  fields: [
    defineField({ name: 'title', title: 'Nombre del álbum', type: 'string', validation: (rule) => rule.required().max(60) }),
    defineField({
      name: 'category',
      title: 'Tipo',
      type: 'string',
      options: { list: albumCategories, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'year',
      title: 'Año',
      type: 'number',
      initialValue: () => new Date().getFullYear(),
      validation: (rule) => rule.required().integer().min(2015).max(2100),
    }),
    defineField({
      name: 'photos',
      title: 'Fotos',
      description: 'Arrastra todas a la vez. La primera es la portada del álbum.',
      type: 'array',
      of: [defineArrayMember(photoItem)],
      options: { layout: 'grid' },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'event',
      title: 'Evento (opcional)',
      description: 'Si las fotos son de un evento, elígelo y saldrán también en su página.',
      type: 'reference',
      to: [{ type: 'event' }],
      options: { disableNew: true },
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'year', media: 'photos.0' } },
});
