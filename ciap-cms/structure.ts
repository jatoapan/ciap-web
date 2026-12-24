import { ArchiveIcon } from '@sanity/icons/Archive';
import { CalendarIcon } from '@sanity/icons/Calendar';
import type { StructureResolver } from 'sanity/structure';

/** Menú del editor: arriba lo que cambia seguido, abajo las fichas únicas. */
export const structure: StructureResolver = (S) => {
  const list = (type: string, title: string, field: string, direction: 'asc' | 'desc') =>
    S.documentTypeListItem(type)
      .title(title)
      .child(S.documentTypeList(type).title(title).defaultOrdering([{ field, direction }]));

  const events = (id: string, title: string, icon: typeof CalendarIcon, filter: string, direction: 'asc' | 'desc') =>
    S.listItem()
      .id(id)
      .title(title)
      .icon(icon)
      .child(
        S.documentList()
          .id(id)
          .title(title)
          .apiVersion('2026-12-01')
          .schemaType('event')
          .filter(`_type == "event" && ${filter}`)
          .defaultOrdering([{ field: 'startsAt', direction }])
          .initialValueTemplates([S.initialValueTemplateItem('event')]),
      );

  return S.list()
    .title('Contenido')
    .items([
      S.listItem()
        .id('eventos')
        .title('Eventos')
        .icon(CalendarIcon)
        .child(
          S.list()
            .id('eventos')
            .title('Eventos')
            .items([
              // Un borrador aún sin fecha también sale aquí, para no perderlo.
              events('proximos', 'Próximos', CalendarIcon, '(!defined(endsAt) || endsAt > now())', 'asc'),
              events('pasados', 'Pasados', ArchiveIcon, 'endsAt <= now()', 'desc'),
            ]),
        ),
      list('project', 'Proyectos', 'date', 'desc'),
      S.divider(),
      list('person', 'Personas', 'lastNames', 'asc'),
      list('board', 'Directivas', 'period', 'desc'),
      list('partner', 'Aliados', 'name', 'asc'),
      S.divider(),
      S.listItem().singleton('recruitment'),
      S.listItem().singleton('metrics'),
      S.listItem().singleton('texts'),
    ]);
};
