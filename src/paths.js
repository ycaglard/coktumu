import { categories, categoryPath, findSite, sitePath, sites } from './sites.js'

export const paths = ['/', ...categories.map(categoryPath), ...sites.map(sitePath)]
const canonical = new Set(paths)

// When moving a published URL, add its old path and final canonical destination.
export const retiredPaths = new Map()

export function validatePaths() {
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
  const categoryIds = new Set(categories.map((category) => category.id))
  if (categoryIds.size !== categories.length) throw new Error('Duplicate category ID')
  for (const entry of [...categories, ...sites]) {
    if (!slug.test(entry.slug || '')) throw new Error(`Invalid public slug for ${entry.name}`)
  }
  for (const site of sites) {
    if (!categoryIds.has(site.category)) throw new Error(`Unknown category for ${site.name}`)
  }
  if (canonical.size !== paths.length) throw new Error('Duplicate canonical path')
  for (const [from, to] of retiredPaths) {
    if (!/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(from) || canonical.has(from) || !canonical.has(to)) {
      throw new Error(`Invalid retired URL mapping for ${from}`)
    }
  }
}

export function redirectPath(decodedPath) {
  if (!decodedPath.startsWith('/')) return null
  const normalized = decodedPath.toLowerCase().replace(/\/+$/, '').replace(/\/index\.html$/, '') || '/'
  if (canonical.has(normalized)) return decodedPath === normalized ? null : normalized
  if (retiredPaths.has(normalized)) return retiredPaths.get(normalized)
  const slug = normalized.match(/^\/site\/([a-z0-9-]+)$/)?.[1]
  const site = slug && findSite(slug)
  return site ? sitePath(site) : null
}

export const isCanonicalPath = (path) => canonical.has(path)
