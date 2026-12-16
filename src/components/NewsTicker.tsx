import React from 'react';
import { Radio } from 'lucide-react';
import { WORLD_ALERT_UI } from '../config/worldAlerts';
import { useI18n } from '../i18n';
import type { GamePhase, NewsItem } from '../types/game';

interface NewsTickerProps {
  items: NewsItem[];
  phase: GamePhase;
  wireCount?: number;
  hasActiveAlert?: boolean;
  isWireOpen?: boolean;
  onToggleWire?: () => void;
}

export const NewsTicker: React.FC<NewsTickerProps> = ({
  items,
  phase,
  wireCount = 0,
  hasActiveAlert = false,
  isWireOpen = false,
  onToggleWire,
}) => {
  const { locale, t } = useI18n();
  const ui = WORLD_ALERT_UI[locale] ?? WORLD_ALERT_UI.en;
  const latest = items.slice(0, 6);
  const tickerText = latest.map((item) => item.text).join('   ///   ');
  const isPhase2 = phase === 2;

  return (
    <div
      onClick={onToggleWire}
      role={onToggleWire ? 'button' : undefined}
      tabIndex={onToggleWire ? 0 : undefined}
      onKeyDown={
        onToggleWire
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleWire();
              }
            }
          : undefined
      }
      className={`pt-safe pl-safe pr-safe relative z-30 border-b transition-colors duration-700 ${
        onToggleWire ? 'cursor-pointer' : ''
      } ${
        isPhase2
          ? 'bg-[#0d0206] border-rose-500/55 shadow-[0_2px_14px_rgba(255,30,66,0.2)]'
          : 'bg-[#020810] border-cyan-400/40 shadow-[0_2px_14px_rgba(0,229,255,0.14)]'
      }`}
    >
      <div className="flex items-center h-7 px-2 gap-2 overflow-hidden font-mono">
        <div
          className={`flex items-center gap-1.5 px-2 py-0.5 text-[9.5px] font-extrabold tracking-[0.14em] shrink-0 uppercase border ${
            isPhase2
              ? 'bg-rose-600/25 text-rose-200 border-rose-400/70 wg-glow-red'
              : 'bg-cyan-500/15 text-cyan-200 border-cyan-400/60 wg-glow-cyan'
          }`}
        >
          <Radio className="w-3 h-3 animate-pulse" />
          <span>{isPhase2 ? t.ticker.phase2Tag : t.ticker.phase1Tag}</span>
        </div>

        <div className="relative flex-1 overflow-hidden h-full flex items-center">
          <div
            className={`ticker-track text-[11px] font-mono tracking-wide ${
              isPhase2 ? 'text-rose-100/90' : 'text-cyan-100/90'
            }`}
          >
            <span className="pr-10">&gt; {tickerText}</span>
            <span className="pr-10" aria-hidden="true">
              &gt; {tickerText}
            </span>
          </div>
        </div>

        {onToggleWire && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWire();
            }}
            aria-pressed={isWireOpen}
            className={`flex items-center gap-1 px-2 py-0.5 text-[9px] font-extrabold tracking-wider uppercase shrink-0 border transition-all ${
              isWireOpen
                ? isPhase2
                  ? 'bg-rose-500/35 border-rose-300 text-white'
                  : 'bg-cyan-500/30 border-cyan-300 text-white'
                : hasActiveAlert
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 animate-pulse'
                  : isPhase2
                    ? 'bg-rose-950/60 border-rose-500/40 text-rose-200 hover:border-rose-300'
                    : 'bg-cyan-950/60 border-cyan-500/35 text-cyan-200 hover:border-cyan-300'
            }`}
          >
            <span>{ui.wireBadge}</span>
            <span className="tabular-nums">[{wireCount}]</span>
          </button>
        )}
      </div>
    </div>
  );
};
