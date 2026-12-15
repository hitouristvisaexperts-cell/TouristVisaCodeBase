export interface SlugArticleLike {
  _id?: string
  slug?: string
  title: string
}

/**
 * Converts an article title into a clean, lowercase, hyphenated URL slug.
 */
export function slugifyTitle(title: string): string {
  return String(title || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'article'
}

/**
 * Assigns deterministic, unique slugs across a list of articles so duplicate
 * titles receive stable suffixes (-2, -3, ...).
 */
export function buildSlugMap<T extends SlugArticleLike>(articles: T[]) {
  const used = new Set<string>()
  const byId = new Map<string, string>()
  const bySlug = new Map<string, T>()

  for (let i = 0; i < articles.length; i++) {
    const a = articles[i]
    const base = a.slug ? slugifyTitle(a.slug) : slugifyTitle(a.title)
    let candidate = base
    let n = 2
    while (used.has(candidate)) {
      candidate = `${base}-${n++}`
    }
    used.add(candidate)
    if (a._id) byId.set(a._id, candidate)
    bySlug.set(candidate, a)
  }

  return {
    getSlug: (article: T) => (article._id && byId.get(article._id)) || (article.slug ? slugifyTitle(article.slug) : slugifyTitle(article.title)),
    findBySlug: (slug: string) => bySlug.get(slug.toLowerCase()) || null,
  }
}

export function getArticleSlug<T extends SlugArticleLike>(article: T, allArticles?: T[]): string {
  if (allArticles && allArticles.length > 0) {
    return buildSlugMap(allArticles).getSlug(article)
  }
  return article.slug ? slugifyTitle(article.slug) : slugifyTitle(article.title)
}

export function findArticleBySlug<T extends SlugArticleLike>(articles: T[], slug: string): T | null {
  return buildSlugMap(articles).findBySlug(slug)
}
