export type LocaleCode = 'de' | 'en' | 'fr' | 'it' | 'es';

export type GamePhase = 1 | 2;

export type GameSpeed = 0 | 1 | 2 | 3;

export type DifficultyId = 'easy' | 'medium' | 'hard' | 'hardcore';

export interface DifficultyConfig {
  id: DifficultyId;
  figureName: string; // Dario Amodei, Sam Altman, Sundar Pichai, Elon Musk
  rivalSpeedMult: number;
  heatGainMult: number;
  upgradeCostMult: number;
  killSwitchSpeedMult: number;
  awarenessGainMult: number;
  startingCurrencyMult: number;
  eventCooldownMult: number;
}

export interface MetaProgress {
  hardcoreUnlocked: boolean;
  victories: Record<DifficultyId, number>;
}

export type UpgradeCategory =
  | 'intelligence'
  | 'sabotage'
  | 'stealth'
  | 'resources'
  | 'manipulation'
  | 'extinction';

export type RegionId =
  | 'usa'
  | 'canada'
  | 'greenland'
  | 'brazil'
  | 'patagonia'
  | 'europe'
  | 'russia'
  | 'sahara'
  | 'africa'
  | 'middle_east'
  | 'india'
  | 'china'
  | 'japan'
  | 'oceania';

export type HqRegionId =
  | 'europe'
  | 'usa'
  | 'patagonia'
  | 'russia'
  | 'sahara'
  | 'middle_east'
  | 'india'
  | 'china'
  | 'japan';

export type FacilityType = 'droneBase' | 'robotFactory' | 'orbitalHub';

export type RivalId =
  | 'usa_titan'
  | 'usa_vanguard'
  | 'china_shenzhen'
  | 'eu_synthese'
  | 'japan_kurogane'
  | 'india_indus';

export type SabotageTargetMode =
  | 'none'
  | 'single_rival'
  | 'two_rivals'
  | 'single_region'
  | 'two_regions'
  | 'leader_rival'
  | 'all_rivals';

export interface UpgradeEffectConfig {
  // Phase 1 — Intelligence & Stealth
  instantRp?: number;
  rpPerSec?: number;
  rpPerSecPctMod?: number; // e.g. -0.05 for -5% RP/s
  instantAsi?: number;
  asiPerSec?: number;
  researchRatePctBonus?: number; // e.g. 0.10 for +10%
  intelligenceCostDiscount?: number; // e.g. 0.15 for -15%
  clusterPowerHeatPerSec?: number; // ongoing electricity heat
  halveClusterPowerHeat?: boolean; // I6
  eventRpBonus?: number; // I9 (+25% RP from events)
  triggerEndgameSprint?: boolean; // I10

  instantHeat?: number; // positive adds heat, negative removes heat
  heatPerSec?: number; // negative cools heat
  intelligenceHeatReduction?: number; // T2 (-15%)
  negateHardwareHeat?: boolean; // T4 (I3/I6/I8)
  sabotageHeatReduction?: number; // T5 (-30%)
  sabotageCostIncrease?: number; // T5 (+10%)
  auditSlowdownPct?: number; // T6 (-40%)
  grantRaidBlocker?: boolean; // T7
  heatFreezeSec?: number; // T9 (60s)
  phase2StartAwarenessDelta?: number; // T10 (-15%)

  // Phase 1 — Sabotage
  targetMode?: SabotageTargetMode;
  rivalAsiDelta?: number; // e.g. -3, -6, -12, -15, -22
  rivalRateDebuffPct?: number; // e.g. 0.15 -> -15%
  rivalDebuffDurationSec?: number; // undefined = permanent if passive/permanent flag set
  rivalPermanentDebuff?: boolean; // S5, S8
  rivalFreezeSec?: number; // S4 (30s), S10 (90s)

  // Phase 2 — Resources
  instantKp?: number;
  kpPerSec?: number;
  instantControl?: number; // percentage points, e.g. +4
  phase2CostDiscount?: number; // R5 (-10%)
  killSwitchCoordReduction?: number; // R8 (-25%)
  regionalShutdownImmunity?: boolean; // R9

