import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { getEnvironmentConfig } from './core/config/env';
import { getFirebaseClients } from './core/firebase/client';
import './core/theme/typography.css';
import './core/theme/tokens.css';
import './core/theme/global.css';

getEnvironmentConfig();
getFirebaseClients();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
