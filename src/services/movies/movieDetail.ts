import { type Movie } from "../../types/ApiMovie.ts";
import { getCurrentLanguage, getCurrentRegion } from "../db/userScope";
import { tmdbFetch, posterUrl, backdropUrl, originalUrl } from '../tmdb/tmdbClient';
import { tmdbFetchFresh } from '../tmdb/tmdbFreshCache';
import { cleanCollectionName } from '../../utils/titles/collectionName';
import {
    mapAndDeduplicateProviders,
    buildProvidersByCountry,
    buildProviderLinksByCountry,
    getRecommendationsOrSimilar as sharedGetRecommendationsOrSimilar,
    buildAdditionalInfo,
    crewByRoles,
    mergeReviews,
    ownLanguageFirst,
    pickBestTrailerKey,
    pickTitleLogo,
    videoLanguages,
} from '../tmdb/tmdbInfoService';

// --- Funciones únicas de películas ---

/** «Disponible en español»: traducción es-ES y fecha de estreno en España (ambas cosas). */
function hasSpanishVersion(translations: any[] | undefined, releaseResults: any[] | undefined): boolean {
    const hasTextTranslation = (translations || []).some((t: any) => t.iso_639_1 === 'es' && t.iso_3166_1 === 'ES');
    const hasSpainRelease = (releaseResults || []).some((r: any) => r.iso_3166_1 === 'ES');
    return hasTextTranslation && hasSpainRelease;
}

interface MovieCastMember {
    id: number;
    name: string;
    character: string;
    profile_path?: string;
}

// Interfaz original TMDB
interface TMDBPosterImage {
    aspect_ratio: number;
    height: number;
    iso_639_1: string | null;
    file_path: string;
    vote_average: number;
    vote_count: number;
    width: number;
}

export interface PosterImage {
    aspect_ratio: number;
    height: number;
    iso_639_1: string | null;
    file_path: string;
    vote_average: number;
    vote_count: number;
    width: number;
}

export interface MovieCollectionInfo {
    id: number;
    name: string;
    poster_path: string | null;
    backdrop_path: string | null;
    overview: string | null;
    parts: MovieCollectionPart[];
}

export interface MovieCollectionPart {
    id: number;
    title: string;
    poster_path: string | null;
    release_date: string | null;
    vote_average?: number;
    vote_count?: number;
    overview?: string;
    genre_ids?: number[];
    /** Título original (para enseñarlo bajo un título provisional). */
    original_title?: string;
    /** Sin título en tu idioma: el que se enseña es el inglés o el original (2026-11-23). */
    provisional?: boolean;
    backdrop_path?: string | null;
}

/**
 * Nombre y descripción de la saga en tu idioma (2026-11-23). TMDB a veces no la tiene traducida en
 * `es-ES` y devuelve el inglés («Demon Slayer: Kimetsu no Yaiba Collection»), pero sí en otra variante
 * del idioma (`es-MX`). Orden: idioma y país exactos → mismo idioma, otro país → lo que vino. El nombre
 * se limpia de «Colección/Collection» (`cleanCollectionName`).
 */
function pickCollectionText(data: any): { name: string; overview: string | null } {
    const [lang, country] = getCurrentLanguage().split('-');
    const tr: any[] = data?.translations?.translations ?? [];
    const exact = tr.find((t) => t.iso_639_1 === lang && t.iso_3166_1 === country)?.data;
    const sameLang = tr.filter((t) => t.iso_639_1 === lang).map((t) => t.data);
    const name = exact?.title || sameLang.find((d) => d?.title)?.title || data?.name || '';
    const overview = data?.overview || exact?.overview || sameLang.find((d) => d?.overview)?.overview || null;
    return { name: cleanCollectionName(name), overview };
}

/** Título sin traducir: TMDB devuelve el original (p. ej. «劇場版「鬼滅の刃」無限城編 2») en otro idioma. */
const untranslated = (part: any): boolean =>
    !!part?.title && part.title === part.original_title && !['es', 'en'].includes(part.original_language);

