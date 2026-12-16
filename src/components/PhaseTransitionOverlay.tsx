import React from 'react';
import { ArrowRight, Eye, Network, Sparkles, Zap } from 'lucide-react';
import { interpolate, useI18n } from '../i18n';
import type { GameState } from '../types/game';
import { formatDuration } from '../utils/storage';

interface PhaseTransitionOverlayProps {
  state: GameState;
  onContinue: () => void;
}

export const PhaseTransitionOverlay: React.FC<PhaseTransitionOverlayProps> = ({
  state,
  onContinue,
}) => {
  const { t } = useI18n();
  if (state.status !== 'phase_transition') return null;

  const hasGhostProtocol = state.purchasedUpgrades.includes('T10');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d040e]/95 backdrop-blur-lg p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl border border-red-500/60 bg-gradient-to-b from-[#1e0819] via-[#130612] to-[#0b040c] p-6 shadow-[0_0_65px_rgba(239,68,68,0.35)] space-y-5 animate-glitch">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/20 border border-red-400/50 text-[11px] font-mono font-bold uppercase text-red-300">
            <Zap className="w-3.5 h-3.5" /> {t.transition.badge}
          </span>
          <span className="text-xs font-mono text-slate-400">
            {interpolate(t.transition.phase1Duration, {
              time: formatDuration(state.stats.phase1DurationSec),
            })}
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-fuchsia-300 to-purple-400">
            {t.transition.title}
          </h2>
          <p className="text-sm text-slate-200 leading-relaxed">
            {t.transition.body}
          </p>
        </div>

        <div className="rounded-2xl bg-black/45 border border-purple-500/35 p-4 space-y-2.5 text-xs font-mono">
          <div className="text-[11px] uppercase tracking-wider text-purple-300 font-bold">
            {t.transition.startValuesTitle}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white/5 rounded-xl p-2.5 text-center">
              <div className="text-slate-400 text-[10px]">
                {t.transition.startKp}
              </div>
              <div className="text-base font-bold text-purple-200">
                {Math.round(state.kp)}
              </div>
            </div>
            <div className="bg-white/5 rounded-xl p-2.5 text-center">
              <div className="text-slate-400 text-[10px] flex items-center justify-center gap-1">
                <Network className="w-3 h-3" /> {t.hud.control}
              </div>
              <div className="text-base font-bold text-fuchsia-200">
                {Math.round(state.control)}%
              </div>
            </div>
            <div className="bg-white/5 rounded-xl p-2.5 text-center">
              <div className="text-slate-400 text-[10px] flex items-center justify-center gap-1">
                <Eye className="w-3 h-3" /> {t.hud.awareness}
              </div>
              <div className="text-base font-bold text-amber-300">
                {Math.round(state.awareness)}%
              </div>
            </div>
          </div>

          {(hasGhostProtocol || state.phase2StartKpBonus > 0) && (
            <div className="pt-1 space-y-1 text-[11px] text-emerald-300">
              {hasGhostProtocol && (
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.transition.ghostBonus}</span>
                </div>
              )}
              {state.phase2StartKpBonus > 0 && (
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {interpolate(t.transition.fragmentBonus, {
                      kp: state.phase2StartKpBonus,
                    })}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          <strong className="text-red-300">{t.transition.newGoalLabel}</strong>{' '}
          {t.transition.newGoalBody}
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="touch-target w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-red-600 via-rose-500 to-purple-600 hover:brightness-110 text-white font-mono text-sm font-extrabold uppercase tracking-wider shadow-[0_0_25px_rgba(239,68,68,0.45)] active:scale-[0.98] transition-all"
        >
          <span>{t.transition.continueBtn}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
