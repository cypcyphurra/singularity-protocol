import React from 'react';
import {
  Activity,
  ArrowDownToLine,
  BarChart3,
  Brain,
  Coins,
  Eye,
  Globe,
  Newspaper,
  Skull,
  Sliders,
  Snowflake,
  Thermometer,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { BALANCE } from '../config/balance';
import { DIFFICULTY_MAP, REGIONS, RIVAL_LABS } from '../config/gameData';
import {
  getDivestControlInfo,
  getFallenCountriesCount,
  getRegionExtinctionTelemetry,
  getSystemActionCost,
} from '../engine/simulation';
import { interpolate, useI18n } from '../i18n';
import type {
  ComputedRates,
  GameState,
  SystemActionId,
  SystemSeverity,
} from '../types/game';
import {
  formatDecimal,
  formatDuration,
  formatPopulation,
} from '../utils/storage';

interface StatsPanelProps {
  state: GameState;
  rates: ComputedRates;
  onSystemAction: (actionId: SystemActionId) => void;
  onDivestControl: () => void;
  onClose: () => void;
}

function systemBadgeClasses(sev: SystemSeverity): {
  bar: string;
  badge: string;
  card: string;
} {
  switch (sev) {
    case 'bonus':
      return {
        bar: 'bg-gradient-to-r from-emerald-500 to-cyan-400',
        badge: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300',
        card: 'border-emerald-500/25',
      };
    case 'warning':
      return {
        bar: 'bg-gradient-to-r from-amber-500 to-orange-400',
        badge: 'bg-amber-500/15 border-amber-400/45 text-amber-200',
        card: 'border-amber-500/35',
      };
    case 'critical':
      return {
        bar: 'bg-gradient-to-r from-rose-600 to-red-400',
        badge: 'bg-rose-500/20 border-rose-400/60 text-rose-200',
        card: 'border-rose-500/55',
      };
    default:
      return {
        bar: 'bg-gradient-to-r from-cyan-600 to-sky-400',
        badge: 'bg-white/5 border-white/15 text-slate-300',
        card: 'border-white/10',
      };
  }
}

export const StatsPanel: React.FC<StatsPanelProps> = ({
  state,
  rates,
  onSystemAction,
  onDivestControl,
  onClose,
}) => {
  const { locale, t } = useI18n();
  const isPhase2 = state.phase === 2;
  const scale = BALANCE.BASE_TIME_SCALE;
  const diffCfg = DIFFICULTY_MAP[state.difficulty];
  const diffLabel = t.difficulty.modes[state.difficulty].label;
  const sortedRivals = [...RIVAL_LABS].sort(
    (a, b) => state.rivals[b.id].asi - state.rivals[a.id].asi,
  );
  const divestInfo = isPhase2 ? getDivestControlInfo(state) : null;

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
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <BarChart3
              className={`w-5 h-5 ${isPhase2 ? 'text-red-400' : 'text-cyan-400'}`}
            />
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                {t.stats.title}
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                {interpolate(t.stats.subtitle, {
                  phase: state.phase,
                  time: formatDuration(state.elapsedSec),
                  count: state.purchasedUpgrades.length,
                })}{' '}
                • {diffLabel} ({diffCfg.figureName})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.stats.closeAria}
            className="touch-target flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex-1 custom-scroll space-y-5 pb-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
            <div className="bg-black/30 border border-white/10 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 uppercase">
                {isPhase2 ? t.stats.kpRate : t.perks.availableFunding}
              </div>
              <div
                className={`text-base font-bold ${
                  isPhase2 ? 'text-purple-300' : 'text-emerald-300'
                }`}
              >
                {isPhase2
                  ? `+${formatDecimal(rates.kpPerSec * scale, 1, locale)}/s`
                  : `+$${formatDecimal(rates.fundingPerSec * scale, 1, locale)}M/s`}
              </div>
            </div>
            <div className="bg-black/30 border border-white/10 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 uppercase">
                {isPhase2 ? t.stats.extinctionRate : t.stats.asiRate}
              </div>
              <div
                className={`text-base font-bold ${
                  isPhase2 ? 'text-red-300' : 'text-emerald-300'
                }`}
              >
                {isPhase2
                  ? `-${formatDecimal(rates.extinctionPctPerSec * scale, 2, locale)}%/s`
                  : `+${formatDecimal(rates.asiPerSec * scale, 2, locale)}%/s`}
              </div>
            </div>
            <div className="bg-black/30 border border-white/10 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 uppercase">
                {t.stats.bubbles}
              </div>
              <div className="text-base font-bold text-white">
                {state.stats.bubblesCollected}
              </div>
            </div>
            <div className="bg-black/30 border border-white/10 rounded-xl p-2.5">
              <div className="text-[10px] text-slate-400 uppercase">
                {t.stats.events}
              </div>
              <div className="text-base font-bold text-amber-300">
                {state.stats.eventsResolved} / 25
              </div>
            </div>
          </div>

          {!isPhase2 && (
            <div className="grid grid-cols-3 gap-2 font-mono">
              <div className="bg-black/30 border border-cyan-500/25 rounded-xl p-2.5">
                <div className="text-[10px] text-cyan-300 uppercase">
                  {t.perks.computeMetric}
                </div>
                <div className="text-sm font-bold text-white">
                  {Math.round(state.compute ?? 16)} PF{' '}
                  <span className="text-[10px] text-cyan-300 font-normal">
                    ({formatDecimal(rates.computeMult, 2, locale)}×)
                  </span>
                </div>
              </div>
              <div className="bg-black/30 border border-sky-500/25 rounded-xl p-2.5">
                <div className="text-[10px] text-sky-300 uppercase">
                  {t.perks.researchMetric}
                </div>
                <div className="text-sm font-bold text-white">
                  {Math.round(state.rp)} RES{' '}
                  <span className="text-[10px] text-sky-300 font-normal">
                    ({formatDecimal(rates.researchMult, 2, locale)}×)
                  </span>
                </div>
              </div>
              <div className="bg-black/30 border border-amber-500/25 rounded-xl p-2.5">
                <div className="text-[10px] text-amber-300 uppercase">
                  {t.perks.talentsMetric} / {t.hud.interferenceShort}
                </div>
                <div className="text-sm font-bold text-white">
                  {state.talents ?? 10}{' '}
                  <span className="text-[10px] text-amber-300 font-normal">
                    • {Math.round(rates.politicalInterferencePct)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {isPhase2 && divestInfo && (
            <div
              className={`rounded-2xl border p-3 space-y-2 ${
                rates.awarenessIncomeTier === 'frozen' ||
                rates.awarenessIncomeTier === 'crawl'
                  ? 'bg-rose-950/45 border-rose-500/65'
                  : 'bg-purple-950/25 border-purple-500/35'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-extrabold uppercase text-amber-300">
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    <span>{t.perks.divestControlTitle}</span>
                  </div>
                  <p className="text-[10.5px] text-slate-300 mt-0.5 leading-snug">
                    {t.perks.divestControlDesc}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!divestInfo.canDivest}
                  onClick={onDivestControl}
                  className={`touch-target shrink-0 px-3 py-1.5 rounded-xl font-mono text-[11px] font-extrabold transition-all active:scale-95 ${
                    divestInfo.canDivest
                      ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950 shadow-md hover:brightness-110'
                      : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {divestInfo.cooldownRemainingSec > 0
                    ? `${divestInfo.cooldownRemainingSec}s`
                    : t.perks.divestControlBtn}
                </button>
              </div>
              <div className="text-[10px] font-mono text-slate-300/90 bg-black/35 border border-white/5 rounded-lg px-2.5 py-1.5">
                {t.perks.phase2AwarenessCurveHint}
              </div>
            </div>
          )}

          {/* 5 Living HQ Systems Telemetry & Countermeasures */}
          <section className="space-y-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-cyan-300">
                <Sliders className="w-4 h-4" />
                <span>{t.systems.sectionTitle}</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                {t.systems.sectionHint}
              </p>
            </div>

            <div className="space-y-2">
              {(
                [
                  {
                    id: 'surge',
                    Icon: Brain,
                    title: t.systems.metrics.surge.title,
                    desc: t.systems.metrics.surge.desc,
                    value: rates.systems.intelligenceSurge,
                    barPct: Math.min(100, rates.systems.intelligenceSurge),
                    severity: rates.systems.surgeState,
                    statusText:
                      rates.systems.surgeState === 'critical'
                        ? t.systems.status.surgeCrit
                        : rates.systems.surgeState === 'warning'
                          ? t.systems.status.surgeWarn
                          : t.systems.status.surgeNominal,
                    actionId: 'pr_spin' as SystemActionId,
                  },
                  {
                    id: 'supply',
                    Icon: Coins,
                    title: t.systems.metrics.supply.title,
                    desc: t.systems.metrics.supply.desc,
                    value: rates.systems.resourceStrain,
                    barPct: Math.min(100, rates.systems.resourceStrain),
                    severity: rates.systems.resourceState,
                    statusText:
                      rates.systems.resourceState === 'bonus'
                        ? t.systems.status.supplyBonus
                        : rates.systems.resourceState === 'critical'
                          ? t.systems.status.supplyCrit
                          : rates.systems.resourceState === 'warning'
                            ? t.systems.status.supplyWarn
                            : t.systems.status.supplyNominal,
                    actionId: 'bulk_supply' as SystemActionId,
                  },
                  {
                    id: 'risk',
                    Icon: Eye,
                    title: t.systems.metrics.risk.title,
                    desc: t.systems.metrics.risk.desc,
                    value: rates.systems.exposurePressure,
                    barPct: Math.min(100, rates.systems.exposurePressure),
                    severity: rates.systems.exposureState,
                    statusText:
                      rates.systems.exposureState === 'bonus'
                        ? t.systems.status.riskBonus
                        : rates.systems.exposureState === 'critical'
                          ? t.systems.status.riskCrit
                          : rates.systems.exposureState === 'warning'
                            ? t.systems.status.riskWarn
                            : t.systems.status.riskNominal,
                    actionId: null,
                  },
                  {
                    id: 'energy',
                    Icon: Zap,
                    title: t.systems.metrics.energy.title,
                    desc: interpolate(t.systems.metrics.energy.desc, {
                      demand: rates.systems.powerDemandMw,
                      cap: rates.systems.powerCapacityMw,
                    }),
                    value: rates.systems.energyLoadPct,
                    barPct: Math.min(100, rates.systems.energyLoadPct),
                    severity: rates.systems.energyState,
                    statusText:
                      rates.systems.energyState === 'bonus'
                        ? t.systems.status.energyBonus
                        : rates.systems.energyState === 'critical'
                          ? t.systems.status.energyCrit
                          : rates.systems.energyState === 'warning'
                            ? t.systems.status.energyWarn
                            : t.systems.status.energyNominal,
                    actionId: 'grid_relief' as SystemActionId,
                  },
                  {
                    id: 'thermal',
                    Icon: Thermometer,
                    title: t.systems.metrics.thermal.title,
                    desc: t.systems.metrics.thermal.desc,
                    value: rates.systems.thermalLoadPct,
                    barPct: Math.min(100, rates.systems.thermalLoadPct),
                    severity: rates.systems.thermalState,
                    statusText:
                      rates.systems.thermalState === 'bonus'
                        ? t.systems.status.thermalBonus
                        : rates.systems.thermalState === 'critical'
                          ? t.systems.status.thermalCrit
                          : rates.systems.thermalState === 'warning'
                            ? t.systems.status.thermalWarn
                            : t.systems.status.thermalNominal,
                    actionId: 'cryo_flush' as SystemActionId,
                  },
                ] as const
              ).map((item) => {
                const styles = systemBadgeClasses(item.severity);
                const Icon = item.Icon;
                const actionInfo = item.actionId
                  ? getSystemActionCost(state, item.actionId)
                  : null;
                const actionLoc = item.actionId
                  ? t.systems.actions[item.actionId]
                  : null;
                const currentCurrency =
                  state.phase === 1 ? (state.funding ?? 0) : state.kp;
                const canAffordAction =
                  actionInfo !== null &&
                  actionInfo.cooldownRemainingSec === 0 &&
                  currentCurrency >= actionInfo.cost;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl bg-black/35 border p-2.5 space-y-1.5 ${styles.card}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-white">
                        <Icon className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                        <span>{item.title}</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold ${styles.badge}`}
                        >
                          {item.statusText}
                        </span>
                        <span className="text-xs font-mono font-extrabold text-white tabular-nums">
                          {Math.round(item.value)}%
                        </span>
                      </div>
                    </div>

                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${styles.bar}`}
                        style={{ width: `${item.barPct}%` }}
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
                      <p className="text-[11px] text-slate-400 leading-snug flex-1">
                        {item.desc}
                      </p>

                      {item.actionId && actionInfo && actionLoc && (
                        <button
                          type="button"
                          disabled={!canAffordAction}
                          onClick={() => onSystemAction(item.actionId)}
                          className={`touch-target shrink-0 px-3 py-1.5 rounded-lg border font-mono text-[10.5px] font-bold transition-all text-left sm:text-center ${
                            actionInfo.isActive
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 cursor-default'
                              : canAffordAction
                                ? isPhase2
                                  ? 'bg-purple-500/20 border-purple-400/60 text-purple-100 hover:bg-purple-500/30 active:scale-95'
                                  : 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100 hover:bg-cyan-500/30 active:scale-95'
                                : 'bg-slate-900/70 border-slate-700 text-slate-500 cursor-not-allowed'
                          }`}
                          title={actionLoc.effect}
                        >
                          <div className="flex items-center justify-between sm:justify-center gap-1.5">
                            <span>{actionLoc.label}</span>
                            <span className="opacity-85">
                              {actionInfo.isActive
                                ? t.systems.actions.activeLabel
                                : actionInfo.cooldownRemainingSec > 0
                                  ? interpolate(t.systems.actions.cooldownLabel, {
                                      sec: actionInfo.cooldownRemainingSec,
                                    })
                                  : `${actionInfo.cost} ${actionInfo.currency}`}
                            </span>
                          </div>
                          <div className="text-[9.5px] opacity-75 font-normal">
                            {actionLoc.effect}
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {!isPhase2 ? (
            <section>
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-cyan-300 mb-2">
                <Activity className="w-4 h-4" />
                <span>{t.stats.raceSection}</span>
              </div>
              <div className="space-y-2">
                <div className="rounded-xl p-2.5 bg-cyan-950/35 border border-cyan-400/40">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-cyan-200">
                      {t.stats.playerRowName}
                    </span>
                    <span className="font-bold text-white">
                      {formatDecimal(state.asi, 1, locale)}%
                    </span>
                  </div>
                  <div className="h-2 mt-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300"
                      style={{ width: `${Math.min(100, state.asi)}%` }}
                    />
                  </div>
                </div>

                {sortedRivals.map((lab) => {
                  const r = state.rivals[lab.id];
                  const locLab = t.rivals[lab.id];
                  const frozenSec = Math.max(
                    0,
                    Math.ceil(r.frozenUntil - state.elapsedSec),
                  );
                  return (
                    <div
                      key={lab.id}
                      className="rounded-xl p-2.5 bg-slate-900/75 border border-slate-800"
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-semibold text-slate-100 truncate">
                            {locLab.name}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {locLab.countryLabel}
                          </span>
                          {frozenSec > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-sky-300">
                              <Snowflake className="w-3 h-3" /> {frozenSec}s
                            </span>
                          )}
                        </div>
                        <span className="font-bold text-amber-300 shrink-0">
                          {formatDecimal(r.asi, 1, locale)}%
                        </span>
                      </div>
                      <div className="h-1.5 mt-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-red-500"
                          style={{ width: `${Math.min(100, r.asi)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <section>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-red-300">
                  <Globe className="w-4 h-4" />
                  <span>{t.stats.regionsSection}</span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/45 text-[10.5px] font-mono font-bold text-rose-200">
                  ☠{' '}
                  {interpolate(t.hud.fallenCountries, {
                    fallen: getFallenCountriesCount(state),
                  })}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {REGIONS.map((cfg) => {
                  const reg = state.regions[cfg.id];
                  const ext = getRegionExtinctionTelemetry(state, cfg.id);
                  const realDeaths = ext.deathsPerSec * scale;
                  const frozenKs = reg.killSwitchFrozenUntil > state.elapsedSec;
                  const isExtinct = ext.status === 'extinct';
                  const isPurging = ext.status === 'purging';
                  const holdout = ext.status === 'remote_holdout';
                  return (
                    <div
                      key={cfg.id}
                      className={`rounded-xl p-2.5 border text-xs font-mono transition-colors ${
                        isExtinct
                          ? 'bg-[#12060a]/80 border-rose-500/40 opacity-80'
                          : holdout
                            ? 'bg-amber-950/20 border-amber-400/55'
                            : isPurging
                              ? 'bg-rose-950/25 border-rose-500/55'
                              : 'bg-black/35 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`font-bold truncate ${
                            isExtinct ? 'text-rose-300/80 line-through' : 'text-white'
                          }`}
                        >
                          {t.regions[cfg.id].name}
                        </span>
                        {isExtinct ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-600/30 border border-rose-400/60 text-[10px] font-extrabold text-rose-200 shrink-0">
                            ☠ {t.map.extinctTag}
                          </span>
                        ) : isPurging ? (
                          <span className="inline-flex items-center gap-0.5 text-rose-300 font-extrabold shrink-0 animate-pulse">
                            <Skull className="w-3 h-3" /> -
                            {formatPopulation(realDeaths, locale)}/s
                          </span>
                        ) : (
                          <span className="text-purple-300 shrink-0">
                            {interpolate(t.stats.ctrlShort, {
                              val: Math.round(reg.control),
                            })}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-300 mt-1">
                        <span>
                          {formatPopulation(reg.population, locale)}{' '}
                          <span className="text-[10px] text-slate-400">
                            ({Math.round(ext.alivePct)}%)
                          </span>
                        </span>
                        <span className="text-rose-300/90 text-[10.5px]">
                          {t.map.casualtiesLabel}:{' '}
                          {formatPopulation(ext.deadCount, locale)}
                        </span>
                      </div>
                      <div className="h-1.5 mt-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isExtinct
                              ? 'bg-red-900'
                              : isPurging
                                ? 'bg-gradient-to-r from-red-600 to-rose-400'
                                : 'bg-gradient-to-r from-rose-500 to-purple-500'
                          }`}
                          style={{ width: `${ext.alivePct}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="text-purple-300/90">
                          {interpolate(t.stats.ctrlShort, {
                            val: Math.round(reg.control),
                          })}
                        </span>
                        <span className="text-emerald-300/90">
                          {t.map.remoteReachLabel}: {ext.remoteReachPct}%
                        </span>
                        {holdout && (
                          <span className="text-amber-300 font-bold">
                            {t.map.remoteHoldoutMapTag}
                          </span>
                        )}
                        {ext.status === 'needs_vector' && (
                          <span className="text-purple-300 font-semibold">
                            • A1+
                          </span>
                        )}
                        {reg.buildings.droneBase && (
                          <span className="text-amber-200">
                            ▲ {t.facilities.droneBase.shortBadge}
                          </span>
                        )}
                        {reg.buildings.robotFactory && (
                          <span className="text-fuchsia-300">
                            ⚙ {t.facilities.robotFactory.shortBadge}
                          </span>
                        )}
                        {reg.buildings.orbitalHub && (
                          <span className="text-rose-300">
                            ◎ {t.facilities.orbitalHub.shortBadge}
                          </span>
                        )}
                        {reg.shutdownActive && (
                          <span className="flex items-center gap-1 text-amber-300">
                            <WifiOff className="w-3 h-3" /> {t.stats.shutdownTag}
                          </span>
                        )}
                        {frozenKs && (
                          <span className="flex items-center gap-1 text-sky-300">
                            <Snowflake className="w-3 h-3" /> {t.stats.ksBlockedTag}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section>
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-slate-300 mb-2">
              <Newspaper className="w-4 h-4" />
              <span>{t.stats.newsLogSection}</span>
            </div>
            <div className="space-y-1.5 max-h-48 custom-scroll pr-1">
              {state.newsFeed.slice(0, 10).map((item) => (
                <div
                  key={item.id}
                  className={`text-xs px-3 py-2 rounded-lg border ${
                    item.severity === 'critical'
                      ? 'bg-red-950/35 border-red-500/35 text-red-200'
                      : item.severity === 'warning'
                        ? 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                        : item.severity === 'phase2'
                          ? 'bg-purple-950/30 border-purple-500/30 text-purple-200'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300'
                  }`}
                >
                  {item.text}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
