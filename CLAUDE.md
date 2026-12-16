# YourFavs — guía del código

Astro 5 SSR (Cloudflare Workers, `yourfavs.app`) + Supabase (PostgreSQL con RLS) + API de TMDB. Seguimiento de películas y series
episodio a episodio, listas, estadísticas y una capa social (amigos, mensajes, planes).

## Comprobaciones

| Qué | Cómo | Notas |
|---|---|---|
| Fronteras entre carpetas | `npm run check:structure` | Falla si se rompe una regla (abajo). `--report` solo informa. |
| Tipos | `npx astro check` | Hay **21 errores ya conocidos** (línea base); un cambio no debe añadir ninguno. |
| Todo junto | `npm run check` | Fronteras y después tipos (por los 21 conocidos, siempre sale con error: mira que no haya nuevos). |
| Build | `npm run build` | **Nunca con un `npm run dev` levantado**: comparten la caché de Vite (`node_modules/.vite`) y el dev se rompe («Outdated Optimize Dep»). |
| Base de datos | tests pgTAP en `supabase/tests/` | |

No hay linter, ni formateador, ni tests de código (sin `vi.mock`/`jest.mock` que mantener).
`docs/` no se versiona: ahí viven planes y handoffs (`docs/Estructura/PLAN_ESTRUCTURA.md` es el de esta estructura).

## Despliegue (Cloudflare Workers, desde 2026-12; antes Netlify)

- **Publicar = subir a `main`.** Workers Builds (conectado a GitHub, 2026-12-14) construye y despliega solo cada push a
  `main` (`npm run build` + `npx wrangler deploy`, sin `.env`); las demás ramas no construyen. A mano, si hiciera falta:
  `npx wrangler deploy` desde una carpeta sin `.env`.
- **Configuración:** `wrangler.jsonc` (dominio `yourfavs.app` + `www` → redirige; `nodejs_compat`; tope de 1 s de CPU
  por petición; KV `CACHE`; `CF_VERSION`). `*.workers.dev` está apagado a propósito: el escudo solo cubre el dominio.
- **Secretos** (Supabase, TMDB, Trakt, `ADMIN_UIDS`, `SIGNUP_MODE`): `npx wrangler secret put NOMBRE`; nunca en el
  repo. Se leen AL EJECUTAR con `serverEnv()` / `supabaseEnv()` (`services/db/env.ts`), primero el secreto y, si no
  hay, `.env` (local). Nada de leer claves al cargar un módulo: en Workers no están en el build.
- **Local:** `npm run dev` como siempre (`.env`). Para probar el motor de Cloudflare: `npm run build` y
  `npx wrangler dev` (secretos de `.dev.vars`, fuera de git). Con `.env` presente al construir, sus valores se
  incrustan en el build: **no despliegues desde una carpeta con `.env`** salvo que confíes en el orden de `serverEnv`.
- **Escudo** (consola de Cloudflare, dominio `yourfavs.app`): Bot Fight Mode, Browser Integrity Check, bloqueo de
  robots de IA (AI Crawl Control) y límite de 50 peticiones/10 s por IP. Avisos de consumo por correo al 90 % de lo
  incluido en Workers Paid.

## Estructura de `src/`

El primer nivel dice **dónde corre** el código; dentro, **las mismas carpetas de tema** en todas partes.

