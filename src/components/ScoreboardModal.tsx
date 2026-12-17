import React, { useCallback, useEffect, useState } from 'react';
import {
  Brain,
  Crown,
  Flame,
  Globe,
  MapPin,
  RefreshCw,
  Shield,
  Trophy,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { DIFFICULTIES, DIFFICULTY_MAP } from '../config/gameData';
import { SCOREBOARD_I18N } from '../config/scoreboardI18n';
import { useI18n } from '../i18n';
import type { DifficultyId } from '../types/game';
import {
  fetchAllScoreboards,
  type ScoreboardsByDifficulty,
} from '../utils/scoreboard';
import { formatDuration, formatInteger } from '../utils/storage';
import { CountryFlag } from './CountryFlag';

const EMPTY_BOARDS: ScoreboardsByDifficulty = {
  easy: [],
  medium: [],
  hard: [],
  hardcore: [],
};

const DIFF_TAB_STYLE: Record<
  DifficultyId,
  {
    active: string;
    iconColor: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  easy: {
    active:
      'bg-emerald-500/20 border-emerald-400 text-emerald-100 shadow-[inset_0_0_12px_rgba(16,185,129,0.28)]',
    iconColor: 'text-emerald-300',
    Icon: Shield,
  },
  medium: {
    active:
      'bg-cyan-500/20 border-cyan-400 text-cyan-100 shadow-[inset_0_0_12px_rgba(0,229,255,0.28)]',
    iconColor: 'text-cyan-300',
    Icon: Brain,
  },
  hard: {
    active:
      'bg-amber-500/20 border-amber-400 text-amber-100 shadow-[inset_0_0_12px_rgba(245,158,11,0.28)]',
    iconColor: 'text-amber-300',
    Icon: Zap,
  },
  hardcore: {
    active:
      'bg-rose-600/25 border-rose-500 text-rose-100 shadow-[inset_0_0_14px_rgba(255,30,66,0.34)]',
    iconColor: 'text-rose-400',
    Icon: Flame,
  },
};

export interface ScoreboardTableProps {
  boards: ScoreboardsByDifficulty;
  activeDifficulty: DifficultyId;
  onSelectDifficulty: (difficulty: DifficultyId) => void;
  highlightEntryId?: string | null;
  loading?: boolean;
  source?: 'online' | 'offline';
  compact?: boolean;
}

export const ScoreboardTable: React.FC<ScoreboardTableProps> = ({
  boards,
  activeDifficulty,
  onSelectDifficulty,
  highlightEntryId = null,
  loading = false,
  source = 'online',
  compact = false,
}) => {
  const { locale, t } = useI18n();
  const sb = SCOREBOARD_I18N[locale];
  const entries = boards[activeDifficulty] ?? [];
  const activeDiffCfg = DIFFICULTY_MAP[activeDifficulty];
  const activeDiffLoc = t.difficulty.modes[activeDifficulty];

  return (
    <div className="space-y-2.5 text-left">
      {/* 4 Difficulty Tier Tabs */}
      <div
        role="tablist"
        aria-label={sb.title}
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
      >
        {DIFFICULTIES.map((diff) => {
          const isActive = activeDifficulty === diff.id;
          const style = DIFF_TAB_STYLE[diff.id];
          const Icon = style.Icon;
          const loc = t.difficulty.modes[diff.id];
          const count = (boards[diff.id] ?? []).length;

          return (
            <button
              key={diff.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectDifficulty(diff.id)}
              className={`touch-target wg-chamfer-sm flex flex-col items-start justify-center px-2.5 py-1.5 border text-left transition-all ${
                isActive
                  ? style.active
                  : 'bg-[#040c16]/90 border-cyan-500/25 text-slate-300 hover:border-cyan-400/55'
              }`}
            >
              <div className="w-full flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-mono font-extrabold uppercase tracking-wider truncate">
                  <Icon className={`w-3 h-3 shrink-0 ${style.iconColor}`} />
                  <span className="truncate">{loc.label}</span>
                </span>
                <span className="text-[9px] font-mono opacity-70 shrink-0">
                  ({count})
                </span>
              </div>
              <div className="text-[9px] font-mono text-slate-400 truncate w-full">
                {diff.figureName}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Tier & Sync Status Bar */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-black/45 border border-white/10 text-[10px] font-mono">
        <span className="text-cyan-200/90 uppercase tracking-wider truncate">
          // {activeDiffLoc.label} — {activeDiffCfg.figureName}
        </span>
        {source === 'online' ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 shrink-0">
            <Globe className="w-3 h-3" />
            <span>{sb.onlineBadge}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 shrink-0">
            <WifiOff className="w-3 h-3" />
            <span>{sb.offlineBadge}</span>
          </span>
        )}
      </div>

      {/* Rankings Table */}
      <div
        className={`border border-cyan-500/25 bg-[#030912]/90 overflow-hidden ${
          compact ? 'max-h-56' : 'max-h-[46vh]'
        } overflow-y-auto custom-scroll`}
      >
        {loading ? (
          <div className="px-4 py-8 text-center font-mono text-xs text-cyan-300/80 animate-pulse">
            &gt; {sb.loading}
          </div>
        ) : entries.length === 0 ? (
          <div className="px-4 py-8 text-center font-mono text-xs text-slate-400">
            &gt; {sb.emptyBoard}
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {/* Column Headers */}
            <div className="grid grid-cols-[2.2rem_1fr_auto_auto] sm:grid-cols-[2.5rem_1.35fr_1fr_5.5rem] items-center gap-2 px-2.5 py-1.5 bg-black/60 text-[9.5px] font-mono font-bold uppercase tracking-wider text-slate-400 sticky top-0 z-10 border-b border-white/10">
              <span>#</span>
              <span>{sb.playerCol}</span>
              <span className="hidden sm:inline">{sb.hqCol}</span>
              <span className="text-right">{sb.scoreCol}</span>
            </div>

            {entries.map((entry, idx) => {
              const rank = idx + 1;
              const isHighlighted =
                highlightEntryId !== null && entry.id === highlightEntryId;
              const isWin = entry.outcome === 'victory';
              const hqName =
                t.hqSelect.locations[entry.hqRegionId]?.name ?? entry.hqRegionId;

              return (
                <div
                  key={entry.id}
                  className={`grid grid-cols-[2.2rem_1fr_auto] sm:grid-cols-[2.5rem_1.35fr_1fr_5.5rem] items-center gap-2 px-2.5 py-2 font-mono text-xs transition-colors ${
                    isHighlighted
                      ? 'bg-cyan-500/20 border-l-2 border-l-cyan-300 shadow-[inset_0_0_16px_rgba(0,229,255,0.22)]'
                      : idx % 2 === 0
                        ? 'bg-white/[0.015]'
                        : 'bg-transparent'
                  }`}
                >
                  {/* Rank */}
                  <div className="flex items-center gap-1 font-extrabold">
                    {rank === 1 ? (
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        <Crown className="w-3.5 h-3.5 shrink-0" />
                        <span>1</span>
                      </span>
                    ) : rank === 2 ? (
                      <span className="text-slate-200">#2</span>
                    ) : rank === 3 ? (
                      <span className="text-orange-300">#3</span>
                    ) : (
                      <span className="text-slate-500">#{rank}</span>
                    )}
                  </div>

                  {/* Flag + Operator Name + Mobile HQ & Outcome Meta */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CountryFlag
                        countryCode={entry.countryCode}
                        countryName={entry.countryName}
                        className="w-5 h-3.5 shrink-0"
                      />
                      <span
                        className={`font-bold truncate ${
                          isHighlighted ? 'text-cyan-100' : 'text-white'
                        }`}
                      >
                        {entry.playerName}
                      </span>
                      <span
                        className={`px-1.5 py-0.25 text-[8.5px] font-bold uppercase border shrink-0 ${
                          isWin
                            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                            : 'bg-rose-500/15 border-rose-400/35 text-rose-300'
                        }`}
                      >
                        {isWin ? sb.victoryTag : sb.defeatTag}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] text-slate-400 mt-0.5">
                      <span className="inline-flex items-center gap-0.5 sm:hidden text-cyan-300/85 truncate max-w-[140px]">
                        <MapPin className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{hqName}</span>
                      </span>
                      <span>{formatDuration(entry.elapsedSec)}</span>
                      <span>P{entry.phase}</span>
                      <span className="uppercase opacity-75">
                        {entry.countryCode}
                      </span>
                    </div>
                  </div>

                  {/* Desktop Start HQ Column */}
                  <div className="hidden sm:flex items-center gap-1 text-[11px] text-cyan-200/85 min-w-0">
                    <MapPin className="w-3 h-3 text-cyan-400/80 shrink-0" />
                    <span className="truncate">{hqName}</span>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div
                      className={`font-extrabold tabular-nums text-xs sm:text-sm ${
                        rank === 1
                          ? 'text-amber-300'
                          : isHighlighted
                            ? 'text-cyan-200'
                            : 'text-white'
                      }`}
                    >
                      {formatInteger(entry.score, locale)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export interface ScoreboardModalProps {
  open: boolean;
  initialDifficulty: DifficultyId;
  phase?: 1 | 2;
  onClose: () => void;
}

export const ScoreboardModal: React.FC<ScoreboardModalProps> = ({
  open,
  initialDifficulty,
  phase = 1,
  onClose,
}) => {
  const { locale } = useI18n();
  const sb = SCOREBOARD_I18N[locale];
  const [activeDifficulty, setActiveDifficulty] =
    useState<DifficultyId>(initialDifficulty);
  const [boards, setBoards] = useState<ScoreboardsByDifficulty>(EMPTY_BOARDS);
  const [source, setSource] = useState<'online' | 'offline'>('online');
  const [loading, setLoading] = useState(false);

  const loadBoards = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchAllScoreboards();
      setBoards(result.boards);
      setSource(result.source);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setActiveDifficulty(initialDifficulty);
    void loadBoards();
  }, [open, initialDifficulty, loadBoards]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isPhase2 = phase === 2;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4 pt-safe pb-safe overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`wg-chamfer w-full max-w-2xl border shadow-2xl overflow-hidden my-auto ${
          isPhase2 ? 'wg-panel-p2' : 'wg-panel-p1'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-black/40">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 wg-chamfer-sm border flex items-center justify-center shrink-0 ${
                isPhase2
                  ? 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                  : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
              }`}
            >
              <Trophy className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-mono font-black uppercase tracking-wider text-white truncate">
                {sb.title}
              </h2>
              <p className="text-[10.5px] font-mono text-slate-400 truncate">
                {sb.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadBoards()}
              aria-label="Refresh"
              className="touch-target wg-chamfer-sm flex items-center justify-center border border-white/15 bg-white/5 hover:bg-white/10 text-cyan-200 px-2.5"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={sb.closeBtn}
              className="touch-target wg-chamfer-sm flex items-center justify-center border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 px-2.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          <ScoreboardTable
            boards={boards}
            activeDifficulty={activeDifficulty}
            onSelectDifficulty={setActiveDifficulty}
            loading={loading}
            source={source}
          />

          <button
            type="button"
            onClick={onClose}
            className="touch-target wg-chamfer-sm w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-cyan-400/45 bg-[#040f1d] hover:bg-cyan-950/70 text-cyan-100 font-mono text-xs font-extrabold uppercase tracking-widest transition-all"
          >
            [ {sb.closeBtn} ]
          </button>
        </div>
      </div>
    </div>
  );
};
