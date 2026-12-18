import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BALANCE } from './config/balance';
import { UPGRADES } from './config/gameData';
import type { TutorialStepId } from './config/tutorialI18n';
import { BottomNav, type ActiveTab } from './components/BottomNav';
import { EasyTutorialOverlay } from './components/EasyTutorialOverlay';
import { EndGameModal } from './components/EndGameModal';
import { EventModal } from './components/EventModal';
import { HqSelectionScreen } from './components/HqSelectionScreen';
import {
  MenuModal,
  type BeforeInstallPromptEvent,
} from './components/MenuModal';
import { PerksPanel } from './components/PerksPanel';
import { PerkWheelModal } from './components/PerkWheelModal';
import { PhaseTransitionOverlay } from './components/PhaseTransitionOverlay';
import { ScoreboardModal } from './components/ScoreboardModal';
import { SpeedControls } from './components/SpeedControls';
import { StartScreen } from './components/StartScreen';
import { StatsPanel } from './components/StatsPanel';
import { TopHud } from './components/TopHud';
import { UpgradePanel } from './components/UpgradePanel';
import { WorldAlertPopup } from './components/WorldAlertPopup';
import { WorldMap } from './components/WorldMap';
import { WorldWirePanel } from './components/WorldWirePanel';
import {
  activateFundingPerk,
  buildRegionFacility,
  canPurchaseUpgrade,
  collectBubble,
  computeRates,
  confirmPhase2Transition,
  createInitialGameState,
  divestControlForKp,
  FUNDING_PERK_ORDER,
  getFundingPerkInfo,
  infiltrateRegion,
  launchRemoteStrike,
  PHASE2_PERK_ORDER,
  purchaseUpgrade,
  resolveStoryEvent,
  tickSimulation,
  triggerSystemAction,
  type PerkSpinData,
} from './engine/simulation';
import {
  detectInitialLocale,
  getTranslations,
  I18nProvider,
  persistLocale,
  syncDocumentLang,
} from './i18n';
import type {
  DifficultyId,
  FacilityType,
  FundingPerkId,
  GameSpeed,
  GameState,
  HqRegionId,
  LocaleCode,
  MetaProgress,
  RegionId,
  RivalId,
  SystemActionId,
  UpgradeCategory,
  WorldAlertItem,
} from './types/game';
import {
  registerAppLifecycleHandlers,
  registerBackButtonHandler,
  syncPhaseStatusBar,
  triggerHaptic,
} from './utils/nativeBridge';
import { musicEngine } from './utils/musicEngine';
import { soundEngine, type SoundCue } from './utils/soundEngine';
import {
  clearSavedGame,
  hasSavedGame,
  loadGameState,
  loadMetaProgress,
  loadMusicPreference,
  loadTutorialSkipped,
  recordVictoryProgress,
  saveGameState,
  saveMusicPreference,
  saveTutorialSkipped,
} from './utils/storage';

const UPGRADE_CATEGORIES: UpgradeCategory[] = [
  'intelligence',
  'sabotage',
  'stealth',
  'resources',
  'manipulation',
  'extinction',
];

function isUpgradeCategory(tab: ActiveTab): tab is UpgradeCategory {
  return (
    tab !== null &&
    tab !== 'perks' &&
    tab !== 'stats' &&
    tab !== 'menu' &&
    tab !== 'wire'
  );
}

