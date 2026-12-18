import React from 'react';
import {
  FastForward,
  HelpCircle,
  Pause,
  Play,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { interpolate, useI18n } from '../i18n';
import type { GameSpeed, GameState } from '../types/game';

interface SpeedControlsProps {
  state: GameState;
  isAutoPaused?: boolean;
  wireCount?: number;
  hasActiveAlert?: boolean;
  showTutorialButton?: boolean;
  onSetSpeed: (speed: GameSpeed) => void;
  onToggleWire?: () => void;
  onOpenTutorial?: () => void;
}

export const SpeedControls: React.FC<SpeedControlsProps> = ({
  state,
  isAutoPaused = false,
  wireCount = 0,
  hasActiveAlert = false,
  showTutorialButton = false,
  onSetSpeed,
  onToggleWire,
  onOpenTutorial,
}) => {
  const { t } = useI18n();
  const isPhase2 = state.phase === 2;
  const activeTimed = state.timedModifiers.filter((m) => m.expiresAt > state.elapsedSec);

  const buttons: Array<{ speed: GameSpeed; label: string; icon?: React.ReactNode }> = [
    { speed: 0, label: t.speed.pause, icon: <Pause className="w-3.5 h-3.5" /> },
    { speed: 1, label: '1X', icon: <Play className="w-3 h-3" /> },
    { speed: 2, label: '2X' },
    { speed: 3, label: '3X', icon: <FastForward className="w-3 h-3" /> },
  ];

  return (
    <div className="pointer-events-none absolute top-2 left-2 right-2 z-10 flex items-start justify-between gap-1.5">
      <div className="pointer-events-auto flex items-center gap-1">
        <div
          className={`wg-chamfer-sm flex items-center gap-0.5 p-0.5 border shadow-lg ${
            isPhase2 ? 'wg-panel-p2' : 'wg-panel-p1'
          }`}
        >
          {buttons.map((btn) => {
            const active = isAutoPaused ? btn.speed === 0 : state.speed === btn.speed;
            return (
              <button
                key={btn.speed}
                type="button"
                onClick={() => onSetSpeed(btn.speed)}
                aria-label={interpolate(t.speed.ariaPrefix, { label: btn.label })}
                className={`min-w-[34px] min-h-[34px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center gap-0.5 px-2 font-mono text-[10.5px] font-extrabold tracking-wider transition-all active:scale-95 border ${
                  active
                    ? isPhase2
                      ? 'bg-rose-500/30 text-rose-100 border-rose-400'
                      : 'bg-cyan-400/25 text-cyan-100 border-cyan-300'
                    : 'text-slate-400 hover:text-cyan-100 hover:bg-cyan-500/10 border-transparent'
                }`}
              >
                {btn.icon}
                {btn.speed !== 0 && <span>{btn.label}</span>}
              </button>
            );
          })}
        </div>

        {onToggleWire && (
          <button
            type="button"
            onClick={onToggleWire}
            aria-label="News Wire"
            className={`min-w-[36px] min-h-[36px] sm:min-h-[40px] wg-chamfer-sm relative flex items-center justify-center gap-1 px-2 border font-mono text-[10px] font-extrabold shadow-lg transition-all active:scale-95 ${
              hasActiveAlert
                ? 'bg-amber-950/90 border-amber-400 text-amber-200 animate-pulse'
                : isPhase2
                  ? 'wg-panel-p2 text-rose-200/85 hover:text-white'
                  : 'wg-panel-p1 text-cyan-200/85 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5 shrink-0" />
            {wireCount > 0 && <span className="tabular-nums">{wireCount}</span>}
          </button>
        )}

        {showTutorialButton && onOpenTutorial && (
          <button
            type="button"
            onClick={onOpenTutorial}
            aria-label="Tutorial"
            className="min-w-[36px] min-h-[36px] sm:min-h-[40px] wg-chamfer-sm flex items-center justify-center gap-1 px-2 border font-mono text-[10px] font-extrabold shadow-lg transition-all active:scale-95 bg-[#031015]/95 border-emerald-400/70 text-emerald-200 hover:bg-emerald-500/20"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Tutorial</span>
          </button>
        )}
      </div>

      {activeTimed.length > 0 && (
        <div className="pointer-events-none flex flex-col items-end gap-1 max-w-[46%]">
          {activeTimed.slice(0, 2).map((mod) => {
            const left = Math.max(0, Math.ceil(mod.expiresAt - state.elapsedSec));
            return (
              <div
                key={mod.id}
                className="wg-chamfer-sm flex items-center gap-1 px-2 py-0.5 bg-[#080504]/95 border border-amber-400/65 text-[9.5px] font-mono uppercase text-amber-200 shadow"
              >
                <ShieldAlert className="w-3 h-3 shrink-0 text-amber-400" />
                <span className="truncate">{mod.label}</span>
                <span className="text-amber-300 font-extrabold tabular-nums shrink-0">
                  {left}s
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