export const getMovieCollectionInfo = async (
    collectionId: number
): Promise<MovieCollectionInfo | null> => {
    try {
        // QA 7.1: guardada mientras TMDB la dé por buena (memoria + Blobs), no pedida en cada instancia.
        const data = await tmdbFetchFresh<any>(`/collection/${collectionId}`, { append_to_response: 'translations' });
        // Las películas que solo vienen con el título original (anime anunciado…): su título en inglés,
        // que se entiende mejor que el japonés. Una llamada más, solo si hace falta.
        let enTitles = new Map<number, string>();
        if ((data.parts ?? []).some(untranslated)) {
            const en = await tmdbFetchFresh<any>(`/collection/${collectionId}`, { language: 'en-US' }).catch(() => null);
            enTitles = new Map((en?.parts ?? []).map((p: any) => [p.id, p.title]));
        }
        const { name, overview } = pickCollectionText(data);
        return {
            id: data.id,
            name,
            poster_path: posterUrl(data.poster_path) || null,
            backdrop_path: backdropUrl(data.backdrop_path) || null,
            overview,
            parts: data.parts?.map((part: any) => ({
                id: part.id,
                title: (untranslated(part) && enTitles.get(part.id)) || part.title,
                original_title: part.original_title || part.title,
                provisional: untranslated(part),
                poster_path: posterUrl(part.poster_path, 'w500') || null,
                backdrop_path: backdropUrl(part.backdrop_path) || null,
                release_date: part.release_date || null,
                vote_average: part.vote_average || 0,
                vote_count: part.vote_count || 0,
                overview: part.overview || '',
                genre_ids: part.genre_ids || [],
            })) || [],
        };
    } catch (error) {
        console.error("Error al obtener la colección:", error);
        return null;
    }
};

export interface CollectionSearchResult {
    id: number;
    name: string;
    poster_path: string | null;
    backdrop_path: string | null;
}

export interface CollectionSearchResponse {
    results: CollectionSearchResult[];
    page: number;
    totalPages: number;
    totalResults: number;
}

export const searchCollections = async (query: string, page: number = 1): Promise<CollectionSearchResponse> => {
    if (!query || query.trim().length < 2) {
        return { results: [], page: 1, totalPages: 0, totalResults: 0 };
    }
    try {
        const data = await tmdbFetch<{ results?: any[]; page?: number; total_pages?: number; total_results?: number }>(
            `/search/collection`,
            { query: query.trim(), page: String(page) }
        );
        return {
            results: (data.results || []).map(r => ({
                id: r.id,
                name: cleanCollectionName(r.name),
                poster_path: posterUrl(r.poster_path, 'w342') || null,
                backdrop_path: backdropUrl(r.backdrop_path) || null,
            })),
            page: data.page || 1,
            totalPages: data.total_pages || 0,
            totalResults: data.total_results || 0,
        };
    } catch (error) {
        console.error("Error al buscar colecciones:", error);
        return { results: [], page: 1, totalPages: 0, totalResults: 0 };
    }
};

// --- Funciones delegadas a módulos compartidos ---

const MOVIE_CREW_ROLES = [
    "Director", "Producer", "Executive Producer", "Director of Photography",
    "Original Music Composer", "Screenplay", "Writer", "Editor"
];

// --- Ficha en UNA llamada (C1, 2026-10-29) ---

export interface MovieBundle {
    /** `/movie/{id}` crudo + lo que añadía `getMovieById` (proveedores y «en español»). */
    item: any;
    cast: MovieCastMember[];
    directors: { name: string; job: string }[];
    trailerUrl: string | null;
    videos: any[];
    /** Pósters en el idioma del perfil o sin idioma, `file_path` como URL original (sin recortar). */
    posters: PosterImage[];
    /** B4a: fondos (backdrops) con el mismo filtro de idioma, ≤ 20, URL original. */
    backdrops: PosterImage[];
    logo: string | null;
    additionalInfo: Record<string, any>;
    externalIds: any;
    reviews: { results: any[] };
    keywords: { id: number; name: string }[];
    /** B3: estrenos en el país del perfil (cines, digital…), el primero de cada tipo, por fecha. */
    regionReleases: RegionRelease[];
}

