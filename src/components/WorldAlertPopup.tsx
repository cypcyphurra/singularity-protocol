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

interface WorldAlertPopupProps {
  alerts: WorldAlertItem[];
  isPaused?: boolean;
  onDismiss: (id: string) => void;
  onLocateRegion: (regionId: RegionId, alertId: string) => void;
  onOpenWire?: () => void;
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

function getStripStyle(alert: WorldAlertItem): {
  bg: string;
  accent: string;
  bar: string;
} {
  if (alert.severity === 'critical' || alert.category === 'collapse') {
    return {
      bg: 'bg-[#1a040b] border-rose-500/70',
      accent: 'text-rose-300',
      bar: 'bg-rose-500',
    };
  }
  if (
    alert.severity === 'warning' ||
    alert.category === 'protest' ||
    alert.category === 'crisis'
  ) {
    return {
      bg: 'bg-[#170e04] border-amber-400/65',
      accent: 'text-amber-300',
      bar: 'bg-amber-400',
    };
  }
  return {
    bg: 'bg-[#04101c] border-cyan-400/55',
    accent: 'text-cyan-300',
    bar: 'bg-cyan-400',
  };
}

export const WorldAlertPopup: React.FC<WorldAlertPopupProps> = ({
  alerts,
  isPaused = false,
  onDismiss,
  onLocateRegion,
  onOpenWire,
}) => {
  const { locale } = useI18n();
  const ui = WORLD_ALERT_UI[locale] ?? WORLD_ALERT_UI.en;
  const alert = alerts[0];
  const [remainingMs, setRemainingMs] = useState(alert?.durationMs ?? 0);

  useEffect(() => {
    if (!alert) return;
    setRemainingMs(Math.min(alert.durationMs, 6500));
  }, [alert?.id, alert?.durationMs]);

  useEffect(() => {
    if (!alert || isPaused) return;
    const stepMs = 100;
    const id = window.setInterval(() => {
      setRemainingMs((prev) => Math.max(0, prev - stepMs));
    }, stepMs);
    return () => window.clearInterval(id);
  }, [alert?.id, isPaused]);

  useEffect(() => {
    if (alert && remainingMs <= 0) {
      onDismiss(alert.id);
    }
  }, [remainingMs, alert, onDismiss]);

  if (!alert) return null;

  const Icon = CATEGORY_ICON[alert.category] ?? Radio;
  const style = getStripStyle(alert);
  const totalMs = Math.min(alert.durationMs, 6500);
  const pct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pl-safe pr-safe relative z-20 border-b font-mono ${style.bg}`}
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 px-2.5 py-1.5">
        <button
          type="button"
          onClick={() => (onOpenWire ? onOpenWire() : onLocateRegion(alert.regionId, alert.id))}
          className="flex-1 min-w-0 flex items-center gap-1.5 text-left"
        >
          <Icon className={`w-3.5 h-3.5 shrink-0 ${style.accent}`} />
          <span className="text-[11px] font-bold text-white truncate">
            {alert.headline}
          </span>
          {alert.impactTag && (
            <span
              className={`shrink-0 px-1.5 py-0.2 border border-white/15 bg-black/40 text-[9px] font-extrabold uppercase ${style.accent}`}
            >
              {alert.impactTag}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onLocateRegion(alert.regionId, alert.id)}
            aria-label={ui.locateBtn}
            className="flex items-center gap-1 px-2 py-1 bg-white/10 hover:bg-white/20 border border-white/15 text-[9.5px] font-bold uppercase text-cyan-200"
          >
            <MapPin className="w-3 h-3" />
            <span className="hidden sm:inline">{ui.locateBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onDismiss(alert.id)}
            aria-label={ui.ackBtn}
            className="flex items-center justify-center w-6 h-6 bg-black/40 hover:bg-white/15 border border-white/15 text-slate-300 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="h-[2px] w-full bg-black/60 overflow-hidden">
        <div
          className={`h-full transition-[width] duration-100 ease-linear ${style.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
