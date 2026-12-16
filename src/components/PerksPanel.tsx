import React from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Clock,
  Code2,
  Cpu,
  Dices,
  DollarSign,
  Eye,
  Flame,
  FlaskConical,
  Landmark,
  RadioTower,
  Server,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BALANCE } from '../config/balance';
import {
  FUNDING_PERK_ORDER,
  getDivestControlInfo,
  getFundingPerkInfo,
  LIQUIDATION_PERK_ORDER,
  PHASE2_PERK_ORDER,
} from '../engine/simulation';
import { interpolate, useI18n } from '../i18n';
import type { ComputedRates, FundingPerkId, GameState } from '../types/game';
import { formatDecimal } from '../utils/storage';

interface PerksPanelProps {
  state: GameState;
  rates: ComputedRates;
  onActivatePerk: (perkId: FundingPerkId) => void;
  onDivestControl: () => void;
  onClose: () => void;
}

const PERK_META: Record<
  FundingPerkId,
  {
    Icon: React.FC<{ className?: string }>;
    accent: string;
    highRisk?: boolean;
  }
> = {
  buy_compute: { Icon: Server, accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/35' },
  invest_research: { Icon: FlaskConical, accent: 'text-sky-300 bg-sky-500/15 border-sky-400/35' },
  sell_compute: { Icon: ArrowDownToLine, accent: 'text-amber-300 bg-amber-500/20 border-amber-400/45' },
  sell_research: { Icon: ArrowDownToLine, accent: 'text-rose-300 bg-rose-500/20 border-rose-400/45' },
  poach_talent: { Icon: UserPlus, accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35' },
  industrial_spy: { Icon: Eye, accent: 'text-amber-300 bg-amber-500/15 border-amber-400/35' },
  social_honeytrap: { Icon: Flame, accent: 'text-rose-300 bg-rose-500/15 border-rose-400/40', highRisk: true },
  jensen_gamble: { Icon: Dices, accent: 'text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-400/45', highRisk: true },
  market_short: { Icon: TrendingDown, accent: 'text-lime-300 bg-lime-500/15 border-lime-400/40', highRisk: true },
  political_lobby: { Icon: Landmark, accent: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/45' },
  ghost_bounty: { Icon: Code2, accent: 'text-indigo-300 bg-indigo-500/15 border-indigo-400/40' },
  p2_media_lobby: { Icon: Landmark, accent: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/45' },
  p2_ks_sabotage: { Icon: RadioTower, accent: 'text-rose-300 bg-rose-500/20 border-rose-400/45', highRisk: true },
  p2_shadow_heist: { Icon: Dices, accent: 'text-purple-300 bg-purple-500/20 border-purple-400/45', highRisk: true },
};

export const PerksPanel: React.FC<PerksPanelProps> = ({
  state,
  rates,
  onActivatePerk,
  onDivestControl,
  onClose,
}) => {
  const { locale, t } = useI18n();
  const isPhase2 = state.phase === 2;
  const scale = BALANCE.BASE_TIME_SCALE;
  const fundingPerSec = rates.fundingPerSec * scale;
  const kpPerSec = rates.kpPerSec * scale;
  const awareness = Math.round(rates.effectiveAwarenessPct);
  const incomePct = Math.round(rates.awarenessIncomeMult * 100);
  const tier = rates.awarenessIncomeTier;
  const interferenceWarn = awareness >= 50;
  const liquidationUrgent =
    tier === 'frozen' ||
    tier === 'crawl' ||
    (!isPhase2 && (state.funding ?? 0) < 25) ||
    (isPhase2 && state.kp < 35);
  const activePerkOrder = isPhase2 ? PHASE2_PERK_ORDER : FUNDING_PERK_ORDER;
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
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-white/10 shrink-0 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border ${
                    isPhase2
                      ? 'text-fuchsia-200 bg-fuchsia-500/15 border-fuchsia-400/45'
                      : 'text-emerald-300 bg-emerald-500/15 border-emerald-400/40'
                  }`}
                >
                  {isPhase2 ? (
                    <Dices className="w-3 h-3" />
                  ) : (
                    <DollarSign className="w-3 h-3" />
                  )}
                  {isPhase2 ? 'KP OPS' : t.perks.availableFunding}
                </span>
                <span
                  className={`text-xs font-mono font-bold ${
                    isPhase2 ? 'text-purple-300' : 'text-emerald-300/90'
                  }`}
                >
                  {isPhase2
                    ? `+${formatDecimal(kpPerSec, 1, locale)} KP/s`
                    : `+$${formatDecimal(fundingPerSec, 1, locale)}M/s`}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white mt-1">
                {isPhase2 ? t.perks.phase2Title : t.perks.title}
              </h3>
              <p className="text-[11px] text-slate-400 leading-snug">
                {isPhase2 ? t.perks.phase2Subtitle : t.perks.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right font-mono">
                <div className="text-[10px] text-slate-400 uppercase">
                  {isPhase2 ? 'KP' : t.perks.availableFunding}
                </div>
                <div
                  className={`text-base font-extrabold tabular-nums ${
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
                aria-label={t.perks.closeAria}
                className="touch-target flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Phase 1: 4-Card ASI Engine Status Strip | Phase 2: Awareness & Kill-Switch Strip */}
          {!isPhase2 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono">
            <div className="rounded-xl bg-black/35 border border-cyan-500/25 px-2.5 py-1.5">
              <div className="flex items-center gap-1 text-[10px] text-cyan-300 uppercase">
                <Cpu className="w-3 h-3" /> {t.perks.computeMetric}
              </div>
              <div className="flex items-baseline justify-between mt-0.5">
                <span className="text-sm font-extrabold text-white tabular-nums">
                  {Math.round(state.compute ?? 16)} PF
                </span>
                <span className="text-[10px] text-cyan-300">
                  {formatDecimal(rates.computeMult, 2, locale)}×
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-black/35 border border-sky-500/25 px-2.5 py-1.5">
              <div className="flex items-center gap-1 text-[10px] text-sky-300 uppercase">
                <FlaskConical className="w-3 h-3" /> {t.perks.researchMetric}
              </div>
              <div className="flex items-baseline justify-between mt-0.5">
                <span className="text-sm font-extrabold text-white tabular-nums">
                  {Math.round(state.rp)} RES
                </span>
                <span className="text-[10px] text-sky-300">
                  {formatDecimal(rates.researchMult, 2, locale)}×
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-black/35 border border-emerald-500/25 px-2.5 py-1.5">
              <div className="flex items-center gap-1 text-[10px] text-emerald-300 uppercase">
                <Users className="w-3 h-3" /> {t.perks.talentsMetric}
              </div>
              <div className="flex items-baseline justify-between mt-0.5">
                <span className="text-sm font-extrabold text-white tabular-nums">
                  {state.talents ?? 10}
                </span>
                <span className="text-[10px] text-emerald-300">
                  {formatDecimal(rates.talentMult, 2, locale)}×
                </span>
              </div>
            </div>

            <div
              className={`rounded-xl bg-black/35 border px-2.5 py-1.5 ${
                rates.isPoliticalShieldActive
                  ? 'border-sky-400/50'
                  : interferenceWarn
                    ? 'border-amber-500/55'
                    : 'border-white/10'
              }`}
            >
              <div className="flex items-center gap-1 text-[10px] text-slate-300 uppercase truncate">
                {rates.isPoliticalShieldActive ? (
                  <ShieldCheck className="w-3 h-3 text-sky-300 shrink-0" />
                ) : (
                  <Landmark className="w-3 h-3 text-amber-300 shrink-0" />
                )}
                <span className="truncate">{t.perks.interferenceMetric}</span>
              </div>
              <div className="flex items-baseline justify-between mt-0.5">
                <span
                  className={`text-sm font-extrabold tabular-nums ${
                    tier === 'frozen' || tier === 'crawl'
                      ? 'text-rose-300'
                      : tier === 'slow'
                        ? 'text-amber-300'
                        : tier === 'stealth'
                          ? 'text-emerald-300'
                          : 'text-white'
                  }`}
                >
                  {awareness}%
                </span>
                <span
                  className={`text-[9.5px] font-bold truncate ${
                    tier === 'frozen' || tier === 'crawl'
                      ? 'text-rose-300'
                      : tier === 'slow'
                        ? 'text-amber-300'
                        : tier === 'stealth'
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                  }`}
                >
                  {incomePct}% $
                </span>
              </div>
            </div>
          </div>
          ) : (
          <div className="grid grid-cols-3 gap-1.5 font-mono">
            <div className="rounded-xl bg-black/35 border border-purple-500/30 px-2.5 py-1.5">
              <div className="text-[10px] text-purple-300 uppercase">{t.hud.control}</div>
              <div className="text-sm font-extrabold text-white tabular-nums">
                {Math.round(state.control)}%
              </div>
            </div>
            <div className="rounded-xl bg-black/35 border border-amber-500/40 px-2.5 py-1.5">
              <div className="text-[10px] text-amber-300 uppercase">{t.hud.awareness}</div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-extrabold text-white tabular-nums">
                  {awareness}%
                </span>
                <span className="text-[10px] text-amber-200">{incomePct}% KP</span>
              </div>
            </div>
            <div className="rounded-xl bg-black/35 border border-rose-500/40 px-2.5 py-1.5">
              <div className="text-[10px] text-rose-300 uppercase">{t.hud.killSwitch}</div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-extrabold text-white tabular-nums">
                  {formatDecimal(state.killSwitch, 1, locale)}%
                </span>
                <span className="text-[10px] text-rose-300 font-bold">
                  ×{formatDecimal(rates.killSwitchAwarenessMult, 1, locale)}
                </span>
              </div>
            </div>
          </div>
          )}

          {/* Transparent Awareness -> Funding / KP Choke Curve Strip */}
          <div
            className={`rounded-xl border px-2.5 py-1.5 text-[10px] font-mono leading-snug ${
              tier === 'frozen'
                ? 'bg-rose-950/60 border-rose-500/70 text-rose-100'
                : tier === 'crawl' || tier === 'slow'
                  ? 'bg-amber-950/40 border-amber-500/50 text-amber-100'
                  : 'bg-black/30 border-emerald-500/25 text-slate-300'
            }`}
          >
            {isPhase2 ? t.perks.phase2AwarenessCurveHint : t.perks.awarenessCurveHint}
          </div>

          {/* Active Temporary Perk Status Banners */}
          {(rates.isPoliticalShieldActive ||
            rates.isJensenOverclockActive ||
            rates.isSpyActive ||
            rates.fundingBudgetMult < 1) && (
            <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
              {rates.isPoliticalShieldActive && (
                <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/45 text-sky-200 font-bold">
                  🛡 {t.perks.shieldActiveTag}
                </span>
              )}
              {rates.isJensenOverclockActive && (
                <span className="px-2 py-0.5 rounded-md bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200 font-bold">
                  ⚡ {t.perks.jensenActiveTag}
                </span>
              )}
              {rates.isSpyActive && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/45 text-amber-200 font-bold">
                  🕵 {t.perks.spyActiveTag}
                </span>
              )}
              {rates.fundingBudgetMult < 1 && (
                <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/55 text-rose-200 font-bold">
                  ⚠ {t.perks.budgetCrunchTag}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Emergency Liquidation + Repeatable Wheel-Spin Perks with Individual Cooldown Timers */}
        <div className="p-3 sm:p-4 flex-1 custom-scroll space-y-2.5 pb-6">
          {/* Emergency Liquidation Box (P1: Sell Compute/Research | P2: Divest Control) */}
          {!isPhase2 ? (
          <div
            className={`border p-3 space-y-2 ${
              liquidationUrgent
                ? 'bg-rose-950/45 border-rose-500 shadow-[0_0_18px_rgba(255,30,66,0.22)]'
                : 'bg-[#0a0804]/90 border-amber-500/45'
            }`}
          >
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-extrabold uppercase text-amber-300">
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>{t.perks.liquidationTitle}</span>
              </div>
              <p className="text-[10.5px] text-slate-300 mt-0.5 leading-snug">
                {t.perks.liquidationSubtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LIQUIDATION_PERK_ORDER.map((perkId) => {
                const info = getFundingPerkInfo(state, perkId);
                const loc = t.perks.items[perkId];
                const cdPct =
                  info.cooldownTotalSec > 0
                    ? Math.min(100, (info.cooldownRemainingSec / info.cooldownTotalSec) * 100)
                    : 0;
                return (
                  <div
                    key={perkId}
                    className={`rounded-xl border p-2.5 space-y-1.5 ${
                      info.canActivate
                        ? 'bg-black/45 border-amber-400/45'
                        : 'bg-black/30 border-slate-800 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {loc.name}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-300 mt-0.5">
                          {loc.effect}
                        </div>
                        <div className="text-[9.5px] font-mono text-rose-300/90 mt-0.5">
                          {loc.risk}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!info.canActivate}
                        onClick={() => onActivatePerk(perkId)}
                        className={`touch-target shrink-0 px-3 py-1.5 rounded-xl font-mono text-[11px] font-extrabold transition-all active:scale-95 ${
                          info.canActivate
                            ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950 shadow-md hover:brightness-110'
                            : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {info.cooldownRemainingSec > 0
                          ? `⏱ ${info.cooldownRemainingSec}s`
                          : t.perks.sellBtn}
                      </button>
                    </div>
                    {info.cooldownRemainingSec > 0 && (
                      <div className="h-1 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-amber-400 transition-all duration-300"
                          style={{ width: `${100 - cdPct}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          ) : divestInfo ? (
            <div
              className={`rounded-2xl border p-3 flex items-center justify-between gap-3 ${
                liquidationUrgent
                  ? 'bg-rose-950/45 border-rose-500/65'
                  : 'bg-amber-950/20 border-amber-500/35'
              }`}
            >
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
                className={`touch-target shrink-0 px-3 py-2 rounded-xl font-mono text-[11px] font-extrabold transition-all active:scale-95 ${
                  divestInfo.canDivest
                    ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950 shadow-md hover:brightness-110'
                    : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                {divestInfo.cooldownRemainingSec > 0
                  ? `⏱ ${divestInfo.cooldownRemainingSec}s`
                  : t.perks.divestControlBtn}
              </button>
            </div>
          ) : null}

          {activePerkOrder.map((perkId) => {
            const info = getFundingPerkInfo(state, perkId);
            const loc = t.perks.items[perkId];
            const meta = PERK_META[perkId];
            const Icon = meta.Icon;
            const showRisk =
              loc.risk !== t.upgrades.noRisk &&
              loc.risk !== 'None' &&
              loc.risk !== 'Keines' &&
              loc.risk !== 'Aucun' &&
              loc.risk !== 'Nessuno' &&
              loc.risk !== 'Ninguno';
            const onCooldown = info.cooldownRemainingSec > 0;
            const rechargePct =
              onCooldown && info.cooldownTotalSec > 0
                ? Math.max(
                    4,
                    Math.min(
                      100,
                      ((info.cooldownTotalSec - info.cooldownRemainingSec) /
                        info.cooldownTotalSec) *
                        100,
                    ),
                  )
                : 100;

            return (
              <div
                key={perkId}
                className={`border p-3 transition-all space-y-2 ${
                  info.isActive
                    ? 'bg-emerald-950/30 border-emerald-400/70'
                    : info.canActivate
                      ? isPhase2
                        ? 'bg-[#170517]/95 border-fuchsia-500/55 hover:border-fuchsia-300'
                        : 'bg-[#040f1b]/95 border-cyan-500/40 hover:border-cyan-300'
                      : 'bg-[#03070d]/85 border-slate-800 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-lg border shrink-0 ${meta.accent}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <h4 className="text-sm font-bold text-white leading-snug">
                        {loc.name}
                      </h4>
                      {info.hasWheel && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/50 text-[9px] font-mono font-extrabold uppercase text-fuchsia-200">
                          <Dices className="w-2.5 h-2.5" /> {t.perks.wheel.wheelTag}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/5 border border-white/15 text-[9px] font-mono font-bold text-slate-300">
                        <Clock className="w-2.5 h-2.5" /> {info.cooldownTotalSec}s
                      </span>
                      {meta.highRisk && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/45 text-[9px] font-mono font-extrabold uppercase text-rose-200">
                          {t.perks.highRiskBadge}
                        </span>
                      )}
                      {info.isActive && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/50 text-[9px] font-mono font-extrabold uppercase text-emerald-200">
                          {t.perks.activeBadge}
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 leading-snug">
                      {loc.tagline}
                    </p>

                    <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        {loc.effect}
                      </span>
                      {showRisk && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-300">
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                          {loc.risk}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!info.canActivate}
                    onClick={() => onActivatePerk(perkId)}
                    className={`touch-target wg-chamfer-sm shrink-0 min-w-[92px] px-3 py-2 font-mono text-xs font-black uppercase tracking-wider transition-all active:scale-95 flex flex-col items-center justify-center border ${
                      info.canActivate
                        ? info.hasWheel
                          ? 'bg-fuchsia-500/25 hover:bg-fuchsia-500/40 border-fuchsia-400 text-fuchsia-100 shadow-[0_0_14px_rgba(217,70,239,0.3)]'
                          : 'bg-emerald-500/25 hover:bg-emerald-500/40 border-emerald-400 text-emerald-100 shadow-[0_0_14px_rgba(16,185,129,0.28)]'
                        : 'bg-black/60 border-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {info.currency === 'KP' ? `${info.cost} KP` : `$${info.cost}M`}
                    </span>
                    <span className="text-[9.5px] font-semibold opacity-90 flex items-center gap-0.5">
                      {onCooldown ? (
                        <>
                          <Clock className="w-2.5 h-2.5" /> {info.cooldownRemainingSec}s
                        </>
                      ) : info.hasWheel ? (
                        t.perks.wheel.spinBtn
                      ) : (
                        t.perks.activateBtn
                      )}
                    </span>
                  </button>
                </div>

                {/* Live Cooldown Recharge Progress Bar */}
                {onCooldown && (
                  <div className="space-y-0.5">
                    <div className="flex justify-between text-[9.5px] font-mono text-slate-400">
                      <span>{t.perks.wheel.rechargingLabel}</span>
                      <span className="text-amber-300 font-bold tabular-nums">
                        {interpolate(t.systems.actions.cooldownLabel, {
                          sec: info.cooldownRemainingSec,
                        })}
                      </span>
                    </div>
                    <div className="relative h-2 bg-black border border-white/15 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                        style={{ width: `${rechargePct}%` }}
                      />
                      <div className="pointer-events-none absolute inset-0 wg-led-mask" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
