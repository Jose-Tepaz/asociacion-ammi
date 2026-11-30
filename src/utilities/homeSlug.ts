/**
 * La portada del sitio es la página cuyo slug es «inicio» (o «home», como venía en la plantilla).
 * Así, si en el admin se cambia el slug entre esos dos, el sitio sigue mostrando la portada en «/».
 */
export const HOME_SLUGS = ['inicio', 'home'] as const

export const isHomeSlug = (slug?: string | null): boolean =>
  Boolean(slug) && (HOME_SLUGS as readonly string[]).includes(slug as string)

/** Dirección de una página: la portada va en «/», las demás en «/slug». */
export const pagePath = (slug?: string | null): string => (isHomeSlug(slug) ? '/' : `/${slug || ''}`)
