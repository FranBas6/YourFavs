/**
 * Errores del navegador → Sentry (QA 9.1). Lo carga Layout en todas las páginas.
 *
 * Sentry pesa, así que solo se descarga cuando algo falla: quien no tiene errores no paga nada. Los filtros
 * de privacidad están en `utils/core/errorReport.ts`.
 */
import { REPORT_HOST, SENTRY_DSN } from '../../utils/core/errorReport';

/** Un fallo en bucle no puede gastar el cupo del mes: como mucho, estos avisos por página. */
const MAX_PER_PAGE = 5;
let sent = 0;
let sdk: Promise<typeof import('./sentryBrowser')> | null = null;

function report(error: unknown): void {
    // Sin error no hay nada que mirar: «Script error.» de otra web, o una promesa rechazada sin motivo.
    if (!error || sent >= MAX_PER_PAGE) return;
    const { name, stack = '' } = error as Partial<Error>;
    if (name === 'AbortError') return; // petición cancelada al cambiar de página
    if (/(?:chrome|moz|safari(?:-web)?)-extension:/.test(stack)) return; // extensiones del usuario
    sent++;
    sdk ??= import('./sentryBrowser');
    sdk.then((m) => m.capture(error)).catch(() => { /* bloqueado o sin red: se vive igual */ });
}

if (SENTRY_DSN && location.hostname === REPORT_HOST) {
    window.addEventListener('error', (e) => report(e.error));
    window.addEventListener('unhandledrejection', (e) => report(e.reason));
}
