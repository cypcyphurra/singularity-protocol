import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import App from '../App';
import { musicEngine } from '../utils/musicEngine';
import { isNativeApp } from '../utils/nativeBridge';
import { EndpointPulseLanding } from './EndpointPulseLanding';

const InvasionApp = lazy(() => import('../invasion/InvasionApp'));

type RouteView = 'landing' | 'singularity' | 'invasion';
export type AppRoutePath = '/' | '/singularity' | '/invasion';

function resolveRouteFromLocation(): RouteView {
  if (isNativeApp()) return 'singularity';
  if (typeof window === 'undefined') return 'landing';

  const rawPath = window.location.pathname.toLowerCase();
  const normalized = rawPath.replace(/\/+$/, '') || '/';

  // Normalize trailing slashes so relative ./assets/ & ./icons/ always resolve cleanly
  if (rawPath === '/singularity/' || rawPath === '/play/' || rawPath === '/play') {
    window.history.replaceState({}, '', '/singularity');
    return 'singularity';
  }
  if (rawPath === '/invasion/') {
    window.history.replaceState({}, '', '/invasion');
    return 'invasion';
  }

  if (normalized === '/singularity') return 'singularity';
  if (normalized === '/invasion') return 'invasion';

  return 'landing';
}

export function navigateToRoute(path: AppRoutePath): void {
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
        route === 'singularity'
          ? 'Singularity Protocol — EndpointPulse'
          : route === 'invasion'
            ? 'Singularity Protocol - Invasion — EndpointPulse'
            : 'EndpointPulse — Projects & Interactive Web Labs';
    }
    if (route === 'landing') {
      musicEngine.setBackgroundPaused(true);
      if (typeof document !== 'undefined') {
        document.documentElement.classList.remove('phase-2-theme');
      }
    } else {
      musicEngine.setBackgroundPaused(false);
    }
  }, [route]);

  const handleLaunchSingularity = useCallback(() => {
    navigateToRoute('/singularity');
  }, []);

  const handleLaunchInvasion = useCallback(() => {
    navigateToRoute('/invasion');
  }, []);

  if (route === 'singularity') {
    return <App />;
  }

  if (route === 'invasion') {
    return (
      <Suspense
        fallback={
          <div className="h-full w-full flex items-center justify-center bg-[#02060b] text-cyan-300 font-mono text-xs uppercase tracking-widest">
            &gt; LOADING SINGULARITY PROTOCOL - INVASION…
          </div>
        }
      >
        <InvasionApp />
      </Suspense>
    );
  }

  return (
    <EndpointPulseLanding
      onLaunchSingularity={handleLaunchSingularity}
      onLaunchInvasion={handleLaunchInvasion}
    />
  );
};
