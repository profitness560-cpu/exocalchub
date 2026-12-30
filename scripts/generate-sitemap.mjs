/**
 * Generate public/sitemap.xml from the calculator data.
 *
 * Run automatically before every build (package.json "prebuild"), so the
 * sitemap can never drift out of sync with the calculators that exist.
 * Run directly with: npm run sitemap
 *
 * The sitemap lists only valid, canonical, indexable URLs:
 *  - the home page
 *  - all 390 calculator pages
 *  - the 5 information pages
 * It deliberately excludes the 404 page and any URL with a query string.
 *
 * No <lastmod> is emitted: reliable per-page modification dates are not
 * available, and assigning the current build date to every URL would
 * misstate when pages actually changed. lastmod is optional in the
 * sitemap protocol, so omitting it is the accurate choice.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const SITE_URL = 'https://exocalchub.com'
const INFO_PAGES = ['about', 'privacy', 'terms', 'contact', 'disclaimer']

const calculatorsSource = readFileSync(
  join(root, 'src/data/calculators.ts'),
  'utf8',
)
// Most calculators declare their path literally; the 8 converters, the
// 35 Batch 5 construction, 31 Batch 6 business, 29 Batch 7 parenting, 26 Batch 8 travel, 25 Batch 9 automotive 21 Batch 10 retirement and 43 Batch 11 artificial intelligence
// calculators are built by helpers (conversion(), construction(),
// business(), parenting(), travel(), automotive(), retirement() and ai(), fin12(), health13() and batch14() and batch15()) which derive the path from the id.
const calculatorPaths = [
  ...new Set([
    ...[...calculatorsSource.matchAll(/path:\s*'(\/calculators\/[\w-]+)'/g)].map(
      (match) => match[1],
    ),
    ...[...calculatorsSource.matchAll(/conversion\('([\w-]+)',/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/construction\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/business\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/parenting\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/travel\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/automotive\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/retirement\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/ai\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/fin12\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/health13\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/batch14\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
    ...[...calculatorsSource.matchAll(/batch15\("([\w-]+)",/g)].map(
      (match) => `/calculators/${match[1]}`,
    ),
  ]),
].sort()

// Fail loudly instead of shipping a short sitemap if a calculator is missed.
if (calculatorPaths.length !== 390) {
  console.error(
    `Expected 390 calculator paths, found ${calculatorPaths.length}: ${calculatorPaths.join(', ')}`,
  )
  process.exit(1)
}

const entries = [
  { loc: '/', changefreq: 'daily', priority: '1.0' },
  ...calculatorPaths.map((path) => ({
    loc: path,
    changefreq: 'weekly',
    priority: '0.8',
  })),
  ...INFO_PAGES.map((page) => ({
    loc: `/${page}`,
    changefreq: 'monthly',
    priority: '0.5',
  })),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) =>
      `  <url><loc>${SITE_URL}${entry.loc}</loc><changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`,
  )
  .join('\n')}
</urlset>
`

writeFileSync(join(root, 'public/sitemap.xml'), xml)
console.log(
  `Wrote public/sitemap.xml with ${entries.length} URLs (${calculatorPaths.length} calculators, ${INFO_PAGES.length} info pages, home).`,
)
