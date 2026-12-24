export type DataSource = 'mock' | 'sanity';

export interface DataSourceEnv {
  DATA_SOURCE: DataSource;
  SANITY_PROJECT_ID?: string | undefined;
}

/**
 * Decide de dónde salen los datos.
 *
 * Nunca pasa de Sanity a mocks por su cuenta: si la configuración está
 * incompleta falla, para no publicar datos ficticios como si fueran reales.
 */
export function resolveDataSource(env: DataSourceEnv): DataSource {
  if (env.DATA_SOURCE === 'sanity' && !env.SANITY_PROJECT_ID?.trim()) {
    throw new Error(
      'DATA_SOURCE=sanity necesita SANITY_PROJECT_ID. Complétalo en .env o usa DATA_SOURCE=mock.',
    );
  }
  return env.DATA_SOURCE;
}
