// Caché L2 compartida entre instancias (Cloudflare KV; antes Netlify Blobs, hasta la migración de 2026-12).
// Sobrevive a los arranques en frío: cuando una instancia nueva no tiene la caché L1 (`let cache` en cada
// módulo), L2 la da en unos milisegundos en vez de recalcular (TMDB, Supabase).
//
// El almacén llega por petición: el middleware llama a `bindCacheStore(env.CACHE)` con el binding `CACHE` de
// `wrangler.jsonc`. Sin él (`astro dev` sin `platformProxy`, o un fallo de configuración) todo devuelve
// null / no hace nada y se sigue sin L2, como antes con Blobs fuera de Netlify.
//
// KV es «eventualmente consistente» (un cambio puede tardar hasta ~60 s en verse en otro sitio del mundo), igual
// que el `consistency: 'eventual'` que se usaba con Blobs. Su caducidad mínima es de 60 s: por eso además se
// guarda `expires` y se comprueba al leer, como siempre.
//
// Escrituras y borrados se registran con `afterResponse` (waitUntil de la petición): muchos llamadores no las
// esperan (`void setCached(…)`) y en Workers se cortarían al responder.
import { afterResponse } from '../db/userScope';

/** Lo que usamos de un namespace de KV (tipado mínimo para no depender de los tipos de Workers). */
interface KVStore {
    get(key: string, type: 'json'): Promise<unknown>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
    delete(key: string): Promise<void>;
}

let store: KVStore | null = null;

/** El middleware la llama en cada petición con `env.CACHE` (el mismo objeto mientras viva la instancia). */
export function bindCacheStore(kv: unknown): void {
    if (!store && kv && typeof (kv as KVStore).get === 'function') store = kv as KVStore;
}

interface CachedEntry<T> {
    data: T;
    expires: number;
}

export async function getCached<T>(key: string): Promise<T | null> {
    if (!store) return null;
    try {
        const entry = (await store.get(key, 'json')) as CachedEntry<T> | null;
        if (!entry) return null;
        if (Date.now() > entry.expires) return null; // KV ya la borrará sola (expirationTtl)
        return entry.data;
    } catch (err) {
        console.warn(`[recsBlobCache] read ${key} falló:`, (err as Error).message);
        return null;
    }
}

export async function setCached<T>(key: string, data: T, ttlMs: number): Promise<void> {
    if (!store) return;
    try {
        const entry: CachedEntry<T> = { data, expires: Date.now() + ttlMs };
        // KV no admite caducidades por debajo de 60 s.
        const op = store.put(key, JSON.stringify(entry), { expirationTtl: Math.max(60, Math.ceil(ttlMs / 1000)) });
        afterResponse(op.catch(() => {}));
        await op;
    } catch (err) {
        console.warn(`[recsBlobCache] write ${key} falló:`, (err as Error).message);
    }
}

export async function invalidateCached(key: string): Promise<void> {
    if (!store) return;
    try {
        const op = store.delete(key);
        afterResponse(op.catch(() => {}));
        await op;
    } catch (err) {
        console.warn(`[recsBlobCache] delete ${key} falló:`, (err as Error).message);
    }
}
