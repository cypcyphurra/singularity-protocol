import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bomb,
  Bot,
  Coins,
  Crosshair,
  Database,
  EyeOff,
  FastForward,
  Flame,
  LogOut,
  Magnet,
  Pause,
  Play,
  Radiation,
  Shield,
  Skull,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react';
import {
  COUNTRY_STAGE_MAP,
  DOMINATOR_UI,
  SPECIAL_UNITS,
  SUPPORT_ITEMS,
} from '../config/dominatorData';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  createRaidSession,
  deployRaidTool,
  getRaidHudSnapshot,
  renderRaidCanvas,
  stepRaidSession,
  updateRaidPointer,
  type RaidHudSnapshot,
  type RaidSession,
} from '../engine/raidEngine';
import { useI18n } from '../i18n';
import type {
  DeployToolId,
  DominatorState,
  SpecialUnitId,
  SupportItemId,
} from '../types/dominator';
import type { RegionId } from '../types/game';
import { triggerHaptic } from '../utils/nativeBridge';
import { soundEngine } from '../utils/soundEngine';

export interface RaidCompletionPayload {
  regionId: RegionId;
  civiliansTotal: number;
  civiliansHijacked: number;
  securityEliminated: number;
  bossDefeatedNow: boolean;
  creditsCollected: number;
  dataCollected: number;
  supportUsed: Partial<Record<SupportItemId, number>>;
  maxCombo: number;
  durationSec: number;
}

interface RaidArenaProps {
  state: DominatorState;
  regionId: RegionId;
  onComplete: (payload: RaidCompletionPayload) => void;
}

const UNIT_ICON: Record<SpecialUnitId, React.FC<{ className?: string }>> = {
  runner: Zap,
  titan: Shield,
  bomber: Bomb,
  spectre: EyeOff,
  omega: Skull,
};

const SUPPORT_ICON: Record<SupportItemId, React.FC<{ className?: string }>> = {
  emp_grenade: Zap,
  deepfake_lure: Magnet,
  overclock_pulse: Flame,
  orbital_beam: Radiation,
};

