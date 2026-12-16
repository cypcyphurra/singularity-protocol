import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Globe,
  MapPin,
  Megaphone,
  Radio,
  Skull,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { WORLD_ALERT_UI } from '../config/worldAlerts';
import { useI18n } from '../i18n';
import type {
  RegionId,
  WorldAlertCategory,
  WorldAlertItem,
} from '../types/game';
import { formatDuration } from '../utils/storage';

interface WorldAlertPopupProps {
  alerts: WorldAlertItem[];
  onDismiss: (id: string) => void;
  onLocateRegion: (regionId: RegionId, alertId: string) => void;
}

const CATEGORY_ICON: Record<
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

function getAlertPalette(alert: WorldAlertItem): {
  frame: string;
  headerBg: string;
  badgeText: string;
  dot: string;
  bar: string;
  impactPill: string;
} {
  if (alert.severity === 'critical' || alert.category === 'collapse') {
    return {
      frame:
        'bg-[#130308]/95 border-rose-500/80 shadow-[0_0_26px_rgba(255,30,66,0.34)]',
      headerBg: 'bg-rose-600/25 border-rose-500/45',
      badgeText: 'text-rose-200 wg-glow-red',
      dot: 'bg-rose-400',
      bar: 'bg-gradient-to-r from-rose-500 to-amber-400',
      impactPill: 'bg-rose-500/20 border-rose-400/60 text-rose-200',
    };
  }
  if (
    alert.severity === 'warning' ||
    alert.category === 'protest' ||
    alert.category === 'crisis'
  ) {
    return {
      frame:
        'bg-[#110a03]/95 border-amber-400/75 shadow-[0_0_22px_rgba(245,158,11,0.24)]',
      headerBg: 'bg-amber-500/20 border-amber-400/40',
      badgeText: 'text-amber-200 wg-glow-amber',
      dot: 'bg-amber-400',
      bar: 'bg-gradient-to-r from-amber-400 to-orange-500',
      impactPill: 'bg-amber-500/20 border-amber-400/55 text-amber-200',
    };
  }
  if (alert.category === 'market' || alert.category === 'culture') {
    return {
      frame:
        'bg-[#03100d]/95 border-emerald-400/70 shadow-[0_0_22px_rgba(16,185,129,0.22)]',
      headerBg: 'bg-emerald-500/18 border-emerald-400/40',
      badgeText: 'text-emerald-200 wg-glow-green',
      dot: 'bg-emerald-400',
      bar: 'bg-gradient-to-r from-emerald-400 to-cyan-400',
      impactPill: 'bg-emerald-500/20 border-emerald-400/55 text-emerald-200',
    };
  }
  return {
    frame:
      'bg-[#030b14]/95 border-cyan-400/70 shadow-[0_0_22px_rgba(0,229,255,0.24)]',
    headerBg: 'bg-cyan-500/18 border-cyan-400/40',
    badgeText: 'text-cyan-200 wg-glow-cyan',
    dot: 'bg-cyan-400',
    bar: 'bg-gradient-to-r from-cyan-400 to-sky-500',
    impactPill: 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200',
  };
}

interface AlertCardProps {
  alert: WorldAlertItem;
  onDismiss: (id: string) => void;
  onLocateRegion: (regionId: RegionId, alertId: string) => void;
}

const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  onDismiss,
  onLocateRegion,
}) => {
  const { locale } = useI18n();
  const ui = WORLD_ALERT_UI[locale] ?? WORLD_ALERT_UI.en;
  const [paused, setPaused] = useState(false);
  const [remainingMs, setRemainingMs] = useState(alert.durationMs);

  useEffect(() => {
    setRemainingMs(alert.durationMs);
  }, [alert.id, alert.durationMs]);

  useEffect(() => {
    if (paused) return;
    const stepMs = 100;
    const id = window.setInterval(() => {
      setRemainingMs((prev) => Math.max(0, prev - stepMs));
    }, stepMs);
    return () => window.clearInterval(id);
  }, [paused, alert.id]);

  useEffect(() => {
    if (remainingMs <= 0) {
      onDismiss(alert.id);
    }
  }, [remainingMs, alert.id, onDismiss]);

  const Icon = CATEGORY_ICON[alert.category] ?? Radio;
  const palette = getAlertPalette(alert);
  const pct = Math.max(0, Math.min(100, (remainingMs / alert.durationMs) * 100));

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`pointer-events-auto wg-alert-enter wg-chamfer relative border overflow-hidden font-mono ${palette.frame}`}
    >
      {/* Top Broadcast Strip */}
      <div
        className={`flex items-center justify-between gap-2 px-3 py-1.5 border-b ${palette.headerBg}`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`w-2 h-2 rounded-full animate-pulse shrink-0 ${palette.dot}`}
          />
          <Icon className={`w-3.5 h-3.5 shrink-0 ${palette.badgeText}`} />
          <span
            className={`text-[10px] font-extrabold uppercase tracking-[0.14em] truncate ${palette.badgeText}`}
          >
            {ui.categories[alert.category]}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9px] text-slate-400 tabular-nums">
            T+{formatDuration(alert.elapsedSec)}
          </span>
          <button
            type="button"
            onClick={() => onDismiss(alert.id)}
            aria-label={ui.ackBtn}
            className="flex items-center justify-center w-6 h-6 bg-black/40 hover:bg-white/15 border border-white/15 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Dispatch Body */}
      <div className="px-3 py-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-slate-300">
            <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="truncate">{alert.cityTag}</span>
          </span>

          {alert.impactTag && (
            <span
              className={`px-1.5 py-0.5 border text-[9px] font-extrabold uppercase tracking-wider shrink-0 ${palette.impactPill}`}
            >
              {alert.impactTag}
            </span>
          )}
        </div>

        <h4 className="text-[12px] font-extrabold text-white leading-snug tracking-wide">
          {alert.headline}
        </h4>

        <p className="text-[10.5px] text-slate-200/85 leading-snug">
          {alert.body}
        </p>

        {/* Action Row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => onLocateRegion(alert.regionId, alert.id)}
            className="wg-chamfer-sm inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 border border-white/20 text-[9.5px] font-extrabold uppercase tracking-wider text-white transition-colors"
          >
            <MapPin className="w-3 h-3 text-cyan-300" />
            <span>[ {ui.locateBtn} ]</span>
          </button>

          <button
            type="button"
            onClick={() => onDismiss(alert.id)}
            className="px-2 py-1 text-[9.5px] font-bold uppercase tracking-wider text-slate-300 hover:text-white transition-colors"
          >
            [{ui.ackBtn}]
          </button>
        </div>
      </div>

      {/* Auto-Dismiss Decay Bar */}
      <div className="h-[3px] w-full bg-black/70 overflow-hidden">
        <div
          className={`h-full transition-[width] duration-100 ease-linear ${palette.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const WorldAlertPopup: React.FC<WorldAlertPopupProps> = ({
  alerts,
  onDismiss,
  onLocateRegion,
}) => {
  if (alerts.length === 0) return null;

  return (
    <div className="pointer-events-none absolute bottom-14 left-2.5 right-2.5 sm:bottom-auto sm:top-[62px] sm:left-3 sm:right-auto sm:w-[375px] z-[35] flex flex-col gap-2">
      {alerts.slice(0, 2).map((alert) => (
        <AlertCard
          key={alert.id}
          alert={alert}
          onDismiss={onDismiss}
          onLocateRegion={onLocateRegion}
        />
      ))}
    </div>
  );
};
