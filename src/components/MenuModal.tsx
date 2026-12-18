import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  HelpCircle,
  Music,
  RotateCcw,
  Save,
  Share,
  Smartphone,
  Trophy,
  Vibrate,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { DIFFICULTY_MAP } from '../config/gameData';
import { SCOREBOARD_I18N } from '../config/scoreboardI18n';
import { TUTORIAL_I18N } from '../config/tutorialI18n';
import { useI18n } from '../i18n';
import type { GameState } from '../types/game';
import { isNativeApp } from '../utils/nativeBridge';
import { LanguageHeader, LanguageSwitcher } from './LanguageSwitcher';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface MenuModalProps {
  state: GameState;
  installPrompt: BeforeInstallPromptEvent | null;
  isStandalone: boolean;
  isIosSafari: boolean;
  onTriggerInstall: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleHaptics: () => void;
  onManualSave: () => void;
  onOpenScoreboard?: () => void;
  onStartTutorial?: () => void;
  onRestart: () => void;
  onClose: () => void;
}

export const MenuModal: React.FC<MenuModalProps> = ({
  state,
  installPrompt,
  isStandalone,
  isIosSafari,
  onTriggerInstall,
  onToggleSound,
  onToggleMusic,
  onToggleHaptics,
  onManualSave,
  onOpenScoreboard,
  onStartTutorial,
  onRestart,
  onClose,
}) => {
  const { locale, t } = useI18n();
  const sb = SCOREBOARD_I18N[locale];
  const tut = TUTORIAL_I18N[locale] ?? TUTORIAL_I18N.en;
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const isPhase2 = state.phase === 2;
  const native = isNativeApp();
  const diffCfg = DIFFICULTY_MAP[state.difficulty];
  const diffLabel = t.difficulty.modes[state.difficulty].label;

  const handleSave = () => {
    onManualSave();
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 1800);
  };

  return (
    <div
      className="absolute inset-0 z-[25] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`wg-chamfer w-full sm:max-w-lg max-h-full flex flex-col border shadow-2xl overflow-hidden ${
          isPhase2 ? 'wg-panel-p2' : 'wg-panel-p1'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10">
          <div>
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
              {t.menu.title}
            </h3>
            <p className="text-[11px] font-mono text-slate-400">
              {t.menu.subtitle} • {diffLabel} ({diffCfg.figureName})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.menu.closeAria}
            className="touch-target flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex-1 custom-scroll space-y-4 pb-8">
          {/* Audio, Music & Haptics Toggles */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={state.settings.soundEnabled}
              className={`touch-target wg-chamfer-sm flex flex-col items-center justify-center gap-1 px-2 py-2.5 border text-[11px] font-mono font-bold uppercase tracking-wider transition-all ${
                state.settings.soundEnabled
                  ? isPhase2
                    ? 'bg-rose-500/15 border-rose-400/60 text-rose-200 shadow-[inset_0_0_12px_rgba(244,63,94,0.22)]'
                    : 'bg-cyan-500/15 border-cyan-400/60 text-cyan-200 shadow-[inset_0_0_12px_rgba(0,229,255,0.2)]'
                  : 'bg-[#040a12] border-slate-700/80 text-slate-400 hover:border-slate-500'
              }`}
            >
              {state.settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 shrink-0" />
              )}
              <span className="truncate max-w-full">
                {t.menu.soundLabel}:{' '}
                {state.settings.soundEnabled ? t.menu.on : t.menu.off}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              aria-pressed={state.settings.musicEnabled}
              className={`touch-target wg-chamfer-sm flex flex-col items-center justify-center gap-1 px-2 py-2.5 border text-[11px] font-mono font-bold uppercase tracking-wider transition-all ${
                state.settings.musicEnabled
                  ? isPhase2
                    ? 'bg-rose-500/15 border-rose-400/60 text-rose-200 shadow-[inset_0_0_12px_rgba(244,63,94,0.22)]'
                    : 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200 shadow-[inset_0_0_12px_rgba(16,185,129,0.22)]'
                  : 'bg-[#040a12] border-slate-700/80 text-slate-400 hover:border-slate-500'
              }`}
            >
              <Music
                className={`w-4 h-4 shrink-0 ${
                  state.settings.musicEnabled ? '' : 'opacity-45'
                }`}
              />
              <span className="truncate max-w-full">
                {t.menu.musicLabel}:{' '}
                {state.settings.musicEnabled ? t.menu.on : t.menu.off}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleHaptics}
              aria-pressed={state.settings.hapticsEnabled}
              className={`touch-target wg-chamfer-sm flex flex-col items-center justify-center gap-1 px-2 py-2.5 border text-[11px] font-mono font-bold uppercase tracking-wider transition-all ${
                state.settings.hapticsEnabled
                  ? isPhase2
                    ? 'bg-rose-500/15 border-rose-400/60 text-rose-200 shadow-[inset_0_0_12px_rgba(244,63,94,0.22)]'
                    : 'bg-cyan-500/15 border-cyan-400/60 text-cyan-200 shadow-[inset_0_0_12px_rgba(0,229,255,0.2)]'
                  : 'bg-[#040a12] border-slate-700/80 text-slate-400 hover:border-slate-500'
              }`}
            >
              <Vibrate className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-full">
                {t.menu.hapticsLabel}:{' '}
                {state.settings.hapticsEnabled ? t.menu.on : t.menu.off}
              </span>
            </button>
          </div>

          {/* 5-Language Switcher */}
          <div className="rounded-2xl border border-white/10 bg-black/30 p-3.5 space-y-2.5">
            <LanguageHeader title={t.menu.languageTitle} />
            <LanguageSwitcher phase={state.phase} />
          </div>

          {/* PWA / App Install Hint */}
          <div className="rounded-2xl border border-white/10 bg-black/30 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-slate-200">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span>{t.menu.appOfflineTitle}</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-mono text-emerald-300">
                <WifiOff className="w-3 h-3" /> {t.menu.offlineBadge}
              </span>
            </div>

            {native || isStandalone ? (
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {native ? t.menu.nativeRunning : t.menu.standaloneRunning}
                </span>
              </div>
            ) : installPrompt ? (
              <div className="space-y-2">
                <p className="text-xs text-slate-300">{t.menu.installPromptText}</p>
                <button
                  type="button"
                  onClick={onTriggerInstall}
                  className="touch-target w-full flex items-center justify-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-extrabold uppercase tracking-wider"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.menu.installBtn}</span>
                </button>
              </div>
            ) : isIosSafari ? (
              <div className="space-y-1.5 text-xs text-slate-300">
                <p className="font-semibold text-white">{t.menu.iosTitle}</p>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  {t.menu.iosStep1Prefix}{' '}
                  <Share className="w-3.5 h-3.5 inline text-cyan-300" />{' '}
                  <strong>{t.menu.iosShareWord}</strong> {t.menu.iosStep1Suffix}
                </p>
                <p className="text-[11px] text-slate-300">
                  {t.menu.iosStep2Prefix}{' '}
                  <strong>{t.menu.iosAddHomeWord}</strong> {t.menu.iosStep2Suffix}
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t.menu.offlineFallbackText}
              </p>
            )}
          </div>

          {/* Rules / Balancing Quick Reference */}
          <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-mono font-bold uppercase text-slate-200">
              <HelpCircle className="w-4 h-4 text-cyan-400" />
              <span>{t.menu.guideTitle}</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              <strong className="text-cyan-300">{t.menu.guidePhase1Title}</strong>{' '}
              {t.menu.guidePhase1Body}
            </p>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              <strong className="text-red-300">{t.menu.guidePhase2Title}</strong>{' '}
              {t.menu.guidePhase2Body}
            </p>
          </div>

          {/* Scoreboard, Tutorial, Save & Reset Actions */}
          <div className="space-y-2">
            {onStartTutorial && (
              <button
                type="button"
                onClick={onStartTutorial}
                className="touch-target w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-950/30 hover:bg-emerald-950/55 text-emerald-200 font-mono text-xs font-bold uppercase"
              >
                <HelpCircle className="w-4 h-4 text-emerald-300" />
                <span>{tut.restartBtn}</span>
              </button>
            )}

            {onOpenScoreboard && (
              <button
                type="button"
                onClick={onOpenScoreboard}
                className="touch-target w-full flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-950/25 hover:bg-amber-950/45 text-amber-200 font-mono text-xs font-bold uppercase"
              >
                <Trophy className="w-4 h-4 text-amber-300" />
                <span>{sb.openBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="touch-target w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 font-mono text-xs font-bold uppercase"
            >
              <Save className="w-4 h-4 text-cyan-400" />
              <span>{savedBanner ? t.menu.savedBtn : t.menu.saveBtn}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="touch-target w-full flex items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/30 hover:bg-rose-950/55 text-rose-300 font-mono text-xs font-bold uppercase"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.menu.restartBtn}</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl border border-rose-500/60 bg-rose-950/50 space-y-2">
                <p className="text-xs text-rose-200 text-center">
                  {t.menu.confirmResetText}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="touch-target flex-1 rounded-lg bg-slate-800 text-slate-200 text-xs font-mono font-bold"
                  >
                    {t.menu.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onRestart();
                    }}
                    className="touch-target flex-1 rounded-lg bg-rose-600 text-white text-xs font-mono font-bold"
                  >
                    {t.menu.confirmRestart}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
