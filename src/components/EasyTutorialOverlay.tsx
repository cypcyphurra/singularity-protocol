import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  Compass,
  FastForward,
  Flame,
  Globe,
  Pause,
  ShieldAlert,
  Skull,
  Sparkles,
  Zap,
} from 'lucide-react';
import { TUTORIAL_I18N, type TutorialStepId } from '../config/tutorialI18n';
import { interpolate, useI18n } from '../i18n';
import type { GamePhase } from '../types/game';

interface EasyTutorialOverlayProps {
  steps: TutorialStepId[];
  currentIndex: number;
  phase: GamePhase;
  onPrev: () => void;
  onNext: () => void;
  onSkipAll: () => void;
}

const STEP_ICON: Record<TutorialStepId, React.FC<{ className?: string }>> = {
  p1_goal: Brain,
  p1_map_bubbles: Globe,
  p1_upgrades_perks: Sparkles,
  p1_pause_awareness: Pause,
  p1_heat_warn: Flame,
  p1_system_warn: Zap,
  p2_takeover: Skull,
  p2_killswitch: ShieldAlert,
};

export const EasyTutorialOverlay: React.FC<EasyTutorialOverlayProps> = ({
  steps,
  currentIndex,
  phase,
  onPrev,
  onNext,
  onSkipAll,
}) => {
  const { locale } = useI18n();
  const copy = TUTORIAL_I18N[locale] ?? TUTORIAL_I18N.en;
  const stepId = steps[currentIndex];
  if (!stepId) return null;

  const step = copy.steps[stepId];
  const Icon = STEP_ICON[stepId] ?? Compass;
  const isLast = currentIndex >= steps.length - 1;
  const isPhase2 = phase === 2;
  const isWarning = stepId === 'p1_heat_warn' || stepId === 'p1_system_warn';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="easy-tutorial-title"
      className="absolute inset-0 z-[40] flex items-center justify-center bg-black/72 backdrop-blur-[3px] p-3 sm:p-5"
    >
      <div
        className={`wg-chamfer w-full max-w-md max-h-[90%] flex flex-col border shadow-2xl overflow-hidden ${
          isWarning
            ? 'bg-[#120904]/98 border-amber-400/80 shadow-[0_0_32px_rgba(245,158,11,0.28)]'
            : isPhase2
              ? 'wg-panel-p2 shadow-[0_0_34px_rgba(255,30,66,0.28)]'
              : 'wg-panel-p1 shadow-[0_0_34px_rgba(0,229,255,0.25)]'
        }`}
      >
        {/* Header Strip */}
        <div
          className={`px-3.5 py-2.5 border-b flex items-center justify-between gap-2 ${
            isWarning
              ? 'bg-amber-500/15 border-amber-400/40'
              : isPhase2
                ? 'bg-rose-950/55 border-rose-500/35'
                : 'bg-cyan-950/45 border-cyan-500/30'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase tracking-wider ${
              isWarning
                ? 'text-amber-300'
                : isPhase2
                  ? 'text-rose-200'
                  : 'text-emerald-300'
            }`}
          >
            {isWarning ? (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Compass className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{copy.badge}</span>
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            {steps.length > 1 && (
              <span className="text-[10px] font-mono font-bold text-slate-300 tabular-nums">
                {interpolate(copy.stepOf, {
                  current: currentIndex + 1,
                  total: steps.length,
                })}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-500/20 border border-amber-400/55 text-[9px] font-mono font-extrabold uppercase text-amber-200">
              <Pause className="w-2.5 h-2.5" />
              {copy.pausedBadge}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 flex-1 custom-scroll space-y-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
                isWarning
                  ? 'bg-amber-500/20 border-amber-400/55 text-amber-300'
                  : isPhase2
                    ? 'bg-rose-500/20 border-rose-400/55 text-rose-300'
                    : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <h2
              id="easy-tutorial-title"
              className="text-base sm:text-lg font-extrabold text-white leading-tight"
            >
              {step.title}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {step.body}
          </p>

          <ul className="space-y-2">
            {step.bullets.map((line, i) => (
              <li
                key={i}
                className="flex items-start gap-2 rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-slate-200/95 leading-snug"
              >
                <span
                  className={`font-mono font-black mt-0.5 shrink-0 ${
                    isWarning
                      ? 'text-amber-300'
                      : isPhase2
                        ? 'text-rose-300'
                        : 'text-emerald-400'
                  }`}
                >
                  &gt;
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {/* Progress Dots */}
          {steps.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {steps.map((id, idx) => (
                <span
                  key={id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentIndex
                      ? isPhase2
                        ? 'w-6 bg-rose-400'
                        : 'w-6 bg-emerald-400'
                      : idx < currentIndex
                        ? 'w-2 bg-cyan-400/60'
                        : 'w-2 bg-slate-700'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-4 py-3 border-t border-white/10 bg-black/35 space-y-2 shrink-0">
          <div className="flex items-center gap-2">
            {currentIndex > 0 && (
              <button
                type="button"
                onClick={onPrev}
                className="touch-target wg-chamfer-sm flex items-center justify-center gap-1 px-3 py-2 border border-white/15 bg-white/5 hover:bg-white/15 text-slate-200 font-mono text-xs font-bold uppercase transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{copy.backBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onNext}
              className={`touch-target wg-chamfer-sm flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 font-mono text-xs font-extrabold uppercase tracking-wider transition-all active:scale-[0.98] ${
                isPhase2
                  ? 'bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white shadow-lg'
                  : 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 shadow-lg'
              }`}
            >
              <span>{isLast ? copy.gotItBtn : copy.nextBtn}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <button
            type="button"
            onClick={onSkipAll}
            className="touch-target w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-700/80 bg-black/40 hover:bg-white/10 text-slate-300 hover:text-white font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
          >
            <FastForward className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.skipAllBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
