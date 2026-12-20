import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The built page already contains the HTML (scripts/prerender.mjs);
// the dev server starts with an empty root.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
