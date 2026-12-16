import React from 'react';
import {
  AlertTriangle,
  Cpu,
  Globe,
  MapPin,
  Megaphone,
  Newspaper,
  Radio,
  Skull,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { WORLD_ALERT_UI } from '../config/worldAlerts';
import { useI18n } from '../i18n';
import type {
  GameState,
  RegionId,
  WorldAlertCategory,
  WorldAlertItem,
} from '../types/game';
import { formatDuration } from '../utils/storage';

interface WorldWirePanelProps {
  state: Pick<GameState, 'phase' | 'newsFeed'>;
  alertHistory: WorldAlertItem[];
  activeAlertCount: number;
  onClearActiveAlerts: () => void;
  onLocateRegion: (regionId: RegionId) => void;
  onClose: () => void;
}

const WIRE_ICON: Record<
  WorldAlertCategory,
  React.FC<{ className?: string }>
> = {
  protest: Megaphone,
  news: Radio,
  market: TrendingUp,
  cyber: Cpu,
  geopolitics: Globe,
  crisis: AlertTriangle,
  culture: Sparkles,
  collapse: Skull,
};

export const WorldWirePanel: React.FC<WorldWirePanelProps> = ({
  state,
  alertHistory,
  activeAlertCount,
  onClearActiveAlerts,
  onLocateRegion,
  onClose,
}) => {
  const { locale, t } = useI18n();
  const ui = WORLD_ALERT_UI[locale] ?? WORLD_ALERT_UI.en;
  const isPhase2 = state.phase === 2;

  return (
    <div
      className="absolute inset-0 z-[25] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-3"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`wg-chamfer w-full sm:max-w-2xl max-h-full flex flex-col border shadow-2xl overflow-hidden ${
          isPhase2 ? 'wg-panel-p2' : 'wg-panel-p1'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Radio
              className={`w-5 h-5 shrink-0 animate-pulse ${
                isPhase2 ? 'text-rose-400' : 'text-cyan-400'
              }`}
            />
            <div className="min-w-0">
              <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider truncate">
                {ui.wireTitle}
              </h3>
              <p className="text-[11px] font-mono text-slate-400 truncate">
                {ui.wireSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {activeAlertCount > 0 && (
              <button
                type="button"
                onClick={onClearActiveAlerts}
                className="wg-chamfer-sm flex items-center gap-1 px-2.5 py-1.5 bg-white/5 hover:bg-white/15 border border-white/15 text-[10px] font-mono font-bold uppercase text-slate-200"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{ui.dismissAllBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.menu.closeAria}
              className="touch-target flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Feed Content */}
        <div className="p-3.5 flex-1 custom-scroll space-y-3 pb-5 font-mono">
          {alertHistory.length === 0 ? (
            <div className="border border-white/10 bg-black/35 p-4 text-center text-xs text-slate-400">
              &gt; {ui.emptyWire}
            </div>
          ) : (
            <div className="space-y-2">
              {alertHistory.map((alert) => {
                const Icon = WIRE_ICON[alert.category] ?? Radio;
                const badgeClass =
                  alert.severity === 'critical' || alert.category === 'collapse'
                    ? 'text-rose-200 bg-rose-500/20 border-rose-400/55'
                    : alert.severity === 'warning' || alert.category === 'protest'
                      ? 'text-amber-200 bg-amber-500/20 border-amber-400/50'
                      : 'text-cyan-200 bg-cyan-500/15 border-cyan-400/45';

                return (
                  <div
                    key={alert.id}
                    className="wg-chamfer-sm border border-white/10 bg-black/45 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 border text-[9px] font-extrabold uppercase ${badgeClass}`}
                        >
                          <Icon className="w-3 h-3" />
                          {ui.categories[alert.category]}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">
                          {alert.cityTag}
                        </span>
                      </div>
                      <span className="text-[9.5px] text-slate-500 tabular-nums">
                        T+{formatDuration(alert.elapsedSec)}
                      </span>
                    </div>

                    <div className="text-xs font-extrabold text-white">
                      {alert.headline}
                    </div>
                    <p className="text-[11px] text-slate-300/85 leading-snug">
                      {alert.body}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {alert.impactTag ? (
                        <span className="text-[9.5px] font-bold uppercase text-amber-300">
                          [{alert.impactTag}]
                        </span>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => onLocateRegion(alert.regionId)}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-white/10 hover:bg-white/20 border border-white/15 text-[9.5px] font-bold uppercase text-cyan-200"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>{ui.locateBtn}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Raw Ticker Log */}
          {state.newsFeed.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <Newspaper className="w-3.5 h-3.5 text-cyan-400" />
                <span>{t.stats.newsLogSection}</span>
              </div>
              <div className="space-y-1">
                {state.newsFeed.slice(0, 12).map((item) => (
                  <div
                    key={item.id}
                    className={`px-2.5 py-1.5 border text-[10.5px] leading-snug ${
                      item.severity === 'critical'
                        ? 'border-rose-500/35 bg-rose-950/25 text-rose-200'
                        : item.severity === 'warning'
                          ? 'border-amber-500/30 bg-amber-950/20 text-amber-200'
                          : 'border-white/10 bg-black/30 text-slate-300'
                    }`}
                  >
                    &gt; {item.text}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
