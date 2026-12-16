import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { GamePhase } from '../types/game';

export type HapticPattern =
  | 'light'
  | 'medium'
  | 'heavy'
  | 'success'
  | 'warning'
  | 'phase2';

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getPlatformLabel(): string {
  try {
    return Capacitor.getPlatform();
  } catch {
    return 'web';
  }
}

/**
 * Haptisches Feedback: nutzt @capacitor/haptics auf iOS/Android
 * und fällt im Browser sauber auf navigator.vibrate bzw. No-Op zurück.
 */
export async function triggerHaptic(
  pattern: HapticPattern,
  enabled: boolean,
): Promise<void> {
  if (!enabled) return;

  if (isNativeApp()) {
    try {
      switch (pattern) {
        case 'light':
          await Haptics.impact({ style: ImpactStyle.Light });
          break;
        case 'medium':
          await Haptics.impact({ style: ImpactStyle.Medium });
          break;
        case 'heavy':
          await Haptics.impact({ style: ImpactStyle.Heavy });
          break;
        case 'success':
          await Haptics.notification({ type: NotificationType.Success });
          break;
        case 'warning':
          await Haptics.notification({ type: NotificationType.Warning });
          break;
        case 'phase2':
          await Haptics.notification({ type: NotificationType.Error });
          await Haptics.vibrate({ duration: 240 });
          break;
      }
      return;
    } catch {
      // Fallback below
    }
  }

  // Web-Fallback via Vibration API (Android Chrome / kompatible Browser)
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const activation = (
        navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }
      ).userActivation;
      if (activation && !activation.hasBeenActive) {
        return;
      }
      const durations: Record<HapticPattern, number | number[]> = {
        light: 12,
        medium: 24,
        heavy: 42,
        success: [18, 40, 22],
        warning: [35, 45, 35],
        phase2: [80, 60, 120, 60, 180],
      };
      navigator.vibrate(durations[pattern]);
    }
  } catch {
    // Graceful no-op on iOS Safari / Desktop
  }
}

/**
 * Aktualisiert die Statusbar-Farbe (nativ via @capacitor/status-bar + PWA theme-color Meta-Tag).
 * Phase 1: Dunkles Cyber-Cyan (#090d16), Phase 2: Bedrohliches Dunkelrot (#16070d).
 */
export async function syncPhaseStatusBar(phase: GamePhase): Promise<void> {
  const color = phase === 1 ? '#090d16' : '#16070d';

  if (typeof document !== 'undefined') {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', color);
    }
  }

  if (isNativeApp()) {
    try {
      await StatusBar.setStyle({ style: Style.Dark });
      if (getPlatformLabel() === 'android') {
        await StatusBar.setBackgroundColor({ color });
      }
    } catch {
      // Ignore if status bar plugin is unavailable
    }
  }
}

/**
 * Registriert den Android Hardware-Back-Button (für Modals, Upgrade-Drawer und Pause).
 * Gibt eine Cleanup-Funktion zurück.
 */
export function registerBackButtonHandler(onBack: () => void): () => void {
  if (!isNativeApp()) {
    return () => {};
  }

  let removed = false;
  let listenerHandle: { remove: () => Promise<void> } | null = null;

  App.addListener('backButton', () => {
    onBack();
  })
    .then((handle) => {
      if (removed) {
        void handle.remove();
      } else {
        listenerHandle = handle;
      }
    })
    .catch(() => {
      // No-op if plugin unavailable
    });

  return () => {
    removed = true;
    if (listenerHandle) {
      void listenerHandle.remove();
    }
  };
}

/**
 * Verbindet Web-Lifecycle (visibilitychange, pagehide) und nativen Capacitor-App-Status,
 * damit die Simulation im Hintergrund zuverlässig pausiert und speichert.
 */
export function registerAppLifecycleHandlers(
  onBackground: () => void,
  onForeground?: () => void,
): () => void {
  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      onBackground();
    } else if (document.visibilityState === 'visible') {
      onForeground?.();
    }
  };

  const handlePageHide = () => {
    onBackground();
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibility);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', handlePageHide);
  }

  let removed = false;
  let capHandle: { remove: () => Promise<void> } | null = null;

  if (isNativeApp()) {
    App.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) {
        onBackground();
      } else {
        onForeground?.();
      }
    })
      .then((handle) => {
        if (removed) {
          void handle.remove();
        } else {
          capHandle = handle;
        }
      })
      .catch(() => {});
  }

  return () => {
    removed = true;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibility);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('pagehide', handlePageHide);
    }
    if (capHandle) {
      void capHandle.remove();
    }
  };
}
