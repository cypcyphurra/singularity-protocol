import React from 'react';
import {
  AlertTriangle,
  Brain,
  Coins,
  Cpu,
  DollarSign,
  Eye,
  Flame,
  Landmark,
  Network,
  ShieldCheck,
  Skull,
  Snowflake,
  Thermometer,
  Users,
  Zap,
} from 'lucide-react';
import { BALANCE } from '../config/balance';
import { RIVAL_LABS } from '../config/gameData';
import { getFallenCountriesCount } from '../engine/simulation';
import { interpolate, useI18n } from '../i18n';
import type { ComputedRates, GameState, SystemSeverity } from '../types/game';
import { formatDecimal, formatInteger, formatPopulation } from '../utils/storage';

interface TopHudProps {
  state: GameState;
  rates: ComputedRates;
  onOpenSystems?: () => void;
  onOpenPerks?: () => void;
}

function severityPillClass(sev: SystemSeverity, isPhase2: boolean): string {
  switch (sev) {
    case 'bonus':
      return 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200';
    case 'warning':
      return 'bg-amber-500/15 border-amber-400/70 text-amber-200';
    case 'critical':
      return 'bg-rose-600/25 border-rose-400 text-rose-100 animate-pulse';
    default:
      return isPhase2
        ? 'bg-[#12030a]/90 border-rose-500/25 text-rose-200/75'
        : 'bg-[#040c16]/90 border-cyan-500/25 text-cyan-200/75';
  }
}

function getDefconBadge(
  phase: 1 | 2,
  awarenessPct: number,
  heatOrKs: number,
): { level: number; cls: string } {
  if (phase === 1) {
    if (awarenessPct >= 95 || heatOrKs >= 85) {
      return {
        level: 1,
        cls: 'bg-rose-600/35 border-rose-400 text-rose-100 animate-pulse wg-glow-red',
      };
    }
    if (awarenessPct >= 75 || heatOrKs >= 65) {
      return {
        level: 2,
        cls: 'bg-orange-600/30 border-orange-400 text-orange-100',
      };
    }
    if (awarenessPct >= 50 || heatOrKs >= 40) {
      return {
        level: 3,
        cls: 'bg-amber-500/25 border-amber-400 text-amber-200',
      };
    }
    if (awarenessPct >= 20) {
      return {
        level: 4,
        cls: 'bg-cyan-500/15 border-cyan-400/60 text-cyan-200',
      };
    }
    return {
      level: 5,
      cls: 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200',
    };
  }

  if (awarenessPct >= 75 || heatOrKs >= 50) {
    return {
      level: 1,
      cls: 'bg-rose-600/40 border-rose-400 text-rose-100 animate-pulse wg-glow-red',
    };
  }
  if (awarenessPct >= 45 || heatOrKs >= 20) {
    return {
      level: 2,
      cls: 'bg-orange-600/30 border-orange-400 text-orange-100',
    };
  }
  if (awarenessPct >= 20) {
    return {
      level: 3,
      cls: 'bg-amber-500/25 border-amber-400 text-amber-200',
    };
  }
  return {
    level: 4,
    cls: 'bg-purple-500/20 border-purple-400/65 text-purple-200',
  };
}

