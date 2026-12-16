import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LAB_PERKS,
  SPECIAL_UNITS,
  SUPPORT_ITEMS,
  VIRUS_UPGRADES,
} from './config/dominatorData';
import {
  DominatorBottomNav,
  type DominatorTab,
} from './components/DominatorBottomNav';
import {
  BlackOpsDealsPanel,
  CoreVirusPanel,
  DominatorIntelPanel,
  SupportOpsPanel,
  SynthUnitsPanel,
} from './components/DominatorLabPanels';
import {
  DominatorEndModal,
  DominatorPhase2Overlay,
} from './components/DominatorOverlays';
import { DominatorTopHud } from './components/DominatorTopHud';
import { DominatorWorldMap } from './components/DominatorWorldMap';
import { HqSelectionScreen } from './components/HqSelectionScreen';
import {
  MenuModal,
  type BeforeInstallPromptEvent,
} from './components/MenuModal';
import { NewsTicker } from './components/NewsTicker';
import { PerkWheelModal } from './components/PerkWheelModal';
import { RaidArena, type RaidCompletionPayload } from './components/RaidArena';
import { RaidDebriefModal } from './components/RaidDebriefModal';
import { StartScreen } from './components/StartScreen';
import { WorldAlertPopup } from './components/WorldAlertPopup';
import { WorldWirePanel } from './components/WorldWirePanel';
import {
  applyRaidOutcome,
  buySupportPack,
  clearSavedDominatorGame,
  createInitialDominatorState,
  hasSavedDominatorGame,
  loadDominatorState,
  rollBlackOpsSpin,
  saveDominatorState,
  tickDominatorWorldMap,
  upgradeLabPerk,
  upgradeSpecialUnit,
  upgradeVirusStat,
} from './engine/dominatorCampaign';
import {
  detectInitialLocale,
  getTranslations,
  I18nProvider,
  persistLocale,
  syncDocumentLang,
} from './i18n';
import type {
  BlackOpsId,
  DominatorState,
  LabPerkId,
  RaidResultReport,
  SpecialUnitId,
  SupportItemId,
  VirusStatId,
} from './types/dominator';
import type {
  DifficultyId,
  HqRegionId,
  LocaleCode,
  MetaProgress,
  PerkWheelSegment,
  RegionId,
  WheelSegmentTone,
  WorldAlertItem,
} from './types/game';
import { musicEngine } from './utils/musicEngine';
import {
  registerAppLifecycleHandlers,
  registerBackButtonHandler,
  syncPhaseStatusBar,
  triggerHaptic,
} from './utils/nativeBridge';
import { soundEngine, type SoundCue } from './utils/soundEngine';
import {
  loadMetaProgress,
  loadMusicPreference,
  recordVictoryProgress,
  saveMusicPreference,
} from './utils/storage';

