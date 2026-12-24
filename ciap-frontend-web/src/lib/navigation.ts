export interface NavLink {
  label: string;
  href: string;
  /** Línea de ayuda en el desplegable. */
  hint?: string;
}

export interface NavGroup {
  label: string;
  links: NavLink[];
}

export type NavItem = NavLink | NavGroup;

export const mainNav: NavItem[] = [
  { label: 'Inicio', href: '/' },
  {
    label: 'Nosotros',
    links: [
      { label: 'Quiénes somos', href: '/nosotros', hint: 'Historia, misión y visión' },
      { label: 'Directiva', href: '/directiva', hint: 'El equipo que coordina' },
      { label: 'Miembros', href: '/miembros', hint: 'Estudiantes y graduados' },
    ],
  },
  { label: 'Proyectos', href: '/proyectos' },
  {
    label: 'Eventos',
    links: [
      { label: 'Próximos eventos', href: '/eventos', hint: 'Talleres, charlas y hackathones' },
      { label: 'Eventos pasados', href: '/eventos/pasados', hint: 'El archivo de actividades' },
      { label: 'Galería', href: '/galeria', hint: 'Fotos por álbum' },
    ],
  },
  { label: 'Contacto', href: '/contacto' },
];

export const joinLink: NavLink = { label: 'Convocatoria', href: '/unirme' };

export const footerNav: NavGroup[] = [
  {
    label: 'El club',
    links: [
      { label: 'Quiénes somos', href: '/nosotros' },
      { label: 'Directiva', href: '/directiva' },
      { label: 'Miembros', href: '/miembros' },
      { label: 'Convocatoria', href: '/unirme' },
    ],
  },
  {
    label: 'Actividad',
    links: [
      { label: 'Próximos eventos', href: '/eventos' },
      { label: 'Eventos pasados', href: '/eventos/pasados' },
      { label: 'Proyectos', href: '/proyectos' },
      { label: 'Galería', href: '/galeria' },
    ],
  },
];

export const isGroup = (item: NavItem): item is NavGroup => 'links' in item;

const allHrefs = [
  ...mainNav.flatMap((item) => (isGroup(item) ? item.links : [item])),
  joinLink,
].map((link) => link.href);

const normalize = (path: string) => path.replace(/\/+$/, '') || '/';

/**
 * Valor de `aria-current` de un enlace: "page" en la propia página y "true" en
 * una página interior, como `/proyectos/apolo` dentro de `/proyectos`.
 * Gana la ruta más específica: en `/eventos/pasados` no se marca `/eventos`.
 */
export function currentState(href: string, pathname: string): 'page' | 'true' | undefined {
  const path = normalize(pathname);
  if (path === href) return 'page';
  const best = allHrefs
    .filter((candidate) => candidate !== '/' && path.startsWith(`${candidate}/`))
    .concat(allHrefs.filter((candidate) => candidate === path))
    .sort((a, b) => b.length - a.length)[0];
  return best === href ? 'true' : undefined;
}

export const isGroupCurrent = (group: NavGroup, pathname: string) =>
  group.links.some((link) => currentState(link.href, pathname) !== undefined);