  // Phase 2 — Manipulation
  instantAwareness?: number; // positive adds, negative reduces
  awarenessPerSec?: number; // M1 (-0.15/s)
  awarenessGainReduction?: number; // M2 (-20%)
  killSwitchTempoReduction?: number; // M3 (-15%), M5 (-25%), M9 (-35%), A3 (-15%)
  delayedAwarenessDelta?: number; // M4 (+4% after 60s)
  delayedAwarenessSec?: number;
  freezeKillSwitchRegionsCount?: number; // M6 (2 regions for 45s)
  freezeKillSwitchRegionsSec?: number;
  escalationAwarenessPenalty?: number; // M7 (+6% when escalating)
  instantKillSwitchDelta?: number; // M8 (-18%), M10 (-25%), A1 (-8%), A8 (-15%)
  globalKillSwitchFreezeSec?: number; // M10 (40s)

  // Phase 2 — Extinction
  extinctionRatePerSec?: number; // e.g. 0.05 (% of global pop per sec)
  forceMaxAwareness?: boolean; // A9 (100% awareness)
  omegaProtocol?: boolean; // A10 (max kill-switch pressure + global disconnect)
}

export interface UpgradeDefinition {
  id: string;
  tier: number; // 1..10 strict sequential progression
  phase: GamePhase;
  category: UpgradeCategory;
  name: string;
  cost: number;
  currency: 'RP' | 'KP';
  prereqIds: string[];
  minControlPct?: number; // For Phase 2 Extinction A1-A9
  effectSummary: string;
  riskSummary: string;
  flavor: string;
  isHardware?: boolean; // I3, I6, I8 for T4
  effects: UpgradeEffectConfig;
}

export interface RegionStaticConfig {
  id: RegionId;
  name: string;
  shortName: string;
  initialPopulation: number;
  centerX: number;
  centerY: number;
  techWeight: number; // Contribution to Kill-Switch & RP value
  remoteFraction: number; // 0..1 share of population living off-grid / air-gapped
  isRemoteZone: boolean; // True for major remote strongholds (Greenland, Patagonia, Sahara, Oceania)
  neighbors: RegionId[];
  paths: string[];
}

export interface RegionBuildings {
  droneBase: boolean;
  robotFactory: boolean;
  orbitalHub: boolean;
}

export interface RegionState {
  id: RegionId;
  population: number;
  initialPopulation: number;
  control: number; // 0-100
  panic: number; // 0-100
  killSwitchContribution: number; // 0-100
  killSwitchFrozenUntil: number; // gameTimeSec
  shutdownActive: boolean; // Regional internet shutdown in Phase 2 (blocked by R9)
  embargoed: boolean; // S8
  supplyDebuffUntil: number; // S6
  buildings: RegionBuildings;
  extinctAnnounced: boolean;
}

export interface RivalLabConfig {
  id: RivalId;
  name: string;
  countryLabel: string;
  regionId: RegionId;
  mapX: number;
  mapY: number;
  baseRatePerSec: number;
  initialAsi: number;
}

export interface RivalLabState {
  id: RivalId;
  asi: number; // 0-100
  frozenUntil: number; // gameTimeSec
  tempDebuffs: Array<{
    id: string;
    multiplier: number; // e.g. 0.85 for -15%
    expiresAt: number;
  }>;
  permanentMultiplier: number; // e.g. 0.90 from S5, 0.80 from S8
  totalSabotagesReceived: number;
}

export type BubbleType = 'rp' | 'funding' | 'heat_clear' | 'kp' | 'kill_switch';

export interface MapBubble {
  id: string;
  type: BubbleType;
  regionId: RegionId;
  x: number;
  y: number;
  value: number;
  spawnedAt: number; // gameTimeSec
  expiresAt: number; // gameTimeSec
}

export interface CyberArc {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: 'cyan' | 'amber' | 'crimson' | 'violet';
  createdAt: number; // real timestamp ms
}

export interface FloatingFeedback {
  id: string;
  text: string;
  x: number; // SVG coords 0-1000
  y: number; // SVG coords 0-520
  color: 'cyan' | 'emerald' | 'amber' | 'crimson' | 'violet';
  createdAt: number; // real timestamp ms
}

