import { useEffect } from 'react'
import type { SeoMeta } from '../lib/seoMetadata'

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attr}="${key}"]`
  const matches = document.querySelectorAll(selector)
  for (let i = 1; i < matches.length; i++) {
    matches[i].remove()
  }
  let el = matches[0] as HTMLMetaElement | undefined
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function removeMeta(attr: 'name' | 'property', key: string) {
  document.querySelectorAll(`meta[${attr}="${key}"]`).forEach((el) => el.remove())
}

function upsertCanonical(href: string) {
  const matches = document.querySelectorAll('link[rel="canonical"]')
  for (let i = 1; i < matches.length; i++) {
    matches[i].remove()
  }
  let el = matches[0] as HTMLLinkElement | undefined
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function removeCanonical() {
  document.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove())
}

function upsertJsonLd(data?: Record<string, unknown> | null) {
  const existing = document.getElementById('seo-jsonld')
  if (!data) {
    if (existing) existing.remove()
    return
  }
  const el = existing || document.createElement('script')
  el.id = 'seo-jsonld'
  el.setAttribute('type', 'application/ld+json')
  el.textContent = JSON.stringify(data)
  if (!existing) document.head.appendChild(el)
}

/**
 * Centralized SEO head manager that keeps document title, meta description,
 * canonical URL, Open Graph tags, Twitter tags, JSON-LD structured data, and
 * 404 robots directive in sync per route.
 */
export function SeoHead({ title, description, url, canonicalUrl, ogType, ogImage, jsonLd, noindex }: SeoMeta) {
  useEffect(() => {
    document.title = title

    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:type', ogType || 'website')
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    if (canonicalUrl) {
      upsertMeta('property', 'og:url', canonicalUrl)
      upsertCanonical(canonicalUrl)
    } else {
      if (url) upsertMeta('property', 'og:url', url)
      removeCanonical()
    }
    if (ogImage) upsertMeta('property', 'og:image', ogImage)

    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)

    upsertJsonLd(jsonLd)

    if (noindex) {
      upsertMeta('name', 'robots', 'noindex, follow')
    } else {
      removeMeta('name', 'robots')
    }
  }, [title, description, url, canonicalUrl, ogType, ogImage, jsonLd, noindex])

  return null
}
