// Runs after the build. Writes the page's real HTML and its structured data
// into dist/index.html, so search engines and link previews can read it
// without running JavaScript.
import { readFile, rm, writeFile } from 'node:fs/promises'

import { reviews } from '../src/content.js'
import { CONTROLLER, UPLOAD_URL } from '../src/upload-config.js'

// A review is labelled as a sample, was told to us by the customer, or links to the real one.
const unlabelled = reviews.filter(r => !r.sample && !r.toldUs && !r.url)
if (unlabelled.length) {
  await rm(new URL('../dist/', import.meta.url), { recursive: true, force: true })
  throw new Error(`Not ready to publish. In src/content.js, give these reviews a url, toldUs: true if the customer said it to us, or sample: true if they are made up: ${unlabelled.map(r => r.name).join(', ')}`)
}

// Customers' files may only be taken with a notice that says who takes them (KVKK).
if (UPLOAD_URL && !(CONTROLLER.name && CONTROLLER.address)) {
  await rm(new URL('../dist/', import.meta.url), { recursive: true, force: true })
  throw new Error('Not ready to publish. UPLOAD_URL is set in src/upload-config.js, so CONTROLLER needs a name and an address too.')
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

// The notice about uploaded files is only true, and only published, when uploads are on.
const notice = new URL('../dist/gizlilik/', import.meta.url)
if (UPLOAD_URL) {
  const file = new URL('index.html', notice)
  const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  await writeFile(file, (await readFile(file, 'utf8'))
    .replaceAll('%CONTROLLER_NAME%', () => escape(CONTROLLER.name))
    .replaceAll('%CONTROLLER_ADDRESS%', () => escape(CONTROLLER.address)))
} else await rm(notice, { recursive: true })
console.log(`Prerendered dist/index.html (${(html.length / 1024).toFixed(1)} kB)`)
