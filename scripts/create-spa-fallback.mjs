import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const distUrl = new URL('dist/', root)
const index = fileURLToPath(new URL('index.html', distUrl))

// Any unknown address: GitHub Pages serves 404.html (status 404), the app's router takes it from there.
await copyFile(index, fileURLToPath(new URL('404.html', distUrl)))

/**
 * P12: every known page also gets its own index.html, so opening or refreshing it directly is a plain 200 (no 404
 * in the console, and search engines see a real page). Ids and slugs are read from the data files, so a new level or
 * side quest is picked up on the next build. Pages answers /games/rta with a redirect to /games/rta/; the router drops
 * the trailing slash again.
 */
const cases = await readFile(new URL('src/data/v3/caseStudies.ts', root), 'utf8')
const quests = await readFile(new URL('src/data/v3/sideQuests.ts', root), 'utf8')
const levels = [...cases.matchAll(/^ {4}id: '([a-z0-9-]+)',[\s\S]*?(?:^ {4}slug: '([a-z0-9-]+)',|(?=^ {4}id: ')|$(?![\s\S]))/gm)].map((m) => m[2] ?? m[1])
const questIds = [...quests.matchAll(/^ {4}id: '([a-z0-9-]+)',/gm)].map((m) => m[1])
const pages = [
  ...levels.map((s) => `games/${s}`),
  'games/magnetwin/world',
  'side-quests',
  ...questIds.map((q) => `side-quests/${q}`),
  'co-op',
  // The old site's addresses: the router sends them on into the lobby.
  'resume', 'contact', 'game-projects', 'other-projects'
]
for (const page of pages) {
  const dir = new URL(`${page}/`, distUrl)
  await mkdir(dir, { recursive: true })
  await copyFile(index, fileURLToPath(new URL('index.html', dir)))
}

console.log(`Created dist/404.html and ${pages.length} page entries: ${pages.join(', ')}`)
