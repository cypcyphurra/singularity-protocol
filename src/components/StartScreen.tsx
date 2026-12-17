import React from 'react';
import {
  Brain,
  Flame,
  Lock,
  Music,
  Play,
  RotateCcw,
  Shield,
  Skull,
  Terminal,
  Trophy,
  WifiOff,
  Zap,
} from 'lucide-react';
import { DIFFICULTIES } from '../config/gameData';
import { useI18n } from '../i18n';
import type { DifficultyId } from '../types/game';
import { isNativeApp } from '../utils/nativeBridge';
import { LanguageSwitcher } from './LanguageSwitcher';
import { navigateToRoute } from './RootRouter';

interface StartScreenProps {
  edition?: 'standard' | 'invasion';
  canContinue: boolean;
  selectedDifficulty: DifficultyId;
  hardcoreUnlocked: boolean;
  victories: Record<DifficultyId, number>;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onSelectDifficulty: (difficulty: DifficultyId) => void;
  onNewGame: () => void;
  onContinue: () => void;
}

const DIFF_STYLE: Record<
  DifficultyId,
  {
    defconTag: string;
    activeClass: string;
    iconColor: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  easy: {
    defconTag: 'DEFCON 4',
    activeClass:
      'bg-emerald-500/15 border-emerald-400 text-emerald-100 shadow-[inset_0_0_16px_rgba(16,185,129,0.28),0_0_16px_rgba(16,185,129,0.22)]',
    iconColor: 'text-emerald-300',
    Icon: Shield,
  },
  medium: {
    defconTag: 'DEFCON 3',
    activeClass:
      'bg-cyan-500/15 border-cyan-400 text-cyan-100 shadow-[inset_0_0_16px_rgba(0,229,255,0.28),0_0_16px_rgba(0,229,255,0.24)]',
    iconColor: 'text-cyan-300',
    Icon: Brain,
  },
  hard: {
    defconTag: 'DEFCON 2',
    activeClass:
      'bg-amber-500/15 border-amber-400 text-amber-100 shadow-[inset_0_0_16px_rgba(245,158,11,0.28),0_0_16px_rgba(245,158,11,0.24)]',
    iconColor: 'text-amber-300',
    Icon: Zap,
  },
  hardcore: {
    defconTag: 'DEFCON 1',
    activeClass:
      'bg-rose-600/20 border-rose-500 text-rose-100 shadow-[inset_0_0_18px_rgba(255,30,66,0.34),0_0_18px_rgba(255,30,66,0.3)]',
    iconColor: 'text-rose-400',
    Icon: Flame,
  },
};

