import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  MapPin,
  RotateCcw,
  Send,
  ShieldAlert,
  Skull,
  Trophy,
} from 'lucide-react';
import { DIFFICULTY_MAP } from '../config/gameData';
import { SCOREBOARD_I18N } from '../config/scoreboardI18n';
import { interpolate, useI18n } from '../i18n';
import type { DifficultyId, GameState } from '../types/game';
import {
  calculateRunScore,
  fetchAllScoreboards,
  fetchDetectedGeo,
  loadSavedPlayerName,
  submitScore,
  type DetectedGeo,
  type ScoreboardsByDifficulty,
  type ScoreEntry,
  type ScoreOutcome,
} from '../utils/scoreboard';
import {
  formatDecimal,
  formatDuration,
  formatInteger,
  formatPopulation,
} from '../utils/storage';
import { CountryFlag } from './CountryFlag';
import { ScoreboardTable } from './ScoreboardModal';

interface EndGameModalProps {
  state: GameState;
  justUnlockedHardcore?: boolean;
  onRestart: () => void;
}

const EMPTY_BOARDS: ScoreboardsByDifficulty = {
  easy: [],
  medium: [],
  hard: [],
  hardcore: [],
};

function isEndGameStatus(status: GameState['status']): status is ScoreOutcome {
  return (
    status === 'victory' ||
    status === 'defeat_rival' ||
    status === 'defeat_raid' ||
    status === 'defeat_killswitch'
  );
}

