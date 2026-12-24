import type { SiteSettings } from '@/types/domain';

/** Datos confirmados por CIAP. El correo y las redes se editan con los textos. */
export const siteSettings: Omit<SiteSettings, 'email' | 'social'> = {
  name: 'CIAP',
  fullName: 'Club de Inteligencia Artificial Politécnico',
  description:
    'Club de tecnología de ESPOL con foco en inteligencia artificial: talleres, proyectos y eventos en Guayaquil.',
  address: ['Edificio 11D, planta alta', 'Antigua Sala de Estudios', 'Campus Gustavo Galindo, ESPOL, Guayaquil'],
};
