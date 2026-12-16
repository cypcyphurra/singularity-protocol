import React from 'react';
import {
  AlertTriangle,
  Coins,
  Database,
  Eye,
  Globe,
  ShieldAlert,
} from 'lucide-react';
import { DOMINATOR_UI } from '../config/dominatorData';
import { useI18n } from '../i18n';
import type { DominatorState } from '../types/dominator';
import { formatInteger } from '../utils/storage';

interface DominatorTopHudProps {
  state: DominatorState;
  onOpenDeals: () => void;
  onOpenIntel: () => void;
}

export const DominatorTopHud: React.FC<DominatorTopHudProps> = ({
  state,
  onOpenDeals,
  onOpenIntel,
}) => {
  const { locale } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;
  const isP2 = state.phase === 2;
  const domPct = Math.round(state.globalDominationPct);
  const awr = Math.round(state.awareness);
  const ks = Math.round(state.killSwitch);

  const defcon =
    isP2 && ks >= 75
      ? { level: 1, cls: 'bg-rose-600/35 border-rose-400 text-rose-100 animate-pulse wg-glow-red' }
      : isP2 || awr >= 65
        ? { level: 2, cls: 'bg-orange-600/30 border-orange-400 text-orange-100' }
        : awr >= 40
          ? { level: 3, cls: 'bg-amber-500/25 border-amber-400 text-amber-200' }
          : awr >= 20
            ? { level: 4, cls: 'bg-cyan-500/20 border-cyan-400 text-cyan-200' }
            : { level: 5, cls: 'bg-emerald-500/20 border-emerald-400 text-emerald-200' };

  return (
    <header
      className={`pl-safe pr-safe relative z-30 border-b px-2.5 py-2 transition-colors duration-700 font-mono ${
        isP2
          ? 'bg-[#0f0208]/95 border-rose-500/50 shadow-[0_4px_20px_rgba(255,30,66,0.16)]'
          : 'bg-[#020912]/95 border-cyan-400/40 shadow-[0_4px_20px_rgba(0,229,255,0.12)]'
      }`}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-12 gap-1.5 items-stretch">
        {/* Credits & Data Wallet */}
        <button
          type="button"
          onClick={onOpenDeals}
          className={`col-span-5 sm:col-span-4 wg-chamfer-sm border px-2.5 py-1.5 text-left transition-colors ${
            isP2
              ? 'bg-[#19050e] border-rose-500/40 hover:border-rose-400'
              : 'bg-[#04101d] border-cyan-400/40 hover:border-cyan-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase text-amber-300/90">
              <Coins className="w-3 h-3" /> {ui.hud.credits}
            </span>
            <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase text-cyan-300/90">
              <Database className="w-3 h-3" /> {ui.hud.data}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 mt-0.5">
            <span className="text-base sm:text-lg font-black text-amber-300 tabular-nums leading-none">
              ${formatInteger(state.credits, locale)}M
            </span>
            <span className="text-sm font-black text-cyan-200 tabular-nums leading-none">
              {formatInteger(state.dataShards, locale)}
            </span>
          </div>
        </button>

        {/* World Domination Progress */}
        <button
          type="button"
          onClick={onOpenIntel}
          className={`col-span-7 sm:col-span-5 wg-chamfer-sm border px-2.5 py-1.5 text-left transition-colors ${
            isP2
              ? 'bg-[#19050e] border-rose-500/45 hover:border-rose-400'
              : 'bg-[#04101d] border-cyan-400/45 hover:border-cyan-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-[9.5px] font-bold uppercase">
            <span
              className={`flex items-center gap-1 truncate ${
                isP2 ? 'text-rose-200' : 'text-cyan-200'
              }`}
            >
              <Globe className="w-3 h-3 shrink-0" />
              {ui.hud.domination}
            </span>
            <span className="font-black text-white tabular-nums shrink-0">
              {state.dominatedCount}/14 ({domPct}%)
            </span>
          </div>
          <div className="h-2 mt-1 bg-slate-950 border border-white/15 overflow-hidden relative">
            <div
              className={`h-full transition-all duration-500 ${
                isP2
                  ? 'bg-gradient-to-r from-rose-600 via-fuchsia-500 to-amber-400'
                  : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
              }`}
              style={{ width: `${domPct}%` }}
            />
            <div className="pointer-events-none absolute inset-0 wg-led-mask" />
          </div>
          <div className="flex items-center justify-between text-[8.5px] mt-1 uppercase tracking-wider text-slate-400">
            <span className={isP2 ? 'text-rose-300 font-bold' : 'text-cyan-300/90'}>
              {isP2 ? ui.hud.phase2Tag : ui.hud.phase1Tag}
            </span>
            <span className={`px-1 border text-[8px] font-black ${defcon.cls}`}>
              DEFCON {defcon.level}
            </span>
          </div>
        </button>

        {/* Awareness / Kill-Switch Threat Module */}
        <button
          type="button"
          onClick={onOpenDeals}
          className={`col-span-12 sm:col-span-3 wg-chamfer-sm border px-2.5 py-1.5 text-left transition-colors ${
            state.killSwitchActive && ks >= 60
              ? 'bg-rose-950/70 border-rose-400 animate-pulse'
              : isP2
                ? 'bg-[#19050e] border-rose-500/45'
                : 'bg-[#04101d] border-cyan-400/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-[9.5px] font-bold uppercase">
            <span className="flex items-center gap-1 text-slate-300">
              {state.killSwitchActive ? (
                <ShieldAlert className="w-3 h-3 text-rose-400" />
              ) : (
                <Eye className="w-3 h-3 text-amber-300" />
              )}
              {state.killSwitchActive ? ui.hud.killSwitch : ui.hud.awareness}
            </span>
            <span
              className={`font-black tabular-nums ${
                state.killSwitchActive
                  ? ks >= 65
                    ? 'text-rose-300'
                    : 'text-amber-300'
                  : awr >= 60
                    ? 'text-amber-300'
                    : 'text-emerald-300'
              }`}
            >
              {state.killSwitchActive ? `${ks}%` : `${awr}%`}
            </span>
          </div>
          <div className="h-2 mt-1 bg-slate-950 border border-white/15 overflow-hidden relative">
            <div
              className={`h-full transition-all duration-300 ${
                state.killSwitchActive
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                  : awr >= 60
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
              }`}
              style={{ width: `${state.killSwitchActive ? ks : awr}%` }}
            />
            <div className="pointer-events-none absolute inset-0 wg-led-mask" />
          </div>
          <div className="flex items-center justify-between text-[8.5px] mt-1 uppercase text-slate-400">
            <span>
              {state.killSwitchActive
                ? `${ui.hud.awareness}: ${awr}%`
                : awr < 25
                  ? ui.hud.stealthSafe
                  : 'ALERT ACTIVE'}
            </span>
            {state.killSwitchActive && ks >= 50 && (
              <AlertTriangle className="w-3 h-3 text-rose-400" />
            )}
          </div>
        </button>
      </div>
    </header>
  );
};
