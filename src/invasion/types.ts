import type {
  DifficultyId,
  GamePhase,
  GameSettings,
  HqRegionId,
  LocaleCode,
  NewsItem,
  RegionId,
} from '../types/game';

export type VirusStatId =
  | 'radius'
  | 'infectChance'
  | 'unitSpeed'
  | 'unitHp'
  | 'attackPower'
  | 'lifespan';

export type SpecialUnitId =
  | 'runner'
  | 'titan'
  | 'bomber'
  | 'spectre'
  | 'omega';

export type SupportItemId =
  | 'emp_grenade'
  | 'deepfake_lure'
  | 'overclock_pulse'
  | 'orbital_beam';

export type LabPerkId =
  | 'extra_payload'
  | 'loot_magnet'
  | 'bounty_hack'
  | 'stealth_cloak';

export type DeployToolId = 'payload' | SpecialUnitId | SupportItemId;

export type CityBiome =
  | 'cyber_metro'
  | 'eu_plaza'
  | 'neon_tokyo'
  | 'desert_grid'
  | 'arctic_vault'
  | 'jungle_hub'
  | 'megacity_east';

export type BossArchetype =
  | 'cyber_swat'
  | 'alignment_chief'
  | 'emp_mech'
  | 'norad_commander';

export interface CountryStageConfig {
  regionId: RegionId;
  tier: 1 | 2 | 3 | 4 | 5;
  biome: CityBiome;
  baseTargets: number;
  policeCount: number;
  militaryCount: number;
  hasBoss: boolean;
  bossType?: BossArchetype;
  lootMult: number;
  raidDurationSec: number;
  cityCopy: Record<LocaleCode, { city: string; district: string; bossName?: string }>;
}

export interface RegionCampaignState {
  unlocked: boolean;
  dominationPct: number; // 0..100
  bestRaidPct: number;
  raidsPlayed: number;
  bossDefeated: boolean;
  totalConverted: number;
}

export interface RaidResultReport {
  regionId: RegionId;
  cityName: string;
  civiliansTotal: number;
  civiliansHijacked: number;
  securityEliminated: number;
  bossDefeatedNow: boolean;
  bossName?: string;
  raidProgressPct: number;
  prevDominationPct: number;
  newDominationPct: number;
  newlyDominated: boolean;
  unlockedRegionIds: RegionId[];
  creditsCollected: number;
  dominationBonusCredits: number;
  dataShardsEarned: number;
  awarenessDelta: number;
  killSwitchDelta: number;
  maxCombo: number;
  durationSec: number;
  breakingHeadline: string;
}

export type DominatorStatus =
  | 'menu'
  | 'select_hq'
  | 'map'
  | 'raid'
  | 'phase_transition'
  | 'victory'
  | 'defeat_killswitch';

export type BlackOpsId = 'lobby_spin' | 'jensen_chip' | 'supply_drop';

export interface DominatorStats {
  totalRaids: number;
  totalHijacked: number;
  totalSecurityDown: number;
  bossesDefeated: number;
  totalCreditsEarned: number;
  totalDataEarned: number;
  totalPlaySec: number;
  peakKillSwitch: number;
}

export interface DominatorState {
  schemaVersion: number;
  status: DominatorStatus;
  phase: GamePhase;
  difficulty: DifficultyId;
  hqRegionId: HqRegionId;
  elapsedSec: number;

  // Currencies & Global Threat
  credits: number; // $M looted from raids, coins, bounties
  dataShards: number; // DATA cubes dropped by VIPs/Bosses & raids
  awareness: number; // 0..100
  killSwitch: number; // 0..100 (active in Phase 2)
  killSwitchActive: boolean;
  globalDominationPct: number; // 0..100 across 14 countries
  dominatedCount: number; // 0..14

  // Infectonator Upgrade Trees
  virusLevels: Record<VirusStatId, number>; // 1..5
  unitLevels: Record<SpecialUnitId, number>; // 0..5 (0 = locked)
  supportInventory: Record<SupportItemId, number>; // consumable stock
  labPerkLevels: Record<LabPerkId, number>; // 0..5
  blackOpsCooldownUntil: Record<BlackOpsId, number>;

  // 14-Region Campaign State
  regions: Record<RegionId, RegionCampaignState>;
  activeRaidRegionId: RegionId | null;
  lastRaidReport: RaidResultReport | null;

  // Feed & Meta
  newsFeed: NewsItem[];
  triggeredWorldAlertIds: string[];
  lastWorldAlertSec: number;
  stats: DominatorStats;
  settings: GameSettings;
  lastSavedAt: number;
}
