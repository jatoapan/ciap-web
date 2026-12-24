import { RocketIcon } from '@sanity/icons/Rocket';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { linkField, photosField, tagsField } from './fields';
import { areas, projectStatuses } from './options';

export const project = defineType({
  name: 'project',
  title: 'Proyecto',
  type: 'document',
  icon: RocketIcon,
  fields: [
    defineField({ name: 'title', title: 'Nombre', type: 'string', validation: (rule) => rule.required().max(60) }),
    defineField({
      name: 'areas',
      title: 'Áreas',
      description: 'De una a tres. La primera es la principal y da el color; arrástralas para cambiar el orden.',
      type: 'array',
      of: [defineArrayMember({ type: 'string', options: { list: areas } })],
      validation: (rule) => rule.required().min(1).max(3).unique(),
    }),
    defineField({
      name: 'status',
      title: 'Estado',
      type: 'string',
      options: { list: projectStatuses, layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Fecha',
      description: 'Cuándo terminó, o cuándo empezó si sigue en desarrollo. La web muestra solo el mes y el año.',
      type: 'date',
      options: { dateFormat: 'DD/MM/YYYY' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Resumen',
      description: 'Una frase que diga qué hace.',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'about',
      title: 'Sobre el proyecto',
      description: 'Qué problema resuelve, cómo funciona y qué se logró. Deja una línea en blanco entre párrafos.',
      type: 'text',
      rows: 8,
      validation: (rule) => rule.required().max(2000),
    }),
    tagsField('team', 'Equipo', 'Ana Pérez'),
    tagsField('technologies', 'Tecnologías', 'Python'),
    photosField('images', 'Imágenes (opcional)', 'Fotos o capturas. La primera es la principal. Si faltan, la web pone un dibujo de puntos.'),
    linkField('repoUrl', 'Repositorio (opcional)', 'Enlace a GitHub.'),
    linkField('demoUrl', 'Enlace al proyecto (opcional)', 'Para probarlo o ver un video.'),
  ],
  preview: { select: { title: 'title', subtitle: 'summary', media: 'images.0' } },
});