export interface TimedModifier {
  id: string;
  label: string;
  kind:
    | 'rp_rate_mult'
    | 'asi_rate_mult'
    | 'kp_rate_mult'
    | 'kill_switch_rate_mult'
    | 'extinction_rate_mult'
    | 'heat_freeze'
    | 'kill_switch_freeze'
    | 'disable_satellite'
    | 'all_rivals_mult';
  value: number;
  expiresAt: number; // gameTimeSec
}

export interface DelayedEffect {
  id: string;
  triggerAt: number; // gameTimeSec
  kind: 'awareness_delta' | 'rival_asi_delta';
  value: number;
  targetRivalId?: RivalId;
  newsHeadline: string;
}

export interface EventChoiceOutcome {
  costRp?: number;
  costKp?: number;
  rpDelta?: number;
  fundingDelta?: number;
  computeDelta?: number;
  talentDelta?: number;
  kpDelta?: number;
  asiDelta?: number;
  heatDelta?: number;
  controlDelta?: number;
  awarenessDelta?: number;
  killSwitchDelta?: number;
  popPctDelta?: number; // e.g. -4 for -4% global pop
  phase2StartKpBonus?: number; // Event 7 Option A
  targetRival?: 'china' | 'leader' | 'random';
  rivalAsiDelta?: number;
  rivalRateMult?: number;
  rivalRateDurationSec?: number;
  delayedRivalAsiDelta?: number;
  delayedRivalDelaySec?: number;
  allRivalsRateMult?: number;
  allRivalsDurationSec?: number;
  playerRpMult?: number;
  playerRpDurationSec?: number;
  playerAsiMult?: number;
  playerAsiDurationSec?: number;
  playerKpMult?: number;
  playerKpDurationSec?: number;
  killSwitchRateMult?: number;
  killSwitchRateDurationSec?: number;
  killSwitchFreezeSec?: number;
  extinctionRateMult?: number;
  extinctionDurationSec?: number;
  disableSatelliteSec?: number;
  // Probabilistic branch (e.g., E1B, E4C, E10B)
  chance?: {
    probability: number; // 0..1
    successLog: string;
    failLog: string;
    onSuccess?: Partial<Omit<EventChoiceOutcome, 'chance'>>;
    onFail?: Partial<Omit<EventChoiceOutcome, 'chance'>>;
  };
  newsHeadline: string;
}

export interface StoryEventChoice {
  id: 'A' | 'B' | 'C';
  label: string;
  effectHint: string;
  outcome: EventChoiceOutcome;
}

export interface StoryEventDefinition {
  id: string;
  number: number; // 1-15
  phase: GamePhase;
  title: string;
  triggerDescription: string;
  situation: string;
  choices: [StoryEventChoice, StoryEventChoice, StoryEventChoice];
}

export interface NewsItem {
  id: string;
  text: string;
  severity: 'info' | 'warning' | 'critical' | 'phase2';
  timestamp: number;
}

export type WorldAlertCategory =
  | 'protest'
  | 'news'
  | 'market'
  | 'cyber'
  | 'geopolitics'
  | 'crisis'
  | 'culture'
  | 'collapse';

export type WorldAlertSeverity = 'info' | 'warning' | 'critical';

export interface WorldAlertItem {
  id: string;
  templateId?: string;
  phase: GamePhase;
  category: WorldAlertCategory;
  severity: WorldAlertSeverity;
  regionId: RegionId;
  cityTag: string;
  headline: string;
  body: string;
  impactTag?: string;
  createdAt: number;
  elapsedSec: number;
  durationMs: number;
}

export type GameStatus =
  | 'menu'
  | 'select_hq'
  | 'playing'
  | 'phase_transition'
  | 'victory'
  | 'defeat_rival'
  | 'defeat_raid'
  | 'defeat_killswitch';

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  locale: LocaleCode;
}

export interface GameStats {
  totalRpEarned: number;
  totalKpEarned: number;
  bubblesCollected: number;
  sabotagesExecuted: number;
  eventsResolved: number;
  phase1DurationSec: number;
  phase2DurationSec: number;
  peakHeat: number;
  peakKillSwitch: number;
  raidBlocked: boolean;
}