export const App: React.FC = () => {
  const [gameState, setGameState] = useState<DominatorState>(() =>
    createInitialDominatorState(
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
    hasSavedDominatorGame(),
  );
  const [metaProgress, setMetaProgress] = useState<MetaProgress>(() =>
    loadMetaProgress(),
  );
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyId>('medium');
  const [justUnlockedHardcore, setJustUnlockedHardcore] =
    useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<DominatorTab>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId | null>(null);
  const [debriefReport, setDebriefReport] = useState<RaidResultReport | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const [activeWorldAlerts, setActiveWorldAlerts] = useState<WorldAlertItem[]>([]);
  const [worldAlertHistory, setWorldAlertHistory] = useState<WorldAlertItem[]>([]);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const [pendingSpin, setPendingSpin] = useState<{
    perkTitle: string;
    segments: PerkWheelSegment[];
    winningIndex: number;
    outcomeTone: WheelSegmentTone;
    soundCue: SoundCue;
    nextState: DominatorState;
    message: string;
  } | null>(null);

  const stateRef = useRef<DominatorState>(gameState);
  stateRef.current = gameState;

  const activeTabRef = useRef<DominatorTab>(activeTab);
  activeTabRef.current = activeTab;

  const selectedRegionRef = useRef<RegionId | null>(selectedRegionId);
  selectedRegionRef.current = selectedRegionId;

  const selectedDifficultyRef = useRef<DifficultyId>(selectedDifficulty);
  selectedDifficultyRef.current = selectedDifficulty;

  const pendingSpinRef = useRef(pendingSpin);
  pendingSpinRef.current = pendingSpin;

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
      setActiveTab(null);
      setSelectedRegionId(regionId);
      if (alertId) {
        setActiveWorldAlerts((prev) => prev.filter((a) => a.id !== alertId));
      }
    },
    [],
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

  // Sync SFX, Music, HTML lang & Phase status bar
  useEffect(() => {
    soundEngine.setEnabled(gameState.settings.soundEnabled);
  }, [gameState.settings.soundEnabled]);

  useEffect(() => {
    musicEngine.setEnabled(gameState.settings.musicEnabled);
  }, [gameState.settings.musicEnabled]);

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

  // Dynamic WarGames synth soundtrack mood adaptation
  useEffect(() => {
    if (gameState.status === 'menu' || gameState.status === 'select_hq') {
      musicEngine.setContext(1, 0.16);
      return;
    }
    const baseTension =
      gameState.status === 'raid'
        ? 0.68
        : gameState.phase === 2
          ? Math.max(gameState.awareness, gameState.killSwitch) / 100
          : gameState.awareness / 100;
    musicEngine.setContext(gameState.phase, baseTension);
  }, [gameState.status, gameState.phase, gameState.awareness, gameState.killSwitch]);

  // World Map passive simulation tick (1s cadence for Kill-Switch & Breaking News)
  useEffect(() => {
    const id = window.setInterval(() => {
      const cur = stateRef.current;
      if (cur.status !== 'map' || pendingSpinRef.current) return;
      const res = tickDominatorWorldMap(cur, 1.0);
      if (res.state !== cur) {
        stateRef.current = res.state;
        setGameState(res.state);
      }
      if (res.newAlerts && res.newAlerts.length > 0) {
        pushWorldAlerts(
          res.newAlerts,
          res.state.phase,
          res.state.settings.hapticsEnabled,
        );
      }
      if (res.defeat) {
        soundEngine.play('defeat', 2);
        clearSavedDominatorGame();
        setSavedAvailable(false);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [pushWorldAlerts]);

  // Periodic Autosave & App Background Lifecycle
  useEffect(() => {
    const saveId = window.setInterval(() => {
      const cur = stateRef.current;
      if (cur.status === 'map' || cur.status === 'phase_transition') {
        saveDominatorState(cur);
        setSavedAvailable(true);
      }
    }, 8000);

    const unregisterLifecycle = registerAppLifecycleHandlers(
      () => {
        musicEngine.setBackgroundPaused(true);
        const cur = stateRef.current;
        if (
          cur.status === 'map' ||
          cur.status === 'raid' ||
          cur.status === 'phase_transition'
        ) {
          saveDominatorState(cur);
          setSavedAvailable(true);
        }
      },
      () => {
        musicEngine.setBackgroundPaused(false);
      },
    );

    const unregisterBack = registerBackButtonHandler(() => {
      if (activeTabRef.current !== null) {
        setActiveTab(null);
        return;
      }
      if (selectedRegionRef.current !== null) {
        setSelectedRegionId(null);
      }
    });

    return () => {
      window.clearInterval(saveId);
      unregisterLifecycle();
      unregisterBack();
    };
  }, []);

  // Desktop WarGames F1–F6 & Escape Console Shortcuts on World Map
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const cur = stateRef.current;
      if (cur.status !== 'map' || pendingSpinRef.current) return;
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
        if (activeTabRef.current !== null) {
          e.preventDefault();
          setActiveTab(null);
        } else if (selectedRegionRef.current !== null) {
          e.preventDefault();
          setSelectedRegionId(null);
        }
        return;
      }
      const order: Array<Exclude<DominatorTab, null | 'wire'>> = [
        'virus',
        'units',
        'ops',
        'deals',
        'intel',
        'menu',
      ];
      const match = /^F([1-6])$/.exec(e.key);
      if (match) {
        e.preventDefault();
        const tab = order[Number(match[1]) - 1];
        if (tab) {
          soundEngine.play('click', cur.phase);
          setActiveTab((prev) => (prev === tab ? null : tab));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Affordable badge counts for BottomNav
  const affordableCounts = useMemo(() => {
    const virus = VIRUS_UPGRADES.filter((u) => {
      const lv = gameState.virusLevels[u.id] ?? 1;
      return lv < u.maxLevel && gameState.credits >= u.costs[lv - 1];
    }).length;
    const units = SPECIAL_UNITS.filter((u) => {
      const lv = gameState.unitLevels[u.id] ?? 0;
      if (lv >= u.maxLevel) return false;
      if (u.requiresPhase2 && gameState.phase < 2) return false;
      const dCost = lv === 0 ? (u.dataCostUnlock ?? 0) : 0;
      return gameState.credits >= u.costs[lv] && gameState.dataShards >= dCost;
    }).length;
    const ops =
      SUPPORT_ITEMS.filter((it) => {
        if (it.requiresPhase2 && gameState.phase < 2) return false;
        return (
          (gameState.supportInventory[it.id] ?? 0) < it.maxStock &&
          gameState.credits >= it.cost
        );
      }).length +
      LAB_PERKS.filter((p) => {
        const lv = gameState.labPerkLevels[p.id] ?? 0;
        return lv < p.maxLevel && gameState.credits >= p.costs[lv];
      }).length;
    return { virus, units, ops };
  }, [gameState]);

  // Handlers
  const handleSetLocale = useCallback((nextLocale: LocaleCode) => {
    soundEngine.unlock();
    const prev = stateRef.current;
    if (prev.settings.locale === nextLocale) return;
    persistLocale(nextLocale);
    const next: DominatorState = {
      ...prev,
      settings: { ...prev.settings, locale: nextLocale },
    };
    stateRef.current = next;
    setGameState(next);
    soundEngine.play('click', next.phase);
    if (next.status === 'map') saveDominatorState(next);
  }, []);

  const handleSelectDifficulty = useCallback(
    (difficulty: DifficultyId) => {
      if (difficulty === 'hardcore' && !metaProgress.hardcoreUnlocked) return;
      soundEngine.unlock();
      soundEngine.play('click', 1);
      setSelectedDifficulty(difficulty);
    },
    [metaProgress.hardcoreUnlocked],
  );

  const handleOpenHqSelector = useCallback(() => {
    soundEngine.unlock();
    soundEngine.play('click', 1);
    setActiveTab(null);
    setSelectedRegionId(null);
    setDebriefReport(null);
    setJustUnlockedHardcore(false);
    const next: DominatorState = { ...stateRef.current, status: 'select_hq' };
    stateRef.current = next;
    setGameState(next);
  }, []);

  const handleConfirmHqAndStart = useCallback((hqRegionId: HqRegionId) => {
    soundEngine.unlock();
    setJustUnlockedHardcore(false);
    const fresh = createInitialDominatorState(
      stateRef.current.settings,
      'map',
      hqRegionId,
      selectedDifficultyRef.current,
    );
    stateRef.current = fresh;
    setGameState(fresh);
    setActiveTab(null);
    setSelectedRegionId(hqRegionId);
    setDebriefReport(null);
    setActiveWorldAlerts([]);
    setWorldAlertHistory([]);
    saveDominatorState(fresh);
    setSavedAvailable(true);
    soundEngine.play('upgrade', 1);
    void triggerHaptic('medium', fresh.settings.hapticsEnabled);
  }, []);

  const handleContinueGame = useCallback(() => {
    soundEngine.unlock();
    const loaded = loadDominatorState();
    if (loaded) {
      const resumed: DominatorState = {
        ...loaded,
        status: loaded.status === 'phase_transition' ? 'phase_transition' : 'map',
        settings: {
          ...loaded.settings,
          locale: stateRef.current.settings.locale,
          musicEnabled: stateRef.current.settings.musicEnabled,
        },
      };
      setSelectedDifficulty(resumed.difficulty);
      stateRef.current = resumed;
      setGameState(resumed);
      setActiveTab(null);
      setSelectedRegionId(null);
      setDebriefReport(null);
      setActiveWorldAlerts([]);
      setWorldAlertHistory([]);
      soundEngine.play('click', resumed.phase);
    } else {
      handleOpenHqSelector();
    }
  }, [handleOpenHqSelector]);

  const handleBackToMenu = useCallback(() => {
    soundEngine.play('click', 1);
    setActiveTab(null);
    setSelectedRegionId(null);
    setDebriefReport(null);
    setActiveWorldAlerts([]);
    setWorldAlertHistory([]);
    const next: DominatorState = { ...stateRef.current, status: 'menu' };
    stateRef.current = next;
    setGameState(next);
  }, []);

  const handleSelectTab = useCallback((tab: DominatorTab) => {
    soundEngine.unlock();
    soundEngine.play('click', stateRef.current.phase);
    void triggerHaptic('light', stateRef.current.settings.hapticsEnabled);
    setActiveTab(tab);
  }, []);

  // Launch Live City Raid!
  const handleLaunchRaid = useCallback((regionId: RegionId) => {
    const cur = stateRef.current;
    if (!cur.regions[regionId]?.unlocked) return;
    soundEngine.unlock();
    soundEngine.play('virus_drop', cur.phase);
    void triggerHaptic('medium', cur.settings.hapticsEnabled);
    setActiveTab(null);
    setDebriefReport(null);
    const next: DominatorState = {
      ...cur,
      status: 'raid',
      activeRaidRegionId: regionId,
    };
    stateRef.current = next;
    setGameState(next);
  }, []);

  const handleRaidComplete = useCallback(
    (payload: RaidCompletionPayload) => {
      const cur = stateRef.current;
      const result = applyRaidOutcome(cur, payload);
      stateRef.current = result.state;
      setGameState(result.state);
      setSelectedRegionId(payload.regionId);

      if (result.alerts.length > 0) {
        pushWorldAlerts(
          result.alerts,
          result.state.phase,
          result.state.settings.hapticsEnabled,
        );
      }

      if (result.victory) {
        soundEngine.play('victory', 2);
        void triggerHaptic('success', result.state.settings.hapticsEnabled);
        const { meta, justUnlockedHardcore: unlocked } = recordVictoryProgress(
          result.state.difficulty,
        );
        setMetaProgress(meta);
        setJustUnlockedHardcore(unlocked);
        clearSavedDominatorGame();
        setSavedAvailable(false);
        return;
      }

      if (result.defeat) {
        soundEngine.play('defeat', 2);
        void triggerHaptic('heavy', result.state.settings.hapticsEnabled);
        clearSavedDominatorGame();
        setSavedAvailable(false);
        return;
      }

      if (result.enteredPhase2) {
        soundEngine.play('phase2', 2);
        void triggerHaptic('phase2', result.state.settings.hapticsEnabled);
        saveDominatorState(result.state);
        return;
      }

      saveDominatorState(result.state);
      setSavedAvailable(true);
      setDebriefReport(result.report);
    },
    [pushWorldAlerts],
  );

  const handleConfirmPhase2 = useCallback(() => {
    const cur = stateRef.current;
    soundEngine.play('upgrade', 2);
    const next: DominatorState = { ...cur, status: 'map' };
    stateRef.current = next;
    setGameState(next);
    saveDominatorState(next);
    if (cur.lastRaidReport) {
      setDebriefReport(cur.lastRaidReport);
    }
  }, []);

  // Upgrade & Shop Actions
  const handleUpgradeVirus = useCallback((id: VirusStatId) => {
    const res = upgradeVirusStat(stateRef.current, id);
    soundEngine.play(res.soundCue, res.state.phase);
    if (res.bought) {
      stateRef.current = res.state;
      setGameState(res.state);
      void triggerHaptic('light', res.state.settings.hapticsEnabled);
      saveDominatorState(res.state);
    }
  }, []);

  const handleUpgradeUnit = useCallback((id: SpecialUnitId) => {
    const res = upgradeSpecialUnit(stateRef.current, id);
    soundEngine.play(res.soundCue, res.state.phase);
    if (res.bought) {
      stateRef.current = res.state;
      setGameState(res.state);
      void triggerHaptic('medium', res.state.settings.hapticsEnabled);
      saveDominatorState(res.state);
    }
  }, []);

  const handleBuySupport = useCallback((id: SupportItemId) => {
    const res = buySupportPack(stateRef.current, id);
    soundEngine.play(res.soundCue, res.state.phase);
    if (res.bought) {
      stateRef.current = res.state;
      setGameState(res.state);
      void triggerHaptic('light', res.state.settings.hapticsEnabled);
      saveDominatorState(res.state);
    }
  }, []);

  const handleUpgradePerk = useCallback((id: LabPerkId) => {
    const res = upgradeLabPerk(stateRef.current, id);
    soundEngine.play(res.soundCue, res.state.phase);
    if (res.bought) {
      stateRef.current = res.state;
      setGameState(res.state);
      void triggerHaptic('light', res.state.settings.hapticsEnabled);
      saveDominatorState(res.state);
    }
  }, []);

  const handleSpinDeal = useCallback(
    (id: BlackOpsId) => {
      const res = rollBlackOpsSpin(stateRef.current, id);
      if (!res.ok) {
        soundEngine.play('warning', stateRef.current.phase);
        showToast(res.message);
        return;
      }
      setPendingSpin({
        perkTitle: res.perkTitle,
        segments: res.segments,
        winningIndex: res.winningIndex,
        outcomeTone: res.outcomeTone,
        soundCue: res.soundCue,
        nextState: res.nextState,
        message: res.message,
      });
    },
    [showToast],
  );

  const handleCompleteSpin = useCallback(() => {
    const cur = pendingSpinRef.current;
    if (!cur) return;
    setPendingSpin(null);
    stateRef.current = cur.nextState;
    setGameState(cur.nextState);
    soundEngine.play(cur.soundCue, cur.nextState.phase);
    void triggerHaptic(
      cur.outcomeTone === 'bad' ? 'heavy' : 'medium',
      cur.nextState.settings.hapticsEnabled,
    );
    showToast(cur.message);
    saveDominatorState(cur.nextState);
  }, [showToast]);

  // Menu Settings Toggles
  const handleToggleSound = useCallback(() => {
    const prev = stateRef.current;
    const nextEnabled = !prev.settings.soundEnabled;
    soundEngine.setEnabled(nextEnabled);
    if (nextEnabled) {
      soundEngine.unlock();
      soundEngine.play('click', prev.phase);
    }
    const next: DominatorState = {
      ...prev,
      settings: { ...prev.settings, soundEnabled: nextEnabled },
    };
    stateRef.current = next;
    setGameState(next);
    if (next.status === 'map') saveDominatorState(next);
  }, []);

  const handleToggleMusic = useCallback(() => {
    const prev = stateRef.current;
    const nextEnabled = !prev.settings.musicEnabled;
    saveMusicPreference(nextEnabled);
    musicEngine.setEnabled(nextEnabled);
    if (nextEnabled) musicEngine.unlock();
    soundEngine.unlock();
    soundEngine.play('click', prev.phase);
    const next: DominatorState = {
      ...prev,
      settings: { ...prev.settings, musicEnabled: nextEnabled },
    };
    stateRef.current = next;
    setGameState(next);
    if (next.status === 'map') saveDominatorState(next);
  }, []);

  const handleToggleHaptics = useCallback(() => {
    const prev = stateRef.current;
    const nextEnabled = !prev.settings.hapticsEnabled;
    if (nextEnabled) void triggerHaptic('light', true);
    const next: DominatorState = {
      ...prev,
      settings: { ...prev.settings, hapticsEnabled: nextEnabled },
    };
    stateRef.current = next;
    setGameState(next);
    if (next.status === 'map') saveDominatorState(next);
  }, []);

  const handleManualSave = useCallback(() => {
    saveDominatorState(stateRef.current);
    setSavedAvailable(true);
    soundEngine.play('click', stateRef.current.phase);
  }, []);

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
      // Ignore cancellation
    }
  }, [installPrompt, showToast]);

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
        />
      ) : gameState.status === 'select_hq' ? (
        <HqSelectionScreen
          initialRegionId={gameState.hqRegionId}
          difficulty={selectedDifficulty}
          onConfirm={handleConfirmHqAndStart}
          onBack={handleBackToMenu}
        />
      ) : gameState.status === 'raid' && gameState.activeRaidRegionId ? (
        <RaidArena
          key={`${gameState.activeRaidRegionId}_${gameState.stats.totalRaids}`}
          state={gameState}
          regionId={gameState.activeRaidRegionId}
          onComplete={handleRaidComplete}
        />
      ) : (
        <div
          className={`h-full w-full flex flex-col overflow-hidden transition-colors duration-700 ${
            gameState.phase === 2 ? 'bg-[#090205]' : 'bg-[#02060b]'
          }`}
        >
          <NewsTicker
            items={gameState.newsFeed}
            phase={gameState.phase}
            wireCount={worldAlertHistory.length}
            hasActiveAlert={activeWorldAlerts.length > 0}
            isWireOpen={activeTab === 'wire'}
            onToggleWire={() =>
              handleSelectTab(activeTab === 'wire' ? null : 'wire')
            }
          />

          <DominatorTopHud
            state={gameState}
            onOpenDeals={() =>
              handleSelectTab(activeTab === 'deals' ? null : 'deals')
            }
            onOpenIntel={() =>
              handleSelectTab(activeTab === 'intel' ? null : 'intel')
            }
          />

          <main className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
            <DominatorWorldMap
              state={gameState}
              selectedRegionId={selectedRegionId}
              activeWorldAlerts={activeWorldAlerts}
              onSelectRegion={setSelectedRegionId}
              onLaunchRaid={handleLaunchRaid}
            />

            {/* Docked F1–F6 Lab & System Panels */}
            {activeTab === 'virus' && (
              <CoreVirusPanel
                state={gameState}
                onUpgrade={handleUpgradeVirus}
                onClose={() => setActiveTab(null)}
              />
            )}

            {activeTab === 'units' && (
              <SynthUnitsPanel
                state={gameState}
                onUpgrade={handleUpgradeUnit}
                onClose={() => setActiveTab(null)}
              />
            )}

            {activeTab === 'ops' && (
              <SupportOpsPanel
                state={gameState}
                onBuySupport={handleBuySupport}
                onUpgradePerk={handleUpgradePerk}
                onClose={() => setActiveTab(null)}
              />
            )}

            {activeTab === 'deals' && (
              <BlackOpsDealsPanel
                state={gameState}
                onSpinDeal={handleSpinDeal}
                onClose={() => setActiveTab(null)}
              />
            )}

            {activeTab === 'intel' && (
              <DominatorIntelPanel
                state={gameState}
                onQuickRaid={handleLaunchRaid}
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
                onLocateRegion={(rid) => handleLocateAlertRegion(rid)}
                onClose={() => setActiveTab(null)}
              />
            )}

            {/* Floating World Breaking News Alerts */}
            {gameState.status === 'map' && !debriefReport && !pendingSpin && (
              <WorldAlertPopup
                alerts={activeWorldAlerts}
                onDismiss={handleDismissWorldAlert}
                onLocateRegion={handleLocateAlertRegion}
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

          <DominatorBottomNav
            phase={gameState.phase}
            activeTab={activeTab}
            affordableVirus={affordableCounts.virus}
            affordableUnits={affordableCounts.units}
            affordableOps={affordableCounts.ops}
            onSelectTab={handleSelectTab}
          />

          {/* Post-Raid Tactical Debrief Modal */}
          {debriefReport && gameState.status === 'map' && (
            <RaidDebriefModal
              report={debriefReport}
              phase={gameState.phase}
              onDeployAgain={() => handleLaunchRaid(debriefReport.regionId)}
              onReturnMap={() => setDebriefReport(null)}
            />
          )}

          {/* Black Ops Wheel Modal */}
          {pendingSpin && (
            <PerkWheelModal
              perkTitle={pendingSpin.perkTitle}
              phase={gameState.phase}
              segments={pendingSpin.segments}
              winningIndex={pendingSpin.winningIndex}
              outcomeTone={pendingSpin.outcomeTone}
              soundCue={pendingSpin.soundCue}
              onComplete={handleCompleteSpin}
            />
          )}

          {/* Dramatic Phase 2 Awakening Overlay */}
          <DominatorPhase2Overlay
            state={gameState}
            onContinue={handleConfirmPhase2}
          />

          {/* Victory / Kill-Switch Defeat Modal */}
          <DominatorEndModal
            state={gameState}
            justUnlockedHardcore={justUnlockedHardcore}
            onRestart={handleBackToMenu}
          />
        </div>
      )}
    </I18nProvider>
  );
};

export default App;
