import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '../index.css'
import './tasarla.css'
import Designer from './Designer.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Designer />
  </StrictMode>,
)
