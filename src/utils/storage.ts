import { BALANCE } from '../config/balance';
import {
  detectInitialLocale,
  getTranslations,
  isLocaleCode,
} from '../i18n';
import type { DifficultyId, GameState, LocaleCode, MetaProgress } from '../types/game';

const MUSIC_PREF_KEY = 'singularity_protocol_music_v1';
const TUTORIAL_SKIPPED_KEY = 'singularity_protocol_tutorial_skipped_v1';

export function loadTutorialSkipped(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_SKIPPED_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveTutorialSkipped(skipped: boolean): void {
  try {
    if (skipped) {
      localStorage.setItem(TUTORIAL_SKIPPED_KEY, '1');
    } else {
      localStorage.removeItem(TUTORIAL_SKIPPED_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadMusicPreference(): boolean {
  try {
    const raw = localStorage.getItem(MUSIC_PREF_KEY);
    if (raw === '0' || raw === 'false') return false;
    if (raw === '1' || raw === 'true') return true;
    return true;
  } catch {
    return true;
  }
}

export function saveMusicPreference(enabled: boolean): void {
  try {
    localStorage.setItem(MUSIC_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

interface PersistedEnvelope {
  schemaVersion: number;
  savedAt: number;
  state: GameState;
}

export function saveGameState(state: GameState): boolean {
  try {
    const payload: PersistedEnvelope = {
      schemaVersion: BALANCE.SAVE_SCHEMA_VERSION,
      savedAt: Date.now(),
      state: {
        ...state,
        // Visuelle Ephemera beim Speichern schlank halten
        cyberArcs: [],
        floatingFeedbacks: [],
        lastSavedAt: Date.now(),
      },
    };
    localStorage.setItem(BALANCE.STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(BALANCE.STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedEnvelope>;
    if (
      !parsed ||
      typeof parsed.schemaVersion !== 'number' ||
      parsed.schemaVersion !== BALANCE.SAVE_SCHEMA_VERSION ||
      !parsed.state
    ) {
      return null;
    }

    const loaded = parsed.state;
    if (
      !loaded.regions ||
      !loaded.rivals ||
      !Array.isArray(loaded.purchasedUpgrades) ||
      !loaded.regions.greenland
    ) {
      return null;
    }

    const locale: LocaleCode = isLocaleCode(loaded.settings?.locale)
      ? loaded.settings.locale
      : detectInitialLocale();

    const defaultSystems = {
      intelligenceSurge: 0,
      resourceStrain: 20,
      lastIncidentSec: {
        protests: -999,
        supply_crunch: -999,
        grid_brownout: -999,
        thermal_overload: -999,
      },
      actionCooldownUntil: {
        pr_spin: 0,
        bulk_supply: 0,
        grid_relief: 0,
        cryo_flush: 0,
      },
      gridReliefUntil: 0,
      cryoFlushUntil: 0,
    };

    const defaultPerks = {
      cooldownUntil: {
        buy_compute: 0,
        invest_research: 0,
        sell_compute: 0,
        sell_research: 0,
        poach_talent: 0,
        industrial_spy: 0,
        social_honeytrap: 0,
        jensen_gamble: 0,
        market_short: 0,
        political_lobby: 0,
        ghost_bounty: 0,
        p2_media_lobby: 0,
        p2_ks_sabotage: 0,
        p2_shadow_heist: 0,
      },
      computePurchases: 0,
      researchPurchases: 0,
      jensenBoostUntil: 0,
      politicalShieldUntil: 0,
      spyBoostUntil: 0,
      lastBrainDrainSec: -999,
      lastPoliticalFreezeSec: -999,
      perksUsed: 0,
    };

    return {
      ...loaded,
      difficulty: loaded.difficulty ?? 'medium',
      playerHqRegionId: loaded.playerHqRegionId ?? 'europe',
      funding: typeof loaded.funding === 'number' ? loaded.funding : BALANCE.PHASE1.BASE_FUNDING,
      compute: typeof loaded.compute === 'number' ? loaded.compute : BALANCE.PHASE1.BASE_COMPUTE,
      talents: typeof loaded.talents === 'number' ? loaded.talents : 10,
      perks: {
        ...defaultPerks,
        ...(loaded.perks ?? {}),
        cooldownUntil: {
          ...defaultPerks.cooldownUntil,
          ...(loaded.perks?.cooldownUntil ?? {}),
        },
      },
      systems: {
        ...defaultSystems,
        ...(loaded.systems ?? {}),
        lastIncidentSec: {
          ...defaultSystems.lastIncidentSec,
          ...(loaded.systems?.lastIncidentSec ?? {}),
        },
        actionCooldownUntil: {
          ...defaultSystems.actionCooldownUntil,
          ...(loaded.systems?.actionCooldownUntil ?? {}),
        },
      },
      settings: {
        soundEnabled: loaded.settings?.soundEnabled ?? true,
        musicEnabled: loaded.settings?.musicEnabled ?? loadMusicPreference(),
        hapticsEnabled: loaded.settings?.hapticsEnabled ?? true,
        locale,
      },
      triggeredWorldAlertIds: Array.isArray(loaded.triggeredWorldAlertIds)
        ? loaded.triggeredWorldAlertIds
        : [],
      lastWorldAlertSec:
        typeof loaded.lastWorldAlertSec === 'number'
          ? loaded.lastWorldAlertSec
          : 0,
      triggeredMilestones: Array.isArray(loaded.triggeredMilestones)
        ? loaded.triggeredMilestones
        : [],
      cyberArcs: [],
      floatingFeedbacks: [],
    };
  } catch {
    return null;
  }
}

export function hasSavedGame(): boolean {
  const state = loadGameState();
  return (
    state !== null &&
    (state.status === 'playing' || state.status === 'phase_transition')
  );
}

export function clearSavedGame(): void {
  try {
    localStorage.removeItem(BALANCE.STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

const DEFAULT_META: MetaProgress = {
  hardcoreUnlocked: false,
  victories: {
    easy: 0,
    medium: 0,
    hard: 0,
    hardcore: 0,
  },
};

export function loadMetaProgress(): MetaProgress {
  try {
    const raw = localStorage.getItem(BALANCE.META_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_META, victories: { ...DEFAULT_META.victories } };
    const parsed = JSON.parse(raw) as Partial<MetaProgress>;
    return {
      hardcoreUnlocked: Boolean(parsed.hardcoreUnlocked),
      victories: {
        easy: Number(parsed.victories?.easy ?? 0),
        medium: Number(parsed.victories?.medium ?? 0),
        hard: Number(parsed.victories?.hard ?? 0),
        hardcore: Number(parsed.victories?.hardcore ?? 0),
      },
    };
  } catch {
    return { ...DEFAULT_META, victories: { ...DEFAULT_META.victories } };
  }
}

export function recordVictoryProgress(difficulty: DifficultyId): {
  meta: MetaProgress;
  justUnlockedHardcore: boolean;
} {
  const prev = loadMetaProgress();
  const justUnlockedHardcore =
    !prev.hardcoreUnlocked && (difficulty === 'hard' || difficulty === 'hardcore');

  const next: MetaProgress = {
    hardcoreUnlocked: prev.hardcoreUnlocked || justUnlockedHardcore,
    victories: {
      ...prev.victories,
      [difficulty]: (prev.victories[difficulty] ?? 0) + 1,
    },
  };

  try {
    localStorage.setItem(BALANCE.META_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }

  return { meta: next, justUnlockedHardcore };
}

export function formatDecimal(
  val: number,
  digits = 1,
  locale: LocaleCode = 'en',
): string {
  const formatted = val.toFixed(digits);
  return locale === 'en' ? formatted : formatted.replace('.', ',');
}

export function formatInteger(val: number, locale: LocaleCode = 'en'): string {
  const t = getTranslations(locale);
  return Math.floor(val).toLocaleString(t.meta.intlLocale);
}

export function formatPopulation(
  pop: number,
  locale: LocaleCode = 'en',
): string {
  const t = getTranslations(locale);
  const clamped = Math.max(0, Math.round(pop));
  if (clamped >= 1_000_000_000) {
    const num = formatDecimal(clamped / 1_000_000_000, 2, locale);
    return locale === 'en' ? `${num}${t.units.billionShort}` : `${num} ${t.units.billionShort}`;
  }
  if (clamped >= 1_000_000) {
    const num = formatDecimal(clamped / 1_000_000, 1, locale);
    return locale === 'en' ? `${num}${t.units.millionShort}` : `${num} ${t.units.millionShort}`;
  }
  if (clamped >= 1_000) {
    const num = formatDecimal(clamped / 1_000, 1, locale);
    return locale === 'en' ? `${num}${t.units.thousandShort}` : `${num} ${t.units.thousandShort}`;
  }
  return clamped.toLocaleString(t.meta.intlLocale);
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
