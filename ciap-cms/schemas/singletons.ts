/** Fichas únicas: existen una sola vez y no se pueden duplicar. */
import { ChartUpwardIcon } from '@sanity/icons/ChartUpward';
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import { defineField, defineType } from 'sanity';
import { endField, linkField, startField } from './fields';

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
    startField('opensAt', 'Inicio de postulaciones', 'Desde aquí la web muestra el botón «Unirme al club».'),
    endField('closesAt', 'Cierre de postulaciones', 'opensAt', 'Después de esta hora, el botón desaparece solo.'),
    linkField('formUrl', 'Formulario (opcional)', 'Sin enlace, se postula por correo.'),
  ],
  preview: { prepare: () => ({ title: 'Convocatoria' }) },
});

const figure = (name: string, title: string, description: string) =>
  defineField({ name, title, description, type: 'string', validation: (rule) => rule.required().max(8) });

export const metrics = defineType({
  name: 'metrics',
  title: 'El club en cifras',
  type: 'document',
  icon: ChartUpwardIcon,
  fields: [
    figure('followers', 'Seguidores', 'En Instagram. Por ejemplo: +1.7K.'),
    figure('members', 'Miembros y graduados', 'Total. Por ejemplo: +40.'),
    figure('events', 'Eventos realizados', 'Total. Por ejemplo: +25.'),
  ],
  preview: { prepare: () => ({ title: 'El club en cifras' }) },
});
