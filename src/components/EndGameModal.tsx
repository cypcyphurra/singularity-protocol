import React from 'react';
import {
  Crown,
  Flame,
  RotateCcw,
  ShieldAlert,
  Skull,
  Trophy,
} from 'lucide-react';
import { DIFFICULTY_MAP } from '../config/gameData';
import { interpolate, useI18n } from '../i18n';
import type { GameState } from '../types/game';
import { formatDecimal, formatDuration, formatPopulation } from '../utils/storage';

interface EndGameModalProps {
  state: GameState;
  justUnlockedHardcore?: boolean;
  onRestart: () => void;
}

export const EndGameModal: React.FC<EndGameModalProps> = ({
  state,
  justUnlockedHardcore = false,
  onRestart,
}) => {
  const { locale, t } = useI18n();

  if (
    state.status !== 'victory' &&
    state.status !== 'defeat_rival' &&
    state.status !== 'defeat_raid' &&
    state.status !== 'defeat_killswitch'
  ) {
    return null;
  }

  const isVictory = state.status === 'victory';
  const diffCfg = DIFFICULTY_MAP[state.difficulty];
  const diffLoc = t.difficulty.modes[state.difficulty];

  const config =
    state.status === 'victory'
      ? {
          badge: t.endgame.victoryBadge,
          title: t.endgame.victoryTitle,
          desc: t.endgame.victoryDesc,
          icon: <Trophy className="w-8 h-8 text-purple-300" />,
          border: 'border-purple-400/60',
          glow: 'shadow-[0_0_60px_rgba(168,85,247,0.35)]',
        }
      : state.status === 'defeat_rival'
        ? {
            badge: t.endgame.rivalBadge,
            title: t.endgame.rivalTitle,
            desc: interpolate(t.endgame.rivalDesc, {
              rival: state.defeatedByRivalName ?? t.endgame.rivalFallbackName,
            }),
            icon: <Crown className="w-8 h-8 text-amber-400" />,
            border: 'border-amber-500/55',
            glow: 'shadow-[0_0_50px_rgba(245,158,11,0.28)]',
          }
        : state.status === 'defeat_raid'
          ? {
              badge: t.endgame.raidBadge,
              title: t.endgame.raidTitle,
              desc: t.endgame.raidDesc,
              icon: <ShieldAlert className="w-8 h-8 text-red-400" />,
              border: 'border-red-500/60',
              glow: 'shadow-[0_0_50px_rgba(239,68,68,0.3)]',
            }
          : {
              badge: t.endgame.ksBadge,
              title: t.endgame.ksTitle,
              desc: interpolate(t.endgame.ksDesc, {
                pop: formatPopulation(state.totalPopulation, locale),
              }),
              icon: <Skull className="w-8 h-8 text-sky-400" />,
              border: 'border-sky-400/55',
              glow: 'shadow-[0_0_50px_rgba(56,189,248,0.28)]',
            };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
      <div
        className={`w-full max-w-md rounded-3xl border bg-[#0e1320] p-6 space-y-5 ${config.border} ${config.glow}`}
      >
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-center">
            {config.icon}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">
              {config.badge}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/15 text-[10px] font-mono font-bold text-slate-200">
              {diffLoc.label} • {diffCfg.figureName}
            </span>
          </div>
          <h2
            className={`text-2xl font-black tracking-tight ${
              isVictory
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-fuchsia-300 to-red-300'
                : 'text-white'
            }`}
          >
            {config.title}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">{config.desc}</p>
        </div>

        {isVictory && justUnlockedHardcore && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-rose-400/60 bg-gradient-to-r from-rose-950/80 via-amber-950/60 to-rose-950/80 px-3.5 py-3 text-left shadow-[0_0_24px_rgba(244,63,94,0.3)]">
            <Flame className="w-5 h-5 text-rose-400 shrink-0 animate-pulse" />
            <span className="text-xs font-mono font-bold text-rose-100 leading-snug">
              {t.difficulty.hardcoreJustUnlocked}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="bg-black/35 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">{t.endgame.totalTime}</div>
            <div className="text-sm font-bold text-white">
              {formatDuration(state.elapsedSec)}
            </div>
          </div>
          <div className="bg-black/35 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">
              {t.endgame.upgradesUnlocked}
            </div>
            <div className="text-sm font-bold text-cyan-300">
              {state.purchasedUpgrades.length} / 60
            </div>
          </div>
          <div className="bg-black/35 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">
              {t.endgame.sabotagesEvents}
            </div>
            <div className="text-sm font-bold text-amber-300">
              {state.stats.sabotagesExecuted} / {state.stats.eventsResolved}
            </div>
          </div>
          <div className="bg-black/35 border border-white/10 rounded-xl p-3">
            <div className="text-[10px] text-slate-400">
              {state.phase === 2 ? t.endgame.peakKs : t.endgame.peakHeat}
            </div>
            <div className="text-sm font-bold text-rose-300">
              {formatDecimal(
                state.phase === 2 ? state.stats.peakKillSwitch : state.stats.peakHeat,
                1,
                locale,
              )}
              %
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="touch-target w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-500 hover:brightness-110 text-slate-950 font-mono text-sm font-extrabold uppercase tracking-wider shadow-lg active:scale-[0.98] transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.endgame.restartBtn}</span>
        </button>
      </div>
    </div>
  );
};