```
src/
├─ pages/        rutas de Astro (la URL es la ruta del archivo; no se reordena). pages/api/ = endpoints.
│                Ayudas pegadas a sus rutas: `_algo.ts` (Astro no las publica como ruta).
├─ layouts/      Layout.astro
├─ components/   vistas .astro, por tema
│   ├─ ui/         piezas básicas: BottomSheet, EmptyState, Pagination, Row, SectionHeader, Stamp, StatRow, skeletons/
│   ├─ shell/      lo que Layout pinta en todas las páginas: Header, MobileTabBar, MobileNavSheets, AuthModal,
│   │              CommandPalette (⌘K), QuickView, SaveToPopover, Coach
│   ├─ cards/      CardMovie, CardSerie, CardActor, TitleCard
│   ├─ catalog/    filtros, cabecera y modos del catálogo, CatalogRow
│   ├─ home/       bloques de la portada (BriefDiario, NextEpisode, RescatarSeries, SocialRow…) y Welcome
│   ├─ title/      fichas de película, serie, temporada y episodio (FichaActions, LevelControl, CastGrid…)
│   ├─ person/     actor / equipo / productora
│   ├─ library/    Mis listas (ListHeader, ListsNav, filtros, RecoRow, WhatToWatch…)
│   ├─ settings/   Ajustes (/perfil/…)
│   └─ social/     amigos, perfil público, planes, recomendar; messages/ = Mensajes
├─ scripts/      código del NAVEGADOR (se importa desde <script> de los .astro), por tema:
│                auth/ home/ library/ notifications/ series/ settings/ social/ (+ messages/) ui/
│                (ui/reorder.ts = arrastrar para ordenar en vertical, con dedo y teclado: Ajustes y Ver pronto)
├─ services/     SOLO SERVIDOR (Supabase, TMDB, secretos)
│   ├─ db/         infraestructura de Supabase: clientes (server, admin), env, tipos generados
│   │              (database.types.ts), userScope (usuario de la petición), userState, appState
│   ├─ tmdb/       infraestructura de TMDB: tmdbClient, tmdbTitleCache, tmdbInfoService, watchProviders,
│   │              summaryItem, titleSummaries, tmdbMeter (solo dev)
│   ├─ cache/      recsBlobCache (caché L2 en Cloudflare KV)
│   ├─ http/       respuestas JSON de las rutas api/
│   └─ temas:      movies · series · titles (lo común a película y serie: sagas, cine↔TV, etiquetas,
│                  spoilers) · people · catalog · home · library (listas, diario, progreso, transiciones,
│                  feed de Actividad, ⌘K, libraryChanges: avisos a las cachés) · stats (Tu año) ·
│                  recs (Para ti, gustos) · notifications · calendar · profile · social · import · dubbing
├─ utils/        COMPARTIDO: puro y seguro para el navegador (sin Supabase, TMDB ni variables de entorno)
│   ├─ core/       appTime (fechas en Madrid), processBatch, safeFetch, withTimeout, buildUrl…
│   ├─ titles/     mediaHelpers y demás helpers, episodeView, seasonView, géneros, idiomas…
│   ├─ catalog/  home/  library/  settings/    definiciones y textos de cada tema
│   ├─ social/     marcado social que pintan igual servidor y navegador (ui, chatView, recUi…)
│   └─ import/     lectores de CSV/ZIP de IMDb y Letterboxd
├─ styles/       tokens.css, global.css…; components/ y pages/ (por página); shared/
├─ types/        tipos compartidos de TMDB y de la biblioteca
├─ middleware.ts
├─ worker.ts      entrada del Worker de Cloudflare: la de Astro + avisos de errores a Sentry
└─ env.d.ts
```

### Dónde va algo nuevo

1. ¿Lo ejecuta el navegador? → `scripts/<tema>/`. ¿Lo usan servidor **y** navegador, y es puro? → `utils/<tema>/`.
2. ¿Lee Supabase o TMDB, o usa un secreto? → `services/<tema>/`. Si es infraestructura que usarán
   muchos temas (un cliente, una caché) → `services/{db,tmdb,cache,http}/`.
3. ¿Es una vista? → `components/<tema>/`; si la pintan todas las páginas → `shell/`; si es genérica → `ui/`.
4. El tema es el **mismo nombre** en todas las capas (`services/series/`, `scripts/series/`, `components/title/`
   para las fichas). Carpetas en minúscula y en inglés. No hay cajones genéricos (`shared`, `misc`, `lib`):
   si algo no encaja, es que falta un tema.

## Reglas de frontera (las comprueba `scripts/check-structure.mjs`)

| Regla | Puede importar | Por qué |
|---|---|---|
| R1 `utils/`, `types/` | solo `utils/` y `types/` | Lo usa el navegador: si tirara de `services/`, al bundle irían código de servidor o secretos. |
| R2 `scripts/` | `scripts/`, `utils/`, `types/` | Lo mismo, desde el lado del navegador. |
| R3 `services/` | `services/`, `utils/`, `types/` | El servidor no sabe de vistas. |
| R4 `services/{db,tmdb,cache,http}` | esas cuatro, `utils/`, `types/` | La infraestructura va debajo de todo; si tirara de un tema nacerían ciclos al cargar. |
| R5 `components/`, `layouts/` | todo menos `pages/` | |
| R6 `pages/` | todo menos otra ruta (sí sus `_*.ts`) | Una ruta no es una librería: si dos rutas comparten algo, va a `services/` o `utils/`. |
| R7 `import()` entre temas de `services/` | ninguno (lista blanca vacía) | Un `import()` entre temas suele esconder un ciclo: ver «cachés» abajo. |
| R8 sin índices | nada de `index.ts` que reexporte una carpeta (fuera de `pages/`) | Import directo al archivo. |
| R9 nombres | carpetas en minúscula; nunca dos archivos que solo difieran en mayúsculas o extensión | macOS y Windows no distinguen mayúsculas. |
| R10 sin ciclos al cargar | ningún círculo de imports normales (salvo `ui.ts` ↔ `recUi.ts`, abajo) | Con un ciclo, algo que se usa al cargar (una constante, una clave) puede no existir todavía. |
| R0 | todo import relativo existe | |

