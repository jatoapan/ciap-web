import { CalendarIcon } from '@sanity/icons/Calendar';
import { defineField, defineType } from 'sanity';
import { endField, imageField, linkField, photosField, startField } from './fields';
import { audiences, eventCategories } from './options';

export const event = defineType({
  name: 'event',
  title: 'Evento',
  type: 'document',
  icon: CalendarIcon,
  fields: [
    defineField({ name: 'title', title: 'Nombre', type: 'string', validation: (rule) => rule.required().max(80) }),
    defineField({
      name: 'category',
      title: 'Categoría',
      description: 'Si reúne charlas, talleres y concursos a la vez, elige «Conferencia o jornada».',
      type: 'string',
      options: { list: eventCategories },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'audience',
      title: 'Dirigido a',
      type: 'string',
      initialValue: 'publico',
      options: { list: audiences, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    startField('startsAt', 'Inicio'),
    endField('endsAt', 'Fin', 'startsAt', 'Después de esta hora, pasa solo a «Eventos pasados».'),
    defineField({
      name: 'place',
      title: 'Lugar',
      description: 'Por ejemplo: «Aula 101», «Zoom» o «Aula 101 y Zoom». No pongas aquí el enlace de la reunión.',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'summary',
      title: 'Descripción',
      description: 'Dos o tres frases: de qué trata y qué incluye.',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.required().max(400),
    }),
    imageField('image', 'Imagen principal (opcional)', 'Afiche o foto. Si falta, la web pone un dibujo de puntos.'),
    linkField('registrationUrl', 'Enlace de registro (opcional)', 'Solo si hay que inscribirse. Sin enlace no hay botón.'),
    photosField(
      'photos',
      'Galería de fotos (opcional)',
      'Súbelas cuando termine; puedes arrastrarlas todas a la vez. Salen en el evento, en la galería y en la portada.',
    ),
  ],
  preview: {
    select: { title: 'title', date: 'startsAt', media: 'image', photo: 'photos.0' },
    prepare: ({ title, date, media, photo }) => ({
      title,
      media: media ?? photo,
      subtitle: date && new Intl.DateTimeFormat('es-EC', { dateStyle: 'long', timeZone: 'America/Guayaquil' }).format(new Date(date)),
    }),
  },
});
