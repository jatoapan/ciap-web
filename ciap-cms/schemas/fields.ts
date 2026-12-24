/** Campos que se repiten en varios formularios. */
import { defineArrayMember, defineField } from 'sanity';

const altField = defineField({
  name: 'alt',
  title: 'Qué se ve en la foto (opcional)',
  description: 'Una frase corta para quienes no pueden ver la imagen.',
  type: 'string',
});
const image = { type: 'image' as const, options: { accept: 'image/*' }, fields: [altField] };

export const imageField = (name: string, title: string, description?: string) =>
  defineField({ name, title, ...(description && { description }), ...image });

/** Varias fotos en cuadrícula; se pueden arrastrar todas a la vez. */
export const photosField = (name: string, title: string, description: string) =>
  defineField({ name, title, description, type: 'array', of: [defineArrayMember(image)], options: { layout: 'grid' } });

export const linkField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    ...(description && { description }),
    type: 'url',
    validation: (rule) => rule.uri({ scheme: ['https', 'http'] }),
  });

/** Lista de nombres: se escribe uno y se pulsa Enter. */
export const tagsField = (name: string, title: string, example: string) =>
  defineField({
    name,
    title,
    description: `Escribe uno y pulsa Enter. Por ejemplo: ${example}.`,
    type: 'array',
    of: [defineArrayMember({ type: 'string' })],
    options: { layout: 'tags' },
    validation: (rule) => rule.required().min(1).unique(),
  });

/** Hora de Guayaquil, sea cual sea la del equipo de quien edita. */
const guayaquil = {
  dateFormat: 'DD/MM/YYYY',
  timeFormat: 'HH:mm',
  displayTimeZone: 'America/Guayaquil',
  allowTimeZoneSwitch: false,
};

export const startField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    ...(description && { description }),
    type: 'datetime',
    options: guayaquil,
    validation: (rule) => rule.required(),
  });

export const endField = (name: string, title: string, start: string, description: string) =>
  defineField({
    name,
    title,
    description,
    type: 'datetime',
    options: guayaquil,
    validation: (rule) => [
      rule.required(),
      rule.min(rule.valueOfField(start)).error('Debe ser posterior al inicio.'),
    ],
  });
