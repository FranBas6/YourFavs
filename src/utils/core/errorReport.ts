/**
 * Avisos de errores a Sentry (QA 9.1): lo común al servidor (`src/worker.ts`) y al navegador
 * (`scripts/ui/errorReporting.ts`).
 *
 * Solo errores: ni rendimiento, ni grabaciones, ni quién eres. `cleanEvent` es el último filtro antes de que
 * salga nada y trabaja con lista blanca: lo que no esté aquí (cookies, cabeceras, IP, cuerpo, usuario) no se envía.
 */

/** Dirección del proyecto en Sentry. No es secreta (va en el código de la web). Vacía = avisos apagados. */
export const SENTRY_DSN = 'https://a1c46114cc45123ee1b41a4d335c54b6@o4512611329769472.ingest.de.sentry.io/4512611337109584';

/** Solo se avisa desde la web publicada: lo que falle en local se ve en la consola. */
export const REPORT_HOST = 'yourfavs.app';

const EMAIL = /[^\s@"'<>()=:,;/]+@[^\s@"'<>()=:,;/]+\.[a-z]{2,}/gi;
const JWT = /eyJ[\w-]+\.[\w-]+(?:\.[\w-]*)?/g;
/** La dirección privada del calendario lleva su clave en la ruta. */
const ICS_KEY = /(\/api\/calendar\/u\/)[^\s/?#"']+/g;
/** Lo que va detrás de «?» o «#» en una dirección: códigos de acceso, búsquedas… */
const URL_TAIL = /((?:https?:\/\/|\/)[^\s?#"'<>]*)[?#][^\s"'<>]*/g;

export function cleanText(text: string): string {
    return text
        .replace(URL_TAIL, '$1')
        .replace(ICS_KEY, '$1[clave]')
        .replace(JWT, '[token]')
        .replace(EMAIL, '[email]');
}

/** Las partes de un evento de Sentry que tocamos (sin importar sus tipos: `utils/` no depende de él). */
interface ReportEvent {
    message?: string;
    logentry?: { message?: string; params?: unknown[] };
    transaction?: string;
    exception?: { values?: { value?: string; stacktrace?: { frames?: { vars?: unknown }[] } }[] };
    request?: { url?: string; method?: string; headers?: Record<string, string> };
    user?: unknown;
    extra?: unknown;
    breadcrumbs?: unknown;
    server_name?: string;
}

/** Deja el evento con el error, la página y el navegador; quita todo lo demás. Modifica y devuelve el mismo. */
export function cleanEvent<T>(event: T): T {
    const e = event as ReportEvent;
    delete e.user;
    delete e.extra;
    delete e.breadcrumbs;
    delete e.server_name;
    if (e.message) e.message = cleanText(e.message);
    if (e.logentry) e.logentry = { message: e.logentry.message && cleanText(e.logentry.message) };
    if (e.transaction) e.transaction = cleanText(e.transaction);
    for (const ex of e.exception?.values ?? []) {
        if (ex.value) ex.value = cleanText(ex.value);
        for (const frame of ex.stacktrace?.frames ?? []) delete frame.vars;
    }
    if (e.request) {
        const ua = Object.entries(e.request.headers ?? {}).find(([k]) => k.toLowerCase() === 'user-agent')?.[1];
        e.request = {
            url: e.request.url && cleanText(e.request.url),
            method: e.request.method,
            ...(ua ? { headers: { 'User-Agent': ua } } : {}),
        };
    }
    return event;
}
