// Runs after the build. Writes the page's real HTML and its structured data
// into dist/index.html, so search engines and link previews can read it
// without running JavaScript.
import { readFile, rm, writeFile } from 'node:fs/promises'

import { reviews } from '../src/content.js'
import { DUMMY_NUMBER, WHATSAPP_NUMBER } from '../src/tasarla/options.js'

// Orders must not go to a made-up number on the live site, and made-up reviews
// must not be shown there.
const unfinished = [
  WHATSAPP_NUMBER === DUMMY_NUMBER && 'Set WHATSAPP_NUMBER in src/tasarla/options.js.',
  reviews.some(r => r.sample) && 'Replace the sample reviews in src/content.js with real ones, or remove them.',
].filter(Boolean)
if (unfinished.length) {
  await rm(new URL('../dist/', import.meta.url), { recursive: true, force: true })
  throw new Error(`Not ready to publish. ${unfinished.join(' ')}`)
}

const ssrDir = new URL('../dist-ssr/', import.meta.url)
const page = new URL('../dist/index.html', import.meta.url)
const { render, site, faqs } = await import(new URL('entry-server.js', ssrDir))

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${site.url}#organization`,
      name: site.name,
      url: site.url,
      logo: `${site.url}apple-touch-icon.png`,
    },
    {
      '@type': 'WebSite',
      '@id': `${site.url}#website`,
      name: site.name,
      url: site.url,
      description: site.description,
      inLanguage: 'tr',
      publisher: { '@id': `${site.url}#organization` },
    },
    {
      '@type': 'FAQPage',
      inLanguage: 'tr',
      mainEntity: faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ],
}

const replacements = [
  ['<div id="root"></div>', `<div id="root">${render()}</div>`],
  ['</head>', `<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>\n  </head>`],
]

let html = await readFile(page, 'utf8')
for (const [marker, value] of replacements) {
  if (!html.includes(marker)) throw new Error(`Prerender: "${marker}" not found in dist/index.html`)
  html = html.replace(marker, () => value)
}
html = html.replaceAll('%DESCRIPTION%', site.description)
await writeFile(page, html)
await rm(ssrDir, { recursive: true })
console.log(`Prerendered dist/index.html (${(html.length / 1024).toFixed(1)} kB)`)