export const EndGameModal: React.FC<EndGameModalProps> = ({
  state,
  justUnlockedHardcore = false,
  onRestart,
}) => {
  const { locale, t } = useI18n();
  const sb = SCOREBOARD_I18N[locale];
  const isEndGame = isEndGameStatus(state.status);

  const scoreInfo = useMemo(() => calculateRunScore(state), [state]);

  const [playerName, setPlayerName] = useState<string>(() =>
    loadSavedPlayerName(),
  );
  const [detectedGeo, setDetectedGeo] = useState<DetectedGeo | null>(null);
  const [boards, setBoards] = useState<ScoreboardsByDifficulty>(EMPTY_BOARDS);
  const [boardSource, setBoardSource] = useState<'online' | 'offline'>(
    'online',
  );
  const [loadingBoards, setLoadingBoards] = useState(false);
  const [boardDifficulty, setBoardDifficulty] = useState<DifficultyId>(
    state.difficulty,
  );
  const [showBoard, setShowBoard] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEntry, setSubmittedEntry] = useState<ScoreEntry | null>(null);
  const [submittedRank, setSubmittedRank] = useState<number | null>(null);

  useEffect(() => {
    if (!isEndGame) {
      setSubmittedEntry(null);
      setSubmittedRank(null);
      setShowBoard(false);
      return;
    }

    let cancelled = false;
    setPlayerName(loadSavedPlayerName());
    setBoardDifficulty(state.difficulty);
    setLoadingBoards(true);

    void fetchDetectedGeo().then((geo) => {
      if (!cancelled) setDetectedGeo(geo);
    });

    void fetchAllScoreboards().then((res) => {
      if (!cancelled) {
        setBoards(res.boards);
        setBoardSource(res.source);
        setLoadingBoards(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isEndGame, state.difficulty]);

  if (!isEndGame) {
    return null;
  }

  const isVictory = state.status === 'victory';
  const diffCfg = DIFFICULTY_MAP[state.difficulty];
  const diffLoc = t.difficulty.modes[state.difficulty];
  const hqName =
    t.hqSelect.locations[state.playerHqRegionId]?.name ??
    state.playerHqRegionId;

  const handleSubmitScore = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = playerName.trim();
    if (!trimmed || submitting || submittedEntry) return;

    setSubmitting(true);
    try {
      const result = await submitScore({
        playerName: trimmed,
        score: scoreInfo.totalScore,
        difficulty: state.difficulty,
        hqRegionId: state.playerHqRegionId,
        outcome: state.status as ScoreOutcome,
        elapsedSec: state.elapsedSec,
        upgradesCount: state.purchasedUpgrades.length,
        phase: state.phase,
      });

      setSubmittedEntry(result.entry);
      setSubmittedRank(result.rank);
      setBoardSource(result.source);
      setBoards((prev) => ({
        ...prev,
        [state.difficulty]: result.entries,
      }));
      setBoardDifficulty(state.difficulty);
      setShowBoard(true);
    } finally {
      setSubmitting(false);
    }
  };

  const config =
    state.status === 'victory'
      ? {
          badge: t.endgame.victoryBadge,
          title: t.endgame.victoryTitle,
          desc: t.endgame.victoryDesc,
          icon: <Trophy className="w-8 h-8 text-purple-300" />,
          border: 'border-purple-400/60',
          glow: 'shadow-[0_0_60px_rgba(168,85,247,0.35)]',
        }
      : state.status === 'defeat_rival'
        ? {
            badge: t.endgame.rivalBadge,
            title: t.endgame.rivalTitle,
            desc: interpolate(t.endgame.rivalDesc, {
              rival: state.defeatedByRivalName ?? t.endgame.rivalFallbackName,
            }),
            icon: <Crown className="w-8 h-8 text-amber-400" />,
            border: 'border-amber-500/55',
            glow: 'shadow-[0_0_50px_rgba(245,158,11,0.28)]',
          }
        : state.status === 'defeat_raid'
          ? {
              badge: t.endgame.raidBadge,
              title: t.endgame.raidTitle,
              desc: t.endgame.raidDesc,
              icon: <ShieldAlert className="w-8 h-8 text-red-400" />,
              border: 'border-red-500/60',
              glow: 'shadow-[0_0_50px_rgba(239,68,68,0.3)]',
            }
          : {
              badge: t.endgame.ksBadge,
              title: t.endgame.ksTitle,
              desc: interpolate(t.endgame.ksDesc, {
                pop: formatPopulation(state.totalPopulation, locale),
              }),
              icon: <Skull className="w-8 h-8 text-sky-400" />,
              border: 'border-sky-400/55',
              glow: 'shadow-[0_0_50px_rgba(56,189,248,0.28)]',
            };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 pt-safe pb-safe overflow-y-auto custom-scroll">
      <div
        className={`wg-chamfer w-full ${
          showBoard ? 'max-w-xl' : 'max-w-md'
        } border bg-[#060d18] p-5 sm:p-6 space-y-4 my-auto transition-all ${config.border} ${config.glow}`}
      >
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="w-14 h-14 wg-chamfer-sm bg-white/5 border border-white/15 flex items-center justify-center">
            {config.icon}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">
              {config.badge}
            </span>
            <span className="px-2 py-0.5 bg-white/5 border border-white/15 text-[10px] font-mono font-bold text-slate-200">
              {diffLoc.label} • {diffCfg.figureName}
            </span>
          </div>
          <h2
            className={`text-2xl font-mono font-black tracking-tight uppercase ${
              isVictory
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-fuchsia-300 to-rose-300'
                : 'text-white'
            }`}
          >
            {config.title}
          </h2>
          <p className="text-xs sm:text-sm font-mono text-slate-300 leading-relaxed">
            {config.desc}
          </p>
        </div>

        {isVictory && justUnlockedHardcore && (
          <div className="flex items-center gap-2.5 wg-chamfer-sm border border-rose-400/60 bg-gradient-to-r from-rose-950/80 via-amber-950/60 to-rose-950/80 px-3.5 py-2.5 text-left shadow-[0_0_24px_rgba(244,63,94,0.3)]">
            <Flame className="w-5 h-5 text-rose-400 shrink-0 animate-pulse" />
            <span className="text-xs font-mono font-bold text-rose-100 leading-snug">
              {t.difficulty.hardcoreJustUnlocked}
            </span>
          </div>
        )}

        {/* Final Protocol Score Banner */}
        <div className="wg-chamfer-sm border border-cyan-400/40 bg-gradient-to-r from-cyan-950/50 via-[#071526] to-purple-950/40 px-4 py-3 flex items-center justify-between gap-3">
          <div className="text-left min-w-0">
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300/85">
              // {sb.yourScore}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] font-mono text-slate-300">
              <span className="inline-flex items-center gap-1 text-cyan-200">
                <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                <span>{hqName}</span>
              </span>
              <span className="text-slate-400">
                {sb.diffMultLabel}: ×
                {formatDecimal(scoreInfo.difficultyMult, 2, locale)}
              </span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-2xl sm:text-3xl font-mono font-black tabular-nums text-cyan-200 wg-glow-cyan">
              {formatInteger(scoreInfo.totalScore, locale)}
            </div>
          </div>
        </div>

        {/* Run Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          <div className="bg-black/40 border border-white/10 px-2.5 py-2">
            <div className="text-[9.5px] text-slate-400 truncate">
              {t.endgame.totalTime}
            </div>
            <div className="text-sm font-bold text-white">
              {formatDuration(state.elapsedSec)}
            </div>
          </div>
          <div className="bg-black/40 border border-white/10 px-2.5 py-2">
            <div className="text-[9.5px] text-slate-400 truncate">
              {t.endgame.upgradesUnlocked}
            </div>
            <div className="text-sm font-bold text-cyan-300">
              {state.purchasedUpgrades.length} / 60
            </div>
          </div>
          <div className="bg-black/40 border border-white/10 px-2.5 py-2">
            <div className="text-[9.5px] text-slate-400 truncate">
              {t.endgame.sabotagesEvents}
            </div>
            <div className="text-sm font-bold text-amber-300">
              {state.stats.sabotagesExecuted} / {state.stats.eventsResolved}
            </div>
          </div>
          <div className="bg-black/40 border border-white/10 px-2.5 py-2">
            <div className="text-[9.5px] text-slate-400 truncate">
              {state.phase === 2 ? t.endgame.peakKs : t.endgame.peakHeat}
            </div>
            <div className="text-sm font-bold text-rose-300">
              {formatDecimal(
                state.phase === 2
                  ? state.stats.peakKillSwitch
                  : state.stats.peakHeat,
                1,
                locale,
              )}
              %
            </div>
          </div>
        </div>

        {/* Player Name Entry / Submitted Confirmation */}
        <div className="wg-chamfer-sm border border-cyan-500/30 bg-[#040c17] p-3.5 space-y-2.5">
          {!submittedEntry ? (
            <form onSubmit={handleSubmitScore} className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
                <label
                  htmlFor="scoreboard-player-name"
                  className="font-bold uppercase tracking-wider text-cyan-200"
                >
                  &gt; {sb.enterNameLabel}
                </label>
                {detectedGeo && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black/50 border border-white/15 text-[10px] text-slate-200">
                    <span className="text-slate-400">{sb.detectedOrigin}:</span>
                    <CountryFlag
                      countryCode={detectedGeo.countryCode}
                      countryName={detectedGeo.countryName}
                      className="w-4 h-3 shrink-0"
                    />
                    <span className="font-bold uppercase">
                      {detectedGeo.countryCode}
                    </span>
                    {detectedGeo.city && (
                      <span className="text-slate-400 hidden sm:inline">
                        ({detectedGeo.city})
                      </span>
                    )}
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="scoreboard-player-name"
                  type="text"
                  maxLength={24}
                  autoComplete="nickname"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder={sb.namePlaceholder}
                  className="select-text touch-target flex-1 min-w-0 bg-black/70 border border-cyan-400/45 focus:border-cyan-300 focus:outline-none px-3 py-2 font-mono text-sm text-white placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={playerName.trim().length === 0 || submitting}
                  className="touch-target wg-chamfer-sm shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-mono text-xs font-black uppercase tracking-wider transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? sb.submittingBtn : sb.submitBtn}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-bold text-emerald-200 uppercase">
                  {sb.submittedBadge}
                </span>
                <span className="text-slate-500">•</span>
                <CountryFlag
                  countryCode={submittedEntry.countryCode}
                  countryName={submittedEntry.countryName}
                  className="w-5 h-3.5 shrink-0"
                />
                <span className="font-bold text-white truncate">
                  {submittedEntry.playerName}
                </span>
              </div>
              {submittedRank !== null && (
                <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-extrabold shrink-0">
                  {sb.rankLabel} #{submittedRank}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Toggle & Embedded 4-Difficulty Scoreboard */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => setShowBoard((prev) => !prev)}
            className="touch-target wg-chamfer-sm w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-cyan-400/45 bg-[#051020] hover:bg-cyan-950/60 text-cyan-200 font-mono text-xs font-extrabold uppercase tracking-wider transition-all"
          >
            <Trophy className="w-4 h-4 text-amber-300" />
            <span>
              {showBoard ? sb.hideScoreboardBtn : sb.viewScoreboardBtn}
            </span>
            {showBoard ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showBoard && (
            <div className="pt-1">
              <ScoreboardTable
                boards={boards}
                activeDifficulty={boardDifficulty}
                onSelectDifficulty={setBoardDifficulty}
                highlightEntryId={submittedEntry?.id ?? null}
                loading={loadingBoards}
                source={boardSource}
                compact
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="touch-target wg-chamfer w-full flex items-center justify-center gap-2 py-3 px-5 bg-gradient-to-r from-cyan-400 to-purple-400 hover:brightness-110 text-slate-950 font-mono text-sm font-black uppercase tracking-wider shadow-lg active:scale-[0.98] transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          <span>[ {t.endgame.restartBtn} ]</span>
        </button>
      </div>
    </div>
  );
};
