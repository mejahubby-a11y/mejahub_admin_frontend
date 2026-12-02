import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/manrope/cyrillic-400.css'
import '@fontsource/manrope/cyrillic-500.css'
import '@fontsource/manrope/cyrillic-600.css'
import '@fontsource/manrope/cyrillic-700.css'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/manrope/latin-700.css'
import '@fontsource/rubik/cyrillic-500.css'
import '@fontsource/rubik/cyrillic-600.css'
import '@fontsource/rubik/cyrillic-700.css'
import '@fontsource/rubik/latin-700.css'
import '@fontsource/press-start-2p/cyrillic-400.css'
import '@fontsource/press-start-2p/latin-400.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