export const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(
      {
        soundEnabled: true,
        musicEnabled: loadMusicPreference(),
        hapticsEnabled: true,
        locale: detectInitialLocale(),
      },
      'menu',
    ),
  );
  const [savedAvailable, setSavedAvailable] = useState<boolean>(() =>
    hasSavedGame(),
  );
  const [metaProgress, setMetaProgress] = useState<MetaProgress>(() =>
    loadMetaProgress(),
  );
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyId>('medium');
  const [justUnlockedHardcore, setJustUnlockedHardcore] =
    useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>(null);
  const [scoreboardOpen, setScoreboardOpen] = useState<boolean>(false);
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const [activeWorldAlerts, setActiveWorldAlerts] = useState<WorldAlertItem[]>([]);
  const [worldAlertHistory, setWorldAlertHistory] = useState<WorldAlertItem[]>([]);
  const [tutorialSkipped, setTutorialSkipped] = useState<boolean>(() =>
    loadTutorialSkipped(),
  );
  const [tutorialQueue, setTutorialQueue] = useState<{
    steps: TutorialStepId[];
    index: number;
  } | null>(null);
  const seenTutorialMilestonesRef = useRef<Set<string>>(new Set());
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [pendingSpin, setPendingSpin] = useState<{
    spin: PerkSpinData;
    nextState: GameState;
    message: string;
    soundCue: SoundCue;
    enteredPhase2?: boolean;
    raidBlocked?: boolean;
  } | null>(null);

  const pendingSpinRef = useRef(pendingSpin);
  pendingSpinRef.current = pendingSpin;

  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;

  const activeTabRef = useRef<ActiveTab>(activeTab);
  activeTabRef.current = activeTab;

  const scoreboardOpenRef = useRef<boolean>(scoreboardOpen);
  scoreboardOpenRef.current = scoreboardOpen;

  const selectedRegionRef = useRef<RegionId | null>(selectedRegionId);
  selectedRegionRef.current = selectedRegionId;

  const selectedDifficultyRef = useRef<DifficultyId>(selectedDifficulty);
  selectedDifficultyRef.current = selectedDifficulty;

  const isTutorialOpen =
    tutorialQueue !== null && tutorialQueue.steps.length > 0;
  const isTutorialOpenRef = useRef<boolean>(isTutorialOpen);
  isTutorialOpenRef.current = isTutorialOpen;

  // Auto-pause whenever ANY menu, panel, region card, modal, or tutorial covers the world map
  const isOverlayPaused =
    activeTab !== null ||
    selectedRegionId !== null ||
    scoreboardOpen ||
    pendingSpin !== null ||
    Boolean(gameState.activeEventId) ||
    gameState.status === 'phase_transition' ||
    isTutorialOpen;

  const overlayPausedRef = useRef<boolean>(isOverlayPaused);
  overlayPausedRef.current = isOverlayPaused;

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastText(null);
    }, 3200);
  }, []);

  const pushWorldAlerts = useCallback(
    (incoming: WorldAlertItem[], phase: 1 | 2, hapticsEnabled: boolean) => {
      if (incoming.length === 0) return;
      setActiveWorldAlerts((prev) => [...incoming, ...prev].slice(0, 2));
      setWorldAlertHistory((prev) => [...incoming, ...prev].slice(0, 35));
      const hasCritical = incoming.some(
        (a) => a.severity === 'critical' || a.category === 'collapse',
      );
      soundEngine.play(hasCritical ? 'news_critical' : 'news_alert', phase);
      void triggerHaptic(hasCritical ? 'heavy' : 'light', hapticsEnabled);
    },
    [],
  );

  const handleDismissWorldAlert = useCallback((id: string) => {
    setActiveWorldAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleClearWorldAlerts = useCallback(() => {
    setActiveWorldAlerts([]);
  }, []);

  const handleLocateAlertRegion = useCallback(
    (regionId: RegionId, alertId?: string) => {
      soundEngine.unlock();
      soundEngine.play('click', stateRef.current.phase);
      void triggerHaptic('light', stateRef.current.settings.hapticsEnabled);
      setActiveTab(null);
      setSelectedRegionId(regionId);
      if (alertId) {
        setActiveWorldAlerts((prev) => prev.filter((a) => a.id !== alertId));
      }
    },
    [],
  );

  const recordVictoryUnlock = useCallback(
    (difficulty: DifficultyId, locale: LocaleCode) => {
      const { meta, justUnlockedHardcore: unlocked } =
        recordVictoryProgress(difficulty);
      setMetaProgress(meta);
      setJustUnlockedHardcore(unlocked);
      if (unlocked) {
        const t = getTranslations(locale);
        showToast(t.difficulty.hardcoreJustUnlocked);
      }
    },
    [showToast],
  );

  // PWA standalone & iOS Safari detection
  const isStandalone = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const iosStandalone = Boolean(
      (window.navigator as Navigator & { standalone?: boolean }).standalone,
    );
    const mqStandalone = window.matchMedia?.('(display-mode: standalone)').matches;
    return iosStandalone || Boolean(mqStandalone);
  }, []);

  const isIosSafari = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    return isIos && isSafari;
  }, []);

  // Capture PWA beforeinstallprompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Keep sound engine, music engine, <html lang>, and native status bar in sync
  useEffect(() => {
    soundEngine.setEnabled(gameState.settings.soundEnabled);
  }, [gameState.settings.soundEnabled]);

  useEffect(() => {
    musicEngine.setEnabled(gameState.settings.musicEnabled);
  }, [gameState.settings.musicEnabled]);

  // Unlock procedural Web Audio background soundtrack on first user interaction
  useEffect(() => {
    const unlockAudio = () => {
      soundEngine.unlock();
      musicEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    syncDocumentLang(gameState.settings.locale);
  }, [gameState.settings.locale]);

  useEffect(() => {
    void syncPhaseStatusBar(gameState.phase);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle(
        'phase-2-theme',
        gameState.phase === 2,
      );
    }
  }, [gameState.phase]);

  // Delta-time main simulation loop (100ms simulation cadence via RAF accumulator)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let accumulator = 0;
    const STEP_INTERVAL_SEC = 0.1;

    const frame = (now: number) => {
      const rawDt = Math.max(0, (now - lastTs) / 1000);
      lastTs = now;
      accumulator += Math.min(rawDt, BALANCE.MAX_DELTA_SEC);

      if (accumulator >= STEP_INTERVAL_SEC) {
        const dt = accumulator;
        accumulator = 0;

        const prev = stateRef.current;
        if (
          prev.status !== 'menu' &&
          prev.status !== 'select_hq' &&
          !overlayPausedRef.current
        ) {
          const {
            state: next,
            signals,
            incidentToast,
            newAlerts,
          } = tickSimulation(prev, dt);
          if (next !== prev) {
            stateRef.current = next;
            setGameState(next);
          }

          if (newAlerts && newAlerts.length > 0) {
            pushWorldAlerts(newAlerts, next.phase, next.settings.hapticsEnabled);
          }

          const t = getTranslations(next.settings.locale);

          for (const sig of signals) {
            if (sig === 'phase2') {
              soundEngine.play('phase2', 2);
              void triggerHaptic('phase2', next.settings.hapticsEnabled);
              setActiveTab(null);
              setSelectedRegionId(null);
              saveGameState(next);
            } else if (sig === 'raid_blocked') {
              soundEngine.play('warning', 1);
              void triggerHaptic('heavy', next.settings.hapticsEnabled);
              showToast(t.toasts.raidBlocked);
            } else if (sig === 'system_incident') {
              soundEngine.play('warning', next.phase);
              void triggerHaptic('heavy', next.settings.hapticsEnabled);
              if (incidentToast) {
                showToast(incidentToast);
              }
            } else if (sig === 'event_triggered') {
              soundEngine.play('event', next.phase);
              void triggerHaptic('medium', next.settings.hapticsEnabled);
            } else if (sig === 'victory') {
              soundEngine.play('victory', 2);
              void triggerHaptic('success', next.settings.hapticsEnabled);
              recordVictoryUnlock(next.difficulty, next.settings.locale);
              clearSavedGame();
              setSavedAvailable(false);
            } else if (sig === 'defeat') {
              soundEngine.play('defeat', next.phase);
              void triggerHaptic('heavy', next.settings.hapticsEnabled);
              clearSavedGame();
              setSavedAvailable(false);
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [showToast, recordVictoryUnlock, pushWorldAlerts]);

  // Periodic Autosave in localStorage
  useEffect(() => {
    const id = window.setInterval(() => {
      const cur = stateRef.current;
      if (cur.status === 'playing' || cur.status === 'phase_transition') {
        saveGameState(cur);
        setSavedAvailable(true);
      }
    }, BALANCE.AUTOSAVE_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, []);

  // Auto-pause & reliable save when app/tab enters background
  useEffect(() => {
    const unregisterLifecycle = registerAppLifecycleHandlers(
      () => {
        musicEngine.setBackgroundPaused(true);
        const cur = stateRef.current;
        if (cur.status === 'playing' || cur.status === 'phase_transition') {
          const pausedState: GameState =
            cur.status === 'playing' && cur.speed !== 0
              ? { ...cur, speed: 0 }
              : cur;
          saveGameState(pausedState);
          setSavedAvailable(true);
          if (pausedState !== cur) {
            stateRef.current = pausedState;
            setGameState(pausedState);
          }
        }
      },
      () => {
        musicEngine.setBackgroundPaused(false);
      },
    );

    const unregisterBack = registerBackButtonHandler(() => {
      if (scoreboardOpenRef.current) {
        setScoreboardOpen(false);
        return;
      }
      if (isTutorialOpenRef.current) {
        setTutorialQueue(null);
        return;
      }
      if (activeTabRef.current !== null) {
        setActiveTab(null);
        return;
      }
      if (selectedRegionRef.current !== null) {
        setSelectedRegionId(null);
        return;
      }
      const cur = stateRef.current;
      if (cur.status === 'select_hq') {
        const backToMenu: GameState = { ...cur, status: 'menu' };
        stateRef.current = backToMenu;
        setGameState(backToMenu);
        return;
      }
      if (cur.status === 'playing' && !cur.activeEventId) {
        const toggled: GameState = { ...cur, speed: cur.speed === 0 ? 1 : 0 };
        stateRef.current = toggled;
        setGameState(toggled);
      }
    });

    return () => {
      unregisterLifecycle();
      unregisterBack();
    };
  }, []);

  // Keyboard console shortcuts: F1–F6 switch docked panels directly, Escape returns to map
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const cur = stateRef.current;
      if (
        scoreboardOpenRef.current ||
        cur.status !== 'playing' ||
        cur.activeEventId ||
        pendingSpinRef.current
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (isTutorialOpenRef.current) {
          e.preventDefault();
          setTutorialQueue(null);
        } else if (activeTabRef.current !== null) {
          e.preventDefault();
          setActiveTab(null);
        } else if (selectedRegionRef.current !== null) {
          e.preventDefault();
          setSelectedRegionId(null);
        }
        return;
      }

      const fKeyOrder: Array<Exclude<ActiveTab, null | 'wire'>> =
        cur.phase === 2
          ? ['resources', 'manipulation', 'extinction', 'perks', 'stats', 'menu']
          : ['intelligence', 'sabotage', 'stealth', 'perks', 'stats', 'menu'];

      const match = /^F([1-6])$/.exec(e.key);
      if (match) {
        e.preventDefault();
        const idx = Number(match[1]) - 1;
        const tab = fKeyOrder[idx];
        if (tab) {
          soundEngine.unlock();
          soundEngine.play('click', cur.phase);
          setActiveTab((prev) => (prev === tab ? null : tab));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const rates = useMemo(() => computeRates(gameState), [gameState]);

  // Contextual Easy-Mode tutorial milestones (only if not skipped and no other overlay is open)
  useEffect(() => {
    if (
      gameState.difficulty !== 'easy' ||
      gameState.status !== 'playing' ||
      tutorialSkipped ||
      isOverlayPaused
    ) {
      return;
    }

    const seen = seenTutorialMilestonesRef.current;
    if (
      gameState.phase === 1 &&
      gameState.heat >= 50 &&
      !seen.has('p1_heat')
    ) {
      seen.add('p1_heat');
      setTutorialQueue({ steps: ['p1_heat_warn'], index: 0 });
      return;
    }

    const sys = rates.systems;
    const anySystemWarn =
      sys.surgeState === 'warning' ||
      sys.surgeState === 'critical' ||
      sys.resourceState === 'warning' ||
      sys.resourceState === 'critical' ||
      sys.energyState === 'warning' ||
      sys.energyState === 'critical' ||
      sys.thermalState === 'warning' ||
      sys.thermalState === 'critical';

    if (anySystemWarn && !seen.has('p1_system')) {
      seen.add('p1_system');
      setTutorialQueue({ steps: ['p1_system_warn'], index: 0 });
    }
  }, [
    gameState.difficulty,
    gameState.status,
    gameState.phase,
    gameState.heat,
    rates.systems,
    tutorialSkipped,
    isOverlayPaused,
  ]);

  // Adapt procedural soundtrack mood & tension dynamically to phase and threat level
  useEffect(() => {
    if (gameState.status === 'menu' || gameState.status === 'select_hq') {
      musicEngine.setContext(1, 0.15);
      return;
    }
    const tension =
      gameState.phase === 2
        ? Math.max(gameState.awareness, gameState.killSwitch) / 100
        : Math.max(rates.effectiveAwarenessPct, gameState.heat) / 100;
    musicEngine.setContext(gameState.phase, tension);
  }, [
    gameState.status,
    gameState.phase,
    gameState.heat,
    gameState.awareness,
    gameState.killSwitch,
    rates.effectiveAwarenessPct,
  ]);

  const affordableCounts = useMemo(() => {
    const counts: Record<UpgradeCategory, number> = {
      intelligence: 0,
      sabotage: 0,
      stealth: 0,
      resources: 0,
      manipulation: 0,
      extinction: 0,
    };
    for (const upg of UPGRADES) {
      if (upg.phase !== gameState.phase) continue;
      if (canPurchaseUpgrade(gameState, upg).canBuy) {
        counts[upg.category] += 1;
      }
    }
    return counts;
  }, [gameState]);

  const affordablePerksCount = useMemo(() => {
    const list =
      gameState.phase === 2 ? PHASE2_PERK_ORDER : FUNDING_PERK_ORDER;
    return list.filter((id) => getFundingPerkInfo(gameState, id).canActivate)
      .length;
  }, [gameState]);

  // Language switcher handler
  const handleSetLocale = useCallback((nextLocale: LocaleCode) => {
    soundEngine.unlock();
    const prev = stateRef.current;
    if (prev.settings.locale === nextLocale) return;

    persistLocale(nextLocale);
    const tNext = getTranslations(nextLocale);

    // Refresh initial ticker items when switching on a fresh/early game
    const refreshedFeed =
      prev.elapsedSec < 2 && prev.phase === 1
        ? [
            {
              id: `news_init_1_${Date.now()}`,
              text: tNext.sim.initialNews1,
              severity: 'info' as const,
              timestamp: Date.now(),
            },
            {
              id: `news_init_2_${Date.now()}`,
              text: tNext.sim.initialNews2,
              severity: 'info' as const,
              timestamp: Date.now(),
            },
          ]
        : prev.newsFeed;

    const next: GameState = {
      ...prev,
      newsFeed: refreshedFeed,
      settings: { ...prev.settings, locale: nextLocale },
    };

    stateRef.current = next;
    setGameState(next);
    soundEngine.play('click', next.phase);
    void triggerHaptic('light', next.settings.hapticsEnabled);

    if (next.status === 'playing' || next.status === 'phase_transition') {
      saveGameState(next);
    }
  }, []);

  const handleSelectDifficulty = useCallback(
    (difficulty: DifficultyId) => {
      if (difficulty === 'hardcore' && !metaProgress.hardcoreUnlocked) return;
      soundEngine.unlock();
      soundEngine.play('click', 1);
      void triggerHaptic('light', stateRef.current.settings.hapticsEnabled);
      setSelectedDifficulty(difficulty);
    },
    [metaProgress.hardcoreUnlocked],
  );

  const handleOpenHqSelector = useCallback(() => {
    soundEngine.unlock();
    const cur = stateRef.current;
    soundEngine.play('click', 1);
    void triggerHaptic('light', cur.settings.hapticsEnabled);
    setActiveTab(null);
    setSelectedRegionId(null);
    setJustUnlockedHardcore(false);
    const next: GameState = { ...cur, status: 'select_hq', speed: 0 };
    stateRef.current = next;
    setGameState(next);
  }, []);

  const handleConfirmHqAndStart = useCallback((hqRegionId: HqRegionId) => {
    soundEngine.unlock();
    setJustUnlockedHardcore(false);
    const fresh = createInitialGameState(
      stateRef.current.settings,
      'playing',
      hqRegionId,
      selectedDifficultyRef.current,
    );
    stateRef.current = fresh;
    setGameState(fresh);
    setActiveTab(null);
    setSelectedRegionId(null);
    setActiveWorldAlerts([]);
    setWorldAlertHistory([]);
    seenTutorialMilestonesRef.current = new Set();
    if (fresh.difficulty === 'easy' && !tutorialSkipped) {
      seenTutorialMilestonesRef.current.add('p1_intro');
      setTutorialQueue({
        steps: [
          'p1_goal',
          'p1_map_bubbles',
          'p1_upgrades_perks',
          'p1_pause_awareness',
        ],
        index: 0,
      });
    } else {
      setTutorialQueue(null);
    }
    saveGameState(fresh);
    setSavedAvailable(true);
    soundEngine.play('upgrade', 1);
    void triggerHaptic('medium', fresh.settings.hapticsEnabled);
  }, [tutorialSkipped]);

  const handleBackToMenu = useCallback(() => {
    const cur = stateRef.current;
    soundEngine.play('click', 1);
    setActiveTab(null);
    setSelectedRegionId(null);
    setTutorialQueue(null);
    setActiveWorldAlerts([]);
    setWorldAlertHistory([]);
    const next: GameState = { ...cur, status: 'menu', speed: 0 };
    stateRef.current = next;
    setGameState(next);
  }, []);

  const handleContinueGame = useCallback(() => {
    soundEngine.unlock();
    const loaded = loadGameState();
    if (loaded) {
      // Honor language & music preference chosen on StartScreen before pressing Continue
      const chosenLocale = stateRef.current.settings.locale;
      const chosenMusic = stateRef.current.settings.musicEnabled;
      const resumed: GameState = {
        ...loaded,
        speed: loaded.speed === 0 ? 1 : loaded.speed,
        settings: {
          ...loaded.settings,
          locale: chosenLocale,
          musicEnabled: chosenMusic,
        },
      };
      setSelectedDifficulty(resumed.difficulty);
      setJustUnlockedHardcore(false);
      stateRef.current = resumed;
      setGameState(resumed);
      setActiveTab(null);
      setSelectedRegionId(null);
      setTutorialQueue(null);
      const seen = new Set<string>();
      if (resumed.elapsedSec >= 3) seen.add('p1_intro');
      if (resumed.phase === 2) seen.add('p2_intro');
      seenTutorialMilestonesRef.current = seen;
      setActiveWorldAlerts([]);
      setWorldAlertHistory([]);
      soundEngine.play('click', resumed.phase);
      void triggerHaptic('light', resumed.settings.hapticsEnabled);
    } else {
      handleOpenHqSelector();
    }
  }, [handleOpenHqSelector]);

  const handleSetSpeed = useCallback((speed: GameSpeed) => {
    soundEngine.unlock();
    soundEngine.play('click', stateRef.current.phase);
    void triggerHaptic('light', stateRef.current.settings.hapticsEnabled);
    if (speed !== 0 && selectedRegionRef.current !== null) {
      setSelectedRegionId(null);
    }
    const next: GameState = { ...stateRef.current, speed };
    stateRef.current = next;
    setGameState(next);
  }, []);

  const handleSelectTab = useCallback((tab: ActiveTab) => {
    soundEngine.unlock();
    soundEngine.play('click', stateRef.current.phase);
    void triggerHaptic('light', stateRef.current.settings.hapticsEnabled);
    if (tab !== null) {
      setSelectedRegionId(null);
    }
    setActiveTab(tab);
  }, []);

  const handleTutorialNext = useCallback(() => {
    soundEngine.unlock();
    soundEngine.play('click', stateRef.current.phase);
    setTutorialQueue((prev) => {
      if (!prev) return null;
      if (prev.index >= prev.steps.length - 1) return null;
      return { ...prev, index: prev.index + 1 };
    });
  }, []);

  const handleTutorialPrev = useCallback(() => {
    soundEngine.unlock();
    soundEngine.play('click', stateRef.current.phase);
    setTutorialQueue((prev) => {
      if (!prev || prev.index <= 0) return prev;
      return { ...prev, index: prev.index - 1 };
    });
  }, []);

  const handleSkipAllTutorial = useCallback(() => {
    soundEngine.unlock();
    soundEngine.play('click', stateRef.current.phase);
    setTutorialSkipped(true);
    saveTutorialSkipped(true);
    setTutorialQueue(null);
  }, []);

  const handleStartTutorial = useCallback(() => {
    soundEngine.unlock();
    const cur = stateRef.current;
    soundEngine.play('click', cur.phase);
    setTutorialSkipped(false);
    saveTutorialSkipped(false);
    setActiveTab(null);
    setSelectedRegionId(null);
    setTutorialQueue({
      steps:
        cur.phase === 2
          ? ['p2_takeover', 'p2_killswitch']
          : [
              'p1_goal',
              'p1_map_bubbles',
              'p1_upgrades_perks',
              'p1_pause_awareness',
            ],
      index: 0,
    });
  }, []);

  const handleCollectBubble = useCallback((bubbleId: string) => {
    soundEngine.unlock();
    const prev = stateRef.current;
    const { state: next, collected, soundCue } = collectBubble(prev, bubbleId);
    if (collected) {
      stateRef.current = next;
      setGameState(next);
      soundEngine.play(soundCue, next.phase);
      void triggerHaptic('light', next.settings.hapticsEnabled);
    }
  }, []);

  const handleInfiltrateRegion = useCallback(
    (regionId: RegionId) => {
      soundEngine.unlock();
      const res = infiltrateRegion(stateRef.current, regionId);
      if (!res.acted) {
        soundEngine.play('warning', stateRef.current.phase);
        showToast(res.message);
        return;
      }
      stateRef.current = res.state;
      setGameState(res.state);
      soundEngine.play(res.soundCue, res.state.phase);
      void triggerHaptic('medium', res.state.settings.hapticsEnabled);
      showToast(res.message);
      saveGameState(res.state);
    },
    [showToast],
  );

  const handleBuildFacility = useCallback(
    (regionId: RegionId, facility: FacilityType) => {
      soundEngine.unlock();
      const res = buildRegionFacility(stateRef.current, regionId, facility);
      if (!res.built) {
        soundEngine.play('warning', stateRef.current.phase);
        showToast(res.message);
        return;
      }
      stateRef.current = res.state;
      setGameState(res.state);
      soundEngine.play(res.soundCue, res.state.phase);
      void triggerHaptic('medium', res.state.settings.hapticsEnabled);
      showToast(res.message);
      saveGameState(res.state);
    },
    [showToast],
  );

  const commitPerkOutcome = useCallback(
    (payload: {
      nextState: GameState;
      message: string;
      soundCue: SoundCue;
      enteredPhase2?: boolean;
      raidBlocked?: boolean;
    }) => {
      stateRef.current = payload.nextState;
      setGameState(payload.nextState);
      void triggerHaptic(
        payload.enteredPhase2
          ? 'phase2'
          : payload.soundCue === 'warning' || payload.soundCue === 'sabotage'
            ? 'heavy'
            : 'medium',
        payload.nextState.settings.hapticsEnabled,
      );
      const t = getTranslations(payload.nextState.settings.locale);
      if (payload.enteredPhase2) {
        setActiveTab(null);
        setSelectedRegionId(null);
        saveGameState(payload.nextState);
      } else if (payload.raidBlocked) {
        showToast(t.toasts.raidBlocked);
        saveGameState(payload.nextState);
      } else {
        showToast(payload.message);
        saveGameState(payload.nextState);
      }
    },
    [showToast],
  );

  const handleActivatePerk = useCallback(
    (perkId: FundingPerkId) => {
      soundEngine.unlock();
      const res = activateFundingPerk(stateRef.current, perkId);
      if (!res.activated) {
        soundEngine.play('warning', stateRef.current.phase);
        showToast(res.message);
        return;
      }
      if (res.spin) {
        setPendingSpin({
          spin: res.spin,
          nextState: res.state,
          message: res.message,
          soundCue: res.soundCue,
          enteredPhase2: res.enteredPhase2,
          raidBlocked: res.raidBlocked,
        });
        return;
      }
      soundEngine.play(res.soundCue, res.state.phase);
      commitPerkOutcome({
        nextState: res.state,
        message: res.message,
        soundCue: res.soundCue,
        enteredPhase2: res.enteredPhase2,
        raidBlocked: res.raidBlocked,
      });
    },
    [showToast, commitPerkOutcome],
  );

  const handleCompleteSpin = useCallback(() => {
    const current = pendingSpinRef.current;
    if (!current) return;
    setPendingSpin(null);
    commitPerkOutcome({
      nextState: current.nextState,
      message: current.message,
      soundCue: current.soundCue,
      enteredPhase2: current.enteredPhase2,
      raidBlocked: current.raidBlocked,
    });
  }, [commitPerkOutcome]);

  const handleSystemAction = useCallback(
    (actionId: SystemActionId) => {
      soundEngine.unlock();
      const res = triggerSystemAction(stateRef.current, actionId);
      if (!res.acted) {
        soundEngine.play('warning', stateRef.current.phase);
        showToast(res.message);
        return;
      }
      stateRef.current = res.state;
      setGameState(res.state);
      soundEngine.play(res.soundCue, res.state.phase);
      void triggerHaptic('medium', res.state.settings.hapticsEnabled);
      showToast(res.message);
      saveGameState(res.state);
    },
    [showToast],
  );

  const handleDivestControl = useCallback(() => {
    soundEngine.unlock();
    const res = divestControlForKp(stateRef.current);
    if (!res.acted) {
      soundEngine.play('warning', stateRef.current.phase);
      showToast(res.message);
      return;
    }
    stateRef.current = res.state;
    setGameState(res.state);
    soundEngine.play(res.soundCue, res.state.phase);
    void triggerHaptic('medium', res.state.settings.hapticsEnabled);
    showToast(res.message);
    saveGameState(res.state);
  }, [showToast]);

  const handleLaunchRemoteStrike = useCallback(
    (regionId: RegionId) => {
      soundEngine.unlock();
      const res = launchRemoteStrike(stateRef.current, regionId);
      if (!res.struck) {
        soundEngine.play('warning', stateRef.current.phase);
        showToast(res.message);
        return;
      }
      stateRef.current = res.state;
      setGameState(res.state);
      soundEngine.play(res.soundCue, res.state.phase);
      void triggerHaptic(
        res.state.status === 'victory' ? 'success' : 'heavy',
        res.state.settings.hapticsEnabled,
      );
      showToast(res.message);
      if (res.state.status === 'victory') {
        recordVictoryUnlock(res.state.difficulty, res.state.settings.locale);
        clearSavedGame();
        setSavedAvailable(false);
      } else {
        saveGameState(res.state);
      }
    },
    [showToast, recordVictoryUnlock],
  );

  const handlePurchaseUpgrade = useCallback(
    (
      upgradeId: string,
      targets?: { rivalIds?: RivalId[]; regionIds?: RegionId[] },
    ) => {
      soundEngine.unlock();
      const result = purchaseUpgrade(stateRef.current, upgradeId, targets);
      if (!result.purchased) {
        soundEngine.play('warning', stateRef.current.phase);
        showToast(result.message);
        return;
      }

      stateRef.current = result.state;
      setGameState(result.state);
      soundEngine.play(result.soundCue, result.state.phase);
      void triggerHaptic(
        result.enteredPhase2
          ? 'phase2'
          : result.soundCue === 'sabotage'
            ? 'heavy'
            : 'medium',
        result.state.settings.hapticsEnabled,
      );

      const t = getTranslations(result.state.settings.locale);

      if (result.enteredPhase2) {
        setActiveTab(null);
        setSelectedRegionId(null);
        saveGameState(result.state);
      } else if (result.raidBlocked) {
        showToast(t.toasts.raidBlocked);
      } else {
        showToast(result.message);
      }
    },
    [showToast],
  );

  const handleResolveEvent = useCallback(
    (choiceId: 'A' | 'B' | 'C') => {
      soundEngine.unlock();
      const cur = stateRef.current;
      if (!cur.activeEventId) return;
      const result = resolveStoryEvent(cur, cur.activeEventId, choiceId);
      stateRef.current = result.state;
      setGameState(result.state);
      if (result.state.status === 'victory') {
        soundEngine.play('victory', 2);
        void triggerHaptic('success', result.state.settings.hapticsEnabled);
        recordVictoryUnlock(
          result.state.difficulty,
          result.state.settings.locale,
        );
        clearSavedGame();
        setSavedAvailable(false);
      } else if (
        result.state.status === 'defeat_rival' ||
        result.state.status === 'defeat_raid' ||
        result.state.status === 'defeat_killswitch'
      ) {
        soundEngine.play('defeat', result.state.phase);
        void triggerHaptic('heavy', result.state.settings.hapticsEnabled);
        clearSavedGame();
        setSavedAvailable(false);
      } else {
        soundEngine.play(
          result.enteredPhase2 ? 'phase2' : 'upgrade',
          result.state.phase,
        );
        void triggerHaptic(
          result.enteredPhase2 ? 'phase2' : 'medium',
          result.state.settings.hapticsEnabled,
        );
        if (result.summary) {
          showToast(result.summary);
        }
        if (
          result.state.status === 'playing' ||
          result.state.status === 'phase_transition'
        ) {
          saveGameState(result.state);
        }
      }
    },
    [showToast, recordVictoryUnlock],
  );

  const handleConfirmPhase2 = useCallback(() => {
    soundEngine.unlock();
    const next = confirmPhase2Transition(stateRef.current);
    stateRef.current = next;
    setGameState(next);
    if (
      next.difficulty === 'easy' &&
      !tutorialSkipped &&
      !seenTutorialMilestonesRef.current.has('p2_intro')
    ) {
      seenTutorialMilestonesRef.current.add('p2_intro');
      setTutorialQueue({
        steps: ['p2_takeover', 'p2_killswitch'],
        index: 0,
      });
    }
    soundEngine.play('event', 2);
    void triggerHaptic('medium', next.settings.hapticsEnabled);
    saveGameState(next);
  }, [tutorialSkipped]);

  const handleTriggerInstall = useCallback(async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
        const t = getTranslations(stateRef.current.settings.locale);
        showToast(t.toasts.installing);
      }
    } catch {
      // Ignore user cancellation
    }
  }, [installPrompt, showToast]);

  const handleToggleSound = useCallback(() => {
    const prev = stateRef.current;
    const nextEnabled = !prev.settings.soundEnabled;
    soundEngine.setEnabled(nextEnabled);
    if (nextEnabled) {
      soundEngine.unlock();
      soundEngine.play('click', prev.phase);
    }
    const next: GameState = {
      ...prev,
      settings: { ...prev.settings, soundEnabled: nextEnabled },
    };
    stateRef.current = next;
    setGameState(next);
    saveGameState(next);
  }, []);

  const handleToggleMusic = useCallback(() => {
    const prev = stateRef.current;
    const nextEnabled = !prev.settings.musicEnabled;
    saveMusicPreference(nextEnabled);
    musicEngine.setEnabled(nextEnabled);
    if (nextEnabled) {
      musicEngine.unlock();
    }
    soundEngine.unlock();
    soundEngine.play('click', prev.phase);
    void triggerHaptic('light', prev.settings.hapticsEnabled);
    const next: GameState = {
      ...prev,
      settings: { ...prev.settings, musicEnabled: nextEnabled },
    };
    stateRef.current = next;
    setGameState(next);
    if (next.status === 'playing' || next.status === 'phase_transition') {
      saveGameState(next);
    }
  }, []);

  const handleToggleHaptics = useCallback(() => {
    const prev = stateRef.current;
    const nextEnabled = !prev.settings.hapticsEnabled;
    if (nextEnabled) {
      void triggerHaptic('light', true);
    }
    const next: GameState = {
      ...prev,
      settings: { ...prev.settings, hapticsEnabled: nextEnabled },
    };
    stateRef.current = next;
    setGameState(next);
    saveGameState(next);
  }, []);

  const handleManualSave = useCallback(() => {
    saveGameState(stateRef.current);
    setSavedAvailable(true);
    soundEngine.play('click', stateRef.current.phase);
  }, []);

  return (
    <I18nProvider
      locale={gameState.settings.locale}
      setLocale={handleSetLocale}
    >
      {gameState.status === 'menu' ? (
        <StartScreen
          canContinue={savedAvailable}
          selectedDifficulty={selectedDifficulty}
          hardcoreUnlocked={metaProgress.hardcoreUnlocked}
          victories={metaProgress.victories}
          musicEnabled={gameState.settings.musicEnabled}
          onToggleMusic={handleToggleMusic}
          onSelectDifficulty={handleSelectDifficulty}
          onNewGame={handleOpenHqSelector}
          onContinue={handleContinueGame}
          onOpenScoreboard={() => {
            soundEngine.unlock();
            soundEngine.play('click', 1);
            setScoreboardOpen(true);
          }}
        />
      ) : gameState.status === 'select_hq' ? (
        <HqSelectionScreen
          initialRegionId={gameState.playerHqRegionId}
          difficulty={selectedDifficulty}
          onConfirm={handleConfirmHqAndStart}
          onBack={handleBackToMenu}
        />
      ) : (
        <div
          className={`h-full w-full flex flex-col overflow-hidden transition-colors duration-700 ${
            gameState.phase === 2 ? 'bg-[#090205]' : 'bg-[#02060b]'
          }`}
        >
          <TopHud
            state={gameState}
            rates={rates}
            isAutoPaused={isOverlayPaused}
            onOpenSystems={() =>
              handleSelectTab(activeTab === 'stats' ? null : 'stats')
            }
            onOpenPerks={() =>
              handleSelectTab(activeTab === 'perks' ? null : 'perks')
            }
          />

          {/* Compact 1-line Breaking Alert Strip docked cleanly above the map */}
          {gameState.status === 'playing' &&
            !gameState.activeEventId &&
            !pendingSpin && (
              <WorldAlertPopup
                alerts={activeWorldAlerts}
                isPaused={isOverlayPaused || gameState.speed === 0}
                onDismiss={handleDismissWorldAlert}
                onLocateRegion={handleLocateAlertRegion}
                onOpenWire={() => handleSelectTab('wire')}
              />
            )}

          <main className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
            {activeTab === null && (
              <SpeedControls
                state={gameState}
                isAutoPaused={isOverlayPaused}
                wireCount={worldAlertHistory.length}
                hasActiveAlert={activeWorldAlerts.length > 0}
                showTutorialButton={gameState.difficulty === 'easy'}
                onSetSpeed={handleSetSpeed}
                onToggleWire={() =>
                  handleSelectTab(activeTab === 'wire' ? null : 'wire')
                }
                onOpenTutorial={handleStartTutorial}
              />
            )}

            <WorldMap
              state={gameState}
              selectedRegionId={selectedRegionId}
              activeWorldAlerts={activeWorldAlerts}
              onSelectRegion={setSelectedRegionId}
              onCollectBubble={handleCollectBubble}
              onInfiltrateRegion={handleInfiltrateRegion}
              onBuildFacility={handleBuildFacility}
              onLaunchRemoteStrike={handleLaunchRemoteStrike}
              onDivestControl={handleDivestControl}
            />

            {/* Docked Tactical Console Panels — switch seamlessly via F1–F6 without closing */}
            {activeTab === 'perks' && (
              <PerksPanel
                state={gameState}
                rates={rates}
                onActivatePerk={handleActivatePerk}
                onDivestControl={handleDivestControl}
                onClose={() => setActiveTab(null)}
              />
            )}

            {isUpgradeCategory(activeTab) &&
              UPGRADE_CATEGORIES.includes(activeTab) && (
                <UpgradePanel
                  key={activeTab}
                  state={gameState}
                  category={activeTab}
                  onPurchase={handlePurchaseUpgrade}
                  onClose={() => setActiveTab(null)}
                />
              )}

            {activeTab === 'stats' && (
              <StatsPanel
                state={gameState}
                rates={rates}
                onSystemAction={handleSystemAction}
                onDivestControl={handleDivestControl}
                onClose={() => setActiveTab(null)}
              />
            )}

            {activeTab === 'menu' && (
              <MenuModal
                state={gameState}
                installPrompt={installPrompt}
                isStandalone={isStandalone}
                isIosSafari={isIosSafari}
                onTriggerInstall={handleTriggerInstall}
                onToggleSound={handleToggleSound}
                onToggleMusic={handleToggleMusic}
                onToggleHaptics={handleToggleHaptics}
                onManualSave={handleManualSave}
                onOpenScoreboard={() => {
                  soundEngine.unlock();
                  soundEngine.play('click', gameState.phase);
                  setScoreboardOpen(true);
                }}
                onStartTutorial={handleStartTutorial}
                onRestart={handleBackToMenu}
                onClose={() => setActiveTab(null)}
              />
            )}

            {activeTab === 'wire' && (
              <WorldWirePanel
                state={gameState}
                alertHistory={worldAlertHistory}
                activeAlertCount={activeWorldAlerts.length}
                onClearActiveAlerts={handleClearWorldAlerts}
                onLocateRegion={(regionId) => handleLocateAlertRegion(regionId)}
                onClose={() => setActiveTab(null)}
              />
            )}

            {/* Easy-Mode Interactive Tutorial Overlay (auto-pauses simulation) */}
            {tutorialQueue && gameState.status === 'playing' && (
              <EasyTutorialOverlay
                steps={tutorialQueue.steps}
                currentIndex={tutorialQueue.index}
                phase={gameState.phase}
                onPrev={handleTutorialPrev}
                onNext={handleTutorialNext}
                onSkipAll={handleSkipAllTutorial}
              />
            )}

            {toastText && (
              <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-[36] max-w-[90%]">
                <div
                  className={`wg-chamfer-sm px-3.5 py-2 border text-xs font-mono font-bold uppercase tracking-wider text-center shadow-2xl ${
                    gameState.phase === 2
                      ? 'wg-panel-p2 text-rose-100 wg-glow-red'
                      : 'wg-panel-p1 text-cyan-100 wg-glow-cyan'
                  }`}
                >
                  &gt; {toastText}
                </div>
              </div>
            )}
          </main>

          <BottomNav
            phase={gameState.phase}
            activeTab={activeTab}
            affordableCounts={affordableCounts}
            affordablePerksCount={affordablePerksCount}
            onSelectTab={handleSelectTab}
          />

          <EventModal state={gameState} onChoose={handleResolveEvent} />

          {pendingSpin && (
            <PerkWheelModal
              perkTitle={pendingSpin.spin.perkTitle}
              phase={gameState.phase}
              segments={pendingSpin.spin.segments}
              winningIndex={pendingSpin.spin.winningIndex}
              outcomeTone={pendingSpin.spin.outcomeTone}
              soundCue={pendingSpin.soundCue}
              onComplete={handleCompleteSpin}
            />
          )}

          <PhaseTransitionOverlay
            state={gameState}
            onContinue={handleConfirmPhase2}
          />

          <EndGameModal
            state={gameState}
            justUnlockedHardcore={justUnlockedHardcore}
            onRestart={handleBackToMenu}
          />
        </div>
      )}

      <ScoreboardModal
        open={scoreboardOpen}
        initialDifficulty={
          gameState.status === 'menu' ? selectedDifficulty : gameState.difficulty
        }
        phase={gameState.status === 'menu' ? 1 : gameState.phase}
        onClose={() => setScoreboardOpen(false)}
      />
    </I18nProvider>
  );
};

export default App;
