/**
 * Sentry en el navegador. Solo lo importa `errorReporting.ts`, con `import()` y cuando algo falla. Va aparte, con
 * los nombres uno a uno, para que el build descarte lo que no usamos (grabaciones, rendimiento…): 150 KB → unos 30.
 */
import {
    captureException, dedupeIntegration, eventFiltersIntegration, httpContextIntegration, init, linkedErrorsIntegration,
} from '@sentry/browser';
import { SENTRY_DSN, cleanEvent } from '../../utils/core/errorReport';

init({
    dsn: SENTRY_DSN,
    environment: 'production',
    // Sin las de serie: los errores los escucha errorReporting.ts, y no queremos ni migas ni sesiones.
    defaultIntegrations: [dedupeIntegration(), eventFiltersIntegration(), linkedErrorsIntegration(), httpContextIntegration()],
    // Sin esto, Sentry apuntaría la IP desde la que llega el aviso.
    dataCollection: { userInfo: false, cookies: false },
    beforeSend: cleanEvent,
});

export function capture(error: unknown): void {
    captureException(error, { mechanism: { handled: false, type: 'onerror' } });
}
