/**
 * Entrada del Worker de Cloudflare (`workerEntryPoint` en astro.config.mjs): la de siempre de Astro, envuelta
 * para que los errores del servidor lleguen a Sentry (QA 9.1). `astro dev` no pasa por aquí.
 *
 * - Se avisa de lo que nadie captura y de cada `console.error`: casi todos nuestros fallos se capturan, se
 *   anotan con `console.error` y la página sigue. Para que un fallo nuevo avise, basta con anotarlo así (y
 *   pasar el error entero, no solo `.message`, para ver dónde ocurrió).
 * - Las páginas se envían a trozos: si una pieza falla con la respuesta ya empezada, no hay página 500 ni nadie
 *   que lo capture. De eso se ocupa `watchBody`.
 * - A propósito NO se usa `@sentry/astro`: reescribe el HTML de cada página, mide rendimiento y recoge cookies.
 * - Solo en `yourfavs.app`. Para probarlo en local: `SENTRY_DSN` en `.dev.vars`.
 */
import type { SSRManifest } from 'astro';
import { createExports as createAstroExports } from '@astrojs/cloudflare/entrypoints/server.js';
import {
    captureConsoleIntegration, captureMessage, dedupeIntegration, eventFiltersIntegration,
    functionToStringIntegration, getClient, getCurrentScope, getIsolationScope, linkedErrorsIntegration, requestDataIntegration, withIsolationScope,
} from '@sentry/cloudflare';
import { wrapRequestHandler } from '@sentry/cloudflare/request';
import { REPORT_HOST, SENTRY_DSN, cleanEvent } from './utils/core/errorReport';

type AstroFetch = ReturnType<typeof createAstroExports>['default']['fetch'];
type WorkerEnv = { SENTRY_DSN?: string; CF_VERSION?: { id?: string } };

/** Astro anota cada fallo por su cuenta («13:27:10 [ERROR] …»), y la 500 ya lo hace con el error entero: repetido. */
const ASTRO_LOG = /^\d\d:\d\d:\d\d \[ERROR\]/;

/** Deja pasar la página tal cual y llama a `onError` si se rompe a medias (no si el visitante se va). */
function watchBody(response: Response, onError: (error: unknown) => void): Response {
    if (!response.body || !response.headers.get('content-type')?.startsWith('text/html')) return response;
    const reader = response.body.getReader();
    const body = new ReadableStream({
        async pull(controller) {
            let chunk: ReadableStreamReadResult<Uint8Array>;
            try {
                chunk = await reader.read();
            } catch (error) {
                // Solo esto es un fallo de la página: el trozo siguiente no se pudo generar.
                onError(error);
                controller.error(error);
                return;
            }
            try {
                if (chunk.done) controller.close(); else controller.enqueue(chunk.value);
            } catch {
                // El visitante se fue (o recargó) mientras llegaba la página: la conexión ya está cerrada y
                // Cloudflare se queja al pasarle otro trozo («This ReadableStream is closed»). No es un error.
            }
        },
        cancel: (reason) => reader.cancel(reason),
    });
    return new Response(body, response);
}

export function createExports(manifest: SSRManifest) {
    const astro = createAstroExports(manifest).default;

    const fetch = (async (request, env, context) => {
        const { SENTRY_DSN: localDsn, CF_VERSION } = env as unknown as WorkerEnv;
        // `wrangler dev` también dice ser yourfavs.app; `cf-ray` solo lo pone la red de Cloudflare.
        const live = new URL(request.url).hostname === REPORT_HOST && request.headers.has('cf-ray');
        const dsn = localDsn || (live ? SENTRY_DSN : '');
        if (!dsn) return astro.fetch(request, env, context);
        return wrapRequestHandler({
            options: {
                dsn,
                environment: live ? 'production' : 'local',
                release: CF_VERSION?.id || undefined,
                // Lista cerrada: sin la de `fetch`, que añadiría cabeceras de rastreo a TMDB y Supabase.
                defaultIntegrations: [
                    dedupeIntegration(), eventFiltersIntegration(), functionToStringIntegration(),
                    linkedErrorsIntegration(), requestDataIntegration(), captureConsoleIntegration({ levels: ['error'] }),
                ],
                dataCollection: { userInfo: false, cookies: false },
                beforeSend: (event) => (ASTRO_LOG.test(event.message ?? '') ? null : cleanEvent(event)),
            },
            request: request as never,
            context: context as never,
        }, async () => {
            const response = await astro.fetch(request, env, context) as unknown as Response;
            // 500 sin contenido: ha fallado hasta la página de error. El detalle, en los registros de Cloudflare.
            if (response.status === 500 && !response.body) captureMessage('Ha fallado también la página de error', 'fatal');
            // Se guardan ahora: cuando la página se rompe a medias, ya estamos fuera del contexto de la petición.
            const [client, scope, isolation] = [getClient(), getCurrentScope(), getIsolationScope()];
            return watchBody(response, (error) => {
                if (!client) return;
                withIsolationScope(isolation, () => client.captureException(error, { mechanism: { handled: false, type: 'stream' } }, scope));
                context.waitUntil(Promise.resolve(client.flush(2000)));
            });
        }) as never;
    }) as AstroFetch;

    return { default: { fetch } };
}
