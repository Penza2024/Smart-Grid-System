import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { SensorsProvider } from './context/SensorsContext';
import 'leaflet/dist/leaflet.css';
import './styles.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root container not found');
}

createRoot(container).render(
  <React.StrictMode>
    <SensorsProvider>
      <App />
    </SensorsProvider>
  </React.StrictMode>
);

