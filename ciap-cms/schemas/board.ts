import { UsersIcon } from '@sanity/icons/Users';
import { defineArrayMember, defineField, defineType } from 'sanity';

export const board = defineType({
  name: 'board',
  title: 'Directiva',
  type: 'document',
  icon: UsersIcon,
  fields: [
    defineField({
      name: 'period',
      title: 'Periodo',
      description: 'Por ejemplo: 2026-2027. La web muestra primero la más reciente.',
      type: 'string',
      validation: (rule) => rule.required().regex(/^\d{4}[-–]\d{4}$/).error('Escríbelo así: 2026-2027.'),
    }),
    defineField({
      name: 'members',
      title: 'Integrantes',
      description: 'En el orden en que deben salir. Arrástralos para cambiarlo.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'seat',
          title: 'Integrante',
          type: 'object',
          fields: [
            defineField({ name: 'role', title: 'Cargo', type: 'string', validation: (rule) => rule.required().max(40) }),
            defineField({
              name: 'person',
              title: 'Persona',
              type: 'reference',
              to: [{ type: 'person' }],
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: 'person.name', subtitle: 'role', media: 'person.photo' } },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: { select: { title: 'period' } },
});
