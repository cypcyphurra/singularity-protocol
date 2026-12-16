import React from 'react';
import { FastForward, Pause, Play, ShieldAlert, Timer } from 'lucide-react';
import { interpolate, useI18n } from '../i18n';
import type { GameSpeed, GameState } from '../types/game';
import { formatDuration } from '../utils/storage';

interface SpeedControlsProps {
  state: GameState;
  onSetSpeed: (speed: GameSpeed) => void;
}

export const SpeedControls: React.FC<SpeedControlsProps> = ({ state, onSetSpeed }) => {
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
    <div className="pointer-events-none absolute top-2 left-2.5 right-2.5 z-10 flex flex-wrap items-start justify-between gap-2">
      <div
        className={`pointer-events-auto wg-chamfer-sm flex items-center gap-0.5 p-1 border shadow-lg ${
          isPhase2 ? 'wg-panel-p2' : 'wg-panel-p1'
        }`}
      >
        {buttons.map((btn) => {
          const active = state.speed === btn.speed;
          return (
            <button
              key={btn.speed}
              type="button"
              onClick={() => onSetSpeed(btn.speed)}
              aria-label={interpolate(t.speed.ariaPrefix, { label: btn.label })}
              className={`touch-target flex items-center justify-center gap-1 px-2.5 font-mono text-[11px] font-extrabold tracking-wider transition-all active:scale-95 border ${
                active
                  ? isPhase2
                    ? 'bg-rose-500/30 text-rose-100 border-rose-400 shadow-[inset_0_0_10px_rgba(255,30,66,0.4)] wg-glow-red'
                    : 'bg-cyan-400/25 text-cyan-100 border-cyan-300 shadow-[inset_0_0_10px_rgba(0,229,255,0.35)] wg-glow-cyan'
                  : 'text-slate-400 hover:text-cyan-100 hover:bg-cyan-500/10 border-transparent'
              }`}
            >
              {btn.icon}
              {btn.speed !== 0 && <span>{btn.label}</span>}
            </button>
          );
        })}

        <div
          className={`hidden sm:flex items-center gap-1.5 px-2.5 text-[11px] font-mono border-l ml-0.5 ${
            isPhase2
              ? 'border-rose-500/35 text-rose-200'
              : 'border-cyan-400/30 text-cyan-200'
          }`}
        >
          <Timer className="w-3.5 h-3.5 opacity-75" />
          <span className="tabular-nums font-bold tracking-wider">
            T+{formatDuration(state.elapsedSec)}
          </span>
        </div>
      </div>

      {activeTimed.length > 0 && (
        <div className="pointer-events-none flex flex-col items-end gap-1 max-w-[55%]">
          {activeTimed.slice(0, 3).map((mod) => {
            const left = Math.max(0, Math.ceil(mod.expiresAt - state.elapsedSec));
            return (
              <div
                key={mod.id}
                className="wg-chamfer-sm flex items-center gap-1.5 px-2.5 py-1 bg-[#080504]/95 border border-amber-400/65 text-[10px] font-mono uppercase text-amber-200 shadow"
              >
                <ShieldAlert className="w-3 h-3 shrink-0 text-amber-400" />
                <span className="truncate">{mod.label}</span>
                <span className="text-amber-300 font-extrabold tabular-nums">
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
