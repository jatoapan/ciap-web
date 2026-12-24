# Sitio web de CIAP

Sitio del Club de Inteligencia Artificial Politécnico (ESPOL). Astro para el frontend y Sanity Studio para el contenido, en un mismo workspace de npm.

> En desarrollo. Las personas, los proyectos, los eventos y las fechas son de ejemplo hasta cargar el contenido real del club.

## Requisitos

Node 22.23.4 o superior.

## Uso en local

```sh
npm install
npm run dev        # http://localhost:4321
npm run dev:cms    # Studio; necesita un proyecto de Sanity conectado
```

No hace falta configurar nada: sin `.env`, el sitio usa datos mock. Los componentes base se ven en `/sistema`, que solo existe en desarrollo.

## Comprobaciones

```sh
npm run check      # tipos
npm test           # unitarias
npm run test:e2e   # navegador y axe
npm run build      # compilación en ciap-frontend-web/dist
```

La primera vez, instala el navegador de pruebas desde `ciap-frontend-web`: `npx playwright install --only-shell chromium`.

## Variables de entorno

Están documentadas en `ciap-frontend-web/.env.example` y `ciap-cms/.env.example`. Ninguna es secreta; no añadas tokens.
