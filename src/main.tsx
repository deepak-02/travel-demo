import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './app/App';
import { site } from './app/content';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/tea.css';
import './styles/journeys.css';
import './styles/album.css';
import './styles/operators.css';

for (const [name, value] of Object.entries(site.theme)) {
  document.documentElement.style.setProperty(`--${name}`, value);
}

document.title = site.seo.title;
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
