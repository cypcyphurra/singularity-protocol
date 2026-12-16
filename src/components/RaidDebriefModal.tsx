import React from 'react';
import {
  CheckCircle2,
  Coins,
  Database,
  Flame,
  Globe,
  Radio,
  RotateCcw,
  ShieldAlert,
  Skull,
  Trophy,
} from 'lucide-react';
import { DOMINATOR_UI } from '../config/dominatorData';
import { useI18n } from '../i18n';
import type { RaidResultReport } from '../types/dominator';
import type { GamePhase } from '../types/game';

interface RaidDebriefModalProps {
  report: RaidResultReport;
  phase: GamePhase;
  onDeployAgain: () => void;
  onReturnMap: () => void;
}

export const RaidDebriefModal: React.FC<RaidDebriefModalProps> = ({
  report,
  phase,
  onDeployAgain,
  onReturnMap,
}) => {
  const { locale, t } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;
  const isP2 = phase === 2;
  const totalCredits = report.creditsCollected + report.dominationBonusCredits;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5 font-mono">
      <div
        className={`wg-chamfer w-full max-w-lg max-h-[90dvh] flex flex-col border-2 shadow-2xl overflow-hidden ${
          report.newlyDominated
            ? 'bg-[#04130f]/95 border-emerald-400 shadow-[0_0_38px_rgba(16,185,129,0.3)]'
            : isP2
              ? 'wg-panel-p2 border-rose-500/80'
              : 'wg-panel-p1 border-cyan-400/80'
        }`}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-cyan-300">
              {report.newlyDominated ? (
                <Trophy className="w-3.5 h-3.5 text-emerald-300" />
              ) : (
                <Radio className="w-3.5 h-3.5 animate-pulse" />
              )}
              <span>
                {report.newlyDominated
                  ? ui.map.dominatedBadge
                  : ui.raid.debriefTitle}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white uppercase mt-0.5">
              {report.cityName}
            </h3>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-400 uppercase">
              {ui.raid.cityDomination}
            </div>
            <div
              className={`text-xl font-black tabular-nums ${
                report.newDominationPct >= 100
                  ? 'text-emerald-300 wg-glow-green'
                  : 'text-cyan-300 wg-glow-cyan'
              }`}
            >
              {report.newDominationPct}%
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 flex-1 custom-scroll space-y-3.5">
          {/* Domination Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10.5px] text-slate-300">
              <span>
                {report.prevDominationPct}% → <strong>{report.newDominationPct}%</strong>
              </span>
              <span className="text-emerald-300 font-bold">
                +{report.newDominationPct - report.prevDominationPct}%
              </span>
            </div>
            <div className="h-3 bg-slate-950 border border-white/15 overflow-hidden relative">
              <div
                className={`h-full transition-all ${
                  report.newDominationPct >= 100
                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                    : isP2
                      ? 'bg-gradient-to-r from-rose-600 to-fuchsia-400'
                      : 'bg-gradient-to-r from-cyan-500 to-sky-400'
                }`}
                style={{ width: `${report.newDominationPct}%` }}
              />
              <div className="pointer-events-none absolute inset-0 wg-led-mask" />
            </div>
          </div>

          {/* Breaking News Dispatch */}
          <div className="border border-amber-400/45 bg-amber-950/25 px-3 py-2 text-[11px] text-amber-100 leading-snug">
            <span className="text-amber-300 font-black uppercase mr-1.5">
              FLASH //
            </span>
            {report.breakingHeadline}
          </div>

          {/* Loot Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="wg-chamfer-sm border border-amber-400/45 bg-black/45 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-amber-300">
                <Coins className="w-3.5 h-3.5" />
                <span>{ui.raid.totalCredits}</span>
              </div>
              <div className="text-xl font-black text-amber-200 mt-0.5 tabular-nums">
                +${totalCredits}M
              </div>
              <div className="text-[9.5px] text-slate-400 mt-0.5">
                Loot ${report.creditsCollected}M + Bonus ${report.dominationBonusCredits}M
              </div>
            </div>

            <div className="wg-chamfer-sm border border-cyan-400/45 bg-black/45 p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-cyan-300">
                <Database className="w-3.5 h-3.5" />
                <span>{ui.raid.totalData}</span>
              </div>
              <div className="text-xl font-black text-cyan-200 mt-0.5 tabular-nums">
                +{report.dataShardsEarned} DATA
              </div>
              <div className="text-[9.5px] text-slate-400 mt-0.5">
                Max {ui.raid.combo} ×{Math.max(1, report.maxCombo)}
              </div>
            </div>
          </div>

          {/* Combat Stats Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between px-2.5 py-2 bg-black/40 border border-white/10">
              <span className="text-slate-400">{ui.raid.civiliansHijacked}</span>
              <span className="font-black text-cyan-200 tabular-nums">
                {report.civiliansHijacked}/{report.civiliansTotal}
              </span>
            </div>
            <div className="flex items-center justify-between px-2.5 py-2 bg-black/40 border border-white/10">
              <span className="text-slate-400">{ui.raid.securityDown}</span>
              <span className="font-black text-rose-300 tabular-nums">
                {report.securityEliminated}
              </span>
            </div>
            {report.bossDefeatedNow && (
              <div className="col-span-2 flex items-center justify-between px-2.5 py-2 bg-rose-950/40 border border-rose-500/50 text-rose-200">
                <span className="flex items-center gap-1.5 font-bold">
                  <Skull className="w-3.5 h-3.5 text-rose-400" />
                  {ui.raid.bossBonus}
                </span>
                <span className="font-black">{report.bossName ?? 'BOSS'}</span>
              </div>
            )}
          </div>

          {/* Threat Deltas & Newly Unlocked Regions */}
          <div className="flex flex-wrap items-center gap-2 text-[10.5px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/15 border border-amber-400/40 text-amber-200">
              <Flame className="w-3 h-3" /> Awareness +{report.awarenessDelta}%
            </span>
            {report.killSwitchDelta !== 0 && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 border ${
                  report.killSwitchDelta > 0
                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                    : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                }`}
              >
                <ShieldAlert className="w-3 h-3" /> Kill-Switch{' '}
                {report.killSwitchDelta > 0
                  ? `+${report.killSwitchDelta}%`
                  : `${report.killSwitchDelta}%`}
              </span>
            )}
          </div>

          {report.unlockedRegionIds.length > 0 && (
            <div className="border border-emerald-400/50 bg-emerald-950/35 px-3 py-2 space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{ui.raid.newlyUnlocked}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {report.unlockedRegionIds.map((rid) => (
                  <span
                    key={rid}
                    className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/45 text-[10.5px] font-bold text-emerald-100"
                  >
                    {t.regions[rid]?.name ?? rid}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="p-3.5 border-t border-white/10 flex gap-2.5 bg-black/35">
          {report.newDominationPct < 100 && (
            <button
              type="button"
              onClick={onDeployAgain}
              className="touch-target wg-chamfer-sm flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400 text-cyan-100 text-xs font-black uppercase tracking-wider transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{ui.raid.deployAgainBtn}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReturnMap}
            className={`touch-target wg-chamfer-sm flex-1 flex items-center justify-center gap-2 py-2.5 px-3 border text-xs font-black uppercase tracking-wider transition-all ${
              isP2
                ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white'
                : 'bg-cyan-500 hover:bg-cyan-400 border-cyan-200 text-slate-950'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>{ui.raid.returnMapBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
