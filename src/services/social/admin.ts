/**
 * Administración mínima (plan de mensajes: reportes). No hay rol de administrador en la base: la
 * lista de uids va en la variable de entorno `ADMIN_UIDS` (separados por comas), en `.env` en local
 * y como secreto de Cloudflare en producción. Sin ella, nadie es admin.
 */
export function isAdmin(uid: string | null | undefined): boolean {
    if (!uid) return false;
    const raw = process.env.ADMIN_UIDS || import.meta.env.ADMIN_UIDS || '';
    return raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).includes(uid.toLowerCase());
}
