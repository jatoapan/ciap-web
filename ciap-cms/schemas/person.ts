import { UserIcon } from '@sanity/icons/User';
import { defineField, defineType } from 'sanity';
import { linkField } from './fields';
import { personGroups } from './options';

export const person = defineType({
  name: 'person',
  title: 'Persona',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({ name: 'name', title: 'Nombre y apellido', type: 'string', validation: (rule) => rule.required().max(60) }),
    defineField({
      name: 'career',
      title: 'Carrera',
      description: 'Para docentes, la facultad.',
      type: 'string',
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: 'group',
      title: 'Situación',
      type: 'string',
      initialValue: 'activo',
      options: { list: personGroups, layout: 'radio' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'photo',
      title: 'Foto (opcional)',
      description: 'Sin foto se muestra un dibujo de puntos.',
      type: 'image',
      options: { accept: 'image/*', hotspot: true },
    }),
    linkField('linkedin', 'LinkedIn (opcional)'),
    linkField('github', 'GitHub (opcional)'),
  ],
  preview: { select: { title: 'name', subtitle: 'career', media: 'photo' } },
});
