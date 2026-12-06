// Internal link check on the static export: every internal href must resolve to a page, and every page must be linked from another.
// Usage: PAGES=1 npm run build && node scripts/links.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'out'
const BASE = '/auverta2.0'
const pages = []
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p)
    else if (f === 'index.html') pages.push(p)
  }
}
walk(OUT)

const toRoute = (file) => '/' + file.slice(OUT.length + 1).replace(/\\/g, '/').replace(/index\.html$/, '')
const routeExists = (route) => {
  const clean = route.split(/[?#]/)[0]
  const rel = clean.replace(/^\//, '')
  return existsSync(join(OUT, rel, 'index.html')) || (rel && existsSync(join(OUT, rel)))
}

const broken = []
const inbound = new Map(pages.map((p) => [toRoute(p), 0]))
for (const file of pages) {
  const from = toRoute(file)
  const html = readFileSync(file, 'utf8')
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (!href.startsWith(BASE + '/') && href !== BASE) continue
    let route = href.slice(BASE.length) || '/'
    if (route.startsWith('/_next/')) continue
    const path = route.split(/[?#]/)[0] || '/'
    if (!routeExists(path)) broken.push(`${from} -> ${href}`)
    const key = path.endsWith('/') ? path : path + '/'
    if (key !== from && inbound.has(key)) inbound.set(key, inbound.get(key) + 1)
  }
}

const orphans = [...inbound].filter(([r, n]) => n === 0 && r !== '/' && !r.startsWith('/_not-found') && !r.startsWith('/404')).map(([r]) => r)
console.log(`${pages.length} pages checked`)
console.log(`broken: ${broken.length}`)
broken.forEach((b) => console.log('  ' + b))
console.log(`orphans: ${orphans.length}`)
orphans.forEach((o) => console.log('  ' + o))
process.exitCode = broken.length ? 1 : 0
