/**
 * main.tsx --> Punto de entrada a la aplicación, renderiza <App> y configura la PWA
 * 
 * Pablo Gil Martín - TrainStats
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import { registerSW } from 'virtual:pwa-register';

const setupPwa = () => {
  const updateSW = registerSW({
    onNeedRefresh() {
      if (confirm('Hay una nueva versión disponible. ¿Quieres recargar la página?')) {
        updateSW(true);
      }
    },
    onOfflineReady() {
      console.log('La aplicación está lista para usarse sin conexión.');
    },
  });
};

const renderApp = () => {
  const rootElement = document.getElementById('root');
  
  if (!rootElement) {
    throw new Error("No se pudo encontrar el elemento con id 'root' en el DOM.");
  }
  
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
};

renderApp();
setupPwa();