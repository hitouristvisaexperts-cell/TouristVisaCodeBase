export const ADMIN_LOGIN_PATH = '/tve-console-7x9k'

/**
 * Encodes a route payload into a URL-safe base64 token for opaque query parameters.
 */
export function encodeRouteToken(payload: Record<string, unknown>): string {
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let bin = ''
  bytes.forEach((b) => { bin += String.fromCharCode(b) })
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/**
 * Appends opaque `data` and `ref` query parameters to a route path.
 */
export function buildEncodedRoute(path: string, extra?: Record<string, unknown>): string {
  if (path === '/' || path.includes('stripe_session')) return path
  const [pathname, rawSearch] = path.split('?')
  const params = new URLSearchParams(rawSearch || '')
  if (params.has('data')) return path
  const ref = Math.random().toString(36).slice(2, 10)
  const token = encodeRouteToken({ p: pathname, q: rawSearch || undefined, ...extra, r: ref })
  params.set('data', token)
  params.set('ref', ref)
  return `${pathname}?${params.toString()}`
}
