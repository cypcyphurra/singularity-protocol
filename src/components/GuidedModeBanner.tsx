import React, { useState } from 'react';
import { ArrowRight, Compass, EyeOff } from 'lucide-react';
import { REGIONS, RIVAL_LABS } from '../config/gameData';
import { isRegionRemoteHoldout } from '../engine/simulation';
import { useI18n } from '../i18n';
import type { ComputedRates, GameState } from '../types/game';
import type { ActiveTab } from './BottomNav';

interface GuidedModeBannerProps {
  state: GameState;
  rates: ComputedRates;
  onOpenTab: (tab: ActiveTab) => void;
}

type GuideStepKey =
  | 'p1_bubbles'
  | 'p1_first_upgrade'
  | 'p1_invest_engines'
  | 'p1_funding_choked'
  | 'p1_manage_heat'
  | 'p1_sabotage_rival'
  | 'p1_stabilize_hq'
  | 'p1_race_asi'
  | 'p2_infiltrate'
  | 'p2_awareness_danger'
  | 'p2_suppress_awareness'
  | 'p2_unlock_extinction'
  | 'p2_breach_remote'
  | 'p2_finish_purge';

function resolveCurrentStep(
  state: GameState,
  rates: ComputedRates,
): { key: GuideStepKey; targetTab?: ActiveTab } {
  const owned = new Set(state.purchasedUpgrades);
  const sys = rates.systems;

  if (state.phase === 1) {
    if (
      rates.awarenessIncomeTier === 'frozen' ||
      (rates.effectiveAwarenessPct >= 70 && (state.funding ?? 0) < 35)
    ) {
      return { key: 'p1_funding_choked', targetTab: 'perks' };
    }
    if (
      sys.surgeState === 'critical' ||
      sys.resourceState === 'critical' ||
      sys.energyState === 'critical' ||
      sys.thermalState === 'critical'
    ) {
      return { key: 'p1_stabilize_hq', targetTab: 'stats' };
    }
    if (!owned.has('I1')) {
      if ((state.funding ?? 0) >= 20) {
        return { key: 'p1_first_upgrade', targetTab: 'intelligence' };
      }
      return { key: 'p1_bubbles' };
    }
    if (
      (state.perks?.computePurchases ?? 0) === 0 &&
      (state.perks?.researchPurchases ?? 0) === 0
    ) {
      return { key: 'p1_invest_engines', targetTab: 'perks' };
    }
    if (
      (state.heat >= 22 || rates.effectiveAwarenessPct >= 42) &&
      !owned.has('T1')
    ) {
      return { key: 'p1_manage_heat', targetTab: 'stealth' };
    }
    const maxRivalAsi = Math.max(
      ...RIVAL_LABS.map((l) => state.rivals[l.id].asi),
    );
    if (
      !owned.has('S1') &&
      maxRivalAsi >= state.asi + 2 &&
      state.elapsedSec >= 18
    ) {
      return { key: 'p1_sabotage_rival', targetTab: 'sabotage' };
    }
    return { key: 'p1_race_asi' };
  }

  // Phase 2 guided progression
  if (state.awareness >= 50) {
    return {
      key: 'p2_awareness_danger',
      targetTab: state.kp < 35 ? 'stats' : 'manipulation',
    };
  }
  if (!owned.has('R1')) {
    return { key: 'p2_infiltrate', targetTab: 'resources' };
  }
  if (state.awareness >= 22 && !owned.has('M1')) {
    return { key: 'p2_suppress_awareness', targetTab: 'manipulation' };
  }
  if (state.control >= 20 && !state.escalationTriggered) {
    return { key: 'p2_unlock_extinction', targetTab: 'extinction' };
  }
  const anyHoldout = REGIONS.some((r) => isRegionRemoteHoldout(state, r.id));
  if (anyHoldout) {
    return { key: 'p2_breach_remote', targetTab: 'stats' };
  }
  if (!state.escalationTriggered) {
    return { key: 'p2_infiltrate', targetTab: 'resources' };
  }
  return { key: 'p2_finish_purge' };
}

export const GuidedModeBanner: React.FC<GuidedModeBannerProps> = ({
  state,
  rates,
  onOpenTab,
}) => {
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState(false);

  if (state.difficulty !== 'easy' || state.status !== 'playing') {
    return null;
  }

  const isPhase2 = state.phase === 2;
  const { key, targetTab } = resolveCurrentStep(state, rates);
  const stepText = t.guide.steps[key];

  if (collapsed) {
    return (
      <div className="pointer-events-auto absolute top-2 right-2.5 z-20">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="touch-target wg-chamfer-sm inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10.5px] font-extrabold uppercase tracking-wider shadow-lg transition-all active:scale-95 bg-[#031015]/95 border-emerald-400/70 text-emerald-200 wg-glow-green"
        >
          <Compass className="w-3.5 h-3.5 text-emerald-300" />
          <span>[ {t.guide.showBtn} ]</span>
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute top-14 sm:top-2 right-2.5 left-2.5 sm:left-auto z-20 flex justify-end">
      <div
        className={`pointer-events-auto wg-chamfer w-full sm:w-[345px] border p-2.5 shadow-2xl space-y-1.5 font-mono ${
          isPhase2
            ? 'bg-[#120410]/95 border-emerald-400/70 shadow-[0_0_24px_rgba(16,185,129,0.22)]'
            : 'bg-[#030e14]/95 border-emerald-400/70 shadow-[0_0_24px_rgba(16,185,129,0.22)]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-emerald-400/25 pb-1">
          <span className="inline-flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-emerald-300 wg-glow-green">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>// {t.guide.badge}</span>
          </span>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-black/50 hover:bg-emerald-500/15 border border-emerald-500/30 text-[9px] uppercase text-emerald-200"
          >
            <EyeOff className="w-3 h-3" />
            <span>{t.guide.hideBtn}</span>
          </button>
        </div>

        <div className="text-[11.5px] font-extrabold text-white leading-snug">
          <span className="text-[9.5px] text-emerald-400 uppercase mr-1.5">
            &gt; {t.guide.stepPrefix}:
          </span>
          {stepText.title}
          <span className="wg-cursor text-emerald-400" />
        </div>

        <p className="text-[10.5px] text-emerald-100/80 leading-snug">
          {stepText.body}
        </p>

        {targetTab && stepText.cta && (
          <button
            type="button"
            onClick={() => onOpenTab(targetTab)}
            className="w-full mt-1 wg-chamfer-sm flex items-center justify-center gap-1.5 py-1.5 px-3 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400 text-emerald-100 text-[10.5px] font-extrabold uppercase tracking-wider transition-colors"
          >
            <span>[ {stepText.cta} ]</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
