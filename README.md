# NFC Sculpture website

Turkish showcase site for NFC Sculpture. React + Vite, hosted on GitHub Pages.

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Local site with live reload |
| `npm run build` | Build to `dist/` and write the page's HTML into it for search engines |
| `npm run preview` | Serve the built site locally |
| `npm run lint` | Check the code |
| `npm run deploy` | Build and publish to nfcsculpture.com |

- Text, designs and FAQ: `src/content.js`
- Product photos: put them in `public/urunler/` and set `photo` on the design in `src/content.js`
- Page title and link-preview tags: `index.html`
- Customers' files (3D models, logos): `src/upload-config.js`, setup in `apps-script/README.md`
- Structured data: `scripts/prerender.mjs`
