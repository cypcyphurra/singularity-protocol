import React, { useCallback, useEffect, useState } from 'react';
import App from '../App';
import { musicEngine } from '../utils/musicEngine';
import { isNativeApp } from '../utils/nativeBridge';
import { EndpointPulseLanding } from './EndpointPulseLanding';

type RouteView = 'landing' | 'game';

function resolveRouteFromLocation(): RouteView {
  if (isNativeApp()) return 'game';
  if (typeof window === 'undefined') return 'landing';

  const rawPath = window.location.pathname.toLowerCase();
  const normalized = rawPath.replace(/\/+$/, '') || '/';

  // Normalize trailing slash on /singularity/ so relative ./assets/ & ./icons/ always resolve
  if (rawPath === '/singularity/' || rawPath === '/play/' || rawPath === '/play') {
    window.history.replaceState({}, '', '/singularity');
    return 'game';
  }

  if (normalized === '/singularity') {
    return 'game';
  }

  return 'landing';
}

export function navigateToRoute(path: '/' | '/singularity'): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
  }
  window.dispatchEvent(new CustomEvent('ep:navigate', { detail: { path } }));
}

export const RootRouter: React.FC = () => {
  const [route, setRoute] = useState<RouteView>(() =>
    resolveRouteFromLocation(),
  );

  useEffect(() => {
    const sync = () => {
      setRoute(resolveRouteFromLocation());
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('ep:navigate', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('ep:navigate', sync);
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title =
        route === 'game'
          ? 'SINGULARITY PROTOCOL — EndpointPulse'
          : 'EndpointPulse — Projects & Interactive Web Labs';
    }
    if (route !== 'game') {
      // Fade out game synth music cleanly if user returns to the EndpointPulse landing page
      musicEngine.setBackgroundPaused(true);
      if (typeof document !== 'undefined') {
        document.documentElement.classList.remove('phase-2-theme');
      }
    } else {
      musicEngine.setBackgroundPaused(false);
    }
  }, [route]);

  const handleLaunchGame = useCallback(() => {
    navigateToRoute('/singularity');
  }, []);

  if (route === 'game') {
    return <App />;
  }

  return <EndpointPulseLanding onLaunchGame={handleLaunchGame} />;
};
