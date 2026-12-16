import React from 'react';
import { AlertOctagon, ShieldAlert } from 'lucide-react';
import { EVENT_MAP } from '../config/gameData';
import { interpolate, useI18n } from '../i18n';
import type { GameState } from '../types/game';

interface EventModalProps {
  state: GameState;
  onChoose: (choiceId: 'A' | 'B' | 'C') => void;
}

export const EventModal: React.FC<EventModalProps> = ({ state, onChoose }) => {
  const { t } = useI18n();

  if (!state.activeEventId) return null;
  const ev = EVENT_MAP[state.activeEventId];
  if (!ev) return null;

  const locEv = t.eventsData[ev.id];
  const isPhase2 = state.phase === 2;

  const canAffordChoice = (costRp?: number, costKp?: number): boolean => {
    if (costRp && (state.funding ?? 0) < costRp) return false;
    if (costKp && state.kp < costKp) return false;
    return true;
  };

  const anyAffordable = ev.choices.some((c) =>
    canAffordChoice(c.outcome.costRp, c.outcome.costKp),
  );
  const cheapestChoiceId = [...ev.choices].sort((a, b) => {
    const ca = (a.outcome.costRp ?? 0) + (a.outcome.costKp ?? 0);
    const cb = (b.outcome.costRp ?? 0) + (b.outcome.costKp ?? 0);
    return ca - cb;
  })[0].id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        className={`wg-chamfer w-full max-w-lg max-h-[90dvh] flex flex-col border shadow-2xl overflow-hidden animate-glitch ${
          isPhase2
            ? 'wg-panel-p2 shadow-[0_0_40px_rgba(255,30,66,0.3)]'
            : 'wg-panel-p1 shadow-[0_0_40px_rgba(0,229,255,0.26)]'
        }`}
      >
        <div
          className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
            isPhase2
              ? 'bg-red-950/50 border-red-500/35'
              : 'bg-cyan-950/40 border-cyan-500/25'
          }`}
        >
          <div className="flex items-center gap-2">
            {isPhase2 ? (
              <AlertOctagon className="w-5 h-5 text-red-400 shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-cyan-400 shrink-0" />
            )}
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-200">
              {interpolate(t.events.dilemmaHeader, {
                num: ev.number,
                phase: ev.phase,
              })}
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/40 text-slate-300 border border-white/10">
            {t.events.pausedBadge}
          </span>
        </div>

        <div className="p-4 sm:p-5 custom-scroll space-y-4">
          <div>
            <h2
              id="event-modal-title"
              className="text-lg sm:text-xl font-extrabold text-white leading-tight"
            >
              {locEv.title}
            </h2>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
              {locEv.situation}
            </p>
          </div>

          <div className="space-y-2.5">
            {ev.choices.map((choice) => {
              const locChoice = locEv.choices[choice.id];
              const affordable =
                canAffordChoice(choice.outcome.costRp, choice.outcome.costKp) ||
                (!anyAffordable && choice.id === cheapestChoiceId);

              const fallbackNote =
                !anyAffordable && choice.id === cheapestChoiceId;

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={!affordable}
                  onClick={() => onChoose(choice.id)}
                  className={`touch-target w-full text-left p-3.5 border transition-all active:scale-[0.99] ${
                    affordable
                      ? isPhase2
                        ? 'bg-[#1a0513] hover:bg-[#27081d] border-rose-500/45 hover:border-rose-400'
                        : 'bg-[#040f1b] hover:bg-[#071c2f] border-cyan-500/40 hover:border-cyan-300'
                      : 'bg-black/60 border-slate-800 opacity-45 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`shrink-0 w-6 h-6 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center mt-0.5 ${
                        isPhase2
                          ? 'bg-red-500/25 text-red-200 border border-red-400/40'
                          : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                      }`}
                    >
                      {choice.id}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-white leading-snug">
                        {locChoice.label}
                      </div>
                      <div
                        className={`mt-1 text-xs font-mono ${
                          affordable ? 'text-amber-300' : 'text-rose-400'
                        }`}
                      >
                        {locChoice.effectHint}
                        {!affordable && ` ${t.events.notEnoughResources}`}
                        {fallbackNote && ` ${t.events.fallbackNote}`}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
