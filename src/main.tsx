import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
// Self-hosted fonts (same weights the Google Fonts link loaded): Inter 700, Instrument Serif regular + italic.
import '@fontsource/inter/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles/global.css';
import Boot from './pages/Boot';
import DesktopRoute from './pages/DesktopRoute';
import { loadCaseStudy } from './routes';
import { startMagnetic } from './lib/magnetic';
import { startInViewVideos } from './lib/inViewVideos';

const CaseStudy = lazy(loadCaseStudy);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Boot />} />
        <Route path="/desktop" element={<DesktopRoute />} />
        <Route path="/work/:slug" element={<Suspense fallback={<div style={{ minHeight: '100vh', background: '#F4F4F8' }} />}><CaseStudy /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);

// Buttons lean toward a nearby mouse cursor on every page (lib/magnetic.ts).
startMagnetic();
// Page videos play (and download) only while on screen (lib/inViewVideos.ts).
startInViewVideos();
