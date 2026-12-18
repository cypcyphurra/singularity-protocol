import React from 'react';
import {
  AlertTriangle,
  Brain,
  Coins,
  DollarSign,
  Eye,
  Flame,
  Network,
  Pause,
  ShieldCheck,
  Skull,
  Snowflake,
  Thermometer,
  Users,
  Zap,
} from 'lucide-react';
import { BALANCE } from '../config/balance';
import { getFallenCountriesCount, getLeadingRivalId } from '../engine/simulation';
import { interpolate, useI18n } from '../i18n';
import type { ComputedRates, GameState, LocaleCode, SystemSeverity } from '../types/game';
import { formatDecimal, formatInteger, formatPopulation } from '../utils/storage';

const ASI_SHORT_DESC: Record<LocaleCode, string> = {
  de: 'Super-KI',
  en: 'Super AI',
  fr: 'Super-IA',
  it: 'Super-IA',
  es: 'Super-IA',
};

const TOP_RIVAL_PREFIX: Record<LocaleCode, string> = {
  de: 'Top-Rivale',
  en: 'Top Rival',
  fr: 'Rival n°1',
  it: 'Rivale n°1',
  es: 'Rival n.º 1',
};

interface TopHudProps {
  state: GameState;
  rates: ComputedRates;
  isAutoPaused?: boolean;
  onOpenSystems?: () => void;
  onOpenPerks?: () => void;
}

function alertPillClass(sev: SystemSeverity): string {
  if (sev === 'critical') {
    return 'bg-rose-600/25 border-rose-400 text-rose-100 animate-pulse';
  }
  return 'bg-amber-500/15 border-amber-400/70 text-amber-200';
}

