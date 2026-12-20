import { renderToString } from 'react-dom/server'
import App from './App.jsx'

export { site, faqs } from './content.js'
export const render = () => renderToString(<App />)
