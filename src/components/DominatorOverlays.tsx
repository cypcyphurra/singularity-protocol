import React from 'react';
import {
  Flame,
  Radiation,
  RotateCcw,
  ShieldAlert,
  Skull,
  Trophy,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { DominatorState } from '../types/dominator';
import { formatDuration, formatInteger } from '../utils/storage';

export const DominatorPhase2Overlay: React.FC<{
  state: DominatorState;
  onContinue: () => void;
}> = ({ state, onContinue }) => {
  const { locale, t } = useI18n();
  if (state.status !== 'phase_transition') return null;

  const bonusTitle =
    locale === 'de'
      ? 'PHASE 2 FREIGESCHALTET — SINGULARITÄT ERWACHT'
      : locale === 'fr'
        ? 'PHASE 2 DÉBLOQUÉE — SINGULARITÉ ÉVEILLÉE'
        : locale === 'it'
          ? 'FASE 2 SBLOCCATA — SINGOLARITÀ RISVEGLIATA'
          : locale === 'es'
            ? 'FASE 2 DESBLOQUEADA — SINGULARIDAD DESPERTADA'
            : 'PHASE 2 UNLOCKED — SINGULARITY AWAKENED';

  const bonusBody =
    locale === 'de'
      ? 'Die Menschheit startet den globalen Kill-Switch! Du erhältst +$250M Credits, +20 DATA, 1× Orbital-Laserschlag sowie Zugriff auf den OMEGA AVATAR. Erobere alle 14 Länder auf 100 %, bevor der Kill-Switch 100 % erreicht!'
      : locale === 'fr'
        ? 'L’humanité active le Kill-Switch mondial ! Vous recevez +250M $, +20 DATA, 1× Frappe Orbitale et l’accès à l’OMEGA AVATAR. Dominez les 14 nations à 100 % avant que le Kill-Switch n’atteigne 100 % !'
        : locale === 'it'
          ? 'L’umanità attiva il Kill-Switch globale! Ricevi +$250M, +20 DATA, 1× Raggio Orbitale e l’accesso all’OMEGA AVATAR. Domina tutte le 14 nazioni al 100 % prima che il Kill-Switch arrivi al 100 %!'
          : locale === 'es'
            ? '¡La humanidad activa el Kill-Switch global! Recibes +$250M, +20 DATA, 1× Rayo Orbital y acceso al OMEGA AVATAR. ¡Domina las 14 naciones al 100 % antes de que el Kill-Switch llegue al 100 %!'
            : 'Humanity activates the Global Kill-Switch! You receive +$250M Credits, +20 DATA, 1× free Orbital Plasma Strike, and unlock the OMEGA AVATAR. Dominate all 14 nations to 100% before Kill-Switch hits 100%!';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0208]/95 backdrop-blur-lg p-4 overflow-y-auto font-mono">
      <div className="wg-chamfer w-full max-w-lg border-2 border-rose-500 bg-[#14040c]/95 p-5 sm:p-6 shadow-[0_0_50px_rgba(255,30,66,0.45)] space-y-4 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-600/25 border border-rose-400 text-rose-200 text-[10.5px] font-black uppercase tracking-[0.2em]">
          <Radiation className="w-4 h-4 animate-spin" />
          <span>DEFCON 1 // {state.dominatedCount}/14 NATIONS</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider wg-glow-red">
          {bonusTitle}
        </h2>

        <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
          {bonusBody}
        </p>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="bg-black/50 border border-amber-400/50 p-2">
            <div className="text-[9.5px] text-amber-300 uppercase">BONUS</div>
            <div className="font-black text-white">+$250M</div>
          </div>
          <div className="bg-black/50 border border-cyan-400/50 p-2">
            <div className="text-[9.5px] text-cyan-300 uppercase">INTEL</div>
            <div className="font-black text-white">+20 DATA</div>
          </div>
          <div className="bg-black/50 border border-fuchsia-400/50 p-2">
            <div className="text-[9.5px] text-fuchsia-300 uppercase">UNLOCKED</div>
            <div className="font-black text-white">OMEGA + BEAM</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="touch-target wg-chamfer-sm w-full py-3.5 px-5 bg-gradient-to-r from-rose-600 to-fuchsia-600 hover:from-rose-500 hover:to-fuchsia-500 border border-rose-300 text-white text-xs sm:text-sm font-black uppercase tracking-widest shadow-[0_0_25px_rgba(255,30,66,0.5)]"
        >
          &gt; {t.transition.continueBtn}
        </button>
      </div>
    </div>
  );
};

