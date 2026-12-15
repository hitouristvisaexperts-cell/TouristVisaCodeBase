import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const DIST_SITEMAP = path.join(ROOT, 'dist', 'sitemap.xml')
const PUBLIC_SITEMAP = path.join(ROOT, 'public', 'sitemap.xml')
const SITE_ORIGIN = 'https://touristvisaexperts.com'

function slugifyTitle(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'article'
}

function readApiUrlFromEnv() {
  for (const name of ['.env.production', '.env']) {
    const p = path.join(ROOT, name)
    if (!fs.existsSync(p)) continue
    const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/)
    for (const line of lines) {
      const m = line.match(/^\s*VITE_API_URL\s*=\s*(.+)\s*$/)
      if (m && m[1] && !m[1].startsWith('#')) {
        return m[1].trim().replace(/^['"]|['"]$/g, '')
      }
    }
  }
  return ''
}

async function main() {
  if (!fs.existsSync(DIST_SITEMAP)) return
  let xml = fs.readFileSync(DIST_SITEMAP, 'utf8')

  const apiUrl = process.env.VITE_API_URL || readApiUrlFromEnv()
  if (!apiUrl || !/^https?:\/\//i.test(apiUrl)) {
    return
  }

  try {
    const res = await fetch(`${apiUrl.replace(/\/$/, '')}/articles`, {
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return
    const json = await res.json()
    const articles = Array.isArray(json?.data) ? json.data : []
    if (articles.length === 0) return

    const used = new Set()
    const entries = []
    for (const a of articles) {
      if (a.isPublished === false) continue
      const base = a.slug ? slugifyTitle(a.slug) : slugifyTitle(a.title)
      let slug = base
      let n = 2
      while (used.has(slug)) slug = `${base}-${n++}`
      used.add(slug)

      const loc = `${SITE_ORIGIN}/blog/${slug}`
      if (xml.includes(`<loc>${loc}</loc>`)) continue

      const rawDate = a.updatedAt || a.createdAt
      const isoDate = rawDate && !Number.isNaN(Date.parse(rawDate))
        ? new Date(rawDate).toISOString().slice(0, 10)
        : null
      const lastmodTag = isoDate ? `<lastmod>${isoDate}</lastmod>` : ''
      entries.push(`  <url><loc>${loc}</loc>${lastmodTag}<changefreq>monthly</changefreq><priority>0.7</priority></url>`)
    }

    if (entries.length > 0) {
      xml = xml.replace('</urlset>', `${entries.join('\n')}\n</urlset>`)
      fs.writeFileSync(DIST_SITEMAP, xml, 'utf8')
      if (fs.existsSync(PUBLIC_SITEMAP)) {
        fs.writeFileSync(PUBLIC_SITEMAP, xml, 'utf8')
      }
      console.log(`sitemap.xml updated with ${entries.length} published blog article URL(s).`)
    }
  } catch {
    // Offline or API unreachable during build — keep existing static sitemap.xml intact
  }
}

main()
