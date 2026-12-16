import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  GitCommitHorizontal,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORY_META, RIVAL_LABS, UPGRADES } from '../config/gameData';
import {
  canPurchaseUpgrade,
  getTopRivalIds,
  getUpgradeBaseScaledCost,
} from '../engine/simulation';
import { interpolate, useI18n } from '../i18n';
import type {
  GameState,
  RegionId,
  RivalId,
  UpgradeCategory,
  UpgradeDefinition,
} from '../types/game';
import { formatDecimal } from '../utils/storage';

interface UpgradePanelProps {
  state: GameState;
  category: UpgradeCategory;
  onPurchase: (
    upgradeId: string,
    targets?: { rivalIds?: RivalId[]; regionIds?: RegionId[] },
  ) => void;
  onClose: () => void;
}

export const UpgradePanel: React.FC<UpgradePanelProps> = ({
  state,
  category,
  onPurchase,
  onClose,
}) => {
  const { locale, t } = useI18n();
  const [pendingTargetUpgrade, setPendingTargetUpgrade] =
    useState<UpgradeDefinition | null>(null);
  const [selectedRivals, setSelectedRivals] = useState<RivalId[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<RegionId[]>([]);

  const isPhase2 = state.phase === 2;
  const meta = CATEGORY_META[category];
  const locCat = t.categories[category];

  const categoryUpgrades = useMemo(
    () =>
      UPGRADES.filter((u) => u.category === category).sort(
        (a, b) => a.tier - b.tier,
      ),
    [category],
  );

  const ownedSet = useMemo(
    () => new Set(state.purchasedUpgrades),
    [state.purchasedUpgrades],
  );
  const ownedCount = categoryUpgrades.filter((u) => ownedSet.has(u.id)).length;

  const rivalHostRegionIds = useMemo(() => {
    const ids = Array.from(new Set(RIVAL_LABS.map((l) => l.regionId)));
    return ids.sort((a, b) => {
      const maxA = Math.max(
        ...RIVAL_LABS.filter((l) => l.regionId === a).map((l) => state.rivals[l.id].asi),
      );
      const maxB = Math.max(
        ...RIVAL_LABS.filter((l) => l.regionId === b).map((l) => state.rivals[l.id].asi),
      );
      return maxB - maxA;
    });
  }, [state.rivals]);

  const initiateBuy = (upg: UpgradeDefinition) => {
    const mode = upg.effects.targetMode;
    if (
      mode === 'single_rival' ||
      mode === 'two_rivals' ||
      mode === 'single_region' ||
      mode === 'two_regions'
    ) {
      if (mode === 'single_rival') {
        setSelectedRivals(getTopRivalIds(state, 1));
      } else if (mode === 'two_rivals') {
        setSelectedRivals(getTopRivalIds(state, 2));
      } else if (mode === 'single_region') {
        setSelectedRegions(rivalHostRegionIds.slice(0, 1));
      } else if (mode === 'two_regions') {
        setSelectedRegions(rivalHostRegionIds.slice(0, 2));
      }
      setPendingTargetUpgrade(upg);
      return;
    }

    onPurchase(upg.id);
  };

  const toggleRivalChoice = (id: RivalId, maxCount: number) => {
    setSelectedRivals((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (maxCount === 1) return [id];
      if (prev.length >= maxCount) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const toggleRegionChoice = (id: RegionId, maxCount: number) => {
    setSelectedRegions((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (maxCount === 1) return [id];
      if (prev.length >= maxCount) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const confirmTargetPurchase = () => {
    if (!pendingTargetUpgrade) return;
    const mode = pendingTargetUpgrade.effects.targetMode;
    if (mode === 'single_rival' || mode === 'two_rivals') {
      onPurchase(pendingTargetUpgrade.id, { rivalIds: selectedRivals });
    } else {
      onPurchase(pendingTargetUpgrade.id, { regionIds: selectedRegions });
    }
    setPendingTargetUpgrade(null);
  };

  const accentBadge =
    meta.accent === 'cyan'
      ? 'text-cyan-300 bg-cyan-500/15 border-cyan-500/35'
      : meta.accent === 'amber'
        ? 'text-amber-300 bg-amber-500/15 border-amber-500/35'
        : meta.accent === 'emerald'
          ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35'
          : meta.accent === 'violet'
            ? 'text-purple-300 bg-purple-500/15 border-purple-500/35'
            : 'text-red-300 bg-red-500/15 border-red-500/40';

  const pendingLoc = pendingTargetUpgrade
    ? t.upgradesData[pendingTargetUpgrade.id]
    : null;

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
        <div className="px-4 py-3.5 border-b border-white/10 shrink-0 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border ${accentBadge}`}
                >
                  {locCat.label}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {interpolate(t.upgrades.activeCount, {
                    owned: ownedCount,
                    total: categoryUpgrades.length,
                  })}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">{locCat.subtitle}</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right font-mono">
                <div className="text-[10px] text-slate-400 uppercase">
                  {t.upgrades.available}
                </div>
                <div
                  className={`text-sm font-bold tabular-nums ${
                    isPhase2 ? 'text-purple-300' : 'text-emerald-300'
                  }`}
                >
                  {isPhase2
                    ? `${Math.floor(state.kp)} KP`
                    : `$${Math.floor(state.funding ?? 0)}M`}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.upgrades.closeAria}
                className="touch-target flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 10-Step Sequential Chain Progress Indicator */}
          {!pendingTargetUpgrade && (
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                {categoryUpgrades.map((u) => {
                  const isOwned = ownedSet.has(u.id);
                  const isNext = !isOwned && u.tier === ownedCount + 1;
                  return (
                    <div
                      key={`step_${u.id}`}
                      className={`h-2 flex-1 transition-all border border-black/50 ${
                        isOwned
                          ? isPhase2
                            ? 'bg-gradient-to-r from-fuchsia-500 to-rose-500 shadow-[0_0_8px_rgba(255,30,66,0.5)]'
                            : 'bg-cyan-400 shadow-[0_0_8px_rgba(0,229,255,0.5)]'
                          : isNext
                            ? isPhase2
                              ? 'bg-rose-400/50 animate-pulse'
                              : 'bg-cyan-400/45 animate-pulse'
                            : 'bg-[#020810]'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                <GitCommitHorizontal className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{t.upgrades.sequentialHint}</span>
              </div>
            </div>
          )}
        </div>

        {/* Inline Target Selector for Targeted Sabotage Upgrades */}
        {pendingTargetUpgrade && pendingLoc ? (
          <div className="p-4 flex-1 custom-scroll space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-mono text-xs uppercase font-bold">
              <Crosshair className="w-4 h-4" />
              <span>
                {interpolate(t.upgrades.targetSelectHeader, {
                  name: pendingLoc.name,
                })}
              </span>
            </div>
            <p className="text-xs text-slate-300">{pendingLoc.effectSummary}</p>

            {(pendingTargetUpgrade.effects.targetMode === 'single_rival' ||
              pendingTargetUpgrade.effects.targetMode === 'two_rivals') && (
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-slate-400">
                  {pendingTargetUpgrade.effects.targetMode === 'two_rivals'
                    ? t.upgrades.chooseTwoRivals
                    : t.upgrades.chooseOneRival}
                </div>
                {RIVAL_LABS.map((lab) => {
                  const r = state.rivals[lab.id];
                  const locLab = t.rivals[lab.id];
                  const picked = selectedRivals.includes(lab.id);
                  const maxCount =
                    pendingTargetUpgrade.effects.targetMode === 'two_rivals' ? 2 : 1;
                  return (
                    <button
                      key={lab.id}
                      type="button"
                      onClick={() => toggleRivalChoice(lab.id, maxCount)}
                      className={`touch-target w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all ${
                        picked
                          ? 'bg-amber-500/20 border-amber-400 text-white'
                          : 'bg-slate-900/70 border-slate-700/70 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold">{locLab.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {locLab.countryLabel}
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-sm font-bold text-amber-300">
                          {formatDecimal(r.asi, 1, locale)}% ASI
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {picked ? t.upgrades.selected : t.upgrades.tapToSelect}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {(pendingTargetUpgrade.effects.targetMode === 'single_region' ||
              pendingTargetUpgrade.effects.targetMode === 'two_regions') && (
              <div className="space-y-2">
                <div className="text-[11px] font-mono text-slate-400">
                  {pendingTargetUpgrade.effects.targetMode === 'two_regions'
                    ? t.upgrades.chooseTwoRegions
                    : t.upgrades.chooseOneRegion}
                </div>
                {rivalHostRegionIds.map((regId) => {
                  const labsHere = RIVAL_LABS.filter((l) => l.regionId === regId);
                  const picked = selectedRegions.includes(regId);
                  const maxCount =
                    pendingTargetUpgrade.effects.targetMode === 'two_regions' ? 2 : 1;
                  return (
                    <button
                      key={regId}
                      type="button"
                      onClick={() => toggleRegionChoice(regId, maxCount)}
                      className={`touch-target w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all ${
                        picked
                          ? 'bg-amber-500/20 border-amber-400 text-white'
                          : 'bg-slate-900/70 border-slate-700/70 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold">
                          {t.regions[regId].name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {interpolate(t.upgrades.labsPrefix, {
                            labs: labsHere.map((l) => t.rivals[l.id].name).join(', '),
                          })}
                        </div>
                      </div>
                      <div className="font-mono text-xs text-amber-300 font-bold">
                        {picked ? t.upgrades.selected : t.upgrades.choose}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setPendingTargetUpgrade(null)}
                className="touch-target flex-1 rounded-xl border border-slate-600 bg-slate-800/80 text-slate-200 text-xs font-bold uppercase tracking-wider"
              >
                {t.upgrades.back}
              </button>
              <button
                type="button"
                disabled={
                  (pendingTargetUpgrade.effects.targetMode === 'single_rival' &&
                    selectedRivals.length < 1) ||
                  (pendingTargetUpgrade.effects.targetMode === 'two_rivals' &&
                    selectedRivals.length < 2) ||
                  (pendingTargetUpgrade.effects.targetMode === 'single_region' &&
                    selectedRegions.length < 1) ||
                  (pendingTargetUpgrade.effects.targetMode === 'two_regions' &&
                    selectedRegions.length < 2)
                }
                onClick={confirmTargetPurchase}
                className="touch-target flex-[2] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-mono font-extrabold uppercase tracking-wider shadow-lg"
              >
                {interpolate(t.upgrades.executeAttack, {
                  cost: `$${canPurchaseUpgrade(state, pendingTargetUpgrade).cost}M`,
                })}
              </button>
            </div>
          </div>
        ) : (
          /* Visual Sequential Skill-Tree Spine */
          <div className="p-3 sm:p-4 flex-1 custom-scroll pb-6">
            <div className="relative space-y-2.5">
              {categoryUpgrades.map((upg, index) => {
                const status = canPurchaseUpgrade(state, upg);
                const baseScaledCost = getUpgradeBaseScaledCost(
                  upg,
                  state.difficulty,
                );
                const locUpg = t.upgradesData[upg.id];
                const costChanged = status.cost !== baseScaledCost;
                const showRisk = locUpg.riskSummary !== t.upgrades.noRisk;
                const isLockedByChain = !status.owned && !status.isNextInChain;
                const isLast = index === categoryUpgrades.length - 1;
                const prevId = upg.prereqIds[0];

                return (
                  <div key={upg.id} className="relative flex gap-2.5 sm:gap-3">
                    {/* Left Skill-Tree Node + Vertical Conduit Line */}
                    <div className="flex flex-col items-center shrink-0 pt-3">
                      <div
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center font-mono text-[11px] font-extrabold z-10 transition-all ${
                          status.owned
                            ? isPhase2
                              ? 'bg-purple-500/30 border-purple-400 text-purple-100 shadow-[0_0_12px_rgba(168,85,247,0.45)]'
                              : 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                            : status.isNextInChain
                              ? isPhase2
                                ? 'bg-red-500/25 border-red-400 text-red-100 animate-pulse'
                                : 'bg-cyan-500/20 border-cyan-300 text-white animate-pulse'
                              : 'bg-slate-950 border-slate-700 text-slate-600'
                        }`}
                      >
                        {status.owned ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : isLockedByChain ? (
                          <Lock className="w-3 h-3" />
                        ) : (
                          upg.tier
                        )}
                      </div>

                      {!isLast && (
                        <div
                          className={`w-0.5 flex-1 min-h-[24px] mt-1 rounded-full ${
                            status.owned
                              ? isPhase2
                                ? 'bg-gradient-to-b from-purple-400 to-red-500/70'
                                : 'bg-gradient-to-b from-cyan-400 to-cyan-500/50'
                              : 'bg-slate-800'
                          }`}
                        />
                      )}
                    </div>

                    {/* Skill Card */}
                    <div
                      className={`flex-1 min-w-0 rounded-2xl border p-3 transition-all ${
                        status.owned
                          ? isPhase2
                            ? 'bg-purple-950/25 border-purple-500/40'
                            : 'bg-cyan-950/25 border-cyan-500/40'
                          : status.isNextInChain
                            ? status.canBuy
                              ? isPhase2
                                ? 'bg-[#210d20] border-red-400/70 shadow-[0_0_18px_rgba(239,68,68,0.18)]'
                                : 'bg-[#101f36] border-cyan-400/70 shadow-[0_0_18px_rgba(6,182,212,0.18)]'
                              : isPhase2
                                ? 'bg-[#1a0b1a] border-red-500/40'
                                : 'bg-[#0e192c] border-cyan-500/35'
                            : 'bg-slate-950/55 border-slate-800/80 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono font-bold text-slate-200">
                              {upg.id} •{' '}
                              {interpolate(t.upgrades.tierLabel, { tier: upg.tier })}
                            </span>
                            {status.isNextInChain && (
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-extrabold uppercase ${
                                  isPhase2
                                    ? 'bg-red-500/25 text-red-200 border border-red-400/40'
                                    : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                                }`}
                              >
                                {t.upgrades.nextUnlockBadge}
                              </span>
                            )}
                            <h4 className="text-sm font-bold text-white leading-snug">
                              {locUpg.name}
                            </h4>
                          </div>

                          {!isLockedByChain && (
                            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                              {locUpg.flavor}
                            </p>
                          )}

                          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-mono">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                              <Sparkles className="w-3 h-3 shrink-0" />
                              {locUpg.effectSummary}
                            </span>
                            {showRisk && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-300">
                                <AlertTriangle className="w-3 h-3 shrink-0" />
                                {locUpg.riskSummary}
                              </span>
                            )}
                          </div>

                          {/* Explicit Chain Lock or Control Requirement Banner */}
                          {isLockedByChain && prevId && (
                            <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-400">
                              <Lock className="w-3 h-3 shrink-0" />
                              <span>
                                {interpolate(t.upgrades.lockedChainBadge, {
                                  prev: prevId,
                                })}
                              </span>
                            </div>
                          )}

                          {upg.minControlPct && !status.owned && (
                            <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-mono">
                              <span
                                className={`px-1.5 py-0.5 rounded border ${
                                  state.control >= upg.minControlPct
                                    ? 'bg-purple-500/15 border-purple-400/40 text-purple-200'
                                    : 'bg-slate-900 border-rose-500/35 text-rose-300'
                                }`}
                              >
                                {state.control >= upg.minControlPct ? '✓' : '🔒'}{' '}
                                {interpolate(t.upgrades.controlRequirement, {
                                  pct: upg.minControlPct,
                                })}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Action Button */}
                        <div className="shrink-0">
                          {status.owned ? (
                            <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-[11px] font-mono font-bold text-slate-300">
                              {t.upgrades.activeBadge}
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!status.canBuy}
                              onClick={() => initiateBuy(upg)}
                              className={`touch-target min-w-[84px] px-3 py-2 rounded-xl font-mono text-xs font-extrabold transition-all active:scale-95 flex flex-col items-center justify-center ${
                                status.canBuy
                                  ? isPhase2
                                    ? 'bg-gradient-to-b from-red-500 to-rose-600 text-white shadow-lg hover:brightness-110'
                                    : 'bg-gradient-to-b from-cyan-400 to-cyan-600 text-slate-950 shadow-lg hover:brightness-110'
                                  : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {!status.canBuy && !status.lockedByCurrency && (
                                <Lock className="w-3.5 h-3.5 mb-0.5" />
                              )}
                              <span>
                                {upg.phase === 1
                                  ? `$${status.cost}M`
                                  : `${status.cost} KP`}
                              </span>
                              {costChanged && (
                                <span className="text-[9px] line-through opacity-70">
                                  {upg.phase === 1
                                    ? `$${baseScaledCost}M`
                                    : baseScaledCost}
                                </span>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {category === 'sabotage' && (
                <div className="text-[11px] font-mono text-slate-400 text-center pt-1">
                  {t.upgrades.currentLeader}{' '}
                  <span className="text-amber-300 font-bold">
                    {t.rivals[getTopRivalIds(state, 1)[0]].name}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
