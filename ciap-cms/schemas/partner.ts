import { HeartIcon } from '@sanity/icons/Heart';
import { defineField, defineType } from 'sanity';
import { linkField } from './fields';

export const partner = defineType({
  name: 'partner',
  title: 'Aliado',
  type: 'document',
  icon: HeartIcon,
  fields: [
    defineField({ name: 'name', title: 'Nombre', type: 'string', validation: (rule) => rule.required().max(60) }),
    defineField({
      name: 'logo',
      title: 'Logo',
      description: 'PNG con fondo transparente. La web lo muestra en blanco. Súbelo solo si el aliado autorizó su uso.',
      type: 'image',
      options: { accept: 'image/png' },
      validation: (rule) => rule.required().assetRequired(),
    }),
    linkField('href', 'Sitio web (opcional)'),
  ],
  preview: { select: { title: 'name', media: 'logo' } },
});