export const RaidArena: React.FC<RaidArenaProps> = ({
  state,
  regionId,
  onComplete,
}) => {
  const { locale } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;
  const stage = COUNTRY_STAGE_MAP[regionId];
  const cityCopy = stage.cityCopy[locale] ?? stage.cityCopy.en;
  const isP2 = state.phase === 2;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sessionRef = useRef<RaidSession | null>(null);
  const completedRef = useRef(false);

  const [selectedTool, setSelectedTool] = useState<DeployToolId>('payload');
  const selectedToolRef = useRef<DeployToolId>('payload');
  selectedToolRef.current = selectedTool;

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  const [fastSpeed, setFastSpeed] = useState(false);
  const fastSpeedRef = useRef(false);
  fastSpeedRef.current = fastSpeed;

  const [hud, setHud] = useState<RaidHudSnapshot>(() => {
    const initial = createRaidSession(state, regionId);
    sessionRef.current = initial;
    return getRaidHudSnapshot(initial);
  });

  const finishAndEmit = useCallback(
    (s: RaidSession) => {
      if (completedRef.current) return;
      completedRef.current = true;
      // Scoop remaining floor coins before completing
      for (const item of s.loot) {
        if (item.kind === 'credit') s.creditsCollected += item.value;
        else s.dataCollected += item.value;
      }
      s.loot = [];
      s.finished = true;
      onComplete({
        regionId: s.regionId,
        civiliansTotal: s.civiliansTotal,
        civiliansHijacked: s.civiliansHijacked,
        securityEliminated: s.securityEliminated,
        bossDefeatedNow: s.bossDefeated,
        creditsCollected: s.creditsCollected,
        dataCollected: s.dataCollected,
        supportUsed: { ...s.supportUsed },
        maxCombo: s.maxCombo,
        durationSec: Math.max(1, Math.round(s.elapsed)),
      });
    },
    [onComplete],
  );

  // Main 60 FPS Canvas Simulation + Render Loop
  useEffect(() => {
    const s = sessionRef.current ?? createRaidSession(state, regionId);
    sessionRef.current = s;
    completedRef.current = false;

    let rafId = 0;
    let lastTs = performance.now();
    let hudAccum = 0;

    const loop = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (!pausedRef.current && !s.finished) {
        const simDt = rawDt * (fastSpeedRef.current ? 1.85 : 1);
        stepRaidSession(s, simDt);
      }

      // Play queued audio cues
      while (s.pendingCues.length > 0) {
        const cue = s.pendingCues.shift();
        if (cue) {
          soundEngine.play(cue, s.phase);
        }
      }

      // Render crisp DPR-scaled canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderRaidCanvas(ctx, s, selectedToolRef.current);
        }
      }

      hudAccum += rawDt;
      if (hudAccum >= 0.1 || s.finished) {
        hudAccum = 0;
        setHud(getRaidHudSnapshot(s));
      }

      if (s.finished && !completedRef.current) {
        // Short 650ms victory celebration moment before debrief modal opens
        window.setTimeout(() => {
          finishAndEmit(s);
        }, 650);
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [regionId, finishAndEmit]);

  // Keyboard shortcuts during raid (1-6, Q/W/E/R, Space pause)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
        return;
      }
      if (e.key === '1') {
        setSelectedTool('payload');
        return;
      }
      const unitIdx = Number(e.key) - 2;
      if (unitIdx >= 0 && unitIdx < SPECIAL_UNITS.length) {
        const u = SPECIAL_UNITS[unitIdx];
        if ((state.unitLevels[u.id] ?? 0) > 0) {
          setSelectedTool(u.id);
        }
        return;
      }
      const k = e.key.toUpperCase();
      const sup = SUPPORT_ITEMS.find((it) => it.hotkey === k);
      if (sup && (sessionRef.current?.supportStock[sup.id] ?? 0) > 0) {
        if (sup.id === 'overclock_pulse' && sessionRef.current) {
          const res = deployRaidTool(
            sessionRef.current,
            'overclock_pulse',
            ARENA_WIDTH / 2,
            ARENA_HEIGHT / 2,
            state.unitLevels,
          );
          if (res.deployed) {
            void triggerHaptic('medium', state.settings.hapticsEnabled);
            setHud(getRaidHudSnapshot(sessionRef.current));
          }
        } else {
          setSelectedTool(sup.id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.unitLevels, state.settings.hapticsEnabled]);

  const toArenaCoords = (
    clientX: number,
    clientY: number,
  ): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((clientX - rect.left) / rect.width) * ARENA_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * ARENA_HEIGHT;
    return { x, y };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = sessionRef.current;
    if (!s || s.finished) return;
    if (pausedRef.current) {
      setPaused(false);
    }
    soundEngine.unlock();
    const pt = toArenaCoords(e.clientX, e.clientY);
    if (!pt) return;
    updateRaidPointer(s, pt.x, pt.y, true);

    const res = deployRaidTool(
      s,
      selectedToolRef.current,
      pt.x,
      pt.y,
      state.unitLevels,
    );
    if (res.deployed) {
      void triggerHaptic(
        selectedToolRef.current === 'orbital_beam' ||
          selectedToolRef.current === 'emp_grenade'
          ? 'heavy'
          : 'medium',
        state.settings.hapticsEnabled,
      );
      setHud(getRaidHudSnapshot(s));

      // Smart auto-switch if current support item or payload ran out of charges
      if (selectedToolRef.current === 'payload' && s.payloadDropsLeft === 0) {
        const nextUnit = SPECIAL_UNITS.find((u) => (s.unitCharges[u.id] ?? 0) > 0);
        if (nextUnit) setSelectedTool(nextUnit.id);
      } else if (
        (selectedToolRef.current === 'emp_grenade' ||
          selectedToolRef.current === 'deepfake_lure' ||
          selectedToolRef.current === 'orbital_beam') &&
        (s.supportStock[selectedToolRef.current] ?? 0) === 0
      ) {
        if (s.payloadDropsLeft > 0) setSelectedTool('payload');
      }
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = sessionRef.current;
    if (!s) return;
    const pt = toArenaCoords(e.clientX, e.clientY);
    if (pt) {
      updateRaidPointer(s, pt.x, pt.y, true);
    }
  };

  const handleCanvasPointerLeave = () => {
    if (sessionRef.current) {
      sessionRef.current.pointerActive = false;
    }
  };

  const handleSelectSupport = (id: SupportItemId) => {
    const s = sessionRef.current;
    if (!s || (s.supportStock[id] ?? 0) <= 0) return;
    soundEngine.unlock();
    if (id === 'overclock_pulse') {
      const res = deployRaidTool(
        s,
        'overclock_pulse',
        ARENA_WIDTH / 2,
        ARENA_HEIGHT / 2,
        state.unitLevels,
      );
      if (res.deployed) {
        void triggerHaptic('medium', state.settings.hapticsEnabled);
        setHud(getRaidHudSnapshot(s));
      }
      return;
    }
    soundEngine.play('click', state.phase);
    setSelectedTool(id);
  };

  const handleRetreat = () => {
    if (sessionRef.current) {
      finishAndEmit(sessionRef.current);
    }
  };

  const hijackPct =
    hud.civiliansTotal > 0
      ? Math.min(100, Math.round((hud.civiliansHijacked / hud.civiliansTotal) * 100))
      : 0;

  return (
    <div
      className={`pt-safe pb-safe pl-safe pr-safe h-full w-full flex flex-col overflow-hidden font-mono select-none ${
        isP2 ? 'bg-[#090205]' : 'bg-[#02060b]'
      }`}
    >
      {/* Top Tactical Raid HUD */}
      <header
        className={`shrink-0 border-b px-2.5 py-1.5 z-20 ${
          isP2
            ? 'bg-[#120309]/95 border-rose-500/50'
            : 'bg-[#030a14]/95 border-cyan-400/45'
        }`}
      >
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* City & Domination Progress */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`px-2 py-0.5 border text-[10px] font-black uppercase tracking-wider shrink-0 ${
                isP2
                  ? 'bg-rose-600/25 border-rose-400 text-rose-100 wg-glow-red'
                  : 'bg-cyan-500/20 border-cyan-400 text-cyan-100 wg-glow-cyan'
              }`}
            >
              LIVE RAID
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-white truncate">
                {cityCopy.city}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-300">
                <span>
                  {ui.raid.converted}:{' '}
                  <strong className="text-cyan-300 tabular-nums">
                    {hud.civiliansHijacked}/{hud.civiliansTotal}
                  </strong>{' '}
                  ({hijackPct}%)
                </span>
                <span className="text-slate-600">|</span>
                <span>
                  AI:{' '}
                  <strong className="text-emerald-300 tabular-nums">
                    {hud.roguesActive}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Live Loot, Combo & Timer */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {hud.combo >= 2 && (
              <div className="px-2 py-0.5 bg-amber-500/25 border border-amber-400 text-amber-200 text-[10px] font-black uppercase animate-pulse">
                {ui.raid.combo} ×{hud.combo}
              </div>
            )}

            <div className="flex items-center gap-1 px-2 py-1 bg-black/50 border border-amber-400/40 text-amber-300 text-xs font-extrabold tabular-nums">
              <Coins className="w-3.5 h-3.5" />
              <span>+${hud.creditsCollected}M</span>
            </div>

            <div className="flex items-center gap-1 px-2 py-1 bg-black/50 border border-cyan-400/40 text-cyan-300 text-xs font-extrabold tabular-nums">
              <Database className="w-3.5 h-3.5" />
              <span>+{hud.dataCollected}</span>
            </div>

            <div
              className={`flex items-center gap-1 px-2 py-1 bg-black/50 border text-xs font-extrabold tabular-nums ${
                hud.timeLeft <= 12
                  ? 'border-rose-500 text-rose-300 animate-pulse'
                  : 'border-white/20 text-white'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{hud.timeLeft}s</span>
            </div>

            <button
              type="button"
              onClick={() => setFastSpeed((f) => !f)}
              className={`px-2 py-1 border text-[10px] font-extrabold uppercase flex items-center gap-1 ${
                fastSpeed
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                  : 'bg-black/40 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>{fastSpeed ? '2X' : '1X'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label="Pause"
              className="p-1.5 border border-white/15 bg-black/40 text-slate-200 hover:text-white"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleRetreat}
              className="px-2 py-1 border border-rose-500/50 bg-rose-950/45 hover:bg-rose-900/60 text-rose-200 text-[10px] font-bold uppercase flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" />
              <span className="hidden sm:inline">{ui.raid.retreatBtn}</span>
            </button>
          </div>
        </div>

        {/* Domination + Optional Boss Bar */}
        <div className="max-w-5xl mx-auto mt-1.5 flex items-center gap-2">
          <div className="flex-1 h-2 bg-slate-950 border border-white/15 overflow-hidden relative">
            <div
              className={`h-full transition-all duration-150 ${
                isP2
                  ? 'bg-gradient-to-r from-rose-600 to-fuchsia-400'
                  : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
              }`}
              style={{ width: `${hijackPct}%` }}
            />
            <div className="pointer-events-none absolute inset-0 wg-led-mask" />
          </div>

          {hud.bossHpPct !== null && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-rose-950/75 border border-rose-500/70 text-[10px] text-rose-200 shrink-0">
              <Skull className="w-3 h-3 text-rose-400 animate-pulse" />
              <span className="font-bold uppercase hidden sm:inline">
                {cityCopy.bossName ?? 'BOSS'}
              </span>
              <div className="w-16 h-1.5 bg-black border border-rose-500/40 overflow-hidden">
                <div
                  className="h-full bg-rose-500"
                  style={{ width: `${hud.bossHpPct}%` }}
                />
              </div>
              <span className="tabular-nums font-bold">{hud.bossHpPct}%</span>
            </div>
          )}
        </div>
      </header>

      {/* Center Live 60 FPS City Raid Canvas */}
      <main className="relative flex-1 min-h-0 flex items-center justify-center bg-black overflow-hidden p-1.5 sm:p-2.5">
        <div className="relative w-full h-full flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={ARENA_WIDTH}
            height={ARENA_HEIGHT}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerLeave={handleCanvasPointerLeave}
            style={{ touchAction: 'none' }}
            className={`max-w-full max-h-full aspect-[16/9] cursor-crosshair border shadow-2xl ${
              isP2
                ? 'border-rose-500/60 shadow-[0_0_32px_rgba(255,30,66,0.22)]'
                : 'border-cyan-400/55 shadow-[0_0_32px_rgba(0,229,255,0.2)]'
            }`}
          />

          {/* Interactive First-Drop Prompt */}
          {!hud.hasDroppedOnce && !hud.finished && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 max-w-[92%]">
              <div className="wg-chamfer-sm px-3.5 py-2 bg-[#020a14]/95 border border-cyan-400/80 text-cyan-100 text-[11px] font-extrabold uppercase tracking-wider text-center shadow-[0_0_24px_rgba(0,229,255,0.35)] animate-pulse">
                &gt; {ui.raid.tapHint}
              </div>
            </div>
          )}

          {hud.hasDroppedOnce && hud.creditsCollected === 0 && !hud.finished && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 max-w-[92%]">
              <div className="wg-chamfer-sm px-3 py-1 bg-[#110a02]/90 border border-amber-400/70 text-amber-200 text-[10px] font-bold uppercase tracking-wider text-center">
                &gt; {ui.raid.swipeHint}
              </div>
            </div>
          )}

          {hud.overclockTimer > 0 && !hud.finished && (
            <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 bg-amber-500/25 border border-amber-400 text-amber-100 text-[10px] font-black uppercase animate-pulse">
              OVERCLOCK {hud.overclockTimer.toFixed(1)}s
            </div>
          )}

          {hud.finished && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45">
              <div
                className={`wg-chamfer px-6 py-4 border-2 text-center shadow-2xl ${
                  hud.allCleared
                    ? 'bg-emerald-950/95 border-emerald-400 text-emerald-100'
                    : 'bg-[#040d18]/95 border-cyan-400 text-cyan-100'
                }`}
              >
                <div className="text-lg sm:text-2xl font-black uppercase tracking-widest">
                  {hud.allCleared ? ui.raid.victoryBanner : ui.raid.raidOverBanner}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Infectonator Deploy Hotbar */}
      <footer
        className={`shrink-0 border-t px-2 py-1.5 z-20 ${
          isP2
            ? 'bg-[#0e0207] border-rose-500/50'
            : 'bg-[#020810] border-cyan-400/45'
        }`}
      >
        <div className="max-w-5xl mx-auto flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {/* Primary Slot 1: Zero-Day Virus Payload Drop */}
          <button
            type="button"
            onClick={() => {
              soundEngine.play('click', state.phase);
              setSelectedTool('payload');
            }}
            disabled={hud.payloadDropsLeft <= 0}
            className={`touch-target wg-chamfer-sm shrink-0 flex items-center gap-2 px-3 py-1.5 border transition-all active:scale-95 ${
              selectedTool === 'payload' && hud.payloadDropsLeft > 0
                ? isP2
                  ? 'bg-rose-600/35 border-rose-300 text-white shadow-[0_0_16px_rgba(255,30,66,0.45)]'
                  : 'bg-cyan-500/30 border-cyan-300 text-white shadow-[0_0_16px_rgba(0,229,255,0.4)]'
                : hud.payloadDropsLeft > 0
                  ? 'bg-[#061321] border-cyan-500/40 text-cyan-200 hover:border-cyan-300'
                  : 'bg-slate-950/80 border-slate-800 text-slate-500 opacity-55 cursor-not-allowed'
            }`}
          >
            <Crosshair className="w-4 h-4 shrink-0" />
            <div className="text-left leading-tight">
              <div className="text-[10px] font-black uppercase tracking-wider">
                [1] {ui.raid.payloadLabel}
              </div>
              <div className="text-[10px] font-bold text-amber-300 tabular-nums">
                ×{hud.payloadDropsLeft}
              </div>
            </div>
          </button>

          {/* Divider */}
          <div className="h-8 w-px bg-white/15 shrink-0" />

          {/* Unlocked Special AI Units */}
          {SPECIAL_UNITS.map((u) => {
            const lv = state.unitLevels[u.id] ?? 0;
            const charges = hud.unitCharges[u.id] ?? 0;
            if (lv <= 0) return null;
            const Icon = UNIT_ICON[u.id] ?? Bot;
            const active = selectedTool === u.id && charges > 0;
            return (
              <button
                key={u.id}
                type="button"
                disabled={charges <= 0}
                onClick={() => {
                  soundEngine.play('click', state.phase);
                  setSelectedTool(u.id);
                }}
                className={`touch-target wg-chamfer-sm shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 border transition-all active:scale-95 ${
                  active
                    ? 'bg-emerald-500/30 border-emerald-300 text-white shadow-[0_0_14px_rgba(16,185,129,0.4)]'
                    : charges > 0
                      ? 'bg-[#061321] border-white/20 text-slate-200 hover:border-emerald-400/60'
                      : 'bg-slate-950/80 border-slate-800 text-slate-500 opacity-50 cursor-not-allowed'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-emerald-300" />
                <div className="text-left leading-tight">
                  <div className="text-[9.5px] font-black uppercase">
                    [{u.hotkey}] {u.copy[locale].name.split(' ')[0]}
                  </div>
                  <div className="text-[9.5px] font-bold text-cyan-300 tabular-nums">
                    ×{charges} · Lv.{lv}
                  </div>
                </div>
              </button>
            );
          })}

          {/* Support Strikes */}
          {SUPPORT_ITEMS.map((item) => {
            const stock = hud.supportStock[item.id] ?? 0;
            if (stock <= 0) return null;
            const Icon = SUPPORT_ICON[item.id] ?? Sparkles;
            const active = selectedTool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSupport(item.id)}
                className={`touch-target wg-chamfer-sm shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 border transition-all active:scale-95 ${
                  active
                    ? 'bg-amber-500/30 border-amber-300 text-white shadow-[0_0_14px_rgba(245,158,11,0.45)]'
                    : 'bg-[#120b05] border-amber-500/35 text-amber-100 hover:border-amber-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-amber-300" />
                <div className="text-left leading-tight">
                  <div className="text-[9.5px] font-black uppercase">
                    [{item.hotkey}] {item.copy[locale].name.split(' ')[0]}
                  </div>
                  <div className="text-[9.5px] font-bold text-amber-300 tabular-nums">
                    ×{stock}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </footer>
    </div>
  );
};
