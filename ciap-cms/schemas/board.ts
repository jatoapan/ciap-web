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
      description: 'Por ejemplo: 2026-2027. La más reciente sale primero.',
      type: 'string',
      validation: (rule) => rule.required().regex(/^\d{4}[-–]\d{4}$/).error('Escríbelo así: 2026-2027.'),
    }),
    defineField({
      name: 'members',
      title: 'Integrantes',
      description: 'Elige a cada quien de Personas y escribe su cargo. Salen en este orden; arrástralos para cambiarlo.',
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
          preview: {
            select: { first: 'person.firstNames', last: 'person.lastNames', subtitle: 'role', media: 'person.photo' },
            prepare: ({ first, last, subtitle, media }) => ({ title: [first, last].filter(Boolean).join(' '), subtitle, media }),
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: { select: { title: 'period' } },
});