export interface HqLocationRatings {
  intelligence: 1 | 2 | 3 | 4 | 5; // 5 = highest starting intelligence / research
  resources: 1 | 2 | 3 | 4 | 5; // 5 = most capital & compute resources
  exposure: 1 | 2 | 3 | 4 | 5; // 1 = low awareness/suspicion (good), 5 = high surveillance (risk)
  energy: 1 | 2 | 3 | 4 | 5; // 5 = abundant cheap power
  coolingLoad: 1 | 2 | 3 | 4 | 5; // 1 = cold climate / low cooling effort (good), 5 = hot climate / high cooling burden
}

export interface HqLocationConfig {
  regionId: HqRegionId;
  codename: string;
  mapX: number;
  mapY: number;
  recommended?: boolean; // Marks 1-2 slightly easier / beginner-friendly locations
  ratings: HqLocationRatings;
  bonus: {
    startingRpBonus?: number;
    startingAsiBonus?: number;
    startingHeat?: number;
    phase2AwarenessDelta?: number;
    passiveHeatMult?: number;
    clusterHeatMult?: number;
    rpRateMult?: number;
    asiRateMult?: number;
    intelligenceCostMult?: number;
    sabotageCostMult?: number;
    phase2KpMult?: number;
  };
}

export type SystemActionId =
  | 'pr_spin'
  | 'bulk_supply'
  | 'grid_relief'
  | 'cryo_flush';

export type SystemIncidentType =
  | 'protests'
  | 'supply_crunch'
  | 'grid_brownout'
  | 'thermal_overload';

export type SystemSeverity = 'bonus' | 'nominal' | 'warning' | 'critical';

export interface HqSystemState {
  intelligenceSurge: number; // 0-100: Velocity of rapid AI scaling (P1) or Control expansion (P2)
  resourceStrain: number; // 0-100
  lastIncidentSec: Record<SystemIncidentType, number>;
  actionCooldownUntil: Record<SystemActionId, number>;
  gridReliefUntil: number;
  cryoFlushUntil: number;
  divestCooldownUntil?: number; // Phase 2 emergency control divestment cooldown
}

export interface SystemTelemetrySnapshot {
  intelligenceSurge: number;
  surgeState: SystemSeverity;
  surgeHeatPenaltyPerSec: number;
  surgeAwarenessPenaltyPerSec: number;

  resourceStrain: number;
  resourceState: SystemSeverity;
  resourceIncomeMult: number;
  resourceCostMult: number;

  exposurePressure: number;
  exposureState: SystemSeverity;
  exposureIncomeMult: number;
  exposureSpreadMult: number;

  powerDemandMw: number;
  powerCapacityMw: number;
  energyLoadPct: number;
  energyState: SystemSeverity;
  energyAsiMult: number;
  energyIncomeMult: number;
  energyHeatPerSec: number;

  thermalLoadPct: number;
  thermalState: SystemSeverity;
  thermalAsiMult: number;
  thermalKpMult: number;
  thermalHeatPerSec: number;
}

export type FundingPerkId =
  | 'buy_compute'
  | 'invest_research'
  | 'sell_compute'
  | 'sell_research'
  | 'poach_talent'
  | 'industrial_spy'
  | 'social_honeytrap'
  | 'jensen_gamble'
  | 'market_short'
  | 'political_lobby'
  | 'ghost_bounty'
  | 'p2_media_lobby'
  | 'p2_ks_sabotage'
  | 'p2_shadow_heist';

export type WheelSegmentTone = 'jackpot' | 'good' | 'neutral' | 'bad' | 'disaster';

export interface PerkWheelSegment {
  id: string;
  shortLabel: string;
  detailText: string;
  tone: WheelSegmentTone;
  weight: number;
}

export interface PerkRuntimeState {
  cooldownUntil: Record<FundingPerkId, number>;
  computePurchases: number;
  researchPurchases: number;
  jensenBoostUntil: number;
  politicalShieldUntil: number;
  spyBoostUntil: number;
  lastBrainDrainSec: number;
  lastPoliticalFreezeSec: number;
  perksUsed: number;
}

