import type {
  DifficultyId,
  GameState,
  HqRegionId,
} from '../types/game';

export type ScoreOutcome =
  | 'victory'
  | 'defeat_rival'
  | 'defeat_raid'
  | 'defeat_killswitch';

export interface ScoreEntry {
  id: string;
  playerName: string;
  score: number;
  difficulty: DifficultyId;
  hqRegionId: HqRegionId;
  countryCode: string;
  countryName?: string;
  city?: string;
  outcome: ScoreOutcome;
  elapsedSec: number;
  upgradesCount: number;
  phase: 1 | 2;
  createdAt: number;
  localOnly?: boolean;
}

export type ScoreboardsByDifficulty = Record<DifficultyId, ScoreEntry[]>;

export interface ScoreBreakdown {
  progressScore: number;
  victoryBonus: number;
  speedBonus: number;
  stealthBonus: number;
  tacticsBonus: number;
  difficultyMult: number;
  totalScore: number;
}

export interface DetectedGeo {
  countryCode: string;
  countryName: string;
  city: string;
}

const LOCAL_SCORES_KEY = 'singularity_scoreboard_local_v1';
const LAST_PLAYER_NAME_KEY = 'singularity_player_name_v1';

const DIFFICULTY_SCORE_MULT: Record<DifficultyId, number> = {
  easy: 1.0,
  medium: 1.35,
  hard: 1.75,
  hardcore: 2.3,
};

export function calculateRunScore(state: GameState): ScoreBreakdown {
  const isVictory = state.status === 'victory';
  const mult = DIFFICULTY_SCORE_MULT[state.difficulty] ?? 1.0;

  const extinctionRatio =
    state.initialPopulation > 0
      ? Math.max(0, Math.min(1, 1 - state.totalPopulation / state.initialPopulation))
      : 0;

  const progressScore = Math.round(
    state.asi * 15 +
      (state.phase === 2 ? 1500 : 0) +
      state.control * 15 +
      extinctionRatio * 2500,
  );
  const victoryBonus = isVictory ? 5000 : 0;
  const speedBonus = isVictory
    ? Math.max(0, Math.round(3000 - state.elapsedSec * 4))
    : 0;
  const stealthBonus = Math.round(
    Math.max(0, 100 - state.stats.peakHeat) * 10 +
      (state.phase === 2
        ? Math.max(0, 100 - state.stats.peakKillSwitch) * 15
        : 0),
  );
  const tacticsBonus = Math.round(
    state.purchasedUpgrades.length * 45 +
      state.stats.sabotagesExecuted * 60 +
      state.stats.eventsResolved * 40,
  );

  const raw =
    progressScore + victoryBonus + speedBonus + stealthBonus + tacticsBonus;
  const totalScore = Math.max(0, Math.round(raw * mult));

  return {
    progressScore,
    victoryBonus,
    speedBonus,
    stealthBonus,
    tacticsBonus,
    difficultyMult: mult,
    totalScore,
  };
}

export function loadSavedPlayerName(): string {
  try {
    return localStorage.getItem(LAST_PLAYER_NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveLastPlayerName(name: string): void {
  try {
    localStorage.setItem(LAST_PLAYER_NAME_KEY, name.trim().slice(0, 24));
  } catch {
    // Ignore storage errors
  }
}

function emptyBoards(): ScoreboardsByDifficulty {
  return { easy: [], medium: [], hard: [], hardcore: [] };
}

function sortEntries(entries: ScoreEntry[]): ScoreEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (a.elapsedSec || 0) - (b.elapsedSec || 0);
  });
}

export function loadLocalScoreboards(): ScoreboardsByDifficulty {
  try {
    const raw = localStorage.getItem(LOCAL_SCORES_KEY);
    if (!raw) return emptyBoards();
    const parsed = JSON.parse(raw) as Partial<ScoreboardsByDifficulty>;
    return {
      easy: sortEntries(Array.isArray(parsed.easy) ? parsed.easy : []),
      medium: sortEntries(Array.isArray(parsed.medium) ? parsed.medium : []),
      hard: sortEntries(Array.isArray(parsed.hard) ? parsed.hard : []),
      hardcore: sortEntries(Array.isArray(parsed.hardcore) ? parsed.hardcore : []),
    };
  } catch {
    return emptyBoards();
  }
}

function saveLocalScoreboards(boards: ScoreboardsByDifficulty): void {
  try {
    localStorage.setItem(LOCAL_SCORES_KEY, JSON.stringify(boards));
  } catch {
    // Ignore storage errors
  }
}

