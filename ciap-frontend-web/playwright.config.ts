import { defineConfig } from '@playwright/test';

const port = 4331;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}`, browserName: 'chromium' },
  // La portada va aparte para que use navegadores nuevos: tras decenas de páginas, el proceso
  // gráfico de Chromium sin pantalla puede dejar de dibujar y sus pruebas agotan el tiempo.
  projects: [
    { name: 'portada', testMatch: 'portada.spec.ts' },
    { name: 'resto', testIgnore: 'portada.spec.ts' },
  ],
  webServer: {
    // Compilación aparte que incluye /sistema; no toca dist/.
    // --ignore-lock mantiene el servidor en primer plano: si no, Astro lo pasa a
    // segundo plano cuando lo ejecuta un agente y Playwright se queda esperando.
    command: `npx astro build --outDir dist-test && npx astro preview --outDir dist-test --port ${port} --ignore-lock`,
    env: { SHOW_SANDBOX: 'true', DATA_SOURCE: 'mock' },
    // Se espera el mensaje del servidor en vez de sondear el puerto: en WSL2 una
    // conexión a un puerto cerrado puede quedar en espera y bloquear la ejecución.
    wait: { stdout: new RegExp(`localhost:${port}`) },
    timeout: 30_000,
  },
});
