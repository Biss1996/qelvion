import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App.jsx';
import { RouterProvider } from './lib/router.jsx';
import { captureAttribution } from './lib/attribution.js';
import { initTracking } from './lib/tracking.js';

captureAttribution();
initTracking();

createRoot(document.getElementById('root')).render(
  <RouterProvider>
    <App />
  </RouterProvider>,
);
