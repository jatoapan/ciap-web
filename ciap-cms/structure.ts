import type { StructureResolver } from 'sanity/structure';

/** Menú del editor: primero lo que cambia seguido, abajo las fichas únicas. */
export const structure: StructureResolver = (S) => {
  const list = (type: string, title: string, field: string, direction: 'asc' | 'desc') =>
    S.documentTypeListItem(type)
      .title(title)
      .child(S.documentTypeList(type).title(title).defaultOrdering([{ field, direction }]));

  return S.list()
    .title('Contenido')
    .items([
      list('event', 'Eventos', 'startsAt', 'desc'),
      list('album', 'Álbumes de fotos', 'year', 'desc'),
      list('project', 'Proyectos', '_createdAt', 'desc'),
      list('person', 'Personas', 'name', 'asc'),
      list('board', 'Directivas', 'period', 'desc'),
      list('partner', 'Aliados', 'name', 'asc'),
      S.divider(),
      S.listItem().singleton('recruitment'),
      S.listItem().singleton('home'),
      S.listItem().singleton('about'),
    ]);
};