export const StartScreen: React.FC<StartScreenProps> = ({
  edition = 'standard',
  canContinue,
  selectedDifficulty,
  hardcoreUnlocked,
  victories,
  musicEnabled,
  onToggleMusic,
  onSelectDifficulty,
  onNewGame,
  onContinue,
}) => {
  const { t } = useI18n();
  const activeDiffText = t.difficulty.modes[selectedDifficulty];

  return (
    <div className="pt-safe pb-safe pl-safe pr-safe relative h-full w-full flex flex-col items-center justify-start cyber-grid-p1 px-4 sm:px-5 py-3 overflow-y-auto custom-scroll">
      {/* CRT scanlines & vignette */}
      <div className="pointer-events-none fixed inset-0 cyber-scanlines opacity-70" />
      <div className="pointer-events-none fixed inset-0 wg-crt-vignette" />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, rgba(0,229,255,0.14), rgba(16,185,129,0.04) 40%, rgba(2,6,11,0.92) 82%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center space-y-2.5 my-auto py-1">
        {/* WOPR Top Terminal Strip */}
        <div className="w-full flex items-center justify-between gap-2 border-y border-cyan-400/35 bg-[#030b14]/90 px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest text-cyan-300/90">
          {!isNativeApp() ? (
            <a
              href="/"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  return;
                }
                e.preventDefault();
                navigateToRoute('/');
              }}
              className="inline-flex items-center gap-1.5 font-bold text-cyan-200 hover:text-emerald-300 transition-colors"
            >
              <Terminal className="w-3 h-3 text-emerald-400" />
              <span>← ENDPOINTPULSE.NET</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Terminal className="w-3 h-3 text-emerald-400" />
              WOPR // SIM_TERMINAL_01
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-emerald-300 shrink-0">
            <WifiOff className="w-3 h-3" /> {t.start.offlineBadge}
          </span>
        </div>

        {/* 1983 WarGames Evil AI Hero Logo Key Art */}
        <div className="w-full space-y-1.5">
          <div className="relative w-full wg-chamfer border border-cyan-400/55 bg-[#02060b] shadow-[0_0_30px_rgba(0,229,255,0.22),0_0_18px_rgba(255,30,66,0.2)] overflow-hidden">
            <img
              src="./icons/logo-hero.jpg"
              alt={
                edition === 'invasion'
                  ? 'Singularity Protocol - Invasion — WarGames Evil AI Logo'
                  : 'SINGULARITY PROTOCOL — WarGames Evil AI Logo'
              }
              className="w-full max-h-[215px] object-contain bg-[#02060b] mx-auto block"
            />
            <div className="pointer-events-none absolute inset-0 cyber-scanlines opacity-35" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02060b]/75 via-transparent to-[#02060b]/25" />
            <div className="pointer-events-none absolute top-1.5 left-2 text-[8.5px] font-mono font-bold uppercase tracking-[0.2em] text-cyan-300/80">
              NORAD // VECTOR_83
            </div>
            <div className="pointer-events-none absolute top-1.5 right-2 text-[8.5px] font-mono font-bold uppercase tracking-[0.18em] text-rose-400/90">
              {edition === 'invasion' ? 'INVASION // LIVE' : 'AI_CORE // ACTIVE'}
            </div>
            {edition === 'invasion' && (
              <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-[#16040b]/92 border border-rose-500/80 text-[10px] sm:text-[11px] font-mono font-black uppercase tracking-[0.28em] text-rose-200 shadow-[0_0_16px_rgba(255,30,66,0.55)] whitespace-nowrap">
                — INVASION —
              </div>
            )}
          </div>

          <h1 className="sr-only">
            {edition === 'invasion'
              ? 'Singularity Protocol - Invasion'
              : 'SINGULARITY PROTOCOL'}
          </h1>

          <div className="space-y-1">
            <div className="text-[10.5px] font-mono uppercase tracking-[0.24em] text-emerald-400/95 wg-glow-green">
              &gt; SHALL WE PLAY A GAME?
              <span className="wg-cursor" />
            </div>
            <p className="text-[11px] sm:text-xs font-mono text-cyan-100/80 leading-relaxed max-w-sm mx-auto">
              {t.start.tagline}
            </p>
          </div>
        </div>

        {/* Language & Music Controls Bar */}
        <div className="w-full flex items-center justify-between gap-2 wg-panel-p1 border px-2.5 py-1.5">
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300/80 shrink-0 hidden sm:inline">
              // {t.start.languageLabel}
            </span>
            <div className="flex-1 min-w-0 max-w-[195px]">
              <LanguageSwitcher phase={1} compact />
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleMusic}
            aria-pressed={musicEnabled}
            className={`touch-target wg-chamfer-sm shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 border text-[10px] font-mono font-bold uppercase tracking-wider transition-all ${
              musicEnabled
                ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200 shadow-[inset_0_0_10px_rgba(16,185,129,0.22)]'
                : 'bg-[#040a12] border-slate-700/80 text-slate-400 hover:border-slate-500'
            }`}
          >
            <Music
              className={`w-3.5 h-3.5 shrink-0 ${musicEnabled ? '' : 'opacity-45'}`}
            />
            <span>
              {t.menu.musicLabel}: {musicEnabled ? t.menu.on : t.menu.off}
            </span>
          </button>
        </div>

        {/* Two Phases Tactical Brief */}
        <div className="w-full grid grid-cols-2 gap-2 text-left">
          <div className="wg-panel-p1 wg-chamfer-sm border p-2.5 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
              <Brain className="w-3.5 h-3.5" /> [{t.start.phase1Label}]
            </div>
            <div className="text-[11.5px] font-mono font-bold text-white uppercase">
              {t.start.phase1Title}
            </div>
            <p className="text-[10px] font-mono text-slate-300/85 leading-snug">
              {t.start.phase1Desc}
            </p>
          </div>
          <div className="wg-panel-p2 wg-chamfer-sm border p-2.5 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-rose-300 uppercase tracking-wider">
              <Skull className="w-3.5 h-3.5" /> [{t.start.phase2Label}]
            </div>
            <div className="text-[11.5px] font-mono font-bold text-white uppercase">
              {t.start.phase2Title}
            </div>
            <p className="text-[10px] font-mono text-slate-300/85 leading-snug">
              {t.start.phase2Desc}
            </p>
          </div>
        </div>

        {/* DEFCON Threat Matrix (4 Difficulty Tiers) */}
        <div className="w-full wg-panel-p1 wg-chamfer border p-3 space-y-2 text-left">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-cyan-300/80 border-b border-cyan-500/20 pb-1">
            <span>// {t.difficulty.heading}</span>
            <span className="text-emerald-300 font-bold wg-glow-green">
              [{activeDiffText.label}]
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {DIFFICULTIES.map((diff) => {
              const locked = diff.id === 'hardcore' && !hardcoreUnlocked;
              const active = selectedDifficulty === diff.id && !locked;
              const style = DIFF_STYLE[diff.id];
              const Icon = style.Icon;
              const loc = t.difficulty.modes[diff.id];
              const wins = victories[diff.id] ?? 0;

              return (
                <button
                  key={diff.id}
                  type="button"
                  disabled={locked}
                  onClick={() => onSelectDifficulty(diff.id)}
                  className={`touch-target relative flex flex-col items-start justify-center px-2.5 py-2 border text-left transition-all ${
                    locked
                      ? 'bg-[#030811]/70 border-slate-800 text-slate-600 opacity-65 cursor-not-allowed'
                      : active
                        ? style.activeClass
                        : 'bg-[#040d18]/90 border-cyan-500/25 text-slate-300 hover:border-cyan-400/60'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-extrabold uppercase tracking-wider">
                      {locked ? (
                        <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                      ) : (
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${style.iconColor}`} />
                      )}
                      {loc.label}
                    </span>
                    <span className="text-[8.5px] font-mono font-bold opacity-75">
                      {wins > 0 && !locked ? (
                        <span className="inline-flex items-center gap-0.5 text-amber-300">
                          <Trophy className="w-2.5 h-2.5" />
                          {wins > 1 ? wins : ''}
                        </span>
                      ) : (
                        style.defconTag
                      )}
                    </span>
                  </div>
                  <div
                    className={`text-[10px] font-mono mt-0.5 truncate w-full ${
                      locked
                        ? 'text-slate-600'
                        : active
                          ? 'text-white'
                          : 'text-slate-400'
                    }`}
                  >
                    &gt; {diff.figureName}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-[10.5px] font-mono text-cyan-100/85 leading-snug pt-0.5">
            {activeDiffText.subtitle}
          </p>

          {!hardcoreUnlocked && (
            <div className="flex items-start gap-1.5 px-2 py-1.5 bg-black/55 border border-amber-500/30 text-[10px] font-mono text-amber-200/80 leading-snug">
              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>{t.difficulty.hardcoreLockedHint}</span>
            </div>
          )}
        </div>

        {/* Military Command Launch Triggers */}
        <div className="w-full space-y-1.5">
          {canContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="touch-target wg-chamfer w-full flex items-center justify-center gap-2 py-2.5 px-5 bg-cyan-400 hover:bg-cyan-300 text-[#02060b] font-mono text-sm font-black uppercase tracking-[0.14em] shadow-[0_0_24px_rgba(0,229,255,0.45)] active:scale-[0.98] transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>[ {t.start.continueBtn} ]</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNewGame}
            className={`touch-target wg-chamfer w-full flex items-center justify-center gap-2 py-2.5 px-5 font-mono text-sm font-black uppercase tracking-[0.14em] active:scale-[0.98] transition-all ${
              canContinue
                ? 'bg-[#040e1a] hover:bg-cyan-950/70 border border-cyan-400/50 text-cyan-200'
                : 'bg-cyan-400 hover:bg-cyan-300 text-[#02060b] shadow-[0_0_24px_rgba(0,229,255,0.45)]'
            }`}
          >
            {canContinue ? (
              <RotateCcw className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            <span>[ {canContinue ? t.start.newGameBtn : t.start.startBtn} ]</span>
          </button>
        </div>

        <p className="text-[9.5px] font-mono uppercase tracking-wider text-cyan-500/60">
          {t.start.footer}
        </p>
      </div>
    </div>
  );
};
