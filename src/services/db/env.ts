/**
 * Variables de Supabase, todas de SERVIDOR (sin `PUBLIC_`): el navegador no habla con Supabase.
 *
 * `import.meta.env` en local (Vite lee `.env`) y
 * `process.env` en Netlify, donde las variables del panel llegan en tiempo de ejecución.
 * Falla con un mensaje claro en vez de con un `undefined` en mitad de una consulta.
 */
function read(name: 'SUPABASE_URL' | 'SUPABASE_PUBLISHABLE_KEY' | 'SUPABASE_SECRET_KEY'): string {
    const value = process.env[name] || import.meta.env[name];
    if (!value) {
        throw new Error(`[supabase] Falta ${name}. En local: \`npm run db:status\` te da los valores para .env.`);
    }
    return value;
}

export function supabaseEnv() {
    return { url: read('SUPABASE_URL'), publishableKey: read('SUPABASE_PUBLISHABLE_KEY') };
}

export function supabaseSecretKey(): string {
    return read('SUPABASE_SECRET_KEY');
}

/**
 * Variable de servidor opcional, leída AL USARLA (no al cargar el módulo). En local, Vite la mete en
 * `import.meta.env` desde `.env`; en Cloudflare Workers llega en tiempo de ejecución como secreto, en
 * `process.env` (con `nodejs_compat`). En Netlify iba incrustada en el build; en Cloudflare no.
 */
export function serverEnv(name: string): string | undefined {
    // Primero el entorno de ejecución (secretos de Cloudflare); `import.meta.env` (.env local) solo si no hay.
    const value = process.env[name] || (import.meta.env as Record<string, string | undefined>)[name];
    return value ? String(value) : undefined;
}
