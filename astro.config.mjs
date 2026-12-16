// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import icon from 'astro-icon';


// https://astro.build/config
export default defineConfig({
  integrations: [tailwind(), react(), icon()],
  output: 'server',
  // Cloudflare Workers (migración desde Netlify, 2026-12): el plan gratis de Netlify pausaba la web un mes
  // entero cuando un scraper agotaba las ejecuciones. `passthrough`: las imágenes vienen de TMDB ya hechas.
  // `platformProxy`: en `astro dev`, las variables de `.dev.vars` y los almacenes de `wrangler.jsonc`.
  // `workerEntryPoint`: la entrada de Astro envuelta para avisar de errores a Sentry (src/worker.ts).
  adapter: cloudflare({
    imageService: 'passthrough',
    platformProxy: { enabled: true },
    workerEntryPoint: { path: 'src/worker.ts' },
  }),
  // Compatibilidad tras renombrar rutas (Fase E): /personal/* → /mislistas/* y perfil → /perfil.
  // Explícitos (el spread en el destino no lo resuelve el adapter de Netlify).
  redirects: {
    '/personal/perfil': '/perfil',
    '/personal/favoritos': '/mislistas/favoritos',
    '/personal/megusta': '/mislistas/megusta',
    '/personal/vistos': '/mislistas/vistos',
    '/personal/pendientes': '/mislistas/pendientes',
    '/personal/verpronto': '/mislistas/verpronto',
    '/personal/siguiendo': '/mislistas/siguiendo',
    '/personal/actores': '/mislistas/actores',
    '/personal/actividad': '/mislistas/actividad',
    '/personal/calendario': '/mislistas/calendario',
    '/personal/recomendaciones': '/mislistas/recomendaciones',
    '/personal/year': '/mislistas/year',
    '/personal/year/siempre': '/mislistas/year/siempre',
    '/personal/year/[year]': '/mislistas/year/[year]',
  },
});