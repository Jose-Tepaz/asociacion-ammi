// La portada del sitio (alianzaammi.org/) es la página con alguno de estos slugs.
// "inicio" es el que se usa en el admin; "home" queda por compatibilidad con la plantilla.
export const SLUGS_PORTADA = ['inicio', 'home']

export const esPortada = (slug?: string | null): boolean =>
  Boolean(slug) && SLUGS_PORTADA.includes(slug as string)

// Dirección pública de una página: la portada vive en "/", las demás en "/slug"
export const rutaDePagina = (slug?: string | null): string =>
  esPortada(slug) ? '/' : `/${slug}`
