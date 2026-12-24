import type { SiteSettings } from '@/types/domain';

/** Datos confirmados por CIAP. */
export const siteSettings: SiteSettings = {
  name: 'CIAP',
  fullName: 'Club de Inteligencia Artificial Politécnico',
  description:
    'Club de tecnología de ESPOL con foco en inteligencia artificial: talleres, proyectos y eventos en Guayaquil.',
  email: 'ciap@espol.edu.ec',
  address: ['Edificio 11D, planta alta', 'Antigua Sala de Estudios', 'Campus Gustavo Galindo, ESPOL, Guayaquil'],
  social: [
    { name: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/ciap_espol/' },
    { name: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/club-ciap/' },
    { name: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@ciapespol' },
  ],
};
