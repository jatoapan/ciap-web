export type DataSource = 'mock' | 'mixed' | 'sanity';

export interface DataSourceEnv {
  DATA_SOURCE: DataSource;
  SANITY_PROJECT_ID?: string | undefined;
}

/**
 * Decide de dónde salen los datos.
 *
 * `mixed` completa con ejemplos lo que aún no se ha publicado; `sanity` muestra solo lo real.
 * Ninguno cambia de modo por su cuenta: si la configuración está incompleta o Sanity
 * no responde, falla.
 */
export function resolveDataSource(env: DataSourceEnv): DataSource {
  if (env.DATA_SOURCE !== 'mock' && !env.SANITY_PROJECT_ID?.trim()) {
    throw new Error(
      `DATA_SOURCE=${env.DATA_SOURCE} necesita SANITY_PROJECT_ID. Complétalo en .env o usa DATA_SOURCE=mock.`,
    );
  }
  return env.DATA_SOURCE;
}
