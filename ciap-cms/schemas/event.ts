import { CalendarIcon } from '@sanity/icons/Calendar';
import { defineField, defineType } from 'sanity';
import { guayaquil, linkField, photoField } from './fields';
import { eventModes, eventTypes } from './options';

export const event = defineType({
  name: 'event',
  title: 'Evento',
  type: 'document',
  icon: CalendarIcon,
  fields: [
    defineField({ name: 'title', title: 'Nombre del evento', type: 'string', validation: (rule) => rule.required().max(80) }),
    defineField({
      name: 'type',
      title: 'Tipo',
      type: 'string',
      options: { list: eventTypes, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'mode',
      title: 'Modalidad',
      type: 'string',
      initialValue: 'presencial',
      options: { list: eventModes, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'startsAt', title: 'Empieza', type: 'datetime', options: guayaquil, validation: (rule) => rule.required() }),
    defineField({
      name: 'endsAt',
      title: 'Termina',
      description: 'Pasada esta hora, el evento se mueve solo a «Eventos pasados».',
      type: 'datetime',
      options: guayaquil,
      validation: (rule) => rule.required().min(rule.valueOfField('startsAt')).error('Debe ser posterior a la hora en que empieza.'),
    }),
    defineField({
      name: 'place',
      title: 'Lugar',
      description: 'Si lo dejas vacío, la web dice «Lugar por confirmar».',
      type: 'string',
      hidden: ({ document }) => document?.['mode'] === 'virtual',
    }),
    defineField({
      name: 'summary',
      title: 'Descripción',
      description: 'Dos o tres frases: qué se hará y qué hace falta llevar.',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(300),
    }),
    photoField({ name: 'image', title: 'Foto o afiche (opcional)' }),
    linkField('registrationUrl', 'Enlace de registro (opcional)', 'Sin enlace, el registro es por correo.'),
  ],
  preview: {
    select: { title: 'title', date: 'startsAt', media: 'image' },
    prepare: ({ title, date, media }) => ({
      title,
      media,
      subtitle: date && new Intl.DateTimeFormat('es-EC', { dateStyle: 'long', timeZone: 'America/Guayaquil' }).format(new Date(date)),
    }),
  },
});