Los `import type` valen de cualquier sitio (se borran al compilar), salvo de una ruta.

## Trampas conocidas

- **Cachés que leen la biblioteca: `services/library/libraryChanges.ts`.** Snapshot de listas, ⌘K, Tu año, top
  de actores, sagas, gustos, «Para ti», feed de Actividad y estrenos de quien sigues se vacían solos:
  - una caché nueva se apunta al cargarse: `onLibraryChange(['lists', 'diary'], () => …vaciar lo del usuario…)`;
  - una escritura nueva avisa DESPUÉS de escribir: `libraryChanged('lists')` (temas: `lists`, `ratings`,
    `customLists`, `episodes`, `diary`, `activity`, `people`, `taste`, `tags`). Va en la capa de datos
    (library.ts, ratings.ts, watchLog.ts…), no en los manejadores, para que nadie pueda olvidarlo.
  - Las copias compartidas (KV) de gustos y «Para ti» se borran por su clave (`recs/recsCacheKeys.ts`)
    aunque la instancia no haya cargado esos módulos. Una caché nueva con copia compartida necesita lo mismo.
  - Antes esto eran `import()` copiados en tres sitios para esquivar un ciclo (y se olvidaban casos: las
    colecciones propias no vaciaban los gustos; «Apuntar visionado» no vaciaba Tu año). No vuelvas a ese patrón.
  - Si editas `libraryChanges.ts` con el dev levantado, **reinicia el dev**: la recarga en caliente vacía la lista
    de cachés apuntadas y las que no se recarguen dejan de enterarse (solo pasa en desarrollo).
- **Lo que acaba después de responder (Workers).** Lo pendiente al enviar la respuesta se corta salvo que se registre:
  `afterResponse(promesa)` (`services/db/userScope.ts`, el `waitUntil` de la petición). `setCached`/`invalidateCached`
  ya lo hacen por dentro; un trabajo nuevo «en segundo plano» (sin `await`) tiene que pasar por ahí.
- **Errores → Sentry** (`src/worker.ts`, `scripts/ui/errorReporting.ts`, filtros en `utils/core/errorReport.ts`). Solo
  desde `yourfavs.app`. Todo `console.error` del servidor avisa: úsalo solo para fallos de verdad (lo esperable,
  `console.warn`) y pasa el error entero, no `.message`, para saber dónde ocurrió. `cleanEvent` quita cookies, IP,
  usuario, emails y lo que va tras «?»: si una ruta nueva lleva una clave en la dirección, tápala ahí.
- **Caché de invitados sin cookies** (`src/middleware.ts` · `edgeCacheKey`): portada, catálogo, fichas, actores y
  perfiles se guardan 6 h en la caché de Cloudflare cuando la petición no trae cookies (la clave lleva la versión del
  despliegue). Una página pública cuyo HTML dependa de algo que no sea la URL rompería esto: no lo hagas sin cookie.
- **Listas que se ordenan a mano** (hoy, Ver pronto): `MANUAL_ORDER_COLLECTIONS` en `services/library/library.ts`.
  Se leen con `listManualOrder` (tu orden y, detrás, lo nuevo de más antiguo a más reciente; sin ordenar, lo último
  primero) y se guardan con `reorderCollection` → función `reorder_library_items`. Para otra lista, añádela ahí:
  las altas no cambian.
- **Ciclo conocido:** `utils/social/ui.ts` ↔ `utils/social/recUi.ts` (permitido en R10). Funciona porque al cargar
  solo se usan funciones, no constantes; no metas constantes compartidas entre ellos.
- **Sin índices («barrels»).** Un `index.ts` obliga a cargar el tema entero y es la forma típica de crear ciclos
  al cargar (algo usado al cargar —una constante, una clave— que todavía no existe). Por eso R8.
- **Mayúsculas en macOS.** `Cards/` y `cards/` son la misma carpeta. Para renombrar solo mayúsculas, mover en dos
  tiempos (`git mv a tmp && git mv tmp b`). Y no pongas un componente y una lógica con el mismo nombre en la misma
  carpeta (`Stamp.astro` y `stamp.ts`): el import se confunde. R9 lo vigila.
- **Rutas en comentarios:** siempre desde `src/` (`services/library/watchLog.ts`), nunca con `../`: así se
  pueden buscar y reescribir si algo se mueve.
- **`scripts/check-cross-media.mjs`** levanta un servidor Vite con la caché por defecto (`node_modules/.vite`, la
  del `npm run dev`): no lo lances con el dev levantado.
- **Migraciones:** sus comentarios citan las rutas de cuando se escribieron (`services/BD/social/…` es hoy
  `services/social/…`). Una migración aplicada no se edita.
- **Tipos de Supabase:** `npm run supabase:types` escribe `src/services/db/database.types.ts`.
