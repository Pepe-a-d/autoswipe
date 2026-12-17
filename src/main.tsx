import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { carSource, type CarSource } from './data/source';
import './styles.css';

/**
 * Solo al programar (npm run dev): ?estado=cargando o ?estado=error
 * enseñan esas pantallas para revisarlas. En la app publicada no existe.
 */
function devSource(): CarSource {
  if (!import.meta.env.DEV) return carSource;
  const estado = new URLSearchParams(location.search).get('estado');
  if (estado === 'cargando') return { ...carSource, loadCars: () => new Promise(() => {}) };
  if (estado === 'error') return { ...carSource, loadCars: () => Promise.reject(new Error('prueba')) };
  return carSource;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App source={devSource()} />
  </StrictMode>,
);

// Modo app instalable: guarda la app en el móvil para que abra rápido y sin conexión
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