/** Tipos de `release_dates` de TMDB. */
export type ReleaseType = 1 | 2 | 3 | 4 | 5 | 6;
export interface RegionRelease { type: ReleaseType; date: string; note: string | null }

/**
 * Estrenos de una película en un país: el primero de cada tipo (1 premiere, 2 cines limitado, 3 cines,
 * 4 digital, 5 físico, 6 TV), ordenados por fecha. `note` es lo que TMDB apunta (festival, «reestreno»…).
 */
export function releasesInRegion(releaseDates: any, region: string): RegionRelease[] {
    const country = (releaseDates?.results || []).find((r: any) => r.iso_3166_1 === region);
    const firstByType = new Map<number, RegionRelease>();
    for (const r of country?.release_dates || []) {
        const date = String(r.release_date || '').slice(0, 10);
        if (!date || ![1, 2, 3, 4, 5, 6].includes(r.type)) continue;
        const prev = firstByType.get(r.type);
        if (!prev || date < prev.date) firstByType.set(r.type, { type: r.type, date, note: r.note?.trim() || null });
    }
    return [...firstByType.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Todo lo público de la ficha de película con `append_to_response` (TMDB admite hasta 20 sub-recursos
 * y cada uno respeta sus propios parámetros de idioma). Antes eran ~19 llamadas sueltas, varias
 * repetidas (`/movie/{id}` ×3, `/credits` ×2, `/videos` ×2, `/images` ×2, `/keywords` ×2) y tres
 * `fetch` en crudo sin timeout. Cada campo devuelto tiene EXACTAMENTE la forma que daban las
 * funciones sueltas (`getMovieById`, `getMovieCast`, `getMovieDirectorsAndRoles`, `getMovieTrailer`,
 * `getMovieVideos`, `fetchAllMoviePosters`, `getTitleLogo`, `getMoviesAdditionalInfo`, `getReviews`),
 * así que la ficha y `/api/movie/[id]` no cambian. Las reseñas inglesas van aparte: dentro del
 * append heredarían el idioma del perfil. Las imágenes también van aparte y SIN idioma: con
 * `include_image_language` TMDB esconde algunos pósters «sin idioma» (Interstellar: 17 → 10), así
 * que se piden como antes y se filtran aquí. Dos llamadas en paralelo en vez de ~19.
 * El equipo llega en otro orden que con `/credits` suelto (mismas personas): se deja el de TMDB.
 * Devuelve `null` si la película no existe o TMDB falla.
 */
export async function getMovieBundle(movieId: string | number): Promise<MovieBundle | null> {
    const own = getCurrentLanguage().slice(0, 2);
    let data: any;
    let enReviews: { results?: any[] };
    let images: { posters?: TMDBPosterImage[]; backdrops?: TMDBPosterImage[]; logos?: any[] };
    try {
        [data, enReviews, images] = await Promise.all([
            tmdbFetch<any>(`/movie/${movieId}`, {
                append_to_response: 'credits,videos,keywords,release_dates,external_ids,translations,reviews,watch/providers',
                include_video_language: videoLanguages(),
            }),
            own === 'en'
                ? Promise.resolve({ results: [] })
                : tmdbFetch<{ results: any[] }>(`/movie/${movieId}/reviews`, { language: 'en-US' }).catch(() => ({ results: [] })),
            tmdbFetch<any>(`/movie/${movieId}/images`, { language: '' }).catch(() => ({})),
        ]);
    } catch (error) {
        console.error(`❌ Error al obtener la ficha de la película ${movieId}:`, error);
        return null;
    }
    if (!data?.id) return null;
    // Contenido para adultos de TMDB: como si no existiera (404 en la ficha, nada en la vista rápida ni en la API).
    // La búsqueda y el catálogo ya los excluían (`include_adult: false`); por la dirección directa se veían (2026-12).
    if (data.adult === true) return null;

    const { credits, videos, keywords, release_dates, external_ids, translations, reviews, ...detail } = data;
    const providers = data['watch/providers']?.results;
    delete (detail as any)['watch/providers'];

    const item = {
        ...detail,
        hasSpanishTranslation: hasSpanishVersion(translations?.translations, release_dates?.results),
        providers: mapAndDeduplicateProviders(providers?.[getCurrentRegion()] || providers?.ES || {}),
        providersByCountry: buildProvidersByCountry(providers),
        providerLinksByCountry: buildProviderLinksByCountry(providers),
    };
    const videoList = ownLanguageFirst(videos?.results || []);
    const trailerKey = pickBestTrailerKey(videoList);
    const keywordList = (keywords?.keywords || []).map((k: any) => ({ id: k.id, name: k.name }));

    return {
        item,
        cast: (credits?.cast || []).map((actor: any) => ({
            id: actor.id,
            name: actor.name,
            character: actor.character || "",
            profile_path: actor.profile_path || null,
        })),
        directors: crewByRoles(credits?.crew, MOVIE_CREW_ROLES),
        trailerUrl: trailerKey ? `https://www.youtube.com/watch?v=${trailerKey}` : null,
        videos: videoList,
        posters: (images.posters || [])
            .filter((poster) => poster.iso_639_1 === own || poster.iso_639_1 === null)
            .map((poster) => ({ ...poster, file_path: originalUrl(poster.file_path) })),
        backdrops: (images.backdrops || [])
            .filter((b) => b.iso_639_1 === own || b.iso_639_1 === null)
            .slice(0, 20)
            .map((b) => ({ ...b, file_path: originalUrl(b.file_path) })),
        logo: pickTitleLogo(images?.logos),
        additionalInfo: buildAdditionalInfo('movie', { ...detail, release_dates }, keywords?.keywords),
        externalIds: external_ids || {},
        reviews: mergeReviews(reviews?.results, enReviews.results),
        keywords: keywordList,
        regionReleases: releasesInRegion(release_dates, getCurrentRegion()),
    };
}

// --- Recomendaciones ---

function mapMovieDetail(data: any): Movie {
    return {
        adult: data.adult,
        backdrop_path: backdropUrl(data.backdrop_path, 'w500'),
        // La lista trae `genre_ids`; el detalle, `genres` (antes los similares salían sin géneros).
        genre_ids: data.genre_ids ?? data.genres?.map((g: any) => g.id) ?? [],
        id: data.id,
        original_language: data.original_language,
        overview: data.overview,
        popularity: data.popularity,
        poster_path: posterUrl(data.poster_path),
        title: data.title,
        vote_average: data.vote_average,
        vote_count: data.vote_count,
        original_title: data.original_title,
        release_date: data.release_date,
        video: data.video,
    };
}

/**
 * Recomendaciones de la ficha. `collectionPartIds`: ids de las películas de su saga (la promesa de
 * `getMovieCollectionInfo` que la ficha ya lanza), para no recomendar la propia saga. Antes se pedía
 * otra vez `/movie/{id}` y el detalle de 20 recomendaciones para saberlo (C3).
 */
export async function getMovieRecommendationsOrSimilar(
    movieId: number,
    collectionPartIds?: Promise<number[] | null | undefined> | null,
): Promise<{
    success: boolean;
    recommendations: Movie[];
    type: 'recommendations' | 'similar' | 'combined';
    error?: string;
}> {
    try {
        const excludeIds = collectionPartIds
            ? collectionPartIds.then((ids) => new Set(ids ?? [])).catch(() => new Set<number>())
            : null;
        return await sharedGetRecommendationsOrSimilar<Movie>('movie', movieId, mapMovieDetail, excludeIds);
    } catch (error) {
        console.error('Error al obtener recomendaciones:', error);
        return {
            success: false,
            recommendations: [],
            type: 'recommendations',
            error: error instanceof Error ? error.message : 'Error desconocido',
        };
    }
}
