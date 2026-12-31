import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

/* Escala del contenido en pantallas grandes: el diseño de PC mide 1440 × 820 */
const fit = () => {
  const z = Math.min(Math.max(Math.min(window.innerWidth / 1440, window.innerHeight / 820), 1), 1.5);
  document.documentElement.style.setProperty('--z', z.toFixed(3));
};
fit();
window.addEventListener('resize', fit);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