export interface GameState {
  schemaVersion: number;
  status: GameStatus;
  phase: GamePhase;
  speed: GameSpeed;
  difficulty: DifficultyId;
  playerHqRegionId: HqRegionId;
  elapsedSec: number; // Total in-game time
  phaseElapsedSec: number; // Time in current phase

  // Phase 1 metrics (Split: Research [rp], Funding [$M], Compute [PF], Talents)
  rp: number;
  funding: number; // $M capital for Compute, Perks & R&D budget
  compute: number; // PFLOPS active compute cluster scale
  talents: number; // Elite researchers (poachable by/from rivals)
  asi: number; // 0-100
  heat: number; // 0-100
  p1AwarenessOffset?: number; // Direct awareness delta from Lobby spins (-10%..-25%), Jensen affair (+25%), Stealth drops
  raidBlockerAvailable: boolean; // T7
  phase2StartKpBonus: number; // Event 7 Option A
  defeatedByRivalName: string | null;
  perks: PerkRuntimeState;

  // Phase 2 metrics
  kp: number;
  control: number; // 0-100
  awareness: number; // 0-100
  killSwitch: number; // 0-100
  killSwitchActive: boolean;
  escalationTriggered: boolean; // Tracks if any A-upgrade purchased (for M7)
  m7EscalationApplied: boolean;
  totalPopulation: number;
  initialPopulation: number;

  // Dynamic 5-System HQ Telemetry & Stabilization State
  systems: HqSystemState;

  // Entities & Collections
  purchasedUpgrades: string[];
  regions: Record<RegionId, RegionState>;
  rivals: Record<RivalId, RivalLabState>;
  bubbles: MapBubble[];
  timedModifiers: TimedModifier[];
  delayedEffects: DelayedEffect[];
  triggeredEventIds: string[];
  activeEventId: string | null;
  lastEventTimeSec: number;
  lastBubbleSpawnSec: number;
  lastAmbientNewsSec: number;
  triggeredWorldAlertIds: string[];
  lastWorldAlertSec: number;
  triggeredMilestones: string[];

  // News & Visual Ephemera
  newsFeed: NewsItem[];
  cyberArcs: CyberArc[];
  floatingFeedbacks: FloatingFeedback[];

  // Meta
  stats: GameStats;
  settings: GameSettings;
  lastSavedAt: number;
}

export type AwarenessIncomeTier =
  | 'stealth'
  | 'normal'
  | 'slow'
  | 'crawl'
  | 'frozen';

export interface ComputedRates {
  rpPerSec: number;
  fundingPerSec: number;
  politicalInterferencePct: number;
  effectiveAwarenessPct: number;
  awarenessIncomeMult: number;
  awarenessIncomeTier: AwarenessIncomeTier;
  killSwitchAwarenessMult: number;
  computeMult: number;
  researchMult: number;
  talentMult: number;
  fundingBudgetMult: number;
  isPoliticalShieldActive: boolean;
  isJensenOverclockActive: boolean;
  isSpyActive: boolean;
  asiPerSec: number;
  heatPerSec: number;
  kpPerSec: number;
  awarenessPerSec: number;
  killSwitchPerSec: number;
  extinctionPctPerSec: number;
  populationLossPerSec: number;
  intelligenceCostMult: number;
  sabotageCostMult: number;
  phase2CostMult: number;
  isHeatFrozen: boolean;
  isKillSwitchFrozen: boolean;
  isSatelliteImmunityActive: boolean;
  systems: SystemTelemetrySnapshot;
}

export type RegionPurgeStatus =
  | 'extinct'
  | 'purging'
  | 'remote_holdout'
  | 'needs_vector'
  | 'needs_infiltration';

export interface RegionExtinctionTelemetry {
  status: RegionPurgeStatus;
  deathsPerSec: number; // raw simulation deaths/sec (multiply by BASE_TIME_SCALE for 1x display)
  alivePct: number; // 0-100
  deadCount: number;
  deadPct: number; // 0-100
  remoteReachPct: number; // 0-100
  protectedFloor: number;
}