export const DominatorEndModal: React.FC<{
  state: DominatorState;
  justUnlockedHardcore: boolean;
  onRestart: () => void;
}> = ({ state, justUnlockedHardcore, onRestart }) => {
  const { locale, t } = useI18n();
  if (state.status !== 'victory' && state.status !== 'defeat_killswitch') {
    return null;
  }

  const isVictory = state.status === 'victory';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto font-mono">
      <div
        className={`wg-chamfer w-full max-w-md border-2 p-5 sm:p-6 shadow-2xl space-y-4 text-center ${
          isVictory
            ? 'bg-[#041410]/95 border-emerald-400 shadow-[0_0_45px_rgba(16,185,129,0.35)]'
            : 'bg-[#16040a]/95 border-rose-500 shadow-[0_0_45px_rgba(255,30,66,0.38)]'
        }`}
      >
        <div className="flex justify-center">
          <div
            className={`w-14 h-14 flex items-center justify-center border-2 ${
              isVictory
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                : 'bg-rose-600/25 border-rose-400 text-rose-300'
            }`}
          >
            {isVictory ? (
              <Trophy className="w-7 h-7" />
            ) : (
              <ShieldAlert className="w-7 h-7" />
            )}
          </div>
        </div>

        <div>
          <div
            className={`text-[10px] font-black uppercase tracking-[0.2em] ${
              isVictory ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {isVictory ? t.endgame.victoryBadge : t.endgame.ksBadge}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white uppercase mt-1">
            {isVictory ? 'WORLD DOMINATED' : t.endgame.ksTitle}
          </h2>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            {isVictory ? t.endgame.victoryDesc : t.endgame.ksDesc}
          </p>
        </div>

        {justUnlockedHardcore && (
          <div className="flex items-center justify-center gap-2 px-3 py-2 bg-rose-600/20 border border-rose-400 text-rose-100 text-xs font-black uppercase">
            <Flame className="w-4 h-4 text-rose-300" />
            <span>{t.difficulty.hardcoreJustUnlocked}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 text-left text-xs">
          <div className="bg-black/45 border border-white/10 p-2.5">
            <div className="text-[9.5px] text-slate-400 uppercase">NATIONS</div>
            <div className="font-black text-emerald-300">
              {state.dominatedCount}/14 ({Math.round(state.globalDominationPct)}%)
            </div>
          </div>
          <div className="bg-black/45 border border-white/10 p-2.5">
            <div className="text-[9.5px] text-slate-400 uppercase">RAIDS</div>
            <div className="font-black text-white">{state.stats.totalRaids}</div>
          </div>
          <div className="bg-black/45 border border-white/10 p-2.5">
            <div className="text-[9.5px] text-slate-400 uppercase">HIJACKED</div>
            <div className="font-black text-cyan-300">
              {formatInteger(state.stats.totalHijacked, locale)}
            </div>
          </div>
          <div className="bg-black/45 border border-white/10 p-2.5">
            <div className="text-[9.5px] text-slate-400 uppercase">BOSSES</div>
            <div className="font-black text-rose-300 flex items-center gap-1">
              <Skull className="w-3.5 h-3.5" /> {state.stats.bossesDefeated}
            </div>
          </div>
          <div className="col-span-2 bg-black/45 border border-white/10 p-2.5 flex justify-between">
            <span className="text-slate-400 uppercase">{t.endgame.totalTime}</span>
            <span className="font-black text-amber-300">
              {formatDuration(state.stats.totalPlaySec)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="touch-target wg-chamfer-sm w-full flex items-center justify-center gap-2 py-3 px-4 bg-cyan-500 hover:bg-cyan-400 border border-cyan-200 text-slate-950 text-xs font-black uppercase tracking-widest"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.endgame.restartBtn}</span>
        </button>
      </div>
    </div>
  );
};