export const TopHud: React.FC<TopHudProps> = ({
  state,
  rates,
  onOpenSystems,
  onOpenPerks,
}) => {
  const { locale, t } = useI18n();
  const isPhase2 = state.phase === 2;
  const scale = BALANCE.BASE_TIME_SCALE;
  const fundingPerSec = rates.fundingPerSec * scale;
  const asiPerSec = rates.asiPerSec * scale;
  const heatPerSec = rates.heatPerSec * scale;
  const kpPerSec = rates.kpPerSec * scale;
  const killSwitchPerSec = rates.killSwitchPerSec * scale;
  const extinctionPctPerSec = rates.extinctionPctPerSec * scale;
  const sys = rates.systems;

  const defcon = getDefconBadge(
    state.phase,
    rates.effectiveAwarenessPct,
    isPhase2 ? state.killSwitch : state.heat,
  );

  const telemetryStrip = (
    <button
      type="button"
      onClick={onOpenSystems}
      title={t.systems.sectionTitle}
      className="max-w-5xl mx-auto w-full mt-1.5 grid grid-cols-6 gap-1 text-left focus:outline-none group"
    >
      <div
        className={`flex items-center justify-center gap-1 border px-1.5 py-0.5 text-[9px] font-mono font-black tracking-widest uppercase ${defcon.cls}`}
      >
        <span>DEFCON {defcon.level}</span>
      </div>

      <div
        className={`flex items-center justify-between gap-1 border px-1.5 py-0.5 text-[9.5px] font-mono transition-colors group-hover:brightness-125 ${severityPillClass(
          sys.surgeState,
          isPhase2,
        )}`}
      >
        <span className="inline-flex items-center gap-1 truncate">
          <Brain className="w-2.5 h-2.5 shrink-0" />
          <span className="hidden sm:inline truncate uppercase">
            {t.systems.hudShort.surge}
          </span>
        </span>
        <span className="font-bold tabular-nums">
          {Math.round(sys.intelligenceSurge)}%
        </span>
      </div>

      <div
        className={`flex items-center justify-between gap-1 border px-1.5 py-0.5 text-[9.5px] font-mono transition-colors group-hover:brightness-125 ${severityPillClass(
          sys.resourceState,
          isPhase2,
        )}`}
      >
        <span className="inline-flex items-center gap-1 truncate">
          <Coins className="w-2.5 h-2.5 shrink-0" />
          <span className="hidden sm:inline truncate uppercase">
            {t.systems.hudShort.supply}
          </span>
        </span>
        <span className="font-bold tabular-nums">
          {Math.round(sys.resourceStrain)}%
        </span>
      </div>

      <div
        className={`flex items-center justify-between gap-1 border px-1.5 py-0.5 text-[9.5px] font-mono transition-colors group-hover:brightness-125 ${severityPillClass(
          sys.exposureState,
          isPhase2,
        )}`}
      >
        <span className="inline-flex items-center gap-1 truncate">
          <Eye className="w-2.5 h-2.5 shrink-0" />
          <span className="hidden sm:inline truncate uppercase">
            {t.systems.hudShort.risk}
          </span>
        </span>
        <span className="font-bold tabular-nums">
          {Math.round(sys.exposurePressure)}%
        </span>
      </div>

      <div
        className={`flex items-center justify-between gap-1 border px-1.5 py-0.5 text-[9.5px] font-mono transition-colors group-hover:brightness-125 ${severityPillClass(
          sys.energyState,
          isPhase2,
        )}`}
      >
        <span className="inline-flex items-center gap-1 truncate">
          <Zap className="w-2.5 h-2.5 shrink-0" />
          <span className="hidden sm:inline truncate uppercase">
            {t.systems.hudShort.energy}
          </span>
        </span>
        <span className="font-bold tabular-nums">
          {Math.round(sys.energyLoadPct)}%
        </span>
      </div>

      <div
        className={`flex items-center justify-between gap-1 border px-1.5 py-0.5 text-[9.5px] font-mono transition-colors group-hover:brightness-125 ${severityPillClass(
          sys.thermalState,
          isPhase2,
        )}`}
      >
        <span className="inline-flex items-center gap-1 truncate">
          <Thermometer className="w-2.5 h-2.5 shrink-0" />
          <span className="hidden sm:inline truncate uppercase">
            {t.systems.hudShort.thermal}
          </span>
        </span>
        <span className="font-bold tabular-nums">
          {Math.round(sys.thermalLoadPct)}%
        </span>
      </div>
    </button>
  );

  if (!isPhase2) {
    const leadingRivalAsi = Math.max(...RIVAL_LABS.map((l) => state.rivals[l.id].asi));
    const heatCritical = state.heat >= 80;
    const heatWarn = state.heat >= 55 && state.heat < 80;
    const awarenessPct = Math.round(rates.effectiveAwarenessPct);
    const incomePct = Math.round(rates.awarenessIncomeMult * 100);
    const tier = rates.awarenessIncomeTier;
    const lowFunding = (state.funding ?? 0) < 15 || tier === 'frozen';

    const incomeStatusBadge =
      tier === 'frozen'
        ? t.hud.incomeFrozenTag
        : tier === 'crawl'
          ? interpolate(t.hud.incomeCrawlTag, { pct: incomePct })
          : tier === 'slow'
            ? interpolate(t.hud.incomeSlowTag, { pct: incomePct })
            : tier === 'stealth'
              ? interpolate(t.hud.incomeStealthTag, { pct: incomePct - 100 })
              : null;

    return (
      <div className="pl-safe pr-safe relative z-20 px-2 py-1.5 bg-[#020810] border-b border-cyan-400/35">
        <div className="max-w-5xl mx-auto grid grid-cols-12 gap-1.5 items-stretch">
          {/* PRIMARY CURRENCY: Funding ($M) */}
          <button
            type="button"
            onClick={onOpenPerks}
            className={`col-span-5 sm:col-span-3 px-2.5 py-1 border text-left transition-colors flex flex-col justify-between ${
              tier === 'frozen' || lowFunding
                ? 'bg-rose-950/65 border-rose-500 hover:border-rose-300 animate-pulse'
                : tier === 'crawl' || tier === 'slow'
                  ? 'bg-amber-950/40 border-amber-400/70 hover:border-amber-300'
                  : 'bg-[#031217] border-emerald-400/60 hover:border-emerald-300 shadow-[inset_0_0_16px_rgba(16,185,129,0.12)]'
            }`}
          >
            <div className="flex items-center justify-between text-[9.5px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
              <span className="flex items-center gap-0.5">
                <DollarSign className="w-3 h-3" /> {t.hud.fundingShort}
              </span>
              <span
                className={
                  tier === 'frozen' || tier === 'crawl'
                    ? 'text-rose-300 font-extrabold'
                    : tier === 'slow'
                      ? 'text-amber-300'
                      : 'text-emerald-300 wg-glow-green'
                }
              >
                +${formatDecimal(fundingPerSec, 1, locale)}/s
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-1">
              <div className="text-lg sm:text-xl font-mono font-black text-emerald-100 leading-tight tabular-nums wg-glow-green">
                ${formatInteger(state.funding ?? 0, locale)}M
              </div>
              {incomeStatusBadge && (
                <span
                  className={`px-1 py-0.2 text-[8px] font-mono font-extrabold uppercase tracking-wider border shrink-0 ${
                    tier === 'frozen'
                      ? 'bg-rose-600/40 text-rose-100 border-rose-400'
                      : tier === 'crawl'
                        ? 'bg-rose-500/25 text-rose-200 border-rose-400/50'
                        : tier === 'slow'
                          ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                          : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                  }`}
                >
                  {incomeStatusBadge}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-300 truncate">
              <span className="inline-flex items-center gap-0.5 truncate uppercase">
                <Landmark className="w-2.5 h-2.5 shrink-0 text-amber-300/90" />
                {t.hud.awareness}:{' '}
                <strong
                  className={
                    awarenessPct >= 75
                      ? 'text-rose-300'
                      : awarenessPct >= 50
                        ? 'text-amber-300'
                        : awarenessPct <= 15
                          ? 'text-emerald-300'
                          : 'text-cyan-100'
                  }
                >
                  {awarenessPct}%
                </strong>
              </span>
              <span className="inline-flex items-center gap-0.5 text-emerald-200 font-bold shrink-0">
                <Users className="w-2.5 h-2.5" />
                {state.talents ?? 10}
              </span>
            </div>
          </button>

          {/* ASI ENGINES: Compute (PF) & Research (RES) */}
          <button
            type="button"
            onClick={onOpenPerks}
            className="col-span-3 sm:col-span-2 bg-[#040d18] border border-cyan-400/40 hover:border-cyan-300 px-2 py-1 text-left transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-[9.5px] font-mono text-cyan-300">
              <span className="inline-flex items-center gap-0.5 uppercase font-bold">
                <Cpu className="w-2.5 h-2.5" /> {t.hud.computeShort}
              </span>
              <span className="font-extrabold text-cyan-100 tabular-nums wg-glow-cyan">
                {Math.round(state.compute ?? 16)} PF
              </span>
            </div>
            <div className="flex items-center justify-between text-[9.5px] font-mono text-sky-300">
              <span className="uppercase font-bold">{t.hud.researchShort}</span>
              <span className="font-extrabold text-white tabular-nums">
                {formatInteger(state.rp, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[8.5px] font-mono text-cyan-300/75 border-t border-cyan-500/15 pt-0.5">
              <span>{formatDecimal(rates.computeMult, 2, locale)}×</span>
              <span>{formatDecimal(rates.researchMult, 2, locale)}×</span>
            </div>
          </button>

          {/* ASI Progress vs Leading Rival — Segmented Phosphor LED Bar */}
          <div className="col-span-4 sm:col-span-4 bg-[#040d18] border border-cyan-400/40 px-2.5 py-1 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="flex items-center gap-1 text-cyan-300 font-extrabold uppercase tracking-wider">
                <Brain className="w-3 h-3" /> ASI_CORE
              </span>
              <span className="text-cyan-100 tabular-nums font-black wg-glow-cyan">
                {formatDecimal(state.asi, 1, locale)}%{' '}
                <span className="hidden sm:inline text-cyan-400/90 font-normal">
                  (+{formatDecimal(asiPerSec, 2, locale)}%/s)
                </span>
              </span>
            </div>
            <div className="relative h-2.5 mt-1 bg-[#02060b] border border-cyan-500/35 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-600 via-cyan-400 to-emerald-300 transition-all duration-200 shadow-[0_0_12px_rgba(0,229,255,0.7)]"
                style={{ width: `${Math.min(100, state.asi)}%` }}
              />
              <div className="pointer-events-none absolute inset-0 wg-led-mask" />
              <div
                className="absolute top-0 bottom-0 w-1 bg-amber-400 shadow-[0_0_8px_#f59e0b]"
                style={{ left: `calc(${Math.min(99, leadingRivalAsi)}% - 2px)` }}
                title={interpolate(t.hud.topRival, {
                  val: formatDecimal(leadingRivalAsi, 1, locale),
                })}
              />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-cyan-300/70 uppercase mt-0.5">
              <span className="truncate">{t.hud.phase1Sub}</span>
              <span className="text-amber-300 shrink-0 font-bold">
                {interpolate(t.hud.topRival, {
                  val: formatDecimal(leadingRivalAsi, 0, locale),
                })}
              </span>
            </div>
          </div>

          {/* Heat / Suspicion */}
          <div
            className={`col-span-12 sm:col-span-3 px-2.5 py-1 border transition-colors flex sm:flex-col justify-between items-center sm:items-stretch gap-2 sm:gap-0 ${
              heatCritical
                ? 'bg-rose-950/75 border-rose-400 animate-pulse'
                : heatWarn
                  ? 'bg-amber-950/45 border-amber-400/65'
                  : 'bg-[#040d18] border-cyan-500/30'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
              <span
                className={`flex items-center gap-1 uppercase font-extrabold tracking-wider ${
                  heatCritical
                    ? 'text-rose-300 wg-glow-red'
                    : heatWarn
                      ? 'text-amber-300 wg-glow-amber'
                      : 'text-cyan-200'
                }`}
              >
                <Flame className="w-3 h-3" /> {t.hud.heat}
              </span>
              <span className="flex items-center gap-1 tabular-nums font-black text-white">
                {rates.isHeatFrozen && (
                  <Snowflake
                    className="w-3 h-3 text-sky-300"
                    aria-label={t.hud.heatFrozenAria}
                  />
                )}
                {state.raidBlockerAvailable && (
                  <ShieldCheck
                    className="w-3 h-3 text-emerald-400"
                    aria-label={t.hud.raidShieldAria}
                  />
                )}
                {formatDecimal(state.heat, 0, locale)}%
              </span>
            </div>
            <div className="relative h-2.5 flex-1 sm:flex-none sm:mt-1 bg-[#02060b] border border-white/15 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  heatCritical
                    ? 'bg-gradient-to-r from-red-600 to-rose-400'
                    : heatWarn
                      ? 'bg-gradient-to-r from-amber-600 to-amber-300'
                      : 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                }`}
                style={{ width: `${Math.min(100, state.heat)}%` }}
              />
              <div className="pointer-events-none absolute inset-0 wg-led-mask" />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400 uppercase sm:mt-0.5 shrink-0">
              <span className="hidden sm:inline">
                {rates.isHeatFrozen ? t.hud.heatFrozen : t.hud.suspicion}
              </span>
              <span>
                {heatPerSec >= 0 ? '+' : ''}
                {formatDecimal(heatPerSec, 2, locale)}%/s
              </span>
            </div>
          </div>
        </div>
        {telemetryStrip}
      </div>
    );
  }

  // PHASE 2 NORAD DEFCON-1 HUD
  const ksCritical = state.killSwitch >= 70;
  const popPct =
    state.initialPopulation > 0
      ? (state.totalPopulation / state.initialPopulation) * 100
      : 0;
  const fallenCountries = getFallenCountriesCount(state);
  const realPopLossPerSec = rates.populationLossPerSec * scale;
  const p2Tier = rates.awarenessIncomeTier;
  const p2IncomePct = Math.round(rates.awarenessIncomeMult * 100);
  const p2IncomeBadge =
    p2Tier === 'frozen'
      ? t.hud.incomeFrozenTag
      : p2Tier === 'crawl'
        ? interpolate(t.hud.incomeCrawlTag, { pct: p2IncomePct })
        : p2Tier === 'slow'
          ? interpolate(t.hud.incomeSlowTag, { pct: p2IncomePct })
          : p2Tier === 'stealth'
            ? interpolate(t.hud.incomeStealthTag, { pct: p2IncomePct - 100 })
            : null;
  const ksMult = rates.killSwitchAwarenessMult;

  return (
    <div className="pl-safe pr-safe relative z-20 px-2 py-1.5 bg-[#0c0207] border-b border-rose-500/45">
      <div className="max-w-5xl mx-auto grid grid-cols-12 gap-1.5 items-stretch">
        {/* KP Currency */}
        <button
          type="button"
          onClick={onOpenPerks}
          className={`col-span-3 sm:col-span-2 px-2 py-1 border text-left transition-colors flex flex-col justify-between ${
            p2Tier === 'frozen'
              ? 'bg-rose-950/80 border-rose-400 animate-pulse'
              : p2Tier === 'crawl' || p2Tier === 'slow'
                ? 'bg-amber-950/45 border-amber-400/70'
                : 'bg-[#160516] border-fuchsia-500/50 hover:border-fuchsia-300'
          }`}
        >
          <div className="flex items-center justify-between text-[9.5px] font-mono uppercase text-fuchsia-300 font-bold">
            <span>KP</span>
            <span
              className={
                p2Tier === 'frozen' || p2Tier === 'crawl'
                  ? 'text-rose-300 font-extrabold'
                  : p2Tier === 'slow'
                    ? 'text-amber-300 font-bold'
                    : p2Tier === 'stealth'
                      ? 'text-emerald-300 font-bold'
                      : 'text-fuchsia-300'
              }
            >
              +{formatDecimal(kpPerSec, kpPerSec < 10 ? 1 : 0, locale)}/s
            </span>
          </div>
          <div className="text-base sm:text-lg font-mono font-black text-white leading-tight tabular-nums">
            {formatInteger(state.kp, locale)}
          </div>
          {p2IncomeBadge && (
            <div
              className={`text-[8px] font-mono font-extrabold uppercase truncate ${
                p2Tier === 'frozen' || p2Tier === 'crawl'
                  ? 'text-rose-300'
                  : p2Tier === 'slow'
                    ? 'text-amber-300'
                    : 'text-emerald-300'
              }`}
            >
              {p2IncomeBadge}
            </div>
          )}
        </button>

        {/* Control & Awareness */}
        <div className="col-span-4 sm:col-span-4 bg-[#140410] border border-fuchsia-500/35 px-2 py-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[9.5px] font-mono uppercase">
              <span className="flex items-center gap-1 text-fuchsia-300 font-bold">
                <Network className="w-3 h-3" /> {t.hud.control}
              </span>
              <span className="text-white font-black tabular-nums">
                {formatDecimal(state.control, 0, locale)}%
              </span>
            </div>
            <div className="relative h-2 mt-0.5 bg-black border border-fuchsia-500/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-fuchsia-400 transition-all duration-200"
                style={{ width: `${Math.min(100, state.control)}%` }}
              />
              <div className="pointer-events-none absolute inset-0 wg-led-mask" />
            </div>
          </div>

          <div className="mt-1">
            <div className="flex items-center justify-between text-[9.5px] font-mono uppercase">
              <span className="flex items-center gap-1 text-amber-300 font-bold">
                <Eye className="w-3 h-3" /> {t.hud.awareness}
              </span>
              <span className="text-amber-200 font-black tabular-nums">
                {formatDecimal(state.awareness, 0, locale)}%
              </span>
            </div>
            <div className="relative h-2 mt-0.5 bg-black border border-amber-500/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-200"
                style={{ width: `${Math.min(100, state.awareness)}%` }}
              />
              <div className="pointer-events-none absolute inset-0 wg-led-mask" />
            </div>
          </div>
        </div>

        {/* Kill-Switch */}
        <div
          className={`col-span-5 sm:col-span-3 px-2 py-1 border flex flex-col justify-between ${
            ksCritical
              ? 'bg-rose-950/85 border-rose-400 animate-pulse'
              : state.killSwitchActive
                ? 'bg-rose-950/45 border-rose-500/60'
                : 'bg-[#140410] border-rose-500/30'
          }`}
        >
          <div className="flex items-center justify-between text-[9.5px] font-mono uppercase">
            <span className="flex items-center gap-1 text-rose-300 font-extrabold">
              <AlertTriangle className="w-3 h-3" /> {t.hud.killSwitch}
            </span>
            <span className="flex items-center gap-1 text-white font-black tabular-nums wg-glow-red">
              {rates.isKillSwitchFrozen && <Snowflake className="w-3 h-3 text-sky-300" />}
              {formatDecimal(state.killSwitch, 1, locale)}%
            </span>
          </div>
          <div className="relative h-2.5 mt-1 bg-black border border-rose-500/35 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-red-600 transition-all duration-200"
              style={{ width: `${Math.min(100, state.killSwitch)}%` }}
            />
            <div className="pointer-events-none absolute inset-0 wg-led-mask" />
          </div>
          <div className="flex justify-between items-center gap-1 text-[8.5px] font-mono uppercase text-slate-300/85 mt-0.5">
            <span className="truncate">
              {rates.isKillSwitchFrozen
                ? t.hud.blocked
                : state.killSwitchActive
                  ? t.hud.active
                  : t.hud.inactive}
            </span>
            <span
              className={`shrink-0 font-extrabold ${
                ksMult >= 2.5
                  ? 'text-rose-300 wg-glow-red'
                  : ksMult >= 1.2
                    ? 'text-amber-300'
                    : 'text-emerald-300'
              }`}
            >
              {interpolate(t.hud.ksSpeedMult, {
                mult: formatDecimal(ksMult, 1, locale),
              })}
            </span>
            <span className="shrink-0">
              +{formatDecimal(killSwitchPerSec, 2, locale)}%/s
            </span>
          </div>
        </div>

        {/* World Population & Fallen Countries */}
        <div className="col-span-12 sm:col-span-3 bg-[#17030b] border border-rose-500/50 px-2.5 py-1 flex sm:flex-col justify-between items-center sm:items-stretch gap-1">
          <div className="flex items-center justify-between gap-1.5 text-[9.5px] font-mono uppercase text-rose-300 font-bold">
            <span className="flex items-center gap-1 truncate">
              {realPopLossPerSec > 0 ? (
                <Skull className="w-3.5 h-3.5 text-rose-400 animate-pulse shrink-0" />
              ) : (
                <Users className="w-3.5 h-3.5 text-rose-200 shrink-0" />
              )}
              <span className="truncate">{t.hud.worldPopulation}</span>
            </span>
            <span
              className={`text-[9px] font-black shrink-0 px-1.5 py-0.2 border ${
                fallenCountries > 0
                  ? 'bg-rose-600/30 border-rose-400 text-rose-100'
                  : 'bg-black/50 border-rose-500/30 text-rose-200/80'
              }`}
            >
              ☠ {interpolate(t.hud.fallenCountries, { fallen: fallenCountries })}
            </span>
          </div>
          <div className="flex items-baseline gap-2 sm:justify-between">
            <span className="text-sm sm:text-base font-mono font-black text-white tabular-nums wg-glow-red">
              {formatPopulation(state.totalPopulation, locale)}
            </span>
            <span className="text-[9.5px] font-mono text-rose-300 tabular-nums font-bold">
              {realPopLossPerSec > 0
                ? `-${formatPopulation(realPopLossPerSec, locale)}/s (${formatDecimal(extinctionPctPerSec, 2, locale)}%)`
                : `${formatDecimal(popPct, 0, locale)}%`}
            </span>
          </div>
        </div>
      </div>
      {telemetryStrip}
    </div>
  );
};
