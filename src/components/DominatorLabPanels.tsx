import React from 'react';
import {
  BarChart3,
  Bomb,
  Bot,
  CheckCircle2,
  Coins,
  Cpu,
  Crosshair,
  Database,
  Dices,
  EyeOff,
  Flame,
  Lock,
  Magnet,
  Radiation,
  Shield,
  Skull,
  Star,
  X,
  Zap,
} from 'lucide-react';
import {
  COUNTRY_STAGES,
  DOMINATOR_UI,
  LAB_PERKS,
  SPECIAL_UNITS,
  SUPPORT_ITEMS,
  VIRUS_UPGRADES,
} from '../config/dominatorData';
import { BLACK_OPS_COST } from '../engine/dominatorCampaign';
import { useI18n } from '../i18n';
import type {
  BlackOpsId,
  DominatorState,
  LabPerkId,
  SpecialUnitId,
  SupportItemId,
  VirusStatId,
} from '../types/dominator';
import type { RegionId } from '../types/game';
import { formatDuration, formatInteger } from '../utils/storage';

const PanelShell: React.FC<{
  phase: 1 | 2;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  credits: number;
  dataShards: number;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ phase, title, subtitle, icon, credits, dataShards, onClose, children }) => {
  const { locale, t } = useI18n();
  const isP2 = phase === 2;
  return (
    <div
      className="absolute inset-0 z-[25] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-3 font-mono"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`wg-chamfer w-full sm:max-w-2xl max-h-full flex flex-col border shadow-2xl overflow-hidden ${
          isP2 ? 'wg-panel-p2' : 'wg-panel-p1'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {icon}
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white uppercase tracking-wider truncate">
                {title}
              </h3>
              <p className="text-[10.5px] text-slate-400 truncate">{subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-2 py-1 bg-black/45 border border-white/10 text-[11px] font-bold">
              <span className="text-amber-300">${formatInteger(credits, locale)}M</span>
              <span className="text-slate-600">|</span>
              <span className="text-cyan-300">{formatInteger(dataShards, locale)} DATA</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.menu.closeAria}
              className="touch-target flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="p-3.5 flex-1 custom-scroll space-y-2.5 pb-6">
          {children}
        </div>
      </div>
    </div>
  );
};

// ===================== F1: CORE VIRUS EVOLUTION =====================
export const CoreVirusPanel: React.FC<{
  state: DominatorState;
  onUpgrade: (id: VirusStatId) => void;
  onClose: () => void;
}> = ({ state, onUpgrade, onClose }) => {
  const { locale } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;
  const isP2 = state.phase === 2;

  return (
    <PanelShell
      phase={state.phase}
      title={ui.panels.virusTitle}
      subtitle={ui.panels.virusSubtitle}
      icon={<Cpu className={`w-5 h-5 shrink-0 ${isP2 ? 'text-rose-400' : 'text-cyan-400'}`} />}
      credits={state.credits}
      dataShards={state.dataShards}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {VIRUS_UPGRADES.map((cfg) => {
          const lv = state.virusLevels[cfg.id] ?? 1;
          const maxed = lv >= cfg.maxLevel;
          const cost = maxed ? 0 : cfg.costs[lv - 1];
          const canBuy = !maxed && state.credits >= cost;
          const curVal = cfg.values[lv - 1];
          const nextVal = maxed ? curVal : cfg.values[lv];
          const copy = cfg.copy[locale] ?? cfg.copy.en;

          return (
            <div
              key={cfg.id}
              className="wg-chamfer-sm border border-white/10 bg-black/45 p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-white uppercase">
                    {copy.name}
                  </span>
                  <span className="text-[10px] font-bold text-cyan-300">
                    Lv.{lv}/{cfg.maxLevel}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-300/85 mt-1 leading-snug">
                  {copy.desc}
                </p>
                {/* Segmented Level Pips */}
                <div className="flex items-center gap-1 mt-2">
                  {Array.from({ length: cfg.maxLevel }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 ${
                        i < lv
                          ? isP2
                            ? 'bg-rose-500'
                            : 'bg-cyan-400'
                          : 'bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-bold text-emerald-300 tabular-nums">
                  {curVal}
                  {cfg.unitSuffix}
                  {!maxed && (
                    <span className="text-slate-400">
                      {' '}
                      → <strong className="text-white">{nextVal}{cfg.unitSuffix}</strong>
                    </span>
                  )}
                </span>

                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onUpgrade(cfg.id)}
                  className={`touch-target wg-chamfer-sm px-3 py-1.5 border text-[11px] font-black uppercase tracking-wider transition-all ${
                    maxed
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300 cursor-default'
                      : canBuy
                        ? isP2
                          ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white'
                          : 'bg-cyan-500 hover:bg-cyan-400 border-cyan-200 text-slate-950'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {maxed ? ui.panels.maxed : `$${cost}M`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </PanelShell>
  );
};

// ===================== F2: AUTONOMOUS SYNTH UNITS =====================
const UNIT_ICON: Record<SpecialUnitId, React.FC<{ className?: string }>> = {
  runner: Zap,
  titan: Shield,
  bomber: Bomb,
  spectre: EyeOff,
  omega: Skull,
};

export const SynthUnitsPanel: React.FC<{
  state: DominatorState;
  onUpgrade: (id: SpecialUnitId) => void;
  onClose: () => void;
}> = ({ state, onUpgrade, onClose }) => {
  const { locale } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;

  return (
    <PanelShell
      phase={state.phase}
      title={ui.panels.unitsTitle}
      subtitle={ui.panels.unitsSubtitle}
      icon={<Bot className="w-5 h-5 shrink-0 text-emerald-400" />}
      credits={state.credits}
      dataShards={state.dataShards}
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {SPECIAL_UNITS.map((u) => {
          const lv = state.unitLevels[u.id] ?? 0;
          const maxed = lv >= u.maxLevel;
          const phaseLocked = Boolean(u.requiresPhase2 && state.phase < 2);
          const cost = maxed ? 0 : u.costs[lv];
          const dataCost = lv === 0 ? (u.dataCostUnlock ?? 0) : 0;
          const canBuy =
            !maxed &&
            !phaseLocked &&
            state.credits >= cost &&
            state.dataShards >= dataCost;
          const copy = u.copy[locale] ?? u.copy.en;
          const Icon = UNIT_ICON[u.id] ?? Bot;
          const charges = lv > 0 ? u.chargesPerLevel[lv - 1] : u.chargesPerLevel[0];
          const scale = 1 + Math.max(0, lv - 1) * 0.24;

          return (
            <div
              key={u.id}
              className={`wg-chamfer-sm border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                phaseLocked
                  ? 'bg-slate-950/70 border-slate-800 opacity-75'
                  : lv > 0
                    ? 'bg-black/50 border-emerald-400/35'
                    : 'bg-black/45 border-white/15'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-white/15 bg-black/60 text-emerald-300">
                  {phaseLocked ? <Lock className="w-5 h-5 text-slate-500" /> : <Icon className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-white uppercase">
                      [{u.hotkey}] {copy.name}
                    </span>
                    <span className="px-1.5 py-0.5 bg-white/5 border border-white/15 text-[9px] font-bold text-cyan-300 uppercase">
                      {copy.role}
                    </span>
                    {lv > 0 && (
                      <span className="text-[10px] font-black text-emerald-300">
                        Lv.{lv}/{u.maxLevel} · ×{charges}
                        {ui.panels.perRaidCharges}
                      </span>
                    )}
                  </div>
                  <p className="text-[10.5px] text-slate-300/85 mt-1 leading-snug">
                    {copy.desc}
                  </p>
                  <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1.5">
                    <span>HP: <strong className="text-white">{Math.round(u.baseHp * scale)}</strong></span>
                    <span>SPD: <strong className="text-cyan-300">{Math.round(u.baseSpeed * (1 + Math.max(0, lv - 1) * 0.08))}</strong></span>
                    <span>DMG: <strong className="text-amber-300">{Math.round(u.baseDamage * scale)}</strong></span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={!canBuy}
                onClick={() => onUpgrade(u.id)}
                className={`touch-target wg-chamfer-sm shrink-0 px-3.5 py-2 border text-[11px] font-black uppercase tracking-wider transition-all ${
                  phaseLocked
                    ? 'bg-rose-950/40 border-rose-500/40 text-rose-300 cursor-not-allowed'
                    : maxed
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300 cursor-default'
                      : canBuy
                        ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-slate-950'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                {phaseLocked ? (
                  ui.panels.phase2Locked
                ) : maxed ? (
                  ui.panels.maxed
                ) : (
                  <span>
                    {lv === 0 ? ui.panels.unlockBtn : ui.panels.upgradeBtn} · ${cost}M
                    {dataCost > 0 ? ` + ${dataCost}D` : ''}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </PanelShell>
  );
};

// ===================== F3: SUPPORT STRIKES & PASSIVE LAB PERKS =====================
const SUP_ICON: Record<SupportItemId, React.FC<{ className?: string }>> = {
  emp_grenade: Zap,
  deepfake_lure: Magnet,
  overclock_pulse: Flame,
  orbital_beam: Radiation,
};

export const SupportOpsPanel: React.FC<{
  state: DominatorState;
  onBuySupport: (id: SupportItemId) => void;
  onUpgradePerk: (id: LabPerkId) => void;
  onClose: () => void;
}> = ({ state, onBuySupport, onUpgradePerk, onClose }) => {
  const { locale } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;

  return (
    <PanelShell
      phase={state.phase}
      title={ui.panels.opsTitle}
      subtitle={ui.panels.opsSubtitle}
      icon={<Zap className="w-5 h-5 shrink-0 text-amber-400" />}
      credits={state.credits}
      dataShards={state.dataShards}
      onClose={onClose}
    >
      <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">
        // {ui.panels.activeStrikesTitle}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {SUPPORT_ITEMS.map((item) => {
          const stock = state.supportInventory[item.id] ?? 0;
          const phaseLocked = Boolean(item.requiresPhase2 && state.phase < 2);
          const full = stock >= item.maxStock;
          const canBuy = !phaseLocked && !full && state.credits >= item.cost;
          const copy = item.copy[locale] ?? item.copy.en;
          const Icon = SUP_ICON[item.id] ?? Zap;

          return (
            <div
              key={item.id}
              className="wg-chamfer-sm border border-amber-500/30 bg-black/45 p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-black text-white uppercase">
                    <Icon className="w-4 h-4 text-amber-300 shrink-0" />
                    [{item.hotkey}] {copy.name}
                  </span>
                  <span className="text-[10px] font-black text-amber-300">
                    {ui.panels.stockLabel}: {stock}/{item.maxStock}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-300/85 mt-1 leading-snug">
                  {copy.desc}
                </p>
              </div>

              <button
                type="button"
                disabled={!canBuy}
                onClick={() => onBuySupport(item.id)}
                className={`touch-target wg-chamfer-sm w-full py-1.5 px-3 border text-[11px] font-black uppercase tracking-wider transition-all ${
                  phaseLocked
                    ? 'bg-rose-950/40 border-rose-500/40 text-rose-300 cursor-not-allowed'
                    : full
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300 cursor-default'
                      : canBuy
                        ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                {phaseLocked
                  ? ui.panels.phase2Locked
                  : full
                    ? 'FULL STOCK'
                    : `${ui.panels.buyPackBtn} +${item.packSize} · $${item.cost}M`}
              </button>
            </div>
          );
        })}
      </div>

      <div className="text-[10px] font-black uppercase tracking-widest text-cyan-300 pt-2">
        // {ui.panels.passiveLabTitle}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {LAB_PERKS.map((perk) => {
          const lv = state.labPerkLevels[perk.id] ?? 0;
          const maxed = lv >= perk.maxLevel;
          const cost = maxed ? 0 : perk.costs[lv];
          const canBuy = !maxed && state.credits >= cost;
          const copy = perk.copy[locale] ?? perk.copy.en;

          return (
            <div
              key={perk.id}
              className="wg-chamfer-sm border border-cyan-500/30 bg-black/45 p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-white uppercase">
                    {copy.name}
                  </span>
                  <span className="text-[10px] font-bold text-cyan-300">
                    Lv.{lv}/{perk.maxLevel}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-300/85 mt-1 leading-snug">
                  {copy.desc}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-black text-emerald-300">
                  {copy.statFmt(lv)}
                </span>
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onUpgradePerk(perk.id)}
                  className={`touch-target wg-chamfer-sm px-3 py-1.5 border text-[11px] font-black uppercase transition-all ${
                    maxed
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300 cursor-default'
                      : canBuy
                        ? 'bg-cyan-500 hover:bg-cyan-400 border-cyan-200 text-slate-950'
                        : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {maxed ? ui.panels.maxed : `$${cost}M`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </PanelShell>
  );
};

// ===================== F4: BLACK OPS WHEEL DEALS =====================
export const BlackOpsDealsPanel: React.FC<{
  state: DominatorState;
  onSpinDeal: (id: BlackOpsId) => void;
  onClose: () => void;
}> = ({ state, onSpinDeal, onClose }) => {
  const { locale } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;

  const deals: Array<{
    id: BlackOpsId;
    title: string;
    desc: string;
    accent: string;
  }> = [
    {
      id: 'lobby_spin',
      title: ui.deals.lobbyTitle,
      desc: ui.deals.lobbyDesc,
      accent: 'border-emerald-400/50 text-emerald-200',
    },
    {
      id: 'jensen_chip',
      title: ui.deals.jensenTitle,
      desc: ui.deals.jensenDesc,
      accent: 'border-fuchsia-400/50 text-fuchsia-200',
    },
    {
      id: 'supply_drop',
      title: ui.deals.supplyTitle,
      desc: ui.deals.supplyDesc,
      accent: 'border-amber-400/50 text-amber-200',
    },
  ];

  return (
    <PanelShell
      phase={state.phase}
      title={ui.panels.dealsTitle}
      subtitle={ui.panels.dealsSubtitle}
      icon={<Dices className="w-5 h-5 shrink-0 text-fuchsia-400" />}
      credits={state.credits}
      dataShards={state.dataShards}
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {deals.map((d) => {
          const cfg = BLACK_OPS_COST[d.id];
          const cd = Math.max(
            0,
            Math.ceil((state.blackOpsCooldownUntil[d.id] ?? 0) - state.elapsedSec),
          );
          const canSpin =
            cd === 0 && state.credits >= cfg.credits && state.dataShards >= cfg.data;

          return (
            <div
              key={d.id}
              className={`wg-chamfer-sm border bg-black/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${d.accent}`}
            >
              <div>
                <div className="text-xs font-black text-white uppercase flex items-center gap-1.5">
                  <Dices className="w-4 h-4 text-fuchsia-300" />
                  <span>{d.title}</span>
                </div>
                <p className="text-[11px] text-slate-300/85 mt-1 leading-snug">
                  {d.desc}
                </p>
              </div>
              <button
                type="button"
                disabled={!canSpin}
                onClick={() => onSpinDeal(d.id)}
                className={`touch-target wg-chamfer-sm shrink-0 px-4 py-2 border text-[11px] font-black uppercase tracking-wider transition-all ${
                  canSpin
                    ? 'bg-fuchsia-500 hover:bg-fuchsia-400 border-fuchsia-200 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                {cd > 0
                  ? `${cd}s`
                  : `${ui.deals.spinBtn} · $${cfg.credits}M${cfg.data > 0 ? ` + ${cfg.data}D` : ''}`}
              </button>
            </div>
          );
        })}
      </div>
    </PanelShell>
  );
};

// ===================== F5: 14-NATION CAMPAIGN INTEL =====================
export const DominatorIntelPanel: React.FC<{
  state: DominatorState;
  onQuickRaid: (regionId: RegionId) => void;
  onClose: () => void;
}> = ({ state, onQuickRaid, onClose }) => {
  const { locale, t } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;

  return (
    <PanelShell
      phase={state.phase}
      title={ui.panels.intelTitle}
      subtitle={ui.panels.intelSubtitle}
      icon={<BarChart3 className="w-5 h-5 shrink-0 text-cyan-400" />}
      credits={state.credits}
      dataShards={state.dataShards}
      onClose={onClose}
    >
      {/* Top Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="bg-black/45 border border-white/10 p-2.5">
          <div className="text-[9.5px] text-slate-400 uppercase">RAIDS</div>
          <div className="text-base font-black text-white tabular-nums">
            {state.stats.totalRaids}
          </div>
        </div>
        <div className="bg-black/45 border border-white/10 p-2.5">
          <div className="text-[9.5px] text-slate-400 uppercase">HIJACKED</div>
          <div className="text-base font-black text-cyan-300 tabular-nums">
            {state.stats.totalHijacked}
          </div>
        </div>
        <div className="bg-black/45 border border-white/10 p-2.5">
          <div className="text-[9.5px] text-slate-400 uppercase">BOSSES</div>
          <div className="text-base font-black text-rose-300 tabular-nums">
            {state.stats.bossesDefeated}
          </div>
        </div>
        <div className="bg-black/45 border border-white/10 p-2.5">
          <div className="text-[9.5px] text-slate-400 uppercase">TIME</div>
          <div className="text-base font-black text-amber-300 tabular-nums">
            {formatDuration(state.stats.totalPlaySec)}
          </div>
        </div>
      </div>

      {/* All 14 Nations List with 1-Click Quick Raid */}
      <div className="space-y-1.5 pt-1">
        {COUNTRY_STAGES.map((stage) => {
          const reg = state.regions[stage.regionId];
          const copy = stage.cityCopy[locale] ?? stage.cityCopy.en;
          const dominated = reg.dominationPct >= 100;

          return (
            <div
              key={stage.regionId}
              className={`flex items-center justify-between gap-2 px-3 py-2 border ${
                dominated
                  ? 'bg-emerald-950/30 border-emerald-500/40'
                  : reg.unlocked
                    ? 'bg-black/45 border-white/15'
                    : 'bg-slate-950/60 border-slate-800/80 opacity-60'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black text-white truncate">
                    {copy.city}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    ({t.regions[stage.regionId]?.shortName})
                  </span>
                  <span className="flex items-center text-amber-400">
                    {Array.from({ length: stage.tier }).map((_, i) => (
                      <Star key={i} className="w-2.5 h-2.5 fill-amber-400" />
                    ))}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 max-w-[160px] h-1.5 bg-slate-900 overflow-hidden">
                    <div
                      className={dominated ? 'h-full bg-emerald-400' : 'h-full bg-cyan-400'}
                      style={{ width: `${reg.dominationPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-slate-300 tabular-nums">
                    {reg.dominationPct}%
                  </span>
                  {stage.hasBoss && (
                    <span
                      className={`text-[9.5px] font-bold uppercase ${
                        reg.bossDefeated ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {reg.bossDefeated ? '✓ BOSS' : '☠ BOSS'}
                    </span>
                  )}
                </div>
              </div>

              {reg.unlocked ? (
                <button
                  type="button"
                  onClick={() => onQuickRaid(stage.regionId)}
                  className={`touch-target wg-chamfer-sm px-3 py-1.5 border text-[10.5px] font-black uppercase flex items-center gap-1 ${
                    dominated
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                      : 'bg-cyan-500/20 border-cyan-400 text-cyan-100 hover:bg-cyan-500/35'
                  }`}
                >
                  {dominated ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Crosshair className="w-3.5 h-3.5" />
                  )}
                  <span>{ui.panels.quickRaidBtn}</span>
                </button>
              ) : (
                <span className="px-2 py-1 text-[10px] text-slate-500 uppercase flex items-center gap-1">
                  <Lock className="w-3 h-3" /> LOCKED
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Wallet Legend */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/10">
        <span className="flex items-center gap-1">
          <Coins className="w-3 h-3 text-amber-300" /> Total: $
          {formatInteger(state.stats.totalCreditsEarned, locale)}M
        </span>
        <span className="flex items-center gap-1">
          <Database className="w-3 h-3 text-cyan-300" /> Total:{' '}
          {formatInteger(state.stats.totalDataEarned, locale)} DATA
        </span>
      </div>
    </PanelShell>
  );
};