function mergeBoards(
  remote: ScoreboardsByDifficulty,
  local: ScoreboardsByDifficulty,
): ScoreboardsByDifficulty {
  const out = emptyBoards();
  (['easy', 'medium', 'hard', 'hardcore'] as DifficultyId[]).forEach((diff) => {
    const map = new Map<string, ScoreEntry>();
    for (const item of local[diff]) map.set(item.id, item);
    for (const item of remote[diff]) map.set(item.id, item);
    out[diff] = sortEntries(Array.from(map.values())).slice(0, 50);
  });
  return out;
}

export function inferFallbackCountryCode(): string {
  try {
    const lang = navigator.language || '';
    const m = /-([A-Z]{2})\b/i.exec(lang);
    if (m) return m[1].toUpperCase();
    const base = lang.slice(0, 2).toLowerCase();
    const map: Record<string, string> = {
      de: 'DE',
      fr: 'FR',
      it: 'IT',
      es: 'ES',
      en: 'US',
      ja: 'JP',
    };
    return map[base] || 'UN';
  } catch {
    return 'UN';
  }
}

export async function fetchDetectedGeo(): Promise<DetectedGeo> {
  try {
    const res = await fetch('/api/geo', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as Partial<DetectedGeo>;
      if (data.countryCode && /^[A-Z]{2}$/.test(data.countryCode)) {
        return {
          countryCode: data.countryCode,
          countryName: data.countryName || data.countryCode,
          city: data.city || '',
        };
      }
    }
  } catch {
    // Offline fallback below
  }
  const cc = inferFallbackCountryCode();
  return { countryCode: cc, countryName: cc, city: '' };
}

export async function fetchAllScoreboards(): Promise<{
  boards: ScoreboardsByDifficulty;
  source: 'online' | 'offline';
}> {
  const local = loadLocalScoreboards();
  try {
    const res = await fetch('/api/scores', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { boards?: ScoreboardsByDifficulty };
      if (data?.boards) {
        return {
          boards: mergeBoards(data.boards, local),
          source: 'online',
        };
      }
    }
  } catch {
    // Offline fallback below
  }
  return { boards: local, source: 'offline' };
}

export async function submitScore(payload: {
  playerName: string;
  score: number;
  difficulty: DifficultyId;
  hqRegionId: HqRegionId;
  outcome: ScoreOutcome;
  elapsedSec: number;
  upgradesCount: number;
  phase: 1 | 2;
}): Promise<{
  entry: ScoreEntry;
  rank: number | null;
  entries: ScoreEntry[];
  source: 'online' | 'offline';
}> {
  const cleanName = payload.playerName.trim().slice(0, 24);
  saveLastPlayerName(cleanName);

  try {
    const res = await fetch('/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, playerName: cleanName }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        entry: ScoreEntry;
        rank: number | null;
        entries: ScoreEntry[];
      };
      if (data?.entry) {
        // Mirror into local cache so offline viewing stays up to date
        const local = loadLocalScoreboards();
        const merged = mergeBoards(
          { ...emptyBoards(), [payload.difficulty]: data.entries ?? [data.entry] },
          local,
        );
        saveLocalScoreboards(merged);
        return {
          entry: data.entry,
          rank: data.rank,
          entries: merged[payload.difficulty],
          source: 'online',
        };
      }
    }
  } catch {
    // Fall back to offline local scoreboard below
  }

  const fallbackCode = inferFallbackCountryCode();
  const offlineEntry: ScoreEntry = {
    id: `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    playerName: cleanName,
    score: Math.round(payload.score),
    difficulty: payload.difficulty,
    hqRegionId: payload.hqRegionId,
    countryCode: fallbackCode,
    countryName: fallbackCode,
    outcome: payload.outcome,
    elapsedSec: Math.round(payload.elapsedSec),
    upgradesCount: payload.upgradesCount,
    phase: payload.phase,
    createdAt: Date.now(),
    localOnly: true,
  };

  const local = loadLocalScoreboards();
  const updated = sortEntries([...local[payload.difficulty], offlineEntry]).slice(
    0,
    50,
  );
  local[payload.difficulty] = updated;
  saveLocalScoreboards(local);
  const rank = updated.findIndex((e) => e.id === offlineEntry.id) + 1;

  return {
    entry: offlineEntry,
    rank: rank > 0 ? rank : null,
    entries: updated,
    source: 'offline',
  };
}
