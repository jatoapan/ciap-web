import { RocketIcon } from '@sanity/icons/Rocket';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { linkField, photoField } from './fields';
import { areas } from './options';

export const project = defineType({
  name: 'project',
  title: 'Proyecto',
  type: 'document',
  icon: RocketIcon,
  fieldsets: [{ name: 'extra', title: 'Más datos (opcional)', options: { collapsible: true, collapsed: true } }],
  fields: [
    defineField({ name: 'title', title: 'Nombre del proyecto', type: 'string', validation: (rule) => rule.required().max(60) }),
    defineField({ name: 'area', title: 'Área', type: 'string', options: { list: areas }, validation: (rule) => rule.required() }),
    defineField({
      name: 'summary',
      title: 'Qué hace, en una frase',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required().max(160),
    }),
    photoField({ name: 'image', title: 'Foto o captura', validation: (rule) => rule.required() }),
    defineField({
      name: 'problem',
      title: 'Qué problema resuelve',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(400),
    }),
    defineField({
      name: 'solution',
      title: 'Cómo funciona, paso a paso',
      description: 'Una frase por paso. Con tres suele bastar.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      validation: (rule) => rule.required().min(1).max(5),
    }),
    defineField({
      name: 'authors',
      title: 'Quiénes lo hicieron',
      description: 'Escribe un nombre y pulsa Enter.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { layout: 'tags' },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'alsoIn',
      title: 'Otras áreas',
      description: 'Hasta dos.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { list: areas },
      validation: (rule) => rule.max(2).unique(),
      fieldset: 'extra',
    }),
    defineField({
      name: 'technologies',
      title: 'Tecnologías',
      description: 'Escribe una y pulsa Enter. Por ejemplo: Python.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { layout: 'tags' },
      fieldset: 'extra',
    }),
    { ...linkField('repoUrl', 'Enlace de GitHub'), fieldset: 'extra' },
    { ...linkField('demoUrl', 'Enlace para probarlo'), fieldset: 'extra' },
  ],
  preview: { select: { title: 'title', subtitle: 'summary', media: 'image' } },
});
