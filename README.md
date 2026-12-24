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

## Contenido con Sanity

El editor está en `ciap-cms` y la guía para quien lo use, en [`ciap-cms/GUIA.md`](ciap-cms/GUIA.md). Para conectarlo:

1. Crea un proyecto en [sanity.io/manage](https://www.sanity.io/manage) con un dataset público llamado `production`.
2. Copia `ciap-cms/.env.example` como `ciap-cms/.env` y pon el identificador del proyecto.
3. Abre el editor con `npm run dev:cms` y publica **Convocatoria** y **El club en cifras**: la web las necesita. **Textos de la web** es opcional.
4. En `ciap-frontend-web/.env` pon el mismo identificador y `DATA_SOURCE=mixed` mientras se carga el contenido, o `sanity` cuando ya esté completo.

Con `mixed`, cada sección muestra ejemplos hasta que se publica su primer contenido real; la compilación dice cuáles faltan y la web no se ofrece a los buscadores. Con `sanity` nunca hay ejemplos y son obligatorias las dos fichas del paso 3. En ambos, si no puede leer el CMS, la compilación falla. Es un sitio estático, así que los cambios se ven al volver a compilar.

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
