import React, { useEffect, useState } from 'react';
import { LandingWebsitePage } from './pages/LandingWebsitePage';
import { MosaicKidPage } from './pages/MosaicKidPage';

function isLandingRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  // Any hash other than #device (e.g. #landing, #finds, #safety) belongs to the landing page.
  return path.startsWith('/landing') || (hash.length > 1 && hash !== '#device');
}

export function App() {
  const [landing, setLanding] = useState<boolean>(isLandingRoute);

  useEffect(() => {
    const sync = () => setLanding(isLandingRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  if (landing) {
    return <LandingWebsitePage />;
  }

  return <MosaicKidPage />;
}

export default App;
