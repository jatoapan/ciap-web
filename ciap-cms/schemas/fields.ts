/** Campos que se repiten en varios formularios. */
import { defineField, type ImageDefinition } from 'sanity';

const altField = defineField({
  name: 'alt',
  title: 'Qué se ve en la foto (opcional)',
  description: 'Una frase corta para quienes no pueden ver la imagen.',
  type: 'string',
});

/** Foto con descripción opcional. Sin ella, la web usa el título de su ficha. */
export const photoField = (field: Pick<ImageDefinition, 'name' | 'title' | 'description' | 'validation'>) =>
  defineField({ ...field, type: 'image', options: { accept: 'image/*' }, fields: [altField] });

export const photoItem = { type: 'image' as const, options: { accept: 'image/*' }, fields: [altField] };

export const linkField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    ...(description && { description }),
    type: 'url',
    validation: (rule) => rule.uri({ scheme: ['https', 'http'] }),
  });

/** Hora de Guayaquil, sea cual sea la del equipo de quien edita. */
export const guayaquil = {
  dateFormat: 'DD/MM/YYYY',
  timeFormat: 'HH:mm',
  displayTimeZone: 'America/Guayaquil',
  allowTimeZoneSwitch: false,
};