export const TopHud: React.FC<TopHudProps> = ({
  state,
  rates,
  isAutoPaused = false,
  onOpenSystems,
  onOpenPerks,
}) => {
  const { locale, t } = useI18n();
  const isPhase2 = state.phase === 2;
  const scale = BALANCE.BASE_TIME_SCALE;
  const fundingPerSec = rates.fundingPerSec * scale;
  const heatPerSec = rates.heatPerSec * scale;
  const kpPerSec = rates.kpPerSec * scale;
  const killSwitchPerSec = rates.killSwitchPerSec * scale;
  const sys = rates.systems;

  // Only show actionable HQ system warnings when an actual penalty/incident is imminent or active
  const activeSystemWarnings = (
    [
      {
        id: 'surge',
        Icon: Brain,
        label: t.systems.hudShort.surge,
        value: Math.round(sys.intelligenceSurge),
        severity: sys.surgeState,
      },
      {
        id: 'supply',
        Icon: Coins,
        label: t.systems.hudShort.supply,
        value: Math.round(sys.resourceStrain),
        severity: sys.resourceState,
      },
      {
        id: 'energy',
        Icon: Zap,
        label: t.systems.hudShort.energy,
        value: Math.round(sys.energyLoadPct),
        severity: sys.energyState,
      },
      {
        id: 'thermal',
        Icon: Thermometer,
        label: t.systems.hudShort.thermal,
        value: Math.round(sys.thermalLoadPct),
        severity: sys.thermalState,
      },
    ] as const
  ).filter((item) => item.severity === 'warning' || item.severity === 'critical');

  const systemAlertStrip =
    activeSystemWarnings.length > 0 ? (
      <button
        type="button"
        onClick={onOpenSystems}
        title={t.systems.sectionTitle}
        className="max-w-5xl mx-auto w-full mt-1 flex flex-wrap items-center gap-1 text-left focus:outline-none"
      >
        {activeSystemWarnings.map((item) => {
          const Icon = item.Icon;
          return (
            <span
              key={item.id}
              className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[9.5px] font-mono font-bold uppercase ${alertPillClass(
                item.severity,
              )}`}
            >
              <Icon className="w-2.5 h-2.5 shrink-0" />
              <span>{item.label}</span>
              <span className="tabular-nums">{item.value}%</span>
            </span>
          );
        })}
      </button>
    ) : null;

  const pausedChip =
    isAutoPaused || state.speed === 0 ? (
      <span
        className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 border text-[8.5px] font-mono font-extrabold uppercase tracking-wider shrink-0 ${
          isPhase2
            ? 'bg-rose-500/20 border-rose-400/70 text-rose-200'
            : 'bg-amber-500/20 border-amber-400/70 text-amber-200'
        }`}
      >
        <Pause className="w-2.5 h-2.5" />
        <span>{t.speed.pause}</span>
      </span>
    ) : null;

  if (!isPhase2) {
    const leadingRivalId = getLeadingRivalId(state);
    const leadingRivalAsi = state.rivals[leadingRivalId]?.asi ?? 0;
    const leadingRivalName = t.rivals[leadingRivalId]?.name ?? '';
    const heatCritical = state.heat >= 80;
    const heatWarn = state.heat >= 55 && state.heat < 80;
    const awarenessPct = Math.round(rates.effectiveAwarenessPct);
    const incomePct = Math.round(rates.awarenessIncomeMult * 100);
    const tier = rates.awarenessIncomeTier;
    const lowFunding = (state.funding ?? 0) < 15 || tier === 'frozen';
    const awarenessThrottling = tier === 'frozen' || tier === 'crawl' || tier === 'slow';

    const incomeStatusBadge =
      tier === 'frozen'
        ? t.hud.incomeFrozenTag
        : tier === 'crawl'
          ? interpolate(t.hud.incomeCrawlTag, { pct: incomePct })
          : tier === 'slow'
            ? interpolate(t.hud.incomeSlowTag, { pct: incomePct })
            : null;

    return (
      <div className="pt-safe pl-safe pr-safe relative z-20 px-2 py-1.5 bg-[#020810] border-b border-cyan-400/35">
        <div className="max-w-5xl mx-auto grid grid-cols-[0.92fr_1.3fr_0.98fr] sm:grid-cols-12 gap-1.5 items-stretch">
          {/* PRIMARY CURRENCY: Funding ($M) — tap opens Perks/Investments */}
          <button
            type="button"
            onClick={onOpenPerks}
            className={`sm:col-span-3 px-2 py-1 border text-left transition-colors flex flex-col justify-between min-w-0 ${
              tier === 'frozen' || lowFunding
                ? 'bg-rose-950/65 border-rose-500 hover:border-rose-300 animate-pulse'
                : awarenessThrottling
                  ? 'bg-amber-950/40 border-amber-400/70 hover:border-amber-300'
                  : 'bg-[#031217] border-emerald-400/55 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[9px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
              <span className="inline-flex items-center gap-0.5 truncate">
                <DollarSign className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{t.hud.fundingShort}</span>
              </span>
              <span
                className={`shrink-0 tabular-nums ${
                  tier === 'frozen' || tier === 'crawl'
                    ? 'text-rose-300 font-extrabold'
                    : tier === 'slow'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }`}
              >
                +{formatDecimal(fundingPerSec, 1, locale)}/s
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-1 mt-0.5">
              <div className="text-base sm:text-lg font-mono font-black text-emerald-100 leading-none tabular-nums wg-glow-green">
                ${formatInteger(state.funding ?? 0, locale)}M
              </div>
              {incomeStatusBadge && (
                <span
                  className={`px-1 text-[8px] font-mono font-extrabold uppercase border shrink-0 ${
                    tier === 'frozen' || tier === 'crawl'
                      ? 'bg-rose-600/40 text-rose-100 border-rose-400'
                      : 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                  }`}
                >
                  {incomeStatusBadge}
                </span>
              )}
            </div>
            {awarenessPct >= 45 && (
              <div className="text-[8.5px] font-mono text-amber-300 truncate mt-0.5">
                {t.hud.awareness}: {awarenessPct}%
              </div>
            )}
          </button>

          {/* ASI Progress vs Leading Rival */}
          <div className="sm:col-span-5 bg-[#040d18] border border-cyan-400/40 px-2 py-1 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-1 text-[9.5px] font-mono">
              <span className="flex items-center gap-1 text-cyan-300 font-extrabold uppercase min-w-0">
                <Brain className="w-3 h-3 shrink-0" />
                <span>ASI</span>
                <span className="text-[8px] font-normal text-cyan-300/75 normal-case truncate">
                  ({ASI_SHORT_DESC[locale] ?? ASI_SHORT_DESC.en})
                </span>
              </span>
              <span className="text-cyan-100 tabular-nums font-black wg-glow-cyan shrink-0">
                {formatDecimal(state.asi, 1, locale)}%
              </span>
            </div>
            <div className="relative h-1.5 mt-1 bg-[#02060b] border border-cyan-500/35 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-600 via-cyan-400 to-emerald-300 transition-all duration-200"
                style={{ width: `${Math.min(100, state.asi)}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-1 bg-amber-400 shadow-[0_0_6px_#f59e0b]"
                style={{ left: `calc(${Math.min(99, leadingRivalAsi)}% - 2px)` }}
                title={`${TOP_RIVAL_PREFIX[locale] ?? TOP_RIVAL_PREFIX.en}: ${leadingRivalName} (${formatDecimal(leadingRivalAsi, 1, locale)}%)`}
              />
            </div>
            <div className="flex justify-between items-center gap-1 text-[8.5px] font-mono mt-0.5 min-w-0">
              <span className="text-amber-300 font-bold flex items-center gap-1 min-w-0 truncate">
                <span className="hidden sm:inline uppercase opacity-85 shrink-0">
                  {TOP_RIVAL_PREFIX[locale] ?? TOP_RIVAL_PREFIX.en}:
                </span>
                <span className="sm:hidden shrink-0">▲</span>
                <span className="truncate">{leadingRivalName}</span>
                <span className="tabular-nums shrink-0">
                  {formatDecimal(leadingRivalAsi, 0, locale)}%
                </span>
              </span>
              <span className="hidden sm:inline text-cyan-400/80 tabular-nums shrink-0">
                +{formatDecimal(rates.asiPerSec * scale, 2, locale)}%/s
              </span>
            </div>
          </div>

          {/* Heat / Suspicion */}
          <div
            className={`sm:col-span-4 px-2 py-1 border transition-colors flex flex-col justify-between min-w-0 ${
              heatCritical
                ? 'bg-rose-950/75 border-rose-400 animate-pulse'
                : heatWarn
                  ? 'bg-amber-950/45 border-amber-400/65'
                  : 'bg-[#040d18] border-cyan-500/30'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[9.5px] font-mono">
              <span
                className={`flex items-center gap-1 uppercase font-extrabold min-w-0 ${
                  heatCritical
                    ? 'text-rose-300 wg-glow-red'
                    : heatWarn
                      ? 'text-amber-300'
                      : 'text-cyan-200'
                }`}
              >
                <Flame className="w-3 h-3 shrink-0" />
                <span className="shrink-0">{t.hud.heat}</span>
                <span className="text-[8px] font-normal text-slate-400 normal-case truncate">
                  ({t.hud.suspicion})
                </span>
              </span>
              <span className="flex items-center gap-0.5 tabular-nums font-black text-white shrink-0">
                {rates.isHeatFrozen && (
                  <Snowflake
                    className="w-2.5 h-2.5 text-sky-300"
                    aria-label={t.hud.heatFrozenAria}
                  />
                )}
                {state.raidBlockerAvailable && (
                  <ShieldCheck
                    className="w-2.5 h-2.5 text-emerald-400"
                    aria-label={t.hud.raidShieldAria}
                  />
                )}
                {formatDecimal(state.heat, 0, locale)}%
              </span>
            </div>
            <div className="relative h-1.5 mt-1 bg-[#02060b] border border-white/15 overflow-hidden">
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
            </div>
            <div className="flex justify-between items-center gap-1 text-[8.5px] font-mono text-slate-400 uppercase mt-0.5">
              <span className="tabular-nums truncate">
                {rates.isHeatFrozen
                  ? t.hud.heatFrozen
                  : `${heatPerSec >= 0 ? '+' : ''}${formatDecimal(heatPerSec, 2, locale)}%/s`}
              </span>
              {pausedChip}
            </div>
          </div>
        </div>
        {systemAlertStrip}
      </div>
    );
  }

  // PHASE 2 COMPACT HUD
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
          : null;

  return (
    <div className="pt-safe pl-safe pr-safe relative z-20 px-2 py-1.5 bg-[#0c0207] border-b border-rose-500/45">
      <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-1.5 items-stretch">
        {/* KP Currency */}
        <button
          type="button"
          onClick={onOpenPerks}
          className={`px-2 py-1 border text-left transition-colors flex flex-col justify-between ${
            p2Tier === 'frozen'
              ? 'bg-rose-950/80 border-rose-400 animate-pulse'
              : p2Tier === 'crawl' || p2Tier === 'slow'
                ? 'bg-amber-950/45 border-amber-400/70'
                : 'bg-[#160516] border-fuchsia-500/50 hover:border-fuchsia-300'
          }`}
        >
          <div className="flex items-center justify-between text-[9px] font-mono uppercase text-fuchsia-300 font-bold">
            <span>KP</span>
            <span
              className={`tabular-nums ${
                p2Tier === 'frozen' || p2Tier === 'crawl'
                  ? 'text-rose-300 font-extrabold'
                  : p2Tier === 'slow'
                    ? 'text-amber-300'
                    : 'text-fuchsia-300'
              }`}
            >
              +{formatDecimal(kpPerSec, kpPerSec < 10 ? 1 : 0, locale)}/s
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-base font-mono font-black text-white leading-tight tabular-nums">
              {formatInteger(state.kp, locale)}
            </span>
            {p2IncomeBadge && (
              <span className="text-[8px] font-mono font-extrabold uppercase text-amber-300 truncate">
                {p2IncomeBadge}
              </span>
            )}
          </div>
        </button>

        {/* Control & Awareness */}
        <div className="bg-[#140410] border border-fuchsia-500/35 px-2 py-1 flex flex-col justify-between gap-1">
          <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase">
            <Network className="w-2.5 h-2.5 text-fuchsia-300 shrink-0" />
            <div className="relative h-1.5 flex-1 bg-black border border-fuchsia-500/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-fuchsia-400"
                style={{ width: `${Math.min(100, state.control)}%` }}
              />
            </div>
            <span className="text-white font-black tabular-nums w-7 text-right">
              {formatDecimal(state.control, 0, locale)}%
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase">
            <Eye className="w-2.5 h-2.5 text-amber-300 shrink-0" />
            <div className="relative h-1.5 flex-1 bg-black border border-amber-500/30 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-rose-500"
                style={{ width: `${Math.min(100, state.awareness)}%` }}
              />
            </div>
            <span className="text-amber-200 font-black tabular-nums w-7 text-right">
              {formatDecimal(state.awareness, 0, locale)}%
            </span>
          </div>
        </div>

        {/* Kill-Switch */}
        <div
          className={`px-2 py-1 border flex flex-col justify-between ${
            ksCritical
              ? 'bg-rose-950/85 border-rose-400 animate-pulse'
              : state.killSwitchActive
                ? 'bg-rose-950/45 border-rose-500/60'
                : 'bg-[#140410] border-rose-500/30'
          }`}
        >
          <div className="flex items-center justify-between text-[9px] font-mono uppercase">
            <span className="flex items-center gap-0.5 text-rose-300 font-extrabold truncate">
              <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
              <span className="truncate">{t.hud.killSwitch}</span>
            </span>
            <span className="flex items-center gap-0.5 text-white font-black tabular-nums">
              {rates.isKillSwitchFrozen && <Snowflake className="w-2.5 h-2.5 text-sky-300" />}
              {formatDecimal(state.killSwitch, 1, locale)}%
            </span>
          </div>
          <div className="relative h-1.5 mt-0.5 bg-black border border-rose-500/35 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-red-600"
              style={{ width: `${Math.min(100, state.killSwitch)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[8px] font-mono text-slate-300/85 mt-0.5">
            <span className="tabular-nums">
              {rates.isKillSwitchFrozen
                ? t.hud.blocked
                : `+${formatDecimal(killSwitchPerSec, 2, locale)}%/s`}
            </span>
            {pausedChip}
          </div>
        </div>

        {/* World Population */}
        <div className="bg-[#17030b] border border-rose-500/50 px-2 py-1 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1 text-[9px] font-mono uppercase text-rose-300 font-bold">
            <span className="flex items-center gap-0.5 truncate">
              {realPopLossPerSec > 0 ? (
                <Skull className="w-3 h-3 text-rose-400 animate-pulse shrink-0" />
              ) : (
                <Users className="w-3 h-3 text-rose-200 shrink-0" />
              )}
              <span className="truncate">{t.hud.worldPopulation}</span>
            </span>
            <span className="text-[8.5px] font-black text-rose-200 shrink-0">
              ☠ {fallenCountries}/14
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-sm font-mono font-black text-white tabular-nums wg-glow-red">
              {formatPopulation(state.totalPopulation, locale)}
            </span>
            <span className="text-[9px] font-mono text-rose-300 tabular-nums font-bold truncate">
              {realPopLossPerSec > 0
                ? `-${formatPopulation(realPopLossPerSec, locale)}/s`
                : `${formatDecimal(popPct, 0, locale)}%`}
            </span>
          </div>
        </div>
      </div>
      {systemAlertStrip}
    </div>
  );
};
