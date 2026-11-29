import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { applyTheme } from './utils/applyTheme.js';
import App from './App.jsx';
import './styles/index.css';

applyTheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
