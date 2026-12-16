import { BALANCE } from '../config/balance';
import {
  DIFFICULTY_MAP,
  EVENT_MAP,
  HQ_LOCATION_MAP,
  REGION_MAP,
  REGIONS,
  RIVAL_LABS,
  RIVAL_MAP,
  STORY_EVENTS,
  UPGRADE_MAP,
} from '../config/gameData';
import {
  buildAwarenessMilestoneCopy,
  buildCountryCollapsedCopy,
  buildIncidentAlertCopy,
  buildKillSwitchMilestoneCopy,
  buildRivalMilestoneCopy,
  formatAlertImpactTag,
  WORLD_ALERT_TEMPLATES,
} from '../config/worldAlerts';
import { detectInitialLocale, getTranslations, interpolate } from '../i18n';
import type {
  AwarenessIncomeTier,
  BubbleType,
  ComputedRates,
  CyberArc,
  DelayedEffect,
  DifficultyId,
  EventChoiceOutcome,
  FacilityType,
  FloatingFeedback,
  FundingPerkId,
  GameSettings,
  GameState,
  HqRegionId,
  HqSystemState,
  MapBubble,
  NewsItem,
  PerkRuntimeState,
  PerkWheelSegment,
  RegionExtinctionTelemetry,
  RegionId,
  RegionPurgeStatus,
  RegionState,
  RivalId,
  RivalLabState,
  SystemActionId,
  SystemIncidentType,
  SystemSeverity,
  SystemTelemetrySnapshot,
  TimedModifier,
  UpgradeDefinition,
  WheelSegmentTone,
  WorldAlertItem,
} from '../types/game';
import type { SoundCue } from '../utils/soundEngine';
import { formatDecimal } from '../utils/storage';

let uidCounter = 1;
function nextId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidCounter}`;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Zentrale Awareness-Einkommenskurve für beide Phasen:
 * - <=15%: Stealth-Bonus (+20% Funding in P1, +25% KP in P2)
 * - 25%:   100% normal
 * - 50%:   40% (langsam, -60%)
 * - 75%:   12% (sehr langsam, -88%)
 * - >=99%: 0% (kompletter Mittel-Stopp -> Liquidation nötig!)
 */
export function computeAwarenessIncomeProfile(
  awarenessPct: number,
  phase: 1 | 2,
): { mult: number; tier: AwarenessIncomeTier } {
  const a = clamp(awarenessPct, 0, 100);
  const stealthBonus = phase === 1 ? 1.2 : 1.25;
  if (a <= 15) {
    return { mult: stealthBonus, tier: 'stealth' };
  }
  if (a < 25) {
    const t = (a - 15) / 10;
    return { mult: stealthBonus - t * (stealthBonus - 1), tier: 'normal' };
  }
  if (a < 50) {
    const t = (a - 25) / 25;
    return { mult: 1 - t * 0.6, tier: 'normal' };
  }
  if (a < 75) {
    const t = (a - 50) / 25;
    return { mult: 0.4 - t * 0.28, tier: 'slow' };
  }
  if (a < 99) {
    const t = (a - 75) / 24;
    return { mult: Math.max(0, 0.12 * (1 - t)), tier: 'crawl' };
  }
  return { mult: 0, tier: 'frozen' };
}

/**
 * Exponentielle Kill-Switch-Beschleunigung durch Awareness (Phase 2):
 * Niedrige Awareness (<20%) hält Kill-Switch langsam (0.22x-0.37x),
 * hohe Awareness treibt ihn massiv hoch (50% -> 1.37x, 75% -> 3.02x, 100% -> 5.50x).
 */
export function computeKillSwitchAwarenessMult(awarenessPct: number): number {
  const a = clamp(awarenessPct, 0, 100) / 100;
  return 0.22 + Math.pow(a, 2.2) * 5.28;
}

/**
 * Bestraft schnelles Spammen von Intelligenz (P1) oder Kontrolle (P2):
 * Ab 30% Surge steigen sofortige Heat-/Awareness-Kosten um bis zu 2.4x.
 */
function getSurgePenaltyMult(surge: number): number {
  if (surge < 30) return 1;
  return 1 + ((clamp(surge, 30, 100) - 30) / 70) * 1.4;
}

function pushNews(
  feed: NewsItem[],
  text: string,
  severity: NewsItem['severity'] = 'info',
): NewsItem[] {
  const item: NewsItem = {
    id: nextId('news'),
    text,
    severity,
    timestamp: Date.now(),
  };
  return [item, ...feed].slice(0, BALANCE.MAX_NEWS_ITEMS);
}

function addFeedback(
  list: FloatingFeedback[],
  text: string,
  x: number,
  y: number,
  color: FloatingFeedback['color'],
): FloatingFeedback[] {
  return [
    ...list,
    { id: nextId('fb'), text, x, y, color, createdAt: Date.now() },
  ].slice(-12);
}

function addArc(
  list: CyberArc[],
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: CyberArc['color'],
): CyberArc[] {
  return [
    ...list,
    { id: nextId('arc'), fromX, fromY, toX, toY, color, createdAt: Date.now() },
  ].slice(-16);
}

export function getPlayerHqCoords(state: GameState): { x: number; y: number } {
  const hq = HQ_LOCATION_MAP[state.playerHqRegionId];
  if (hq) return { x: hq.mapX, y: hq.mapY };
  return { x: BALANCE.PLAYER_HUB.x, y: BALANCE.PLAYER_HUB.y };
}

export function computeGlobalControl(
  regions: Record<RegionId, RegionState>,
): number {
  let weighted = 0;
  let totalWeight = 0;
  for (const cfg of REGIONS) {
    weighted += regions[cfg.id].control * cfg.techWeight;
    totalWeight += cfg.techWeight;
  }
  return totalWeight > 0 ? clamp(weighted / totalWeight, 0, 100) : 0;
}

/**
 * Berechnet die physische Reichweite (0..1) der Superintelligenz in abgelegene/offline
 * Gebiete eines Landes — durch lokale/benachbarte Drohnen-Basen, Roboter-Fabriken,
 * globale Orbital-Relais sowie physische Auslöschungs-Upgrades (A5–A10).
 */
export function getRegionRemoteReach(
  state: GameState,
  regionId: RegionId,
): number {
  const cfg = REGION_MAP[regionId];
  const reg = state.regions[regionId];
  if (!cfg || !reg) return 0;

  const owned = new Set(state.purchasedUpgrades);
  let reach = 0;

  // Lokale Anlagen
  if (reg.buildings.droneBase) {
    reach += BALANCE.PHASE2.FACILITIES.droneBase.localReach;
  }
  if (reg.buildings.robotFactory) {
    reach += BALANCE.PHASE2.FACILITIES.robotFactory.localReach;
  }

  // Benachbarte Drohnen-Basen & Roboter-Fabriken projizieren physische Reichweite
  for (const nId of cfg.neighbors) {
    const nReg = state.regions[nId];
    if (!nReg) continue;
    if (nReg.buildings.robotFactory) {
      reach += BALANCE.PHASE2.FACILITIES.robotFactory.neighborReach;
    } else if (nReg.buildings.droneBase) {
      reach += BALANCE.PHASE2.FACILITIES.droneBase.neighborReach;
    }
  }

  // Globale Orbital-Relais durchdringen weltweit selbst isolierte Inseln & Bunker
  let orbitalCount = 0;
  for (const r of REGIONS) {
    if (state.regions[r.id].buildings.orbitalHub) {
      orbitalCount += 1;
    }
  }
  reach += orbitalCount * BALANCE.PHASE2.FACILITIES.orbitalHub.globalReach;

  // Hohe Auslöschungs-Technologien erweitern zusätzlich die physische/biosphärische Reichweite
  if (owned.has('A5')) reach += 0.25;
  if (owned.has('A6')) reach += 0.35;
  if (owned.has('A7')) reach += 0.45;
  if (owned.has('A9') || owned.has('A10')) reach += 1.0;

  return clamp(reach, 0, 1);
}

/**
 * Geschützte Offline-/Remote-Restbevölkerung eines Landes, die ohne physischen Zugriff
 * (Drohnen, Roboter-Fabriken, Orbital-Relais oder späte Eskalation) nicht digital auslöschbar ist.
 */
export function getRegionProtectedPopFloor(
  state: GameState,
  regionId: RegionId,
): number {
  const cfg = REGION_MAP[regionId];
  if (!cfg || cfg.remoteFraction <= 0) return 0;
  const reach = getRegionRemoteReach(state, regionId);
  return Math.round(cfg.initialPopulation * cfg.remoteFraction * (1 - reach));
}

export function isRegionRemoteHoldout(
  state: GameState,
  regionId: RegionId,
): boolean {
  const reg = state.regions[regionId];
  if (!reg || reg.population <= 0) return false;
  const floor = getRegionProtectedPopFloor(state, regionId);
  if (floor <= 0) return false;
  return reg.population <= floor * 1.08 + 25_000;
}

export function getBaseExtinctionPctPerSec(state: GameState): number {
  const owned = new Set(state.purchasedUpgrades);
  let rawExtPct = 0;
  for (const id of owned) {
    const upg = UPGRADE_MAP[id];
    if (upg?.effects.extinctionRatePerSec) {
      rawExtPct += upg.effects.extinctionRatePerSec;
    }
  }
  const now = state.elapsedSec;
  let extTimedMult = 1;
  for (const mod of state.timedModifiers) {
    if (mod.expiresAt > now && mod.kind === 'extinction_rate_mult') {
      extTimedMult *= mod.value;
    }
  }
  return rawExtPct * BALANCE.PHASE2.EXTINCTION_SPEED_MULT * extTimedMult;
}

export function getRegionExtinctionTelemetry(
  state: GameState,
  regionId: RegionId,
): RegionExtinctionTelemetry {
  const cfg = REGION_MAP[regionId];
  const reg = state.regions[regionId];
  const initialPop = reg?.initialPopulation ?? cfg.initialPopulation;
  const pop = reg?.population ?? initialPop;
  const deadCount = Math.max(0, initialPop - pop);
  const alivePct = initialPop > 0 ? (pop / initialPop) * 100 : 0;
  const deadPct = 100 - alivePct;
  const reach = getRegionRemoteReach(state, regionId);
  const remoteReachPct = Math.round(reach * 100);
  const protectedFloor = getRegionProtectedPopFloor(state, regionId);

  if (pop <= 0) {
    return {
      status: 'extinct',
      deathsPerSec: 0,
      alivePct: 0,
      deadCount: initialPop,
      deadPct: 100,
      remoteReachPct,
      protectedFloor: 0,
    };
  }

  const baseExtPct = getBaseExtinctionPctPerSec(state);
  const canPurge =
    (reg?.control ?? 0) >= BALANCE.PHASE2.MIN_CONTROL_FOR_PURGE || reach >= 0.25;

  let status: RegionPurgeStatus = 'needs_infiltration';
  let deathsPerSec = 0;

  if (!canPurge) {
    status = 'needs_infiltration';
  } else if (baseExtPct <= 0) {
    status = 'needs_vector';
  } else if (pop <= protectedFloor * 1.02 + 12_000 && protectedFloor > 0) {
    status = 'remote_holdout';
  } else {
    status = 'purging';
    const hasFactoryNearby =
      reg.buildings.robotFactory ||
      cfg.neighbors.some((n) => state.regions[n].buildings.robotFactory);
    const factoryBoost = hasFactoryNearby
      ? BALANCE.PHASE2.FACILITIES.robotFactory.extinctionBoostMult
      : 1;
    const localIntensity = 0.45 + 0.75 * ((reg.control ?? 0) / 100);
    deathsPerSec =
      (baseExtPct / 100) * initialPop * localIntensity * factoryBoost;
  }

  return {
    status,
    deathsPerSec,
    alivePct,
    deadCount,
    deadPct,
    remoteReachPct,
    protectedFloor,
  };
}

export function getFallenCountriesCount(state: GameState): number {
  let fallen = 0;
  for (const cfg of REGIONS) {
    if ((state.regions[cfg.id]?.population ?? 1) <= 0) {
      fallen += 1;
    }
  }
  return fallen;
}

export function createInitialGameState(
  settings: GameSettings = {
    soundEnabled: true,
    musicEnabled: true,
    hapticsEnabled: true,
    locale: detectInitialLocale(),
  },
  initialStatus: GameState['status'] = 'menu',
  playerHqRegionId: HqRegionId = 'europe',
  difficulty: DifficultyId = 'medium',
): GameState {
  const t = getTranslations(settings.locale);
  const hq = HQ_LOCATION_MAP[playerHqRegionId] ?? HQ_LOCATION_MAP.europe;
  const diff = DIFFICULTY_MAP[difficulty] ?? DIFFICULTY_MAP.medium;
  const startingRp = Math.max(
    10,
    Math.round(
      (BALANCE.PHASE1.STARTING_RP + (hq.bonus.startingRpBonus ?? 0)) *
        diff.startingCurrencyMult,
    ),
  );
  const startingAsi = hq.bonus.startingAsiBonus ?? 0;
  const startingHeat = hq.bonus.startingHeat ?? 0;
  const startingFunding = Math.max(
    25,
    Math.round(
      (BALANCE.PHASE1.BASE_FUNDING + (hq.ratings.resources - 2) * 14) *
        diff.startingCurrencyMult,
    ),
  );
  const startingCompute =
    BALANCE.PHASE1.BASE_COMPUTE +
    (hq.ratings.resources - 1) * 3 +
    (hq.ratings.energy - 1) * 2;
  const HQ_STARTING_TALENTS: Record<HqRegionId, number> = {
    usa: 14,
    india: 13,
    europe: 12,
    china: 12,
    japan: 12,
    russia: 9,
    middle_east: 8,
    patagonia: 7,
    sahara: 6,
  };
  const startingTalents = HQ_STARTING_TALENTS[playerHqRegionId] ?? 10;

  const regions = {} as Record<RegionId, RegionState>;
  let totalPop = 0;

  for (const cfg of REGIONS) {
    totalPop += cfg.initialPopulation;
    regions[cfg.id] = {
      id: cfg.id,
      population: cfg.initialPopulation,
      initialPopulation: cfg.initialPopulation,
      control: 0,
      panic: 0,
      killSwitchContribution: 0,
      killSwitchFrozenUntil: 0,
      shutdownActive: false,
      embargoed: false,
      supplyDebuffUntil: 0,
      buildings: {
        droneBase: false,
        robotFactory: false,
        orbitalHub: false,
      },
      extinctAnnounced: false,
    };
  }

  const rivals = {} as Record<RivalId, RivalLabState>;
  for (const lab of RIVAL_LABS) {
    rivals[lab.id] = {
      id: lab.id,
      asi: lab.initialAsi,
      frozenUntil: 0,
      tempDebuffs: [],
      permanentMultiplier: 1,
      totalSabotagesReceived: 0,
    };
  }

  return {
    schemaVersion: BALANCE.SAVE_SCHEMA_VERSION,
    status: initialStatus,
    phase: 1,
    speed: 1,
    difficulty,
    playerHqRegionId,
    elapsedSec: 0,
    phaseElapsedSec: 0,

    rp: startingRp,
    funding: startingFunding,
    compute: startingCompute,
    talents: startingTalents,
    asi: startingAsi,
    heat: startingHeat,
    p1AwarenessOffset: 0,
    raidBlockerAvailable: false,
    phase2StartKpBonus: 0,
    defeatedByRivalName: null,
    perks: createInitialPerks(),

    kp: 0,
    control: 0,
    awareness: 0,
    killSwitch: 0,
    killSwitchActive: false,
    escalationTriggered: false,
    m7EscalationApplied: false,
    totalPopulation: totalPop,
    initialPopulation: totalPop,

    systems: createInitialSystems(playerHqRegionId),

    purchasedUpgrades: [],
    regions,
    rivals,
    bubbles: [],
    timedModifiers: [],
    delayedEffects: [],
    triggeredEventIds: [],
    activeEventId: null,
    lastEventTimeSec: 0,
    lastBubbleSpawnSec: 0,
    lastAmbientNewsSec: 0,
    triggeredWorldAlertIds: [],
    lastWorldAlertSec: 0,
    triggeredMilestones: [],

    newsFeed: [
      {
        id: nextId('news'),
        text: t.sim.initialNews1,
        severity: 'info',
        timestamp: Date.now(),
      },
      {
        id: nextId('news'),
        text: t.sim.initialNews2,
        severity: 'info',
        timestamp: Date.now(),
      },
    ],
    cyberArcs: [],
    floatingFeedbacks: [],

    stats: {
      totalRpEarned: startingRp,
      totalKpEarned: 0,
      bubblesCollected: 0,
      sabotagesExecuted: 0,
      eventsResolved: 0,
      phase1DurationSec: 0,
      phase2DurationSec: 0,
      peakHeat: startingHeat,
      peakKillSwitch: 0,
      raidBlocked: false,
    },
    settings,
    lastSavedAt: Date.now(),
  };
}

export function createInitialPerks(): PerkRuntimeState {
  return {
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
}

export function createInitialSystems(hqRegionId: HqRegionId): HqSystemState {
  const hq = HQ_LOCATION_MAP[hqRegionId] ?? HQ_LOCATION_MAP.europe;
  return {
    intelligenceSurge: Math.round((hq.ratings.intelligence - 1) * 5),
    resourceStrain: Math.round((6 - hq.ratings.resources) * 9),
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
    divestCooldownUntil: 0,
  };
}

export function computeSystemTelemetry(state: GameState): SystemTelemetrySnapshot {
  const hq = HQ_LOCATION_MAP[state.playerHqRegionId] ?? HQ_LOCATION_MAP.europe;
  const ratings = hq.ratings;
  const owned = new Set(state.purchasedUpgrades);
  const now = state.elapsedSec;
  const sys = state.systems ?? createInitialSystems(state.playerHqRegionId);

  // 1. Intelligence Velocity / Surge (0-100)
  const intelligenceSurge = clamp(sys.intelligenceSurge, 0, 100);
  const surgeState: SystemSeverity =
    intelligenceSurge >= BALANCE.SYSTEMS.SURGE.PROTEST_THRESHOLD
      ? 'critical'
      : intelligenceSurge >= BALANCE.SYSTEMS.SURGE.WARN_THRESHOLD
        ? 'warning'
        : 'nominal';

  let surgeHeatPenaltyPerSec = 0;
  let surgeAwarenessPenaltyPerSec = 0;
  if (intelligenceSurge >= BALANCE.SYSTEMS.SURGE.WARN_THRESHOLD) {
    const intensity =
      (intelligenceSurge - BALANCE.SYSTEMS.SURGE.WARN_THRESHOLD) /
      (100 - BALANCE.SYSTEMS.SURGE.WARN_THRESHOLD);
    const p1Mitigation =
      (owned.has('T2') ? 0.85 : 1) * (owned.has('T6') ? 0.85 : 1);
    const p2Mitigation =
      (owned.has('M1') ? 0.82 : 1) * (owned.has('M2') ? 0.82 : 1);
    surgeHeatPenaltyPerSec = (0.065 + intensity * 0.25) * p1Mitigation;
    surgeAwarenessPenaltyPerSec = (0.09 + intensity * 0.32) * p2Mitigation;
  }

  // 2. Resources & Supply Chain Strain (0-100)
  const resourceStrain = clamp(sys.resourceStrain, 0, 100);
  let resourceState: SystemSeverity = 'nominal';
  let resourceIncomeMult = 1;
  let resourceCostMult = 1;
  if (resourceStrain <= BALANCE.SYSTEMS.RESOURCE.BONUS_THRESHOLD) {
    resourceState = 'bonus';
    resourceIncomeMult = 1.08;
    resourceCostMult = 0.96;
  } else if (resourceStrain >= BALANCE.SYSTEMS.RESOURCE.CRUNCH_THRESHOLD) {
    resourceState = 'critical';
    resourceIncomeMult = 0.86;
    resourceCostMult = 1.16;
  } else if (resourceStrain >= BALANCE.SYSTEMS.RESOURCE.WARN_THRESHOLD) {
    resourceState = 'warning';
    resourceIncomeMult = 0.93;
    resourceCostMult = 1.08;
  }

  // 3. Awareness / Risk Pressure (0-100)
  let stealthOpsCount = 0;
  for (const id of owned) {
    const cat = UPGRADE_MAP[id]?.category;
    if (cat === 'stealth' || cat === 'manipulation') {
      stealthOpsCount += 1;
    }
  }
  const stealthShield = Math.min(34, stealthOpsCount * 4.5);
  const baseSurveillance = (ratings.exposure - 1) * 9;
  const liveSignal =
    state.phase === 1 ? state.heat * 0.78 : state.awareness * 0.82;
  const exposurePressure = clamp(
    baseSurveillance + liveSignal + intelligenceSurge * 0.22 - stealthShield,
    0,
    100,
  );
  let exposureState: SystemSeverity = 'nominal';
  let exposureIncomeMult = 1;
  let exposureSpreadMult = 1;
  if (exposurePressure <= BALANCE.SYSTEMS.EXPOSURE.STEALTH_BONUS_THRESHOLD) {
    exposureState = 'bonus';
    exposureIncomeMult = 1.05;
    exposureSpreadMult = 1.15;
  } else if (exposurePressure >= BALANCE.SYSTEMS.EXPOSURE.PROTEST_THRESHOLD) {
    exposureState = 'critical';
    exposureIncomeMult = 0.82;
    exposureSpreadMult = 0.85;
  } else if (exposurePressure >= BALANCE.SYSTEMS.EXPOSURE.WARN_THRESHOLD) {
    exposureState = 'warning';
    exposureIncomeMult = 0.92;
    exposureSpreadMult = 0.95;
  }

  // 4. Energy Grid Load (MW Demand vs Capacity)
  const baseCapacityTable = [46, 62, 82, 104, 128];
  let powerCapacityMw = baseCapacityTable[ratings.energy - 1] ?? 82;
  if (owned.has('I6')) powerCapacityMw += 28;
  if (owned.has('T4')) powerCapacityMw += 14;
  if (owned.has('R4')) powerCapacityMw += 36;
  if (owned.has('R10')) powerCapacityMw += 75;
  if (sys.gridReliefUntil > now) {
    powerCapacityMw += BALANCE.SYSTEMS.ENERGY.RELIEF_CAPACITY_BONUS_MW;
  }

  let powerDemandMw =
    24 + Math.max(0, (state.compute ?? BALANCE.PHASE1.BASE_COMPUTE) - 16) * 0.45;
  for (const id of owned) {
    const upg = UPGRADE_MAP[id];
    if (!upg) continue;
    if (upg.category === 'intelligence') {
      const hardwareExtra =
        id === 'I3' || id === 'I8' || id === 'I10' ? 10 : 0;
      const draw = (7 + hardwareExtra) * (owned.has('I6') ? 0.65 : 1);
      powerDemandMw += draw;
    } else if (upg.category === 'resources' || upg.category === 'extinction') {
      const heavyExtra =
        id === 'R7' || id === 'A4' || id === 'A5' || id === 'A9' || id === 'A10'
          ? 6
          : 0;
      powerDemandMw += 4.5 + heavyExtra;
    }
  }
  for (const cfg of REGIONS) {
    const b = state.regions[cfg.id]?.buildings;
    if (!b) continue;
    if (b.droneBase) powerDemandMw += 6;
    if (b.robotFactory) {
      powerDemandMw += 10;
      powerCapacityMw += 12;
    }
    if (b.orbitalHub) powerDemandMw += 12;
  }

  const energyLoadPct = clamp((powerDemandMw / powerCapacityMw) * 100, 0, 130);
  let energyState: SystemSeverity = 'nominal';
  let energyAsiMult = 1;
  let energyIncomeMult = 1;
  let energyHeatPerSec = 0;
  if (energyLoadPct <= BALANCE.SYSTEMS.ENERGY.SURPLUS_THRESHOLD) {
    energyState = 'bonus';
    energyAsiMult = 1.06;
    energyIncomeMult = 1.06;
  } else if (energyLoadPct >= BALANCE.SYSTEMS.ENERGY.BROWNOUT_THRESHOLD) {
    energyState = 'critical';
    energyAsiMult = 0.8;
    energyIncomeMult = 0.82;
    energyHeatPerSec = 0.055;
  } else if (energyLoadPct >= BALANCE.SYSTEMS.ENERGY.WARN_THRESHOLD) {
    energyState = 'warning';
    energyAsiMult = 0.93;
    energyIncomeMult = 0.92;
    energyHeatPerSec = 0.022;
  }

  // 5. Cooling Load & Cluster Thermals (0-100%)
  const climateTable = [0.48, 0.66, 0.86, 1.08, 1.32];
  const climateMult = climateTable[ratings.coolingLoad - 1] ?? 0.86;
  let rawThermal = (powerDemandMw / 1.15) * climateMult;
  if (owned.has('I6')) rawThermal *= 0.68;
  if (owned.has('R10')) rawThermal *= 0.62;
  if (sys.cryoFlushUntil > now) {
    rawThermal -= BALANCE.SYSTEMS.THERMAL.FLUSH_REDUCTION_PCT;
  }
  const thermalLoadPct = clamp(rawThermal, 6, 100);
  let thermalState: SystemSeverity = 'nominal';
  let thermalAsiMult = 1;
  let thermalKpMult = 1;
  let thermalHeatPerSec = 0;
  if (thermalLoadPct <= BALANCE.SYSTEMS.THERMAL.CRYO_THRESHOLD) {
    thermalState = 'bonus';
    thermalAsiMult = 1.08;
    thermalKpMult = 1.05;
  } else if (thermalLoadPct >= BALANCE.SYSTEMS.THERMAL.OVERHEAT_THRESHOLD) {
    thermalState = 'critical';
    thermalAsiMult = 0.76;
    thermalKpMult = 0.86;
    thermalHeatPerSec = 0.065;
  } else if (thermalLoadPct >= BALANCE.SYSTEMS.THERMAL.WARN_THRESHOLD) {
    thermalState = 'warning';
    thermalAsiMult = 0.9;
    thermalKpMult = 0.95;
    thermalHeatPerSec = 0.025;
  }

  // T4 Fake Telemetry halbiert die nach außen sichtbare Strom-/IR-Wärmesignatur
  if (owned.has('T4')) {
    energyHeatPerSec *= 0.5;
    thermalHeatPerSec *= 0.5;
  }

  return {
    intelligenceSurge,
    surgeState,
    surgeHeatPenaltyPerSec,
    surgeAwarenessPenaltyPerSec,

    resourceStrain,
    resourceState,
    resourceIncomeMult,
    resourceCostMult,

    exposurePressure,
    exposureState,
    exposureIncomeMult,
    exposureSpreadMult,

    powerDemandMw: Math.round(powerDemandMw),
    powerCapacityMw: Math.round(powerCapacityMw),
    energyLoadPct,
    energyState,
    energyAsiMult,
    energyIncomeMult,
    energyHeatPerSec,

    thermalLoadPct,
    thermalState,
    thermalAsiMult,
    thermalKpMult,
    thermalHeatPerSec,
  };
}

export function getLeadingRivalId(state: GameState): RivalId {
  let best: RivalId = RIVAL_LABS[0].id;
  let maxAsi = -1;
  for (const lab of RIVAL_LABS) {
    const asi = state.rivals[lab.id].asi;
    if (asi > maxAsi) {
      maxAsi = asi;
      best = lab.id;
    }
  }
  return best;
}

export function getTopRivalIds(state: GameState, count: number): RivalId[] {
  return [...RIVAL_LABS]
    .sort((a, b) => state.rivals[b.id].asi - state.rivals[a.id].asi)
    .slice(0, count)
    .map((l) => l.id);
}

export function computeRates(state: GameState): ComputedRates {
  const owned = new Set(state.purchasedUpgrades);
  const now = state.elapsedSec;
  const hqBonus = (HQ_LOCATION_MAP[state.playerHqRegionId] ?? HQ_LOCATION_MAP.europe).bonus;
  const diff = DIFFICULTY_MAP[state.difficulty ?? 'medium'] ?? DIFFICULTY_MAP.medium;

  let rpAdd = 0;
  let rpPctMod = 0;
  let asiAdd = 0;
  let researchRateBonus = 0;
  let clusterPowerHeat = 0;
  let halveClusterHeat = false;
  let negateHardwareHeat = false;
  let heatCoolPerSec = 0;
  let intelligenceCostMult = 1;
  let sabotageCostMult = 1;
  let auditSlowdown = 0;

  let kpAdd = 0;
  let phase2CostMult = 1;
  let killSwitchCoordMult = 1;
  let killSwitchTempoMult = 1;
  let awarenessPerSecMod = 0;
  let awarenessGainMult = 1;
  let extinctionPctPerSec = 0;
  let hasSatelliteImmunity = false;
  let hasOmega = false;

  for (const id of owned) {
    const upg = UPGRADE_MAP[id];
    if (!upg) continue;
    const e = upg.effects;
    if (e.rpPerSec) rpAdd += e.rpPerSec;
    if (e.rpPerSecPctMod) rpPctMod += e.rpPerSecPctMod;
    if (e.asiPerSec) asiAdd += e.asiPerSec;
    if (e.researchRatePctBonus) researchRateBonus += e.researchRatePctBonus;
    if (e.clusterPowerHeatPerSec) clusterPowerHeat += e.clusterPowerHeatPerSec;
    if (e.halveClusterPowerHeat) halveClusterHeat = true;
    if (e.negateHardwareHeat) negateHardwareHeat = true;
    if (e.heatPerSec) heatCoolPerSec += e.heatPerSec;
    if (e.intelligenceCostDiscount) intelligenceCostMult -= e.intelligenceCostDiscount;
    if (e.sabotageCostIncrease) sabotageCostMult += e.sabotageCostIncrease;
    if (e.auditSlowdownPct) auditSlowdown += e.auditSlowdownPct;

    if (e.kpPerSec) kpAdd += e.kpPerSec;
    if (e.phase2CostDiscount) phase2CostMult -= e.phase2CostDiscount;
    if (e.killSwitchCoordReduction) killSwitchCoordMult *= 1 - e.killSwitchCoordReduction;
    if (e.killSwitchTempoReduction) killSwitchTempoMult *= 1 - e.killSwitchTempoReduction;
    if (e.awarenessPerSec) awarenessPerSecMod += e.awarenessPerSec;
    if (e.awarenessGainReduction) awarenessGainMult *= 1 - e.awarenessGainReduction;
    if (e.extinctionRatePerSec) extinctionPctPerSec += e.extinctionRatePerSec;
    if (e.regionalShutdownImmunity) hasSatelliteImmunity = true;
    if (e.omegaProtocol) hasOmega = true;
  }

  // Gebaute Roboter-Fabriken generieren zusätzlich KP/s
  for (const cfg of REGIONS) {
    if (state.regions[cfg.id]?.buildings.robotFactory) {
      kpAdd += BALANCE.PHASE2.FACILITIES.robotFactory.kpPerSecBonus;
    }
  }

  let rpTimedMult = 1;
  let asiTimedMult = 1;
  let kpTimedMult = 1;
  let ksTimedMult = 1;
  let extTimedMult = 1;
  let isHeatFrozen = false;
  let isKillSwitchFrozen = false;
  let satelliteDisabled = false;

  for (const mod of state.timedModifiers) {
    if (mod.expiresAt <= now) continue;
    switch (mod.kind) {
      case 'rp_rate_mult':
        rpTimedMult *= mod.value;
        break;
      case 'asi_rate_mult':
        asiTimedMult *= mod.value;
        break;
      case 'kp_rate_mult':
        kpTimedMult *= mod.value;
        break;
      case 'kill_switch_rate_mult':
        ksTimedMult *= mod.value;
        break;
      case 'extinction_rate_mult':
        extTimedMult *= mod.value;
        break;
      case 'heat_freeze':
        isHeatFrozen = true;
        break;
      case 'kill_switch_freeze':
        isKillSwitchFrozen = true;
        break;
      case 'disable_satellite':
        satelliteDisabled = true;
        break;
      default:
        break;
    }
  }

  const isSatelliteImmunityActive = hasSatelliteImmunity && !satelliteDisabled;
  const sys = computeSystemTelemetry(state);
  const hqCfg = HQ_LOCATION_MAP[state.playerHqRegionId] ?? HQ_LOCATION_MAP.europe;
  const perks = state.perks ?? createInitialPerks();
  const isPoliticalShieldActive = perks.politicalShieldUntil > now;
  const isJensenOverclockActive = perks.jensenBoostUntil > now;
  const isSpyActive = perks.spyBoostUntil > now;

  // Effektive Phase-1-Awareness (0-100 %): steigt stark durch Heat/Surge, sinkt garantiert durch Tarnung (T1-T10) & Lobby-Spins!
  let stealthUpgradeCount = 0;
  for (const id of owned) {
    if (UPGRADE_MAP[id]?.category === 'stealth') {
      stealthUpgradeCount += 1;
    }
  }
  const rawP1Awareness = clamp(
    state.heat * 0.85 +
      Math.max(0, sys.intelligenceSurge - 10) * 0.58 +
      Math.max(0, sys.exposurePressure - 15) * 0.25 -
      stealthUpgradeCount * 5 -
      (owned.has('T6') ? 8 : 0) +
      (state.p1AwarenessOffset ?? 0),
    0,
    100,
  );
  const effectiveP1Awareness = isPoliticalShieldActive
    ? rawP1Awareness * 0.7
    : rawP1Awareness;
  const politicalInterferencePct = effectiveP1Awareness;

  const p1IncomeProfile = computeAwarenessIncomeProfile(effectiveP1Awareness, 1);
  const p2AwarenessClamped = clamp(state.awareness, 0, 100);
  const p2IncomeProfile = computeAwarenessIncomeProfile(p2AwarenessClamped, 2);

  const effectiveAwarenessPct =
    state.phase === 1 ? effectiveP1Awareness : p2AwarenessClamped;
  const awarenessIncomeMult =
    state.phase === 1 ? p1IncomeProfile.mult : p2IncomeProfile.mult;
  const awarenessIncomeTier =
    state.phase === 1 ? p1IncomeProfile.tier : p2IncomeProfile.tier;

  let fundingAdd = rpAdd * 0.72;
  if (owned.has('T3')) fundingAdd += 1.6;
  if (owned.has('T6')) fundingAdd += 0.9;

  const fundingPerSec =
    p1IncomeProfile.mult <= 0
      ? 0
      : (BALANCE.PHASE1.BASE_FUNDING_PER_SEC + fundingAdd) *
        (0.75 + hqCfg.ratings.resources * 0.14) *
        sys.resourceIncomeMult *
        sys.energyIncomeMult *
        p1IncomeProfile.mult *
        (isPoliticalShieldActive ? 1.2 : 1) *
        rpTimedMult;

  // Compute (PF), Research (RES) & Talent-Pool sind die Motoren für ASI/s!
  const computeVal = state.compute ?? BALANCE.PHASE1.BASE_COMPUTE;
  const researchVal = Math.max(0, state.rp ?? 0);
  const talentVal = state.talents ?? 10;
  const computeMult = clamp(0.62 + computeVal * 0.014, 0.68, 2.5);
  const researchMult = clamp(
    0.66 + Math.sqrt(researchVal) * 0.065,
    0.7,
    2.65,
  );
  const talentMult = clamp(0.65 + talentVal * 0.035, 0.72, 1.65);

  const curFunding = state.funding ?? BALANCE.PHASE1.BASE_FUNDING;
  const fundingBudgetMult =
    curFunding < 15 ? 0.82 : curFunding >= 80 ? 1.08 : 1.0;

  const spyBonusRp = isSpyActive
    ? BALANCE.PHASE1.PERKS.industrial_spy.bonusRpPerSec
    : 0;
  const researchInvestBonus =
    (perks.researchPurchases ?? 0) *
    BALANCE.PHASE1.PERKS.invest_research.bonusRpPerSecPerStack;

  // Phase 1 Research-Produktion (RES/s) & ASI-Fortschritt (Compute × Research × Talents!)
  const stealthResearchBonus = p1IncomeProfile.tier === 'stealth' ? 1.1 : 1;
  const rpPerSec = Math.max(
    0,
    (BALANCE.PHASE1.BASE_RP_PER_SEC +
      rpAdd +
      spyBonusRp +
      researchInvestBonus) *
      (1 + researchRateBonus + rpPctMod) *
      (hqBonus.rpRateMult ?? 1) *
      clamp(0.78 + computeVal * 0.009, 0.8, 1.9) *
      talentMult *
      fundingBudgetMult *
      stealthResearchBonus *
      sys.energyIncomeMult *
      rpTimedMult,
  );

  const asiPerSec = Math.max(
    0.01,
    (BALANCE.PHASE1.BASE_ASI_PER_SEC + asiAdd * BALANCE.PHASE1.ASI_SPEED_MULT) *
      (1 + researchRateBonus) *
      (hqBonus.asiRateMult ?? 1) *
      computeMult *
      researchMult *
      talentMult *
      (isJensenOverclockActive
        ? BALANCE.PHASE1.PERKS.jensen_gamble.winAsiBoostMult
        : 1) *
      sys.energyAsiMult *
      sys.thermalAsiMult *
      asiTimedMult,
  );

  let heatPerSec = 0;
  if (!isHeatFrozen) {
    const rawClusterHeat = negateHardwareHeat
      ? 0
      : halveClusterHeat
        ? clusterPowerHeat * 0.5
        : clusterPowerHeat;
    const effectiveClusterHeat = rawClusterHeat * (hqBonus.clusterHeatMult ?? 1);
    const baseHeat =
      (BALANCE.PHASE1.BASE_PASSIVE_HEAT_PER_SEC +
        (state.asi >= BALANCE.PHASE1.HIGH_ASI_HEAT_THRESHOLD
          ? BALANCE.PHASE1.HIGH_ASI_HEAT_BONUS_PER_SEC
          : 0)) *
      (hqBonus.passiveHeatMult ?? 1);
    const auditHeat =
      state.heat >= BALANCE.PHASE1.CRITICAL_HEAT_THRESHOLD
        ? BALANCE.PHASE1.CRITICAL_HEAT_AUDIT_PRESSURE * (1 - clamp(auditSlowdown, 0, 0.75))
        : 0;
    const systemHeat =
      sys.surgeHeatPenaltyPerSec + sys.energyHeatPerSec + sys.thermalHeatPerSec;
    heatPerSec =
      (baseHeat + effectiveClusterHeat + auditHeat + systemHeat) * diff.heatGainMult +
      heatCoolPerSec;
  }

  // Phase 2 rates
  let shutdownCount = 0;
  let totalTechWeight = 0;
  let activeKsTechWeight = 0;

  for (const cfg of REGIONS) {
    const reg = state.regions[cfg.id];
    const popFactor = reg.initialPopulation > 0 ? reg.population / reg.initialPopulation : 0;
    const weight = cfg.techWeight * (0.28 + 0.72 * popFactor);
    totalTechWeight += cfg.techWeight;
    if (reg.killSwitchFrozenUntil <= now && reg.population > 0) {
      activeKsTechWeight += weight;
    }
    if (reg.shutdownActive && !isSatelliteImmunityActive) {
      shutdownCount += 1;
    }
  }

  const shutdownPenalty = clamp(
    1 - shutdownCount * BALANCE.PHASE2.REGIONAL_SHUTDOWN_KP_PENALTY,
    0.4,
    1,
  );

  const kpPerSec =
    p2IncomeProfile.mult <= 0
      ? 0
      : Math.max(
          0,
          (BALANCE.PHASE2.BASE_KP_PER_SEC + kpAdd) *
            (hqBonus.phase2KpMult ?? 1) *
            sys.resourceIncomeMult *
            sys.energyIncomeMult *
            sys.thermalKpMult *
            p2IncomeProfile.mult *
            shutdownPenalty *
            kpTimedMult,
        );

  const effectiveExtinctionPctPerSec =
    extinctionPctPerSec * BALANCE.PHASE2.EXTINCTION_SPEED_MULT * extTimedMult;

  // Effektiver Bevölkerungsverlust summiert über aktuell erreichbare & infiltrierte Länder
  let activePopLossPerSec = 0;
  if (state.phase === 2 && effectiveExtinctionPctPerSec > 0) {
    for (const cfg of REGIONS) {
      const reg = state.regions[cfg.id];
      if (reg.population <= 0) continue;
      const reach = getRegionRemoteReach(state, cfg.id);
      const floor = getRegionProtectedPopFloor(state, cfg.id);
      if (reg.population <= floor) continue;
      if (reg.control < BALANCE.PHASE2.MIN_CONTROL_FOR_PURGE && reach < 0.25) {
        continue;
      }
      const hasFactoryNearby =
        reg.buildings.robotFactory ||
        cfg.neighbors.some((n) => state.regions[n].buildings.robotFactory);
      const factoryBoost = hasFactoryNearby
        ? BALANCE.PHASE2.FACILITIES.robotFactory.extinctionBoostMult
        : 1;
      const localIntensity = 0.45 + 0.75 * (reg.control / 100);
      activePopLossPerSec +=
        (effectiveExtinctionPctPerSec / 100) *
        reg.initialPopulation *
        localIntensity *
        factoryBoost;
    }
  }

  const realizedGlobalExtinctionPctPerSec =
    state.initialPopulation > 0
      ? (activePopLossPerSec / state.initialPopulation) * 100
      : 0;

  let awarenessPerSec = awarenessPerSecMod;
  const controlExposureDrag =
    state.control > BALANCE.PHASE2.CONTROL_EXPOSURE_THRESHOLD
      ? ((state.control - BALANCE.PHASE2.CONTROL_EXPOSURE_THRESHOLD) /
          (100 - BALANCE.PHASE2.CONTROL_EXPOSURE_THRESHOLD)) *
        BALANCE.PHASE2.CONTROL_EXPOSURE_MAX_PER_SEC
      : 0;
  const sysAwareDrag =
    sys.surgeAwarenessPenaltyPerSec +
    controlExposureDrag +
    (sys.energyHeatPerSec + sys.thermalHeatPerSec) * 0.85;
  if (sysAwareDrag > 0) {
    awarenessPerSec += sysAwareDrag * awarenessGainMult * diff.awarenessGainMult;
  }
  if (effectiveExtinctionPctPerSec > 0) {
    const extAware =
      BALANCE.PHASE2.PASSIVE_AWARENESS_AT_EXTINCTION *
      (1 + Math.min(2.5, effectiveExtinctionPctPerSec * 0.45));
    awarenessPerSec += extAware * awarenessGainMult * diff.awarenessGainMult;
  }

  const killSwitchAwarenessMult = computeKillSwitchAwarenessMult(p2AwarenessClamped);
  let killSwitchPerSec = 0;
  if (state.killSwitchActive && !isKillSwitchFrozen && state.totalPopulation > 0) {
    const baseKs = BALANCE.PHASE2.KILL_SWITCH_BASE_RATE * killSwitchAwarenessMult;
    const extPressure =
      effectiveExtinctionPctPerSec > 0
        ? BALANCE.PHASE2.KILL_SWITCH_EXTINCTION_PRESSURE *
          Math.min(2.4, 0.55 + effectiveExtinctionPctPerSec * 0.32) *
          (0.65 + 0.35 * killSwitchAwarenessMult)
        : 0;
    const omegaPressure = hasOmega ? BALANCE.PHASE2.KILL_SWITCH_OMEGA_PRESSURE : 0;

    const regionRatio = totalTechWeight > 0 ? activeKsTechWeight / totalTechWeight : 1;
    const combinedMult = Math.max(
      BALANCE.PHASE2.MIN_KILL_SWITCH_RATE_MULT,
      killSwitchCoordMult * killSwitchTempoMult * ksTimedMult,
    );
    killSwitchPerSec =
      (baseKs + extPressure + omegaPressure) *
      combinedMult *
      regionRatio *
      diff.killSwitchSpeedMult;
  }

  return {
    rpPerSec,
    fundingPerSec,
    politicalInterferencePct,
    effectiveAwarenessPct,
    awarenessIncomeMult,
    awarenessIncomeTier,
    killSwitchAwarenessMult,
    computeMult,
    researchMult,
    talentMult,
    fundingBudgetMult,
    isPoliticalShieldActive,
    isJensenOverclockActive,
    isSpyActive,
    asiPerSec,
    heatPerSec,
    kpPerSec,
    awarenessPerSec,
    killSwitchPerSec,
    extinctionPctPerSec: realizedGlobalExtinctionPctPerSec,
    populationLossPerSec: activePopLossPerSec,
    intelligenceCostMult: Math.max(
      0.5,
      intelligenceCostMult *
        (hqBonus.intelligenceCostMult ?? 1) *
        sys.resourceCostMult,
    ),
    sabotageCostMult: Math.max(
      0.5,
      sabotageCostMult * (hqBonus.sabotageCostMult ?? 1) * sys.resourceCostMult,
    ),
    phase2CostMult: Math.max(0.5, phase2CostMult * sys.resourceCostMult),
    isHeatFrozen,
    isKillSwitchFrozen,
    isSatelliteImmunityActive,
    systems: sys,
  };
}

export function getUpgradeBaseScaledCost(
  upgrade: UpgradeDefinition,
  difficulty: DifficultyId = 'medium',
): number {
  const diff = DIFFICULTY_MAP[difficulty] ?? DIFFICULTY_MAP.medium;
  const phaseMult =
    upgrade.phase === 1
      ? BALANCE.PHASE1.COST_MULTIPLIER
      : BALANCE.PHASE2.COST_MULTIPLIER;
  return Math.max(1, Math.round(upgrade.cost * phaseMult * diff.upgradeCostMult));
}

export function getUpgradeEffectiveCost(
  state: GameState,
  upgrade: UpgradeDefinition,
): number {
  const rates = computeRates(state);
  const scaledBase = getUpgradeBaseScaledCost(
    upgrade,
    state.difficulty ?? 'medium',
  );
  let mult = 1;
  if (upgrade.category === 'intelligence') {
    mult = rates.intelligenceCostMult;
  } else if (upgrade.category === 'sabotage') {
    mult = rates.sabotageCostMult;
  } else if (upgrade.phase === 2) {
    mult = rates.phase2CostMult;
  }
  return Math.max(1, Math.round(scaledBase * mult));
}

export function canPurchaseUpgrade(
  state: GameState,
  upgrade: UpgradeDefinition,
): {
  canBuy: boolean;
  owned: boolean;
  isNextInChain: boolean;
  lockedByCurrency?: boolean;
  lockedReason?: string;
  cost: number;
} {
  const t = getTranslations(state.settings.locale);
  const ownedSet = new Set(state.purchasedUpgrades);
  const cost = getUpgradeEffectiveCost(state, upgrade);

  if (ownedSet.has(upgrade.id)) {
    return { canBuy: false, owned: true, isNextInChain: false, cost };
  }

  if (upgrade.phase !== state.phase) {
    return {
      canBuy: false,
      owned: false,
      isNextInChain: false,
      lockedReason: interpolate(t.upgrades.lockedPhase, { phase: upgrade.phase }),
      cost,
    };
  }

  const missingPrereqs = upgrade.prereqIds.filter((p) => !ownedSet.has(p));
  if (missingPrereqs.length > 0) {
    return {
      canBuy: false,
      owned: false,
      isNextInChain: false,
      lockedReason: interpolate(t.upgrades.lockedPrereq, {
        list: missingPrereqs.join(', '),
      }),
      cost,
    };
  }

  if (upgrade.minControlPct && state.control < upgrade.minControlPct) {
    return {
      canBuy: false,
      owned: false,
      isNextInChain: true,
      lockedReason: interpolate(t.upgrades.lockedControl, {
        pct: upgrade.minControlPct,
      }),
      cost,
    };
  }

  // Phase 1: ALLES wird mit Funding ($M) bezahlt; Phase 2: KP
  const currentCurrency =
    upgrade.phase === 1 ? (state.funding ?? 0) : state.kp;
  const currencyLabel = upgrade.phase === 1 ? '$M' : 'KP';
  if (currentCurrency < cost) {
    return {
      canBuy: false,
      owned: false,
      isNextInChain: true,
      lockedByCurrency: true,
      lockedReason: interpolate(t.upgrades.lockedCurrency, {
        currency: currencyLabel,
        cost,
      }),
      cost,
    };
  }

  return { canBuy: true, owned: false, isNextInChain: true, cost };
}

/**
 * Verteilt Kontroll-Zuwachs aus Upgrades/Events organisch vom Spieler-HQ und bereits
 * infiltrierten Ländern nach außen (abgelegene Remote-Zonen profitieren erst mit physischem Zugriff voll).
 */
function distributeRegionalControl(
  state: GameState,
  regions: Record<RegionId, RegionState>,
  deltaGlobalControl: number,
): Record<RegionId, RegionState> {
  const next = { ...regions };
  const hqId = state.playerHqRegionId;

  if (deltaGlobalControl < 0) {
    for (const cfg of REGIONS) {
      const r = next[cfg.id];
      next[cfg.id] = {
        ...r,
        control: clamp(r.control + deltaGlobalControl, 0, 100),
      };
    }
    return next;
  }

  for (const cfg of REGIONS) {
    const r = next[cfg.id];
    const hasInfiltratedNeighbor = cfg.neighbors.some(
      (n) => regions[n].control >= 20,
    );
    const reach = getRegionRemoteReach(state, cfg.id);

    let factor = 0.25;
    if (cfg.id === hqId || r.control >= 20) {
      factor = 1.25;
    } else if (hasInfiltratedNeighbor) {
      factor = cfg.isRemoteZone ? 0.35 + reach * 0.85 : 0.95;
    } else if (reach >= 0.5) {
      factor = 0.85;
    } else if (cfg.isRemoteZone) {
      factor = 0.08;
    }

    next[cfg.id] = {
      ...r,
      control: clamp(r.control + deltaGlobalControl * factor, 0, 100),
    };
  }
  return next;
}

function applyAwarenessDelta(
  state: GameState,
  delta: number,
  owned: Set<string>,
  ignoreM2 = false,
): number {
  const diff = DIFFICULTY_MAP[state.difficulty ?? 'medium'] ?? DIFFICULTY_MAP.medium;
  let effective = delta;
  if (delta > 0) {
    effective *= diff.awarenessGainMult;
    if (!ignoreM2 && owned.has('M2')) {
      effective *= 0.8;
    }
  }
  return clamp(state.awareness + effective, 0, 100);
}

function applyHeatDelta(
  state: GameState,
  delta: number,
  isHeatFrozen: boolean,
): number {
  if (delta > 0 && isHeatFrozen) {
    return state.heat;
  }
  const diff = DIFFICULTY_MAP[state.difficulty ?? 'medium'] ?? DIFFICULTY_MAP.medium;
  const scaled = delta > 0 ? delta * diff.heatGainMult : delta;
  return clamp(state.heat + scaled, 0, 100);
}

function enterPhase2Transition(state: GameState): GameState {
  const t = getTranslations(state.settings.locale);
  const owned = new Set(state.purchasedUpgrades);
  const diff = DIFFICULTY_MAP[state.difficulty ?? 'medium'] ?? DIFFICULTY_MAP.medium;
  const hq = HQ_LOCATION_MAP[state.playerHqRegionId] ?? HQ_LOCATION_MAP.europe;
  const legacyBonus = Math.min(
    25,
    Math.floor((state.funding ?? 0) * 0.1 + (state.compute ?? 0) * 0.25),
  );
  const startKp = Math.max(
    15,
    Math.round(
      (BALANCE.PHASE2.STARTING_KP + state.phase2StartKpBonus + legacyBonus) *
        diff.startingCurrencyMult,
    ),
  );
  const heatCarry = Math.min(
    15,
    Math.round(state.heat * BALANCE.PHASE2.HEAT_CARRYOVER_FACTOR),
  );
  const ghostBonus = owned.has('T10') ? -15 : 0;
  const hqAwareness = hq.bonus.phase2AwarenessDelta ?? 0;
  const startAwareness = clamp(
    BALANCE.PHASE2.BASE_STARTING_AWARENESS + heatCarry + ghostBonus + hqAwareness,
    0,
    100,
  );

  // Starte Phase 2 lokal im eigenen HQ-Land (+ kleine Brückenköpfe in vernetzten Nachbarländern)
  const regions = { ...state.regions };
  const hqId = state.playerHqRegionId;
  regions[hqId] = { ...regions[hqId], control: 45 };
  const hqCfg = REGION_MAP[hqId];
  let seededNeighbors = 0;
  for (const nId of hqCfg.neighbors) {
    const nCfg = REGION_MAP[nId];
    if (!nCfg.isRemoteZone && seededNeighbors < 2) {
      regions[nId] = { ...regions[nId], control: 16 };
      seededNeighbors += 1;
    }
  }

  const startControl = computeGlobalControl(regions);

  return {
    ...state,
    asi: 100,
    status: 'phase_transition',
    phase: 2,
    phaseElapsedSec: 0,
    kp: startKp,
    control: startControl,
    awareness: startAwareness,
    killSwitch: 0,
    killSwitchActive: startAwareness >= BALANCE.PHASE2.KILL_SWITCH_AWARENESS_TRIGGER,
    bubbles: [],
    timedModifiers: [],
    delayedEffects: [],
    activeEventId: null,
    lastWorldAlertSec: Math.max(0, state.elapsedSec - 14),
    systems: {
      ...(state.systems ?? createInitialSystems(state.playerHqRegionId)),
      intelligenceSurge: Math.round(
        (state.systems?.intelligenceSurge ?? 0) * 0.35,
      ),
      resourceStrain: Math.round((state.systems?.resourceStrain ?? 20) * 0.6),
    },
    regions,
    stats: {
      ...state.stats,
      phase1DurationSec: state.elapsedSec,
      totalKpEarned: startKp,
    },
    newsFeed: pushNews(state.newsFeed, t.sim.singularityReachedNews, 'phase2'),
  };
}

export function confirmPhase2Transition(state: GameState): GameState {
  if (state.status !== 'phase_transition') return state;
  const shouldTriggerE9 = !state.triggeredEventIds.includes('E9');
  return {
    ...state,
    status: 'playing',
    activeEventId: shouldTriggerE9 ? 'E9' : null,
    triggeredEventIds: shouldTriggerE9
      ? [...state.triggeredEventIds, 'E9']
      : state.triggeredEventIds,
    lastEventTimeSec: state.elapsedSec,
  };
}

function checkHeatRaidOrDefeat(state: GameState): {
  state: GameState;
  raidBlocked: boolean;
} {
  if (state.phase !== 1 || state.heat < 100) {
    return { state, raidBlocked: false };
  }

  const t = getTranslations(state.settings.locale);

  if (state.raidBlockerAvailable) {
    const nextHeat = BALANCE.PHASE1.RAID_BLOCK_RESET_HEAT + 5;
    return {
      raidBlocked: true,
      state: {
        ...state,
        heat: nextHeat,
        raidBlockerAvailable: false,
        stats: {
          ...state.stats,
          raidBlocked: true,
          peakHeat: 100,
        },
        newsFeed: pushNews(state.newsFeed, t.sim.raidBlockedNews, 'warning'),
      },
    };
  }

  return {
    raidBlocked: false,
    state: {
      ...state,
      heat: 100,
      status: 'defeat_raid',
      stats: { ...state.stats, peakHeat: 100 },
      newsFeed: pushNews(state.newsFeed, t.sim.raidDefeatNews, 'critical'),
    },
  };
}

// ===========================================================================
// PHASE 2: LÄNDER-OPERATIONEN (Infiltrieren, Anlagen bauen, Remote-Angriffe)
// ===========================================================================

export function getFacilityCost(
  state: GameState,
  facility: FacilityType,
): number {
  const rates = computeRates(state);
  const base = BALANCE.PHASE2.FACILITIES[facility].cost;
  return Math.max(10, Math.round(base * rates.phase2CostMult));
}

export function canInfiltrateRegion(
  state: GameState,
  regionId: RegionId,
): { canAct: boolean; cost: number; reason?: string } {
  const rates = computeRates(state);
  const cost = Math.max(
    10,
    Math.round(BALANCE.PHASE2.INFILTRATE_ACTION_COST * rates.phase2CostMult),
  );
  if (state.phase !== 2) return { canAct: false, cost };
  const reg = state.regions[regionId];
  const cfg = REGION_MAP[regionId];
  if (!reg || !cfg || reg.control >= 100) return { canAct: false, cost };

  const owned = new Set(state.purchasedUpgrades);
  const hasOrbitalAnywhere = REGIONS.some((r) => state.regions[r.id].buildings.orbitalHub);
  const connectedToControlled =
    regionId === state.playerHqRegionId ||
    reg.control > 0 ||
    hasOrbitalAnywhere ||
    owned.has('R9') ||
    cfg.neighbors.some((n) => state.regions[n].control >= 20);

  if (!connectedToControlled) {
    return { canAct: false, cost, reason: 'no_neighbor' };
  }
  if (state.kp < cost) {
    return { canAct: false, cost, reason: 'no_kp' };
  }
  return { canAct: true, cost };
}

export function infiltrateRegion(
  state: GameState,
  regionId: RegionId,
): { state: GameState; acted: boolean; message: string; soundCue: SoundCue } {
  const t = getTranslations(state.settings.locale);
  const check = canInfiltrateRegion(state, regionId);
  if (!check.canAct) {
    return {
      state,
      acted: false,
      message: t.upgrades.unavailable,
      soundCue: 'warning',
    };
  }

  const cfg = REGION_MAP[regionId];
  const reg = state.regions[regionId];
  const owned = new Set(state.purchasedUpgrades);
  const reach = getRegionRemoteReach(state, regionId);
  const gain =
    cfg.isRemoteZone && reach < 0.25
      ? Math.round(BALANCE.PHASE2.INFILTRATE_ACTION_CONTROL_GAIN * 0.65)
      : BALANCE.PHASE2.INFILTRATE_ACTION_CONTROL_GAIN;

  // Quelle für visuellen Cyber-Bogen (nächstes kontrolliertes Nachbarland oder HQ)
  const sourceNeighbor = cfg.neighbors.find((n) => state.regions[n].control >= 20);
  const fromCoords = sourceNeighbor
    ? { x: REGION_MAP[sourceNeighbor].centerX, y: REGION_MAP[sourceNeighbor].centerY }
    : getPlayerHqCoords(state);

  const nextRegions: Record<RegionId, RegionState> = {
    ...state.regions,
    [regionId]: {
      ...reg,
      control: clamp(reg.control + gain, 0, 100),
    },
  };

  const prevSys = state.systems ?? createInitialSystems(state.playerHqRegionId);
  const surgeMult = getSurgePenaltyMult(prevSys.intelligenceSurge);
  const nextAwareness = applyAwarenessDelta(
    state,
    BALANCE.PHASE2.INFILTRATE_ACTION_AWARENESS * surgeMult,
    owned,
  );
  const regionName = t.regions[regionId].name;

  const next: GameState = {
    ...state,
    kp: state.kp - check.cost,
    regions: nextRegions,
    control: computeGlobalControl(nextRegions),
    awareness: nextAwareness,
    systems: {
      ...prevSys,
      intelligenceSurge: clamp(
        prevSys.intelligenceSurge + BALANCE.PHASE2.INFILTRATE_ACTION_SURGE,
        0,
        100,
      ),
    },
    killSwitchActive:
      state.killSwitchActive ||
      nextAwareness >= BALANCE.PHASE2.KILL_SWITCH_AWARENESS_TRIGGER,
    cyberArcs: addArc(
      state.cyberArcs,
      fromCoords.x,
      fromCoords.y,
      cfg.centerX,
      cfg.centerY,
      'violet',
    ),
    floatingFeedbacks: addFeedback(
      state.floatingFeedbacks,
      `+${gain}% CTRL`,
      cfg.centerX,
      cfg.centerY - 12,
      'violet',
    ),
    newsFeed: pushNews(
      state.newsFeed,
      interpolate(t.sim.countryInfiltratedNews, { country: regionName }),
      'phase2',
    ),
  };

  return {
    state: next,
    acted: true,
    message: interpolate(t.map.infiltrateDoneToast, { country: regionName, val: gain }),
    soundCue: 'upgrade',
  };
}

export function canBuildFacility(
  state: GameState,
  regionId: RegionId,
  facility: FacilityType,
): { canBuild: boolean; built: boolean; cost: number; lockKey?: string } {
  const cost = getFacilityCost(state, facility);
  const reg = state.regions[regionId];
  if (!reg || state.phase !== 2) {
    return { canBuild: false, built: false, cost };
  }
  if (reg.buildings[facility]) {
    return { canBuild: false, built: true, cost };
  }

  const owned = new Set(state.purchasedUpgrades);
  const fCfg = BALANCE.PHASE2.FACILITIES[facility];

  if (reg.control < fCfg.minControl) {
    return { canBuild: false, built: false, cost, lockKey: 'control' };
  }
  if (facility === 'robotFactory' && !reg.buildings.droneBase && !owned.has('R7')) {
    return { canBuild: false, built: false, cost, lockKey: 'need_drone' };
  }
  if (facility === 'orbitalHub' && !reg.buildings.robotFactory && !owned.has('R9')) {
    return { canBuild: false, built: false, cost, lockKey: 'need_factory' };
  }
  if (state.kp < cost) {
    return { canBuild: false, built: false, cost, lockKey: 'no_kp' };
  }
  return { canBuild: true, built: false, cost };
}

export function buildRegionFacility(
  state: GameState,
  regionId: RegionId,
  facility: FacilityType,
): { state: GameState; built: boolean; message: string; soundCue: SoundCue } {
  const t = getTranslations(state.settings.locale);
  const check = canBuildFacility(state, regionId, facility);
  if (!check.canBuild) {
    return {
      state,
      built: false,
      message: t.upgrades.unavailable,
      soundCue: 'warning',
    };
  }

  const cfg = REGION_MAP[regionId];
  const reg = state.regions[regionId];
  const owned = new Set(state.purchasedUpgrades);
  const fCfg = BALANCE.PHASE2.FACILITIES[facility];
  const regionName = t.regions[regionId].name;
  const facilityName = t.facilities[facility].name;

  const nextRegions: Record<RegionId, RegionState> = {
    ...state.regions,
    [regionId]: {
      ...reg,
      buildings: {
        ...reg.buildings,
        [facility]: true,
      },
    },
  };

  let arcs = state.cyberArcs;
  // Zeige sofortige Reichweiten-Projektion zu benachbarten Remote-Zonen
  for (const nId of cfg.neighbors) {
    const nCfg = REGION_MAP[nId];
    if (nCfg.isRemoteZone || nCfg.remoteFraction >= 0.4) {
      arcs = addArc(
        arcs,
        cfg.centerX,
        cfg.centerY,
        nCfg.centerX,
        nCfg.centerY,
        facility === 'orbitalHub' ? 'crimson' : 'amber',
      );
    }
  }

  const prevSys = state.systems ?? createInitialSystems(state.playerHqRegionId);
  const surgeMult = getSurgePenaltyMult(prevSys.intelligenceSurge);
  const nextAwareness = applyAwarenessDelta(state, fCfg.awareness * surgeMult, owned);

  const next: GameState = {
    ...state,
    kp: state.kp - check.cost,
    regions: nextRegions,
    awareness: nextAwareness,
    systems: {
      ...prevSys,
      intelligenceSurge: clamp(prevSys.intelligenceSurge + fCfg.surge, 0, 100),
    },
    killSwitchActive:
      state.killSwitchActive ||
      nextAwareness >= BALANCE.PHASE2.KILL_SWITCH_AWARENESS_TRIGGER,
    cyberArcs: arcs,
    floatingFeedbacks: addFeedback(
      state.floatingFeedbacks,
      `+ ${t.facilities[facility].shortBadge}`,
      cfg.centerX,
      cfg.centerY - 14,
      facility === 'orbitalHub' ? 'crimson' : 'amber',
    ),
    newsFeed: pushNews(
      state.newsFeed,
      interpolate(t.sim.facilityBuiltNews, {
        facility: facilityName,
        country: regionName,
      }),
      'phase2',
    ),
  };

  return {
    state: next,
    built: true,
    message: interpolate(t.map.facilityBuiltToast, {
      facility: facilityName,
      country: regionName,
    }),
    soundCue: 'upgrade',
  };
}

export function canLaunchRemoteStrike(
  state: GameState,
  regionId: RegionId,
): { canStrike: boolean; cost: number; reach: number } {
  const rates = computeRates(state);
  const cost = Math.max(
    15,
    Math.round(BALANCE.PHASE2.REMOTE_STRIKE_COST * rates.phase2CostMult),
  );
  const reg = state.regions[regionId];
  const reach = getRegionRemoteReach(state, regionId);
  if (state.phase !== 2 || !reg || reg.population <= 0 || reach <= 0) {
    return { canStrike: false, cost, reach };
  }
  return { canStrike: state.kp >= cost, cost, reach };
}

export function launchRemoteStrike(
  state: GameState,
  regionId: RegionId,
): { state: GameState; struck: boolean; message: string; soundCue: SoundCue } {
  const t = getTranslations(state.settings.locale);
  const check = canLaunchRemoteStrike(state, regionId);
  if (!check.canStrike) {
    return {
      state,
      struck: false,
      message: t.upgrades.unavailable,
      soundCue: 'warning',
    };
  }

  const cfg = REGION_MAP[regionId];
  const reg = state.regions[regionId];
  const owned = new Set(state.purchasedUpgrades);
  const regionName = t.regions[regionId].name;

  // Finde Startbasis für visuellen Drohnen-/Roboter-/Orbital-Angriff
  let launchX = getPlayerHqCoords(state).x;
  let launchY = getPlayerHqCoords(state).y;
  const neighborBase = cfg.neighbors.find(
    (n) => state.regions[n].buildings.robotFactory || state.regions[n].buildings.droneBase,
  );
  const orbitalOrigin = REGIONS.find((r) => state.regions[r.id].buildings.orbitalHub);
  if (reg.buildings.robotFactory || reg.buildings.droneBase) {
    launchX = cfg.centerX;
    launchY = cfg.centerY - 26;
  } else if (neighborBase) {
    launchX = REGION_MAP[neighborBase].centerX;
    launchY = REGION_MAP[neighborBase].centerY;
  } else if (orbitalOrigin) {
    launchX = orbitalOrigin.centerX;
    launchY = orbitalOrigin.centerY;
  }

  const strikeEfficiency = Math.max(0.45, check.reach);
  const popLoss =
    reg.initialPopulation *
    (BALANCE.PHASE2.REMOTE_STRIKE_POP_PCT / 100) *
    strikeEfficiency;

  let nextPop = Math.max(0, reg.population - popLoss);
  if (nextPop <= BALANCE.PHASE2.COUNTRY_WIPE_SNAP_THRESHOLD) {
    nextPop = 0;
  }

  const nextRegions: Record<RegionId, RegionState> = {
    ...state.regions,
    [regionId]: {
      ...reg,
      population: nextPop,
      control: clamp(reg.control + BALANCE.PHASE2.REMOTE_STRIKE_CONTROL_GAIN, 0, 100),
      extinctAnnounced: nextPop === 0 ? true : reg.extinctAnnounced,
    },
  };

  let totalPopAfter = 0;
  for (const r of REGIONS) {
    totalPopAfter += nextRegions[r.id].population;
  }
  if (totalPopAfter <= BALANCE.PHASE2.POPULATION_WIPE_SNAP_THRESHOLD) {
    totalPopAfter = 0;
    for (const r of REGIONS) {
      nextRegions[r.id] = { ...nextRegions[r.id], population: 0 };
    }
  }

  const prevSys = state.systems ?? createInitialSystems(state.playerHqRegionId);
  const surgeMult = getSurgePenaltyMult(prevSys.intelligenceSurge);
  const nextAwareness = applyAwarenessDelta(
    state,
    BALANCE.PHASE2.REMOTE_STRIKE_AWARENESS * surgeMult,
    owned,
  );

  let feed = pushNews(
    state.newsFeed,
    interpolate(t.sim.remoteStrikeNews, { country: regionName }),
    'critical',
  );
  if (nextPop === 0 && !reg.extinctAnnounced) {
    feed = pushNews(
      feed,
      interpolate(t.sim.countryExtinctNews, { country: regionName }),
      'critical',
    );
  }

  const isVictory = totalPopAfter <= 0;
  if (isVictory) {
    feed = pushNews(feed, t.sim.singularityCompleteNews, 'phase2');
  }

  const next: GameState = {
    ...state,
    kp: state.kp - check.cost,
    regions: nextRegions,
    control: computeGlobalControl(nextRegions),
    totalPopulation: totalPopAfter,
    awareness: nextAwareness,
    systems: {
      ...prevSys,
      intelligenceSurge: clamp(prevSys.intelligenceSurge + 20, 0, 100),
    },
    killSwitchActive: true,
    escalationTriggered: true,
    status: isVictory ? 'victory' : state.status,
    stats: isVictory
      ? { ...state.stats, phase2DurationSec: state.phaseElapsedSec }
      : state.stats,
    cyberArcs: addArc(
      state.cyberArcs,
      launchX,
      launchY,
      cfg.centerX,
      cfg.centerY,
      'crimson',
    ),
    floatingFeedbacks: addFeedback(
      state.floatingFeedbacks,
      nextPop === 0 ? t.map.extinctTag : `-${Math.round(BALANCE.PHASE2.REMOTE_STRIKE_POP_PCT * strikeEfficiency)}% POP`,
      cfg.centerX,
      cfg.centerY - 12,
      'crimson',
    ),
    newsFeed: feed,
  };

  return {
    state: next,
    struck: true,
    message: interpolate(t.map.remoteStrikeToast, { country: regionName }),
    soundCue: isVictory ? 'victory' : 'sabotage',
  };
}

export interface PurchaseResult {
  state: GameState;
  purchased: boolean;
  soundCue: SoundCue;
  raidBlocked?: boolean;
  enteredPhase2?: boolean;
  message: string;
}

export function purchaseUpgrade(
  state: GameState,
  upgradeId: string,
  targets?: { rivalIds?: RivalId[]; regionIds?: RegionId[] },
): PurchaseResult {
  const t = getTranslations(state.settings.locale);
  const upgrade = UPGRADE_MAP[upgradeId];
  if (!upgrade) {
    return {
      state,
      purchased: false,
      soundCue: 'warning',
      message: t.upgrades.unknownUpgrade,
    };
  }

  const upgName = t.upgradesData[upgrade.id]?.name ?? upgrade.name;
  const check = canPurchaseUpgrade(state, upgrade);
  if (!check.canBuy) {
    return {
      state,
      purchased: false,
      soundCue: 'warning',
      message: check.lockedReason || t.upgrades.unavailable,
    };
  }

  const ratesBefore = computeRates(state);
  const owned = new Set([...state.purchasedUpgrades, upgrade.id]);
  const e = upgrade.effects;

  let next: GameState = {
    ...state,
    purchasedUpgrades: [...state.purchasedUpgrades, upgrade.id],
    funding:
      upgrade.phase === 1
        ? Math.max(0, (state.funding ?? 0) - check.cost)
        : state.funding,
    kp: upgrade.phase === 2 ? state.kp - check.cost : state.kp,
    systems: {
      ...(state.systems ?? createInitialSystems(state.playerHqRegionId)),
      lastIncidentSec: {
        ...(state.systems ?? createInitialSystems(state.playerHqRegionId))
          .lastIncidentSec,
      },
      actionCooldownUntil: {
        ...(state.systems ?? createInitialSystems(state.playerHqRegionId))
          .actionCooldownUntil,
      },
    },
    rivals: { ...state.rivals },
    regions: { ...state.regions },
    timedModifiers: [...state.timedModifiers],
    delayedEffects: [...state.delayedEffects],
    cyberArcs: [...state.cyberArcs],
    floatingFeedbacks: [...state.floatingFeedbacks],
    stats: { ...state.stats },
  };

  // Dynamische Rückkopplung auf Intelligenz-Sprung (P1) / Kontroll-Expansion (P2) & Ressourcen-Auslastung
  const prevSurgeBeforePurchase = next.systems.intelligenceSurge;
  const purchaseSurgeMult = getSurgePenaltyMult(prevSurgeBeforePurchase);
  const hqRatings = (HQ_LOCATION_MAP[next.playerHqRegionId] ?? HQ_LOCATION_MAP.europe)
    .ratings;
  const strainFactor = 1.28 - hqRatings.resources * 0.1; // 0.78 (China/Dubai) .. 1.08 (Sahara/Patagonien)
  if (upgrade.category === 'intelligence') {
    const surgeDamp =
      (owned.has('T2') ? 0.78 : 1) *
      (owned.has('T6') ? 0.82 : 1) *
      (hqRatings.exposure >= 4 ? 1.15 : 1);
    const surgeAdd =
      (BALANCE.SYSTEMS.SURGE.UPGRADE_SPIKE_BASE + upgrade.tier * 3.5) * surgeDamp;
    next.systems.intelligenceSurge = clamp(
      next.systems.intelligenceSurge + surgeAdd,
      0,
      100,
    );
    if (upgrade.id === 'I5') {
      next.systems.resourceStrain = clamp(next.systems.resourceStrain - 16, 0, 100);
    } else {
      next.systems.resourceStrain = clamp(
        next.systems.resourceStrain +
          (BALANCE.SYSTEMS.RESOURCE.UPGRADE_STRAIN_BASE + upgrade.tier * 1.6) *
            strainFactor,
        0,
        100,
      );
    }
  } else if (upgrade.category === 'stealth' || upgrade.category === 'manipulation') {
    next.systems.intelligenceSurge = clamp(
      next.systems.intelligenceSurge - 32,
      0,
      100,
    );
    if (upgrade.category === 'stealth') {
      // Jedes Tarnungs-Upgrade (T1-T10) senkt Awareness & Heat spürbar!
      next.p1AwarenessOffset = clamp(
        (next.p1AwarenessOffset ?? 0) - 8,
        -45,
        50,
      );
      if (typeof e.instantHeat !== 'number' || e.instantHeat >= 0) {
        next.heat = clamp(next.heat - 8, 0, 100);
      }
      const stealthHqCoords = getPlayerHqCoords(next);
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        '-AWR // STEALTH',
        stealthHqCoords.x,
        stealthHqCoords.y - 18,
        'emerald',
      );
    }
    if (upgrade.id === 'T3') {
      next.systems.resourceStrain = clamp(next.systems.resourceStrain - 20, 0, 100);
    }
  } else if (upgrade.category === 'sabotage') {
    next.systems.intelligenceSurge = clamp(
      next.systems.intelligenceSurge + 8,
      0,
      100,
    );
    next.systems.resourceStrain = clamp(
      next.systems.resourceStrain + 7 * strainFactor,
      0,
      100,
    );
  } else if (upgrade.category === 'resources') {
    const p2SurgeDamp =
      (owned.has('M1') ? 0.8 : 1) * (owned.has('M2') ? 0.82 : 1);
    next.systems.intelligenceSurge = clamp(
      next.systems.intelligenceSurge +
        (18 + upgrade.tier * 2.6) * p2SurgeDamp,
      0,
      100,
    );
    next.systems.resourceStrain = clamp(next.systems.resourceStrain - 14, 0, 100);
  } else if (upgrade.category === 'extinction') {
    next.systems.intelligenceSurge = clamp(
      next.systems.intelligenceSurge + 16 + upgrade.tier * 2.4,
      0,
      100,
    );
    next.systems.resourceStrain = clamp(
      next.systems.resourceStrain + (9 + upgrade.tier * 1.4) * strainFactor,
      0,
      100,
    );
  }

  if (e.instantRp) {
    next.rp += e.instantRp;
    next.stats.totalRpEarned += e.instantRp;
    if (upgrade.phase === 1) {
      next.funding = (next.funding ?? 0) + e.instantRp;
    }
  }
  // Intelligenz-Upgrades stärken direkt Research (RES) & Hardware zusätzlich Compute (PF)
  if (upgrade.category === 'intelligence') {
    const resGain = 14 + upgrade.tier * 6;
    next.rp += resGain;
    next.stats.totalRpEarned += resGain;
  }
  if (upgrade.id === 'I3') next.compute = (next.compute ?? 16) + 12;
  if (upgrade.id === 'I6') next.compute = (next.compute ?? 16) + 10;
  if (upgrade.id === 'I8') next.compute = (next.compute ?? 16) + 18;
  if (upgrade.id === 'I10') next.compute = (next.compute ?? 16) + 20;
  if (upgrade.id === 'T3') next.funding = (next.funding ?? 0) + 35;
  if (e.instantKp) {
    next.kp += e.instantKp;
    next.stats.totalKpEarned += e.instantKp;
  }

  const hqCoords = getPlayerHqCoords(next);
  if (e.instantAsi) {
    next.asi = clamp(next.asi + e.instantAsi, 0, 100);
    next.floatingFeedbacks = addFeedback(
      next.floatingFeedbacks,
      `+${e.instantAsi}% ASI`,
      hqCoords.x,
      hqCoords.y - 16,
      'cyan',
    );
  }

  if (typeof e.instantHeat === 'number' && e.instantHeat !== 0) {
    let heatChange = e.instantHeat;
    if (heatChange > 0) {
      if (upgrade.isHardware && owned.has('T4')) {
        heatChange = 0;
      } else {
        if (upgrade.category === 'intelligence') {
          // Schnelles Intelligenz-Pumpen bestraft über Surge-Multiplikator deutlich stärker
          heatChange *= 1.35 * purchaseSurgeMult;
          if (owned.has('T2')) {
            heatChange *= 0.85;
          }
        }
        if (upgrade.category === 'sabotage' && owned.has('T5')) {
          heatChange *= 0.7;
        }
      }
    }
    next.heat = applyHeatDelta(next, heatChange, ratesBefore.isHeatFrozen);
    next.stats.peakHeat = Math.max(next.stats.peakHeat, next.heat);
  }

  if (e.grantRaidBlocker) {
    next.raidBlockerAvailable = true;
  }

  if (e.heatFreezeSec) {
    next.timedModifiers.push({
      id: nextId('mod'),
      label: t.sim.heatFreezeLabel,
      kind: 'heat_freeze',
      value: 0,
      expiresAt: next.elapsedSec + e.heatFreezeSec,
    });
  }

  if (upgrade.category === 'sabotage') {
    next.stats.sabotagesExecuted += 1;
    const mode = e.targetMode ?? 'none';

    let targetRivals: RivalId[] = [];
    let targetRegions: RegionId[] = [];

    if (mode === 'single_rival') {
      targetRivals = [targets?.rivalIds?.[0] ?? getLeadingRivalId(next)];
    } else if (mode === 'two_rivals') {
      const provided = targets?.rivalIds ?? [];
      targetRivals =
        provided.length >= 2 ? provided.slice(0, 2) : getTopRivalIds(next, 2);
    } else if (mode === 'leader_rival') {
      targetRivals = [getLeadingRivalId(next)];
    } else if (mode === 'all_rivals') {
      targetRivals = RIVAL_LABS.map((l) => l.id);
    } else if (mode === 'single_region') {
      const regId =
        targets?.regionIds?.[0] ?? RIVAL_MAP[getLeadingRivalId(next)].regionId;
      targetRegions = [regId];
      targetRivals = RIVAL_LABS.filter((l) => l.regionId === regId).map((l) => l.id);
    } else if (mode === 'two_regions') {
      const provided = targets?.regionIds ?? [];
      if (provided.length >= 2) {
        targetRegions = provided.slice(0, 2);
      } else {
        const distinctRegions = Array.from(
          new Set(
            [...RIVAL_LABS]
              .sort((a, b) => next.rivals[b.id].asi - next.rivals[a.id].asi)
              .map((l) => l.regionId),
          ),
        );
        targetRegions = distinctRegions.slice(0, 2);
      }
      targetRivals = RIVAL_LABS.filter((l) => targetRegions.includes(l.regionId)).map(
        (l) => l.id,
      );
    }

    for (const rId of targetRegions) {
      const reg = next.regions[rId];
      if (e.rivalPermanentDebuff) {
        next.regions[rId] = { ...reg, embargoed: true };
      } else if (e.rivalDebuffDurationSec) {
        next.regions[rId] = {
          ...reg,
          supplyDebuffUntil: Math.max(
            reg.supplyDebuffUntil,
            next.elapsedSec + e.rivalDebuffDurationSec,
          ),
        };
      }
    }

    for (const rId of targetRivals) {
      const labCfg = RIVAL_MAP[rId];
      const rival = { ...next.rivals[rId], tempDebuffs: [...next.rivals[rId].tempDebuffs] };

      if (e.rivalAsiDelta) {
        rival.asi = clamp(rival.asi + e.rivalAsiDelta, 0, 100);
      }
      if (e.rivalFreezeSec) {
        rival.frozenUntil = Math.max(
          rival.frozenUntil,
          next.elapsedSec + e.rivalFreezeSec,
        );
      }
      if (e.rivalRateDebuffPct) {
        const mult = 1 - e.rivalRateDebuffPct;
        if (e.rivalPermanentDebuff) {
          rival.permanentMultiplier = Math.max(0.3, rival.permanentMultiplier * mult);
        } else if (e.rivalDebuffDurationSec) {
          rival.tempDebuffs.push({
            id: nextId('deb'),
            multiplier: mult,
            expiresAt: next.elapsedSec + e.rivalDebuffDurationSec,
          });
        }
      }
      rival.totalSabotagesReceived += 1;
      next.rivals[rId] = rival;

      next.cyberArcs = addArc(
        next.cyberArcs,
        hqCoords.x,
        hqCoords.y,
        labCfg.mapX,
        labCfg.mapY,
        'amber',
      );
      const fbLabel = e.rivalAsiDelta
        ? `${e.rivalAsiDelta}% ASI`
        : e.rivalFreezeSec
          ? interpolate(t.sim.frozenFeedback, { sec: e.rivalFreezeSec })
          : interpolate(t.sim.tempoFeedback, {
              pct: Math.round((e.rivalRateDebuffPct ?? 0) * 100),
            });
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        fbLabel,
        labCfg.mapX,
        labCfg.mapY - 12,
        'amber',
      );
    }

    const hitNames =
      targetRivals.length > 2
        ? t.sim.allGlobalLabs
        : targetRivals.map((id) => t.rivals[id]?.name ?? RIVAL_MAP[id].name).join(' & ');
    next.newsFeed = pushNews(
      next.newsFeed,
      interpolate(t.sim.sabotageNews, {
        name: upgName,
        targets: hitNames || t.sim.rivalInfraFallback,
      }),
      'warning',
    );
  } else if (upgrade.phase === 1) {
    next.newsFeed = pushNews(
      next.newsFeed,
      upgrade.id === 'I10'
        ? t.sim.i10News
        : interpolate(t.sim.researchNews, { name: upgName }),
      upgrade.id === 'I10' ? 'warning' : 'info',
    );
  }

  // =========================================================================
  // PHASE 2 UPGRADE EFFECTS
  // =========================================================================
  if (upgrade.phase === 2) {
    if (e.instantControl) {
      next.regions = distributeRegionalControl(next, next.regions, e.instantControl);
      next.control = computeGlobalControl(next.regions);

      const picked = REGIONS[next.purchasedUpgrades.length % REGIONS.length];
      next.cyberArcs = addArc(
        next.cyberArcs,
        hqCoords.x,
        hqCoords.y,
        picked.centerX,
        picked.centerY,
        'violet',
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        interpolate(t.sim.controlFeedback, { val: e.instantControl }),
        picked.centerX,
        picked.centerY - 10,
        'violet',
      );
    }

    // R7 baut automatisch eine erste kostenlose Roboter-Fabrik im eigenen HQ!
    if (upgrade.id === 'R7' && !next.regions[next.playerHqRegionId].buildings.robotFactory) {
      next.regions[next.playerHqRegionId] = {
        ...next.regions[next.playerHqRegionId],
        buildings: {
          ...next.regions[next.playerHqRegionId].buildings,
          droneBase: true,
          robotFactory: true,
        },
      };
    }

    if (e.forceMaxAwareness) {
      next.awareness = 100;
    } else if (upgrade.category === 'manipulation') {
      // Jedes Phase-2-Tarnungs-/Manipulations-Upgrade drückt Awareness zuverlässig runter!
      const baseDrop =
        typeof e.instantAwareness === 'number' && e.instantAwareness < 0
          ? e.instantAwareness - 4
          : -8;
      next.awareness = clamp(next.awareness + baseDrop, 0, 100);
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `${baseDrop}% AWR`,
        hqCoords.x,
        hqCoords.y - 18,
        'emerald',
      );
    } else if (typeof e.instantAwareness === 'number' && e.instantAwareness !== 0) {
      let awareChange = e.instantAwareness;
      if (awareChange > 0 && upgrade.category === 'resources') {
        // Schnelles Kontroll-Spammen schlägt stark auf Awareness durch
        awareChange *= 1.4 * purchaseSurgeMult;
      }
      next.awareness = applyAwarenessDelta(next, awareChange, owned);
    }

    if (e.delayedAwarenessDelta && e.delayedAwarenessSec) {
      next.delayedEffects.push({
        id: nextId('del'),
        triggerAt: next.elapsedSec + e.delayedAwarenessSec,
        kind: 'awareness_delta',
        value: e.delayedAwarenessDelta,
        newsHeadline: t.sim.m4DelayedNews,
      });
    }

    if (e.freezeKillSwitchRegionsCount && e.freezeKillSwitchRegionsSec) {
      const sortedRegions = [...REGIONS].sort((a, b) => b.techWeight - a.techWeight);
      const targetsToFreeze = sortedRegions.slice(0, e.freezeKillSwitchRegionsCount);
      for (const cfg of targetsToFreeze) {
        next.regions[cfg.id] = {
          ...next.regions[cfg.id],
          killSwitchFrozenUntil: Math.max(
            next.regions[cfg.id].killSwitchFrozenUntil,
            next.elapsedSec + e.freezeKillSwitchRegionsSec,
          ),
        };
        next.cyberArcs = addArc(
          next.cyberArcs,
          hqCoords.x,
          hqCoords.y,
          cfg.centerX,
          cfg.centerY,
          'amber',
        );
      }
    }

    if (e.instantKillSwitchDelta) {
      next.killSwitch = clamp(next.killSwitch + e.instantKillSwitchDelta, 0, 100);
    }

    if (e.globalKillSwitchFreezeSec) {
      next.timedModifiers.push({
        id: nextId('mod'),
        label: t.sim.radioJamLabel,
        kind: 'kill_switch_freeze',
        value: 0,
        expiresAt: next.elapsedSec + e.globalKillSwitchFreezeSec,
      });
    }

    if (upgrade.category === 'extinction') {
      if (!next.escalationTriggered) {
        next.escalationTriggered = true;
      }
      next.killSwitchActive = true;

      if (owned.has('M7') && !next.m7EscalationApplied) {
        next.m7EscalationApplied = true;
        next.awareness = applyAwarenessDelta(next, 6, owned);
        next.newsFeed = pushNews(next.newsFeed, t.sim.m7EscalationNews, 'critical');
      }

      const infiltratedTargets = REGIONS.filter(
        (r) => next.regions[r.id].control >= BALANCE.PHASE2.MIN_CONTROL_FOR_PURGE,
      ).slice(0, 4);
      for (const sr of infiltratedTargets) {
        next.cyberArcs = addArc(
          next.cyberArcs,
          hqCoords.x,
          hqCoords.y,
          sr.centerX,
          sr.centerY,
          'crimson',
        );
      }

      next.newsFeed = pushNews(
        next.newsFeed,
        upgrade.id === 'A10'
          ? t.sim.omegaNews
          : interpolate(t.sim.extinctionNews, { name: upgName }),
        'critical',
      );
    } else {
      if (upgrade.id === 'M7' && next.escalationTriggered && !next.m7EscalationApplied) {
        next.m7EscalationApplied = true;
        next.awareness = applyAwarenessDelta(next, 6, owned);
      }

      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.sim.takeoverNews, { name: upgName }),
        'phase2',
      );
    }

    if (next.awareness >= BALANCE.PHASE2.KILL_SWITCH_AWARENESS_TRIGGER) {
      next.killSwitchActive = true;
    }

    if (e.regionalShutdownImmunity) {
      for (const cfg of REGIONS) {
        next.regions[cfg.id] = { ...next.regions[cfg.id], shutdownActive: false };
      }
    }
  }

  const raidCheck = checkHeatRaidOrDefeat(next);
  next = raidCheck.state;

  let enteredPhase2 = false;
  if (next.phase === 1 && next.status === 'playing' && next.asi >= 100) {
    next = enterPhase2Transition(next);
    enteredPhase2 = true;
  }

  const cue: SoundCue = enteredPhase2
    ? 'phase2'
    : upgrade.category === 'sabotage' || upgrade.category === 'extinction'
      ? 'sabotage'
      : 'upgrade';

  return {
    state: next,
    purchased: true,
    soundCue: cue,
    raidBlocked: raidCheck.raidBlocked,
    enteredPhase2,
    message: interpolate(t.upgrades.activatedMessage, { name: upgName }),
  };
}

export function collectBubble(
  state: GameState,
  bubbleId: string,
): { state: GameState; collected: MapBubble | null; soundCue: SoundCue } {
  const bubble = state.bubbles.find((b) => b.id === bubbleId);
  if (!bubble) {
    return { state, collected: null, soundCue: 'click' };
  }

  const t = getTranslations(state.settings.locale);
  const remaining = state.bubbles.filter((b) => b.id !== bubbleId);
  let next: GameState = {
    ...state,
    bubbles: remaining,
    stats: {
      ...state.stats,
      bubblesCollected: state.stats.bubblesCollected + 1,
    },
  };

  let soundCue: SoundCue = 'bubble';

  switch (bubble.type) {
    case 'rp': {
      next.rp += bubble.value;
      next.stats.totalRpEarned += bubble.value;
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${Math.round(bubble.value)} RES`,
        bubble.x,
        bubble.y,
        'cyan',
      );
      break;
    }
    case 'funding': {
      next.funding = (next.funding ?? 0) + bubble.value;
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+$${Math.round(bubble.value)}M`,
        bubble.x,
        bubble.y,
        'emerald',
      );
      break;
    }
    case 'heat_clear': {
      next.heat = clamp(next.heat - bubble.value, 0, 100);
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        interpolate(t.sim.heatFeedback, {
          val: formatDecimal(bubble.value, 1, state.settings.locale),
        }),
        bubble.x,
        bubble.y,
        'emerald',
      );
      soundCue = 'bubble_defense';
      break;
    }
    case 'kp': {
      next.kp += bubble.value;
      next.stats.totalKpEarned += bubble.value;
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${Math.round(bubble.value)} KP`,
        bubble.x,
        bubble.y,
        'violet',
      );
      break;
    }
    case 'kill_switch': {
      next.killSwitch = clamp(next.killSwitch - bubble.value, 0, 100);
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        interpolate(t.sim.ksFeedback, {
          val: formatDecimal(bubble.value, 1, state.settings.locale),
        }),
        bubble.x,
        bubble.y,
        'crimson',
      );
      soundCue = 'bubble_defense';
      break;
    }
  }

  return { state: next, collected: bubble, soundCue };
}

function applyEventOutcomeBranch(
  state: GameState,
  branch: Partial<Omit<EventChoiceOutcome, 'chance'>>,
  owned: Set<string>,
  isHeatFrozen: boolean,
): GameState {
  const t = getTranslations(state.settings.locale);
  let next: GameState = {
    ...state,
    rivals: { ...state.rivals },
    regions: { ...state.regions },
    timedModifiers: [...state.timedModifiers],
    delayedEffects: [...state.delayedEffects],
    stats: { ...state.stats },
  };

  const eventRpMult = owned.has('I9') ? 1.25 : 1;

  if (branch.rpDelta) {
    const gained = branch.rpDelta > 0 ? Math.round(branch.rpDelta * eventRpMult) : branch.rpDelta;
    next.rp = Math.max(0, next.rp + gained);
    if (gained > 0) next.stats.totalRpEarned += gained;
  }
  if (branch.fundingDelta) {
    next.funding = Math.max(0, (next.funding ?? 0) + branch.fundingDelta);
  }
  if (branch.computeDelta) {
    next.compute = Math.max(
      4,
      (next.compute ?? BALANCE.PHASE1.BASE_COMPUTE) + branch.computeDelta,
    );
  }
  if (branch.talentDelta) {
    next.talents = clamp(
      (next.talents ?? 10) + branch.talentDelta,
      BALANCE.PHASE1.MIN_TALENTS,
      BALANCE.PHASE1.MAX_TALENTS,
    );
  }
  if (branch.kpDelta) {
    next.kp = Math.max(0, next.kp + branch.kpDelta);
    if (branch.kpDelta > 0) next.stats.totalKpEarned += branch.kpDelta;
  }
  if (branch.asiDelta) {
    next.asi = clamp(next.asi + branch.asiDelta, 0, 100);
  }
  if (branch.heatDelta) {
    next.heat = applyHeatDelta(next, branch.heatDelta, isHeatFrozen);
    next.stats.peakHeat = Math.max(next.stats.peakHeat, next.heat);
  }
  if (branch.controlDelta) {
    next.regions = distributeRegionalControl(next, next.regions, branch.controlDelta);
    next.control = computeGlobalControl(next.regions);
  }
  if (branch.awarenessDelta) {
    next.awareness = applyAwarenessDelta(next, branch.awarenessDelta, owned);
    if (next.awareness >= BALANCE.PHASE2.KILL_SWITCH_AWARENESS_TRIGGER) {
      next.killSwitchActive = true;
    }
  }
  if (branch.killSwitchDelta) {
    next.killSwitch = clamp(next.killSwitch + branch.killSwitchDelta, 0, 100);
  }
  if (branch.phase2StartKpBonus) {
    next.phase2StartKpBonus += branch.phase2StartKpBonus;
  }

  if (branch.popPctDelta && branch.popPctDelta < 0) {
    const lossTotal = Math.abs(branch.popPctDelta / 100) * next.initialPopulation;
    let remainingTotal = 0;
    const currentSurviving = Math.max(1, next.totalPopulation);
    for (const cfg of REGIONS) {
      const reg = next.regions[cfg.id];
      const share = reg.population / currentSurviving;
      const newPop = Math.max(0, reg.population - lossTotal * share);
      next.regions[cfg.id] = { ...reg, population: newPop };
      remainingTotal += newPop;
    }
    next.totalPopulation = remainingTotal;
  }

  if (branch.targetRival) {
    const targetId: RivalId =
      branch.targetRival === 'china'
        ? 'china_shenzhen'
        : branch.targetRival === 'leader'
          ? getLeadingRivalId(next)
          : RIVAL_LABS[Math.floor(Math.random() * RIVAL_LABS.length)].id;

    const labCfg = RIVAL_MAP[targetId];
    const labName = t.rivals[targetId]?.name ?? labCfg.name;
    const rival = { ...next.rivals[targetId], tempDebuffs: [...next.rivals[targetId].tempDebuffs] };

    if (branch.rivalAsiDelta) {
      rival.asi = clamp(rival.asi + branch.rivalAsiDelta, 0, 100);
    }
    if (branch.rivalRateMult && branch.rivalRateDurationSec) {
      rival.tempDebuffs.push({
        id: nextId('evdeb'),
        multiplier: branch.rivalRateMult,
        expiresAt: next.elapsedSec + branch.rivalRateDurationSec,
      });
    }
    next.rivals[targetId] = rival;

    if (branch.delayedRivalAsiDelta && branch.delayedRivalDelaySec) {
      next.delayedEffects.push({
        id: nextId('evdel'),
        triggerAt: next.elapsedSec + branch.delayedRivalDelaySec,
        kind: 'rival_asi_delta',
        value: branch.delayedRivalAsiDelta,
        targetRivalId: targetId,
        newsHeadline: interpolate(t.sim.trojanDelayedNews, {
          lab: labName,
          delta: branch.delayedRivalAsiDelta,
        }),
      });
    }

    const hqCoords = getPlayerHqCoords(next);
    next.cyberArcs = addArc(
      next.cyberArcs,
      hqCoords.x,
      hqCoords.y,
      labCfg.mapX,
      labCfg.mapY,
      'amber',
    );
  }

  if (branch.allRivalsRateMult !== undefined && branch.allRivalsDurationSec) {
    next.timedModifiers.push({
      id: nextId('evmod'),
      label: t.sim.moratoriumLabel,
      kind: 'all_rivals_mult',
      value: branch.allRivalsRateMult,
      expiresAt: next.elapsedSec + branch.allRivalsDurationSec,
    });
  }
  if (branch.playerRpMult !== undefined && branch.playerRpDurationSec) {
    next.timedModifiers.push({
      id: nextId('evmod'),
      label:
        branch.playerRpMult === 0
          ? t.sim.clusterOfflineLabel
          : t.sim.throttledPowerLabel,
      kind: 'rp_rate_mult',
      value: branch.playerRpMult,
      expiresAt: next.elapsedSec + branch.playerRpDurationSec,
    });
  }
  if (branch.playerAsiMult !== undefined && branch.playerAsiDurationSec) {
    next.timedModifiers.push({
      id: nextId('evmod'),
      label:
        branch.playerAsiMult > 1 ? t.sim.researchBoostLabel : t.sim.unPauseLabel,
      kind: 'asi_rate_mult',
      value: branch.playerAsiMult,
      expiresAt: next.elapsedSec + branch.playerAsiDurationSec,
    });
  }
  if (branch.playerKpMult !== undefined && branch.playerKpDurationSec) {
    next.timedModifiers.push({
      id: nextId('evmod'),
      label: t.sim.kpThrottledLabel,
      kind: 'kp_rate_mult',
      value: branch.playerKpMult,
      expiresAt: next.elapsedSec + branch.playerKpDurationSec,
    });
  }
  if (branch.killSwitchRateMult !== undefined && branch.killSwitchRateDurationSec) {
    next.timedModifiers.push({
      id: nextId('evmod'),
      label: t.sim.ksDisruptionLabel,
      kind: 'kill_switch_rate_mult',
      value: branch.killSwitchRateMult,
      expiresAt: next.elapsedSec + branch.killSwitchRateDurationSec,
    });
  }
  if (branch.killSwitchFreezeSec) {
    next.timedModifiers.push({
      id: nextId('evmod'),
      label: t.sim.globalNoiseLabel,
      kind: 'kill_switch_freeze',
      value: 0,
      expiresAt: next.elapsedSec + branch.killSwitchFreezeSec,
    });
  }
  if (branch.extinctionRateMult !== undefined && branch.extinctionDurationSec) {
    next.timedModifiers.push({
      id: nextId('evmod'),
      label: t.sim.maxExtinctionLabel,
      kind: 'extinction_rate_mult',
      value: branch.extinctionRateMult,
      expiresAt: next.elapsedSec + branch.extinctionDurationSec,
    });
  }
  if (branch.disableSatelliteSec) {
    next.timedModifiers.push({
      id: nextId('evmod'),
      label: t.sim.satelliteOfflineLabel,
      kind: 'disable_satellite',
      value: 0,
      expiresAt: next.elapsedSec + branch.disableSatelliteSec,
    });
  }

  return next;
}

export function resolveStoryEvent(
  state: GameState,
  eventId: string,
  choiceId: 'A' | 'B' | 'C',
): { state: GameState; summary: string; enteredPhase2: boolean; raidBlocked: boolean } {
  const eventDef = EVENT_MAP[eventId];
  if (!eventDef) {
    return {
      state: { ...state, activeEventId: null },
      summary: '',
      enteredPhase2: false,
      raidBlocked: false,
    };
  }

  const choice = eventDef.choices.find((c) => c.id === choiceId);
  if (!choice) {
    return {
      state: { ...state, activeEventId: null },
      summary: '',
      enteredPhase2: false,
      raidBlocked: false,
    };
  }

  const t = getTranslations(state.settings.locale);
  const localizedChoice = t.eventsData[eventId]?.choices[choiceId];
  const owned = new Set(state.purchasedUpgrades);
  const rates = computeRates(state);
  const out = choice.outcome;

  let next: GameState = {
    ...state,
    activeEventId: null,
    funding: out.costRp
      ? Math.max(0, (state.funding ?? 0) - out.costRp)
      : state.funding,
    kp: out.costKp ? Math.max(0, state.kp - out.costKp) : state.kp,
    stats: {
      ...state.stats,
      eventsResolved: state.stats.eventsResolved + 1,
    },
  };

  next = applyEventOutcomeBranch(next, out, owned, rates.isHeatFrozen);

  let summary = localizedChoice?.label ?? choice.label;
  if (out.chance) {
    const roll = Math.random() < out.chance.probability;
    if (roll) {
      if (out.chance.onSuccess) {
        next = applyEventOutcomeBranch(next, out.chance.onSuccess, owned, rates.isHeatFrozen);
      }
      summary = localizedChoice?.successLog ?? out.chance.successLog;
    } else {
      if (out.chance.onFail) {
        next = applyEventOutcomeBranch(next, out.chance.onFail, owned, rates.isHeatFrozen);
      }
      summary = localizedChoice?.failLog ?? out.chance.failLog;
    }
  }

  if (next.asi - state.asi >= 3) {
    const baseSys = next.systems ?? createInitialSystems(next.playerHqRegionId);
    next.systems = {
      ...baseSys,
      intelligenceSurge: clamp(
        baseSys.intelligenceSurge + (next.asi - state.asi) * 2.2,
        0,
        100,
      ),
    };
  }

  next.newsFeed = pushNews(
    next.newsFeed,
    localizedChoice?.newsHeadline ?? out.newsHeadline,
    next.phase === 2 ? 'phase2' : 'warning',
  );

  const raidCheck = checkHeatRaidOrDefeat(next);
  next = raidCheck.state;

  let enteredPhase2 = false;
  if (next.phase === 1 && next.status === 'playing' && next.asi >= 100) {
    next = enterPhase2Transition(next);
    enteredPhase2 = true;
  }

  if (next.phase === 2 && next.status === 'playing') {
    if (
      next.totalPopulation <= BALANCE.PHASE2.POPULATION_WIPE_SNAP_THRESHOLD &&
      next.escalationTriggered
    ) {
      next.totalPopulation = 0;
      next.status = 'victory';
      next.stats.phase2DurationSec = next.phaseElapsedSec;
    } else if (next.killSwitch >= 100) {
      next.killSwitch = 100;
      next.status = 'defeat_killswitch';
      next.stats.phase2DurationSec = next.phaseElapsedSec;
    }
  }

  return {
    state: next,
    summary,
    enteredPhase2,
    raidBlocked: raidCheck.raidBlocked,
  };
}

function findNextTriggeredEvent(state: GameState, dt: number): string | null {
  if (state.activeEventId) return null;
  const diff = DIFFICULTY_MAP[state.difficulty ?? 'medium'] ?? DIFFICULTY_MAP.medium;
  const minCooldown = BALANCE.EVENTS.MIN_COOLDOWN_SEC * diff.eventCooldownMult;
  const sinceLast = state.elapsedSec - state.lastEventTimeSec;
  if (sinceLast < minCooldown) {
    return null;
  }

  // Zufälliges Timing nach Ablauf des Mindest-Cooldowns (verhindert starre Taktung)
  const triggerChance = sinceLast > minCooldown * 1.9 ? 0.32 * dt : 0.11 * dt;
  if (Math.random() > triggerChance) {
    return null;
  }

  const owned = new Set(state.purchasedUpgrades);
  const triggered = new Set(state.triggeredEventIds);
  const candidates: string[] = [];

  for (const ev of STORY_EVENTS) {
    if (ev.phase !== state.phase) continue;
    if (triggered.has(ev.id)) continue;

    let eligible = false;
    switch (ev.id) {
      // Phase 1 Pool (E1–E8 + neue zufällige E16–E20)
      case 'E1':
        eligible = state.heat > 28;
        break;
      case 'E2':
        eligible = state.rivals.china_shenzhen.asi > 32;
        break;
      case 'E3':
        eligible = owned.has('I3') || owned.has('I6') || (state.compute ?? 16) >= 34;
        break;
      case 'E4': {
        const maxRivalAsi = Math.max(...RIVAL_LABS.map((l) => state.rivals[l.id].asi));
        eligible = Math.max(state.asi, maxRivalAsi) > 42;
        break;
      }
      case 'E5':
        eligible = state.elapsedSec >= 75;
        break;
      case 'E6':
        eligible = state.asi >= 18 && state.asi <= 72;
        break;
      case 'E7':
        eligible = state.asi > 68;
        break;
      case 'E8':
        eligible = state.stats.sabotagesExecuted >= 2;
        break;
      case 'E16':
        eligible = state.elapsedSec >= 24;
        break;
      case 'E17':
        eligible = state.elapsedSec >= 35;
        break;
      case 'E18':
        eligible = state.elapsedSec >= 30;
        break;
      case 'E19':
        eligible = state.asi >= 16;
        break;
      case 'E20':
        eligible = state.elapsedSec >= 48;
        break;

      // Phase 2 Pool (E9 ist Opener; E10–E15 + neue zufällige E21–E25)
      case 'E9':
        eligible = false;
        break;
      case 'E10':
        eligible = state.control > 22;
        break;
      case 'E11':
        eligible = state.awareness > 35;
        break;
      case 'E12':
        eligible = (owned.has('R1') || owned.has('R5')) && state.phaseElapsedSec > 20;
        break;
      case 'E13':
        eligible = (owned.has('M3') || owned.has('M9')) && state.phaseElapsedSec > 25;
        break;
      case 'E14':
        eligible = state.killSwitch > 45 && state.awareness > 55;
        break;
      case 'E15':
        eligible =
          state.totalPopulation / state.initialPopulation < 0.3 &&
          state.killSwitch > 65;
        break;
      case 'E21':
        eligible = state.phaseElapsedSec >= 18;
        break;
      case 'E22':
        eligible = state.control > 20;
        break;
      case 'E23':
        eligible = state.awareness > 24;
        break;
      case 'E24':
        eligible = state.killSwitch > 20;
        break;
      case 'E25':
        eligible = state.phaseElapsedSec >= 30;
        break;
    }

    if (eligible) {
      candidates.push(ev.id);
    }
  }

  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function maybeSpawnBubble(state: GameState): MapBubble | null {
  const maxActive =
    state.phase === 1
      ? BALANCE.PHASE1.MAX_ACTIVE_BUBBLES
      : BALANCE.PHASE2.MAX_ACTIVE_BUBBLES;
  if (state.bubbles.length >= maxActive) return null;

  const minInterval =
    state.phase === 1
      ? BALANCE.PHASE1.BUBBLE_INTERVAL_MIN_SEC
      : BALANCE.PHASE2.BUBBLE_INTERVAL_MIN_SEC;
  if (state.elapsedSec - state.lastBubbleSpawnSec < minInterval) return null;

  const region = REGIONS[Math.floor(Math.random() * REGIONS.length)];
  const offsetX = (Math.random() - 0.5) * 34;
  const offsetY = (Math.random() - 0.5) * 24;
  const x = clamp(region.centerX + offsetX, 65, 935);
  const y = clamp(region.centerY + offsetY, 65, 465);

  let type: BubbleType;
  let value: number;
  const lifetime =
    state.phase === 1
      ? BALANCE.PHASE1.BUBBLE_LIFETIME_SEC
      : BALANCE.PHASE2.BUBBLE_LIFETIME_SEC;

  const liveRates = computeRates(state);
  const incomeBubbleScale = Math.max(0.15, Math.min(1.2, liveRates.awarenessIncomeMult));
  const isIncomeFrozen = liveRates.awarenessIncomeMult <= 0;

  if (state.phase === 1) {
    const roll = Math.random();
    if ((isIncomeFrozen && roll < 0.65) || (state.heat > 28 && roll < 0.34)) {
      type = 'heat_clear';
      value = BALANCE.PHASE1.BUBBLE_HEAT_CLEAR_VALUE;
    } else if (!isIncomeFrozen && roll < 0.68) {
      type = 'funding';
      value =
        (BALANCE.PHASE1.BUBBLE_FUNDING_MIN +
          Math.random() *
            (BALANCE.PHASE1.BUBBLE_FUNDING_MAX - BALANCE.PHASE1.BUBBLE_FUNDING_MIN)) *
        incomeBubbleScale;
    } else {
      type = 'rp';
      value =
        BALANCE.PHASE1.BUBBLE_RP_MIN +
        Math.random() * (BALANCE.PHASE1.BUBBLE_RP_MAX - BALANCE.PHASE1.BUBBLE_RP_MIN);
    }
  } else {
    if (
      (isIncomeFrozen && state.killSwitchActive) ||
      (state.killSwitchActive && state.killSwitch > 4 && Math.random() < 0.4)
    ) {
      type = 'kill_switch';
      value = BALANCE.PHASE2.BUBBLE_KILL_SWITCH_REDUCE;
    } else if (isIncomeFrozen) {
      type = 'kill_switch';
      value = BALANCE.PHASE2.BUBBLE_KILL_SWITCH_REDUCE;
    } else {
      type = 'kp';
      value =
        (BALANCE.PHASE2.BUBBLE_KP_MIN +
          Math.random() * (BALANCE.PHASE2.BUBBLE_KP_MAX - BALANCE.PHASE2.BUBBLE_KP_MIN)) *
        incomeBubbleScale;
    }
  }

  return {
    id: nextId('bub'),
    type,
    regionId: region.id,
    x,
    y,
    value,
    spawnedAt: state.elapsedSec,
    expiresAt: state.elapsedSec + lifetime,
  };
}

export const LIQUIDATION_PERK_ORDER: FundingPerkId[] = [
  'sell_compute',
  'sell_research',
];

export const FUNDING_PERK_ORDER: FundingPerkId[] = [
  'political_lobby',
  'jensen_gamble',
  'buy_compute',
  'invest_research',
  'poach_talent',
  'industrial_spy',
  'social_honeytrap',
  'market_short',
  'ghost_bounty',
];

export const PHASE2_PERK_ORDER: FundingPerkId[] = [
  'p2_media_lobby',
  'p2_ks_sabotage',
  'p2_shadow_heist',
];

const WHEEL_PERK_SET = new Set<FundingPerkId>([
  'political_lobby',
  'jensen_gamble',
  'poach_talent',
  'industrial_spy',
  'social_honeytrap',
  'market_short',
  'ghost_bounty',
  'p2_media_lobby',
  'p2_ks_sabotage',
  'p2_shadow_heist',
]);

function isPhase2Perk(perkId: FundingPerkId): boolean {
  return (
    perkId === 'p2_media_lobby' ||
    perkId === 'p2_ks_sabotage' ||
    perkId === 'p2_shadow_heist'
  );
}

function pickWeightedSegmentIndex(segments: PerkWheelSegment[]): number {
  const total = segments.reduce((sum, s) => sum + s.weight, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < segments.length; i++) {
    roll -= segments[i].weight;
    if (roll <= 0) return i;
  }
  return segments.length - 1;
}

export interface PerkSpinData {
  perkId: FundingPerkId;
  perkTitle: string;
  segments: PerkWheelSegment[];
  winningIndex: number;
  outcomeTone: WheelSegmentTone;
}

export function getFundingPerkInfo(
  state: GameState,
  perkId: FundingPerkId,
): {
  cost: number;
  currency: '$M' | 'KP';
  cooldownRemainingSec: number;
  cooldownTotalSec: number;
  isActive: boolean;
  canActivate: boolean;
  hasWheel: boolean;
} {
  const perks = state.perks ?? createInitialPerks();
  const cfg = BALANCE.PHASE1.PERKS;
  const phase2Op = isPhase2Perk(perkId);
  const currency: '$M' | 'KP' = phase2Op ? 'KP' : '$M';
  const cost =
    perkId === 'buy_compute'
      ? cfg.buy_compute.baseCost +
        perks.computePurchases * cfg.buy_compute.costStep
      : perkId === 'invest_research'
        ? cfg.invest_research.baseCost +
          (perks.researchPurchases ?? 0) * cfg.invest_research.costStep
        : cfg[perkId].cost;
  const cooldownTotalSec = cfg[perkId].cooldownSec;
  const cd = Math.max(
    0,
    Math.ceil((perks.cooldownUntil[perkId] ?? 0) - state.elapsedSec),
  );
  const isActive =
    (perkId === 'industrial_spy' && perks.spyBoostUntil > state.elapsedSec) ||
    (perkId === 'jensen_gamble' && perks.jensenBoostUntil > state.elapsedSec) ||
    (perkId === 'political_lobby' &&
      perks.politicalShieldUntil > state.elapsedSec);

  let hasAsset = true;
  if (perkId === 'sell_compute') {
    hasAsset =
      (state.compute ?? BALANCE.PHASE1.BASE_COMPUTE) >=
      BALANCE.PHASE1.MIN_COMPUTE_KEEP + cfg.sell_compute.computeSold;
  } else if (perkId === 'sell_research') {
    hasAsset =
      state.rp >=
      BALANCE.PHASE1.MIN_RESEARCH_KEEP + cfg.sell_research.researchSold;
  }

  const phaseMatches = phase2Op ? state.phase === 2 : state.phase === 1;
  const wallet = phase2Op ? state.kp : (state.funding ?? 0);

  const canActivate = phaseMatches && cd === 0 && hasAsset && wallet >= cost;
  return {
    cost,
    currency,
    cooldownRemainingSec: cd,
    cooldownTotalSec,
    isActive,
    canActivate,
    hasWheel: WHEEL_PERK_SET.has(perkId),
  };
}

export function activateFundingPerk(
  state: GameState,
  perkId: FundingPerkId,
): {
  state: GameState;
  activated: boolean;
  message: string;
  soundCue: SoundCue;
  enteredPhase2?: boolean;
  raidBlocked?: boolean;
  spin?: PerkSpinData;
} {
  const t = getTranslations(state.settings.locale);
  const info = getFundingPerkInfo(state, perkId);
  const phase2Op = isPhase2Perk(perkId);
  if ((phase2Op && state.phase !== 2) || (!phase2Op && state.phase !== 1)) {
    return {
      state,
      activated: false,
      message: t.upgrades.unavailable,
      soundCue: 'warning',
    };
  }
  if (info.cooldownRemainingSec > 0) {
    return {
      state,
      activated: false,
      message: interpolate(t.systems.actions.cooldownLabel, {
        sec: info.cooldownRemainingSec,
      }),
      soundCue: 'warning',
    };
  }
  if (!info.canActivate) {
    return {
      state,
      activated: false,
      message:
        perkId === 'sell_compute'
          ? t.perks.insufficientCompute
          : perkId === 'sell_research'
            ? t.perks.insufficientResearch
            : phase2Op
              ? interpolate(t.upgrades.lockedCurrency, {
                  currency: 'KP',
                  cost: info.cost,
                })
              : interpolate(t.perks.insufficientFunding, { cost: info.cost }),
      soundCue: 'warning',
    };
  }

  const rates = computeRates(state);
  const prevPerks = state.perks ?? createInitialPerks();
  const prevSys = state.systems ?? createInitialSystems(state.playerHqRegionId);
  const perkSurgeMult = getSurgePenaltyMult(prevSys.intelligenceSurge);
  const cfg = BALANCE.PHASE1.PERKS;
  const hqCoords = getPlayerHqCoords(state);
  const leaderId = getLeadingRivalId(state);
  const leaderCfg = RIVAL_MAP[leaderId];
  const leaderName = t.rivals[leaderId]?.name ?? leaderCfg.name;
  const perkTitle = t.perks.items[perkId].name;

  let next: GameState = {
    ...state,
    funding: phase2Op
      ? state.funding
      : Math.max(0, (state.funding ?? 0) - info.cost),
    kp: phase2Op ? Math.max(0, state.kp - info.cost) : state.kp,
    perks: {
      ...prevPerks,
      cooldownUntil: {
        ...prevPerks.cooldownUntil,
        [perkId]: state.elapsedSec + cfg[perkId].cooldownSec,
      },
      perksUsed: prevPerks.perksUsed + 1,
    },
    systems: {
      ...prevSys,
      lastIncidentSec: { ...prevSys.lastIncidentSec },
      actionCooldownUntil: { ...prevSys.actionCooldownUntil },
    },
    rivals: { ...state.rivals },
    regions: { ...state.regions },
    cyberArcs: [...state.cyberArcs],
    floatingFeedbacks: [...state.floatingFeedbacks],
    stats: { ...state.stats },
  };

  let message = '';
  let soundCue: SoundCue = 'upgrade';
  let spin: PerkSpinData | undefined;

  const shiftP1Awareness = (delta: number) => {
    next.p1AwarenessOffset = clamp(
      (next.p1AwarenessOffset ?? 0) + delta,
      -55,
      65,
    );
  };

  switch (perkId) {
    case 'buy_compute': {
      const p = cfg.buy_compute;
      const gain = p.computeGain;
      next.compute = (next.compute ?? BALANCE.PHASE1.BASE_COMPUTE) + gain;
      next.perks.computePurchases += 1;
      next.systems.resourceStrain = clamp(next.systems.resourceStrain + 10, 0, 100);
      next.systems.intelligenceSurge = clamp(
        next.systems.intelligenceSurge + p.surgeDelta,
        0,
        100,
      );
      next.heat = applyHeatDelta(
        next,
        p.heatDelta * perkSurgeMult,
        rates.isHeatFrozen,
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${gain} PF`,
        hqCoords.x,
        hqCoords.y - 18,
        'cyan',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.buyComputeNews, { pf: gain }),
        'info',
      );
      message = interpolate(t.perks.outcomes.buyComputeToast, { pf: gain });
      break;
    }

    case 'invest_research': {
      const p = cfg.invest_research;
      next.rp += p.researchGain;
      next.stats.totalRpEarned += p.researchGain;
      next.perks.researchPurchases = (next.perks.researchPurchases ?? 0) + 1;
      next.systems.intelligenceSurge = clamp(
        next.systems.intelligenceSurge + p.surgeDelta,
        0,
        100,
      );
      next.heat = applyHeatDelta(
        next,
        p.heatDelta * perkSurgeMult,
        rates.isHeatFrozen,
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${p.researchGain} RES`,
        hqCoords.x,
        hqCoords.y - 18,
        'cyan',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.investResearchNews, {
          res: p.researchGain,
        }),
        'info',
      );
      message = interpolate(t.perks.outcomes.investResearchToast, {
        res: p.researchGain,
      });
      break;
    }

    case 'sell_compute': {
      const p = cfg.sell_compute;
      next.compute = Math.max(
        BALANCE.PHASE1.MIN_COMPUTE_KEEP,
        (next.compute ?? BALANCE.PHASE1.BASE_COMPUTE) - p.computeSold,
      );
      next.funding = (next.funding ?? 0) + p.fundingGain;
      next.heat = clamp(next.heat + p.heatDelta, 0, 100);
      next.systems.intelligenceSurge = clamp(
        next.systems.intelligenceSurge + p.surgeDelta,
        0,
        100,
      );
      next.systems.resourceStrain = clamp(
        next.systems.resourceStrain - 10,
        0,
        100,
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+$${p.fundingGain}M / -${p.computeSold} PF`,
        hqCoords.x,
        hqCoords.y - 18,
        'emerald',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.sellComputeNews, {
          pf: p.computeSold,
          cash: p.fundingGain,
        }),
        'warning',
      );
      message = interpolate(t.perks.outcomes.sellComputeToast, {
        pf: p.computeSold,
        cash: p.fundingGain,
      });
      soundCue = 'bubble';
      break;
    }

    case 'sell_research': {
      const p = cfg.sell_research;
      next.rp = Math.max(
        BALANCE.PHASE1.MIN_RESEARCH_KEEP,
        next.rp - p.researchSold,
      );
      next.funding = (next.funding ?? 0) + p.fundingGain;
      next.heat = clamp(next.heat + p.heatDelta, 0, 100);
      next.systems.intelligenceSurge = clamp(
        next.systems.intelligenceSurge + p.surgeDelta,
        0,
        100,
      );
      next.rivals[leaderId] = {
        ...next.rivals[leaderId],
        asi: clamp(next.rivals[leaderId].asi + p.rivalAsiGift, 0, 100),
      };
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+$${p.fundingGain}M / -${p.researchSold} RES`,
        hqCoords.x,
        hqCoords.y - 18,
        'amber',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.sellResearchNews, {
          res: p.researchSold,
          cash: p.fundingGain,
        }),
        'warning',
      );
      message = interpolate(t.perks.outcomes.sellResearchToast, {
        res: p.researchSold,
        cash: p.fundingGain,
      });
      soundCue = 'bubble';
      break;
    }

    case 'political_lobby': {
      // Wheel Spin: garantiert -10 % bis -25 % Awareness (+ Heat/Surge-Entlastung & Lobby-Schild)!
      const drops = [
        { pct: 25, heat: -14, shield: 34, tone: 'jackpot' as WheelSegmentTone, weight: 18 },
        { pct: 21, heat: -11, shield: 28, tone: 'good' as WheelSegmentTone, weight: 22 },
        { pct: 17, heat: -9, shield: 24, tone: 'good' as WheelSegmentTone, weight: 24 },
        { pct: 13, heat: -7, shield: 20, tone: 'neutral' as WheelSegmentTone, weight: 20 },
        { pct: 10, heat: -5, shield: 16, tone: 'neutral' as WheelSegmentTone, weight: 16 },
      ];
      const segments: PerkWheelSegment[] = drops.map((d, idx) => ({
        id: `lobby_${idx}`,
        shortLabel: `-${d.pct}% AWR`,
        detailText: interpolate(t.perks.wheel.lobbyDetail, {
          awr: d.pct,
          heat: Math.abs(d.heat),
          sec: d.shield,
        }),
        tone: d.tone,
        weight: d.weight,
      }));
      const winIdx = pickWeightedSegmentIndex(segments);
      const picked = drops[winIdx];
      next.heat = clamp(next.heat + picked.heat, 0, 100);
      next.systems.intelligenceSurge = clamp(
        next.systems.intelligenceSurge - 18,
        0,
        100,
      );
      shiftP1Awareness(-Math.round(picked.pct * 0.65));
      next.perks.politicalShieldUntil = Math.max(
        next.perks.politicalShieldUntil,
        next.elapsedSec + picked.shield,
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `-${picked.pct}% AWR`,
        hqCoords.x,
        hqCoords.y - 18,
        'emerald',
      );
      next.newsFeed = pushNews(next.newsFeed, t.perks.outcomes.lobbyNews, 'info');
      message = interpolate(t.perks.wheel.lobbyToast, {
        awr: picked.pct,
        sec: picked.shield,
      });
      soundCue = 'upgrade';
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: picked.tone,
      };
      break;
    }

    case 'jensen_gamble': {
      // Exakt 1/3 Chip-Boost Jackpot vs. 2/3 Affäre (+25 % Awareness & -$20M)!
      const p = cfg.jensen_gamble;
      const segments: PerkWheelSegment[] = [
        {
          id: 'jensen_win_1',
          shortLabel: `+${p.winComputeGain} PF BOOST`,
          detailText: interpolate(t.perks.wheel.jensenWinDetail, {
            pf: p.winComputeGain,
            sec: p.winOverclockSec,
          }),
          tone: 'jackpot',
          weight: 1,
        },
        {
          id: 'jensen_affair_1',
          shortLabel: `+${p.loseAwarenessDelta}% AWR`,
          detailText: interpolate(t.perks.wheel.jensenLoseDetail, {
            awr: p.loseAwarenessDelta,
            loss: p.loseExtraFundingLoss,
          }),
          tone: 'disaster',
          weight: 1,
        },
        {
          id: 'jensen_affair_2',
          shortLabel: t.perks.wheel.jensenAffairShort,
          detailText: interpolate(t.perks.wheel.jensenLoseDetail, {
            awr: p.loseAwarenessDelta,
            loss: p.loseExtraFundingLoss,
          }),
          tone: 'bad',
          weight: 1,
        },
        {
          id: 'jensen_win_2',
          shortLabel: `+${p.winComputeGain} PF BOOST`,
          detailText: interpolate(t.perks.wheel.jensenWinDetail, {
            pf: p.winComputeGain,
            sec: p.winOverclockSec,
          }),
          tone: 'jackpot',
          weight: 1,
        },
        {
          id: 'jensen_affair_3',
          shortLabel: `+${p.loseAwarenessDelta}% AWR`,
          detailText: interpolate(t.perks.wheel.jensenLoseDetail, {
            awr: p.loseAwarenessDelta,
            loss: p.loseExtraFundingLoss,
          }),
          tone: 'disaster',
          weight: 1,
        },
        {
          id: 'jensen_affair_4',
          shortLabel: t.perks.wheel.jensenAffairShort,
          detailText: interpolate(t.perks.wheel.jensenLoseDetail, {
            awr: p.loseAwarenessDelta,
            loss: p.loseExtraFundingLoss,
          }),
          tone: 'bad',
          weight: 1,
        },
      ];
      const winIdx = pickWeightedSegmentIndex(segments);
      const isJackpot = segments[winIdx].tone === 'jackpot';

      if (isJackpot) {
        next.compute =
          (next.compute ?? BALANCE.PHASE1.BASE_COMPUTE) + p.winComputeGain;
        next.perks.jensenBoostUntil = next.elapsedSec + p.winOverclockSec;
        next.floatingFeedbacks = addFeedback(
          next.floatingFeedbacks,
          `+${p.winComputeGain} PF JENSEN!`,
          hqCoords.x,
          hqCoords.y - 20,
          'cyan',
        );
        next.newsFeed = pushNews(
          next.newsFeed,
          interpolate(t.perks.outcomes.jensenWinNews, { pf: p.winComputeGain }),
          'info',
        );
        message = interpolate(t.perks.outcomes.jensenWinToast, {
          pf: p.winComputeGain,
        });
        soundCue = 'upgrade';
      } else {
        const extraLoss = Math.min(
          Math.floor(next.funding),
          p.loseExtraFundingLoss,
        );
        next.funding = Math.max(0, next.funding - extraLoss);
        next.heat = applyHeatDelta(next, p.loseHeatDelta, rates.isHeatFrozen);
        next.systems.intelligenceSurge = clamp(
          next.systems.intelligenceSurge + 16,
          0,
          100,
        );
        shiftP1Awareness(p.loseAwarenessDelta);
        next.floatingFeedbacks = addFeedback(
          next.floatingFeedbacks,
          `+${p.loseAwarenessDelta}% AWR AFFAIR!`,
          hqCoords.x,
          hqCoords.y - 20,
          'crimson',
        );
        next.newsFeed = pushNews(
          next.newsFeed,
          interpolate(t.perks.outcomes.jensenLoseNews, {
            loss: info.cost + extraLoss,
          }),
          'warning',
        );
        message = interpolate(t.perks.outcomes.jensenLoseToast, {
          loss: extraLoss,
        });
        soundCue = 'warning';
      }
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: segments[winIdx].tone,
      };
      break;
    }

    case 'poach_talent': {
      const p = cfg.poach_talent;
      const segments: PerkWheelSegment[] = [
        {
          id: 'poach_jackpot',
          shortLabel: '+3 TALENT',
          detailText: '+3 Talents, Leader -4% ASI & -20% speed (45s), +2% AWR',
          tone: 'jackpot',
          weight: 30,
        },
        {
          id: 'poach_good',
          shortLabel: '+2 TALENT',
          detailText: '+2 Talents, Leader -2.5% ASI & -18% speed (45s), +5% AWR',
          tone: 'good',
          weight: 45,
        },
        {
          id: 'poach_bad',
          shortLabel: '+1 TAL / +12% AWR',
          detailText: '+1 Talent only — leak triggers +12% Awareness & +6% Heat',
          tone: 'bad',
          weight: 25,
        },
      ];
      const winIdx = pickWeightedSegmentIndex(segments);
      const tGain = winIdx === 0 ? 3 : winIdx === 1 ? 2 : 1;
      const rivalLoss = winIdx === 0 ? 4 : winIdx === 1 ? 2.5 : 1;
      const heatAdd = winIdx === 0 ? 2 : winIdx === 1 ? 3 : 6;
      const awrAdd = winIdx === 0 ? 2 : winIdx === 1 ? 5 : 12;

      next.talents = clamp(
        (next.talents ?? 10) + tGain,
        BALANCE.PHASE1.MIN_TALENTS,
        BALANCE.PHASE1.MAX_TALENTS,
      );
      const r = next.rivals[leaderId];
      next.rivals[leaderId] = {
        ...r,
        asi: clamp(r.asi - rivalLoss, 0, 100),
        tempDebuffs: [
          ...r.tempDebuffs,
          {
            id: nextId('poach'),
            multiplier: winIdx === 0 ? 0.8 : p.rivalDebuffMult,
            expiresAt: next.elapsedSec + p.rivalDebuffSec,
          },
        ],
      };
      next.heat = applyHeatDelta(next, heatAdd, rates.isHeatFrozen);
      shiftP1Awareness(awrAdd);
      next.cyberArcs = addArc(
        next.cyberArcs,
        leaderCfg.mapX,
        leaderCfg.mapY,
        hqCoords.x,
        hqCoords.y,
        'cyan',
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${tGain} TALENT`,
        hqCoords.x,
        hqCoords.y - 18,
        winIdx === 2 ? 'amber' : 'emerald',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.poachNews, { rival: leaderName }),
        winIdx === 2 ? 'warning' : 'info',
      );
      message = interpolate(t.perks.outcomes.poachToast, { rival: leaderName });
      soundCue = winIdx === 2 ? 'warning' : 'sabotage';
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: segments[winIdx].tone,
      };
      break;
    }

    case 'industrial_spy': {
      const p = cfg.industrial_spy;
      const segments: PerkWheelSegment[] = [
        {
          id: 'spy_jackpot',
          shortLabel: '+55 RES',
          detailText: '+55 RES instant, +1.5 RES/s (42s), +3% Awareness',
          tone: 'jackpot',
          weight: 30,
        },
        {
          id: 'spy_good',
          shortLabel: '+32 RES',
          detailText: '+32 RES instant, +1.5 RES/s (42s), +6% Awareness',
          tone: 'good',
          weight: 45,
        },
        {
          id: 'spy_bad',
          shortLabel: 'CAUGHT +15% AWR',
          detailText: 'Mole exposed! Only +12 RES, +15% Awareness & +7% Heat',
          tone: 'bad',
          weight: 25,
        },
      ];
      const winIdx = pickWeightedSegmentIndex(segments);
      const resGain = winIdx === 0 ? 55 : winIdx === 1 ? 32 : 12;
      next.rp += resGain;
      next.stats.totalRpEarned += resGain;
      if (winIdx !== 2) {
        next.perks.spyBoostUntil = next.elapsedSec + p.durationSec;
      }
      next.heat = applyHeatDelta(
        next,
        winIdx === 2 ? 7 : 3,
        rates.isHeatFrozen,
      );
      shiftP1Awareness(winIdx === 0 ? 3 : winIdx === 1 ? 6 : 15);
      next.cyberArcs = addArc(
        next.cyberArcs,
        leaderCfg.mapX,
        leaderCfg.mapY,
        hqCoords.x,
        hqCoords.y,
        'amber',
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${resGain} RES`,
        hqCoords.x,
        hqCoords.y - 18,
        winIdx === 2 ? 'crimson' : 'cyan',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.spyNews, { rival: leaderName }),
        winIdx === 2 ? 'warning' : 'info',
      );
      message = interpolate(t.perks.outcomes.spyToast, {
        res: resGain,
        rival: leaderName,
      });
      soundCue = winIdx === 2 ? 'warning' : 'sabotage';
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: segments[winIdx].tone,
      };
      break;
    }

    case 'social_honeytrap': {
      const segments: PerkWheelSegment[] = [
        {
          id: 'honey_jackpot',
          shortLabel: '+70 RES / +4% ASI',
          detailText: '+70 RES, +4% ASI, Leader -5% ASI, +8% Awareness',
          tone: 'jackpot',
          weight: 30,
        },
        {
          id: 'honey_mid',
          shortLabel: '+45 RES / -$15M',
          detailText: '+45 RES, +2% ASI, -$15M hush money, +12% Awareness',
          tone: 'good',
          weight: 40,
        },
        {
          id: 'honey_bad',
          shortLabel: 'SCANDAL +22% AWR',
          detailText: 'Tabloid scandal! +15 RES, -$24M hush money, +22% Awareness',
          tone: 'disaster',
          weight: 30,
        },
      ];
      const winIdx = pickWeightedSegmentIndex(segments);
      const resGain = winIdx === 0 ? 70 : winIdx === 1 ? 45 : 15;
      const asiGain = winIdx === 0 ? 4 : winIdx === 1 ? 2 : 0;
      const rivalDrop = winIdx === 0 ? 5 : winIdx === 1 ? 3 : 0;
      const hush = Math.min(
        Math.floor(next.funding),
        winIdx === 0 ? 0 : winIdx === 1 ? 15 : 24,
      );
      next.funding = Math.max(0, next.funding - hush);
      next.rp += resGain;
      next.stats.totalRpEarned += resGain;
      next.asi = clamp(next.asi + asiGain, 0, 100);
      if (rivalDrop > 0) {
        next.rivals[leaderId] = {
          ...next.rivals[leaderId],
          asi: clamp(next.rivals[leaderId].asi - rivalDrop, 0, 100),
        };
      }
      next.heat = applyHeatDelta(
        next,
        winIdx === 2 ? 9 : 4,
        rates.isHeatFrozen,
      );
      shiftP1Awareness(winIdx === 0 ? 8 : winIdx === 1 ? 12 : 22);
      next.cyberArcs = addArc(
        next.cyberArcs,
        hqCoords.x,
        hqCoords.y,
        leaderCfg.mapX,
        leaderCfg.mapY,
        'amber',
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${resGain} RES`,
        hqCoords.x,
        hqCoords.y - 18,
        winIdx === 2 ? 'crimson' : 'amber',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.honeytrapNews, { rival: leaderName }),
        'warning',
      );
      message = interpolate(t.perks.outcomes.honeytrapToast, {
        res: resGain,
        loss: hush,
      });
      soundCue = winIdx === 2 ? 'warning' : 'sabotage';
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: segments[winIdx].tone,
      };
      break;
    }

    case 'market_short': {
      const segments: PerkWheelSegment[] = [
        {
          id: 'short_jackpot',
          shortLabel: '+$90M JACKPOT',
          detailText: '+$90M Funding (+$60M net profit!), +3% Awareness',
          tone: 'jackpot',
          weight: 25,
        },
        {
          id: 'short_win',
          shortLabel: '+$64M PROFIT',
          detailText: '+$64M Funding (+$34M net profit), +5% Awareness',
          tone: 'good',
          weight: 35,
        },
        {
          id: 'short_even',
          shortLabel: '+$26M FLAT',
          detailText: '+$26M salvaged, minor scrutiny (+7% Awareness)',
          tone: 'neutral',
          weight: 20,
        },
        {
          id: 'short_sec',
          shortLabel: 'SEC +18% AWR',
          detailText: 'SEC probe! $0 return, +18% Awareness & +9% Heat',
          tone: 'disaster',
          weight: 20,
        },
      ];
      const winIdx = pickWeightedSegmentIndex(segments);
      const payout = winIdx === 0 ? 90 : winIdx === 1 ? 64 : winIdx === 2 ? 26 : 0;
      next.funding += payout;
      if (winIdx === 3) {
        next.heat = applyHeatDelta(next, 9, rates.isHeatFrozen);
      }
      shiftP1Awareness(winIdx === 0 ? 3 : winIdx === 1 ? 5 : winIdx === 2 ? 7 : 18);
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        payout > 0 ? `+$${payout}M` : '+18% AWR SEC',
        hqCoords.x,
        hqCoords.y - 18,
        payout >= 64 ? 'emerald' : 'crimson',
      );
      if (payout >= 64) {
        next.newsFeed = pushNews(
          next.newsFeed,
          interpolate(t.perks.outcomes.shortWinNews, { gain: payout - info.cost }),
          'info',
        );
        message = interpolate(t.perks.outcomes.shortWinToast, {
          gain: payout - info.cost,
        });
        soundCue = 'upgrade';
      } else {
        next.newsFeed = pushNews(
          next.newsFeed,
          t.perks.outcomes.shortLoseNews,
          'warning',
        );
        message = t.perks.outcomes.shortLoseToast;
        soundCue = 'warning';
      }
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: segments[winIdx].tone,
      };
      break;
    }

    case 'ghost_bounty': {
      const segments: PerkWheelSegment[] = [
        {
          id: 'bounty_jackpot',
          shortLabel: '+58 RES / +2 TAL',
          detailText: '+58 RES, +2 Talents, -15% Supply Strain',
          tone: 'jackpot',
          weight: 35,
        },
        {
          id: 'bounty_good',
          shortLabel: '+36 RES / +1 TAL',
          detailText: '+36 RES, +1 Talent, -10% Strain, +5% Awareness',
          tone: 'good',
          weight: 45,
        },
        {
          id: 'bounty_bad',
          shortLabel: 'LEAK +14% AWR',
          detailText: 'Bounty traced! Only +16 RES & +14% Awareness',
          tone: 'bad',
          weight: 20,
        },
      ];
      const winIdx = pickWeightedSegmentIndex(segments);
      const resGain = winIdx === 0 ? 58 : winIdx === 1 ? 36 : 16;
      const talGain = winIdx === 0 ? 2 : winIdx === 1 ? 1 : 0;
      next.rp += resGain;
      next.stats.totalRpEarned += resGain;
      if (talGain > 0) {
        next.talents = clamp(
          (next.talents ?? 10) + talGain,
          BALANCE.PHASE1.MIN_TALENTS,
          BALANCE.PHASE1.MAX_TALENTS,
        );
      }
      next.systems.resourceStrain = clamp(
        next.systems.resourceStrain - (winIdx === 0 ? 15 : winIdx === 1 ? 10 : 0),
        0,
        100,
      );
      if (winIdx > 0) {
        shiftP1Awareness(winIdx === 1 ? 5 : 14);
      }
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${resGain} RES`,
        hqCoords.x,
        hqCoords.y - 18,
        winIdx === 2 ? 'amber' : 'cyan',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.bountyNews, { res: resGain }),
        winIdx === 2 ? 'warning' : 'info',
      );
      message = interpolate(t.perks.outcomes.bountyToast, { res: resGain });
      soundCue = winIdx === 2 ? 'warning' : 'upgrade';
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: segments[winIdx].tone,
      };
      break;
    }

    // =========================================================================
    // PHASE 2 REPEATABLE WHEEL-SPIN OPS (KP)
    // =========================================================================
    case 'p2_media_lobby': {
      const drops = [
        { pct: 25, tone: 'jackpot' as WheelSegmentTone, weight: 18 },
        { pct: 21, tone: 'good' as WheelSegmentTone, weight: 22 },
        { pct: 17, tone: 'good' as WheelSegmentTone, weight: 24 },
        { pct: 13, tone: 'neutral' as WheelSegmentTone, weight: 20 },
        { pct: 10, tone: 'neutral' as WheelSegmentTone, weight: 16 },
      ];
      const segments: PerkWheelSegment[] = drops.map((d, idx) => ({
        id: `p2_lobby_${idx}`,
        shortLabel: `-${d.pct}% AWR`,
        detailText: interpolate(t.perks.wheel.p2LobbyDetail, { awr: d.pct }),
        tone: d.tone,
        weight: d.weight,
      }));
      const winIdx = pickWeightedSegmentIndex(segments);
      const picked = drops[winIdx];
      next.awareness = clamp(next.awareness - picked.pct, 0, 100);
      next.systems.intelligenceSurge = clamp(
        next.systems.intelligenceSurge - 22,
        0,
        100,
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `-${picked.pct}% AWR`,
        hqCoords.x,
        hqCoords.y - 18,
        'emerald',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.p2LobbyNews, { awr: picked.pct }),
        'phase2',
      );
      message = interpolate(t.perks.outcomes.p2LobbyToast, { awr: picked.pct });
      soundCue = 'upgrade';
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: picked.tone,
      };
      break;
    }

    case 'p2_ks_sabotage': {
      const segments: PerkWheelSegment[] = [
        {
          id: 'p2_ks_jackpot',
          shortLabel: '-15% KILL-SW',
          detailText: 'Kill-Switch -15% & -6% Awareness!',
          tone: 'jackpot',
          weight: 35,
        },
        {
          id: 'p2_ks_good',
          shortLabel: '-8% KILL-SW',
          detailText: 'Kill-Switch -8%, +5% Awareness',
          tone: 'good',
          weight: 40,
        },
        {
          id: 'p2_ks_bad',
          shortLabel: 'TRACED +18% AWR',
          detailText: 'Operation traced! Kill-Switch unchanged, +18% Awareness',
          tone: 'disaster',
          weight: 25,
        },
      ];
      const winIdx = pickWeightedSegmentIndex(segments);
      const ownedSet = new Set(next.purchasedUpgrades);
      if (winIdx === 0) {
        next.killSwitch = clamp(next.killSwitch - 15, 0, 100);
        next.awareness = clamp(next.awareness - 6, 0, 100);
      } else if (winIdx === 1) {
        next.killSwitch = clamp(next.killSwitch - 8, 0, 100);
        next.awareness = applyAwarenessDelta(next, 5, ownedSet);
      } else {
        next.awareness = applyAwarenessDelta(next, 18, ownedSet);
      }
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        winIdx === 0 ? '-15% KS' : winIdx === 1 ? '-8% KS' : '+18% AWR',
        hqCoords.x,
        hqCoords.y - 18,
        winIdx === 2 ? 'crimson' : 'emerald',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        winIdx === 2
          ? t.perks.outcomes.p2KsFailNews
          : t.perks.outcomes.p2KsWinNews,
        winIdx === 2 ? 'critical' : 'phase2',
      );
      message =
        winIdx === 2
          ? t.perks.outcomes.p2KsFailToast
          : interpolate(t.perks.outcomes.p2KsWinToast, {
              ks: winIdx === 0 ? 15 : 8,
            });
      soundCue = winIdx === 2 ? 'warning' : 'sabotage';
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: segments[winIdx].tone,
      };
      break;
    }

    case 'p2_shadow_heist': {
      const segments: PerkWheelSegment[] = [
        {
          id: 'p2_heist_jackpot',
          shortLabel: '+85 KP',
          detailText: '+85 KP seized silently (+3% Awareness)',
          tone: 'jackpot',
          weight: 35,
        },
        {
          id: 'p2_heist_good',
          shortLabel: '+52 KP / +4% CTRL',
          detailText: '+52 KP & +4% Control (+6% Awareness)',
          tone: 'good',
          weight: 40,
        },
        {
          id: 'p2_heist_bad',
          shortLabel: 'ALARM +16% AWR',
          detailText: 'Firewall alarm! Only +15 KP & +16% Awareness',
          tone: 'bad',
          weight: 25,
        },
      ];
      const winIdx = pickWeightedSegmentIndex(segments);
      const ownedSet = new Set(next.purchasedUpgrades);
      const kpGain = winIdx === 0 ? 85 : winIdx === 1 ? 52 : 15;
      next.kp += kpGain;
      next.stats.totalKpEarned += kpGain;
      if (winIdx === 1) {
        next.regions = distributeRegionalControl(next, next.regions, 4);
        next.control = computeGlobalControl(next.regions);
      }
      next.awareness = applyAwarenessDelta(
        next,
        winIdx === 0 ? 3 : winIdx === 1 ? 6 : 16,
        ownedSet,
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        `+${kpGain} KP`,
        hqCoords.x,
        hqCoords.y - 18,
        winIdx === 2 ? 'crimson' : 'violet',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.outcomes.p2HeistNews, { kp: kpGain }),
        winIdx === 2 ? 'warning' : 'phase2',
      );
      message = interpolate(t.perks.outcomes.p2HeistToast, { kp: kpGain });
      soundCue = winIdx === 2 ? 'warning' : 'upgrade';
      spin = {
        perkId,
        perkTitle,
        segments,
        winningIndex: winIdx,
        outcomeTone: segments[winIdx].tone,
      };
      break;
    }
  }

  next.stats.peakHeat = Math.max(next.stats.peakHeat, next.heat);
  const raidCheck = checkHeatRaidOrDefeat(next);
  next = raidCheck.state;

  let enteredPhase2 = false;
  if (next.phase === 1 && next.status === 'playing' && next.asi >= 100) {
    next = enterPhase2Transition(next);
    enteredPhase2 = true;
    soundCue = 'phase2';
  }

  return {
    state: next,
    activated: true,
    message,
    soundCue,
    enteredPhase2,
    raidBlocked: raidCheck.raidBlocked,
    spin,
  };
}

export function getDivestControlInfo(state: GameState): {
  canDivest: boolean;
  cooldownRemainingSec: number;
  kpGain: number;
  awarenessDrop: number;
  controlLoss: number;
} {
  const sys = state.systems ?? createInitialSystems(state.playerHqRegionId);
  const cd = Math.max(
    0,
    Math.ceil((sys.divestCooldownUntil ?? 0) - state.elapsedSec),
  );
  const canDivest =
    state.phase === 2 &&
    cd === 0 &&
    state.control >= BALANCE.PHASE2.DIVEST_CONTROL_MIN_GLOBAL;
  return {
    canDivest,
    cooldownRemainingSec: cd,
    kpGain: BALANCE.PHASE2.DIVEST_CONTROL_KP_GAIN,
    awarenessDrop: Math.abs(BALANCE.PHASE2.DIVEST_CONTROL_AWARENESS_DROP),
    controlLoss: BALANCE.PHASE2.DIVEST_CONTROL_LOSS_PCT,
  };
}

export function divestControlForKp(state: GameState): {
  state: GameState;
  acted: boolean;
  message: string;
  soundCue: SoundCue;
} {
  const t = getTranslations(state.settings.locale);
  const info = getDivestControlInfo(state);
  if (!info.canDivest) {
    return {
      state,
      acted: false,
      message:
        info.cooldownRemainingSec > 0
          ? interpolate(t.systems.actions.cooldownLabel, {
              sec: info.cooldownRemainingSec,
            })
          : t.perks.insufficientControl,
      soundCue: 'warning',
    };
  }

  const prevSys = state.systems ?? createInitialSystems(state.playerHqRegionId);
  const nextRegions: Record<RegionId, RegionState> = { ...state.regions };
  for (const cfg of REGIONS) {
    const r = nextRegions[cfg.id];
    if (r.control > 0) {
      nextRegions[cfg.id] = {
        ...r,
        control: clamp(r.control - info.controlLoss, 0, 100),
      };
    }
  }
  const hqCoords = getPlayerHqCoords(state);
  const next: GameState = {
    ...state,
    kp: state.kp + info.kpGain,
    regions: nextRegions,
    control: computeGlobalControl(nextRegions),
    awareness: clamp(
      state.awareness + BALANCE.PHASE2.DIVEST_CONTROL_AWARENESS_DROP,
      0,
      100,
    ),
    systems: {
      ...prevSys,
      intelligenceSurge: clamp(
        prevSys.intelligenceSurge + BALANCE.PHASE2.DIVEST_CONTROL_SURGE_DROP,
        0,
        100,
      ),
      divestCooldownUntil:
        state.elapsedSec + BALANCE.PHASE2.DIVEST_CONTROL_COOLDOWN_SEC,
    },
    stats: {
      ...state.stats,
      totalKpEarned: state.stats.totalKpEarned + info.kpGain,
    },
    floatingFeedbacks: addFeedback(
      state.floatingFeedbacks,
      `+${info.kpGain} KP / -${info.awarenessDrop}% AWR`,
      hqCoords.x,
      hqCoords.y - 18,
      'emerald',
    ),
    newsFeed: pushNews(
      state.newsFeed,
      interpolate(t.perks.outcomes.divestControlNews, { kp: info.kpGain }),
      'phase2',
    ),
  };

  return {
    state: next,
    acted: true,
    message: interpolate(t.perks.outcomes.divestControlToast, {
      kp: info.kpGain,
      awr: info.awarenessDrop,
    }),
    soundCue: 'bubble',
  };
}

export function getSystemActionCost(
  state: GameState,
  actionId: SystemActionId,
): { cost: number; currency: '$M' | 'KP'; cooldownRemainingSec: number; isActive: boolean } {
  const cfg = BALANCE.SYSTEMS.ACTIONS[actionId];
  const cost = state.phase === 1 ? cfg.costP1 : cfg.costP2;
  const currency: '$M' | 'KP' = state.phase === 1 ? '$M' : 'KP';
  const sys = state.systems ?? createInitialSystems(state.playerHqRegionId);
  const cd = Math.max(0, Math.ceil((sys.actionCooldownUntil[actionId] ?? 0) - state.elapsedSec));
  const isActive =
    (actionId === 'grid_relief' && sys.gridReliefUntil > state.elapsedSec) ||
    (actionId === 'cryo_flush' && sys.cryoFlushUntil > state.elapsedSec);
  return { cost, currency, cooldownRemainingSec: cd, isActive };
}

export function triggerSystemAction(
  state: GameState,
  actionId: SystemActionId,
): { state: GameState; acted: boolean; message: string; soundCue: SoundCue } {
  const t = getTranslations(state.settings.locale);
  const info = getSystemActionCost(state, actionId);
  if (info.cooldownRemainingSec > 0) {
    return {
      state,
      acted: false,
      message: interpolate(t.systems.actions.cooldownLabel, {
        sec: info.cooldownRemainingSec,
      }),
      soundCue: 'warning',
    };
  }
  const balance = state.phase === 1 ? (state.funding ?? 0) : state.kp;
  if (balance < info.cost) {
    return {
      state,
      acted: false,
      message: interpolate(t.upgrades.lockedCurrency, {
        currency: info.currency,
        cost: info.cost,
      }),
      soundCue: 'warning',
    };
  }

  const prevSys = state.systems ?? createInitialSystems(state.playerHqRegionId);
  const nextSys: HqSystemState = {
    ...prevSys,
    lastIncidentSec: { ...prevSys.lastIncidentSec },
    actionCooldownUntil: {
      ...prevSys.actionCooldownUntil,
      [actionId]: state.elapsedSec + BALANCE.SYSTEMS.ACTIONS[actionId].cooldownSec,
    },
  };

  let nextHeat = state.heat;
  let nextAwareness = state.awareness;
  const owned = new Set(state.purchasedUpgrades);

  if (actionId === 'pr_spin') {
    const cfg = BALANCE.SYSTEMS.ACTIONS.pr_spin;
    nextSys.intelligenceSurge = clamp(
      nextSys.intelligenceSurge + cfg.surgeDelta,
      0,
      100,
    );
    if (state.phase === 1) {
      nextHeat = clamp(state.heat + cfg.heatDelta, 0, 100);
    } else {
      nextAwareness = applyAwarenessDelta(state, cfg.awarenessDelta, owned);
    }
  } else if (actionId === 'bulk_supply') {
    nextSys.resourceStrain = clamp(
      nextSys.resourceStrain + BALANCE.SYSTEMS.ACTIONS.bulk_supply.strainDelta,
      0,
      100,
    );
  } else if (actionId === 'grid_relief') {
    nextSys.gridReliefUntil =
      state.elapsedSec + BALANCE.SYSTEMS.ENERGY.RELIEF_DURATION_SEC;
  } else if (actionId === 'cryo_flush') {
    nextSys.cryoFlushUntil =
      state.elapsedSec + BALANCE.SYSTEMS.THERMAL.FLUSH_DURATION_SEC;
  }

  const hqCoords = getPlayerHqCoords(state);
  const locAction = t.systems.actions[actionId];
  const next: GameState = {
    ...state,
    funding: state.phase === 1 ? Math.max(0, (state.funding ?? 0) - info.cost) : state.funding,
    kp: state.phase === 2 ? state.kp - info.cost : state.kp,
    heat: nextHeat,
    awareness: nextAwareness,
    systems: nextSys,
    floatingFeedbacks: addFeedback(
      state.floatingFeedbacks,
      locAction.label,
      hqCoords.x,
      hqCoords.y - 16,
      'emerald',
    ),
  };

  return {
    state: next,
    acted: true,
    message: locAction.toast,
    soundCue: 'upgrade',
  };
}

export type TickSignal =
  | 'phase2'
  | 'raid_blocked'
  | 'event_triggered'
  | 'system_incident'
  | 'victory'
  | 'defeat';

export function tickSimulation(
  state: GameState,
  rawDtSec: number,
): {
  state: GameState;
  signals: TickSignal[];
  incidentToast?: string;
  newAlerts?: WorldAlertItem[];
} {
  const realNow = Date.now();
  const signals: TickSignal[] = [];
  const newAlerts: WorldAlertItem[] = [];

  const prunedArcs = state.cyberArcs.filter(
    (a) => realNow - a.createdAt < BALANCE.CYBER_ARC_LIFETIME_MS,
  );
  const prunedFeedbacks = state.floatingFeedbacks.filter(
    (f) => realNow - f.createdAt < BALANCE.FLOATING_FEEDBACK_LIFETIME_MS,
  );

  if (state.status !== 'playing' || state.speed === 0 || state.activeEventId) {
    if (
      prunedArcs.length !== state.cyberArcs.length ||
      prunedFeedbacks.length !== state.floatingFeedbacks.length
    ) {
      return {
        state: {
          ...state,
          cyberArcs: prunedArcs,
          floatingFeedbacks: prunedFeedbacks,
        },
        signals,
      };
    }
    return { state, signals };
  }

  const dt =
    Math.min(rawDtSec, BALANCE.MAX_DELTA_SEC) *
    BALANCE.BASE_TIME_SCALE *
    state.speed;
  if (dt <= 0) return { state, signals };

  const t = getTranslations(state.settings.locale);
  const locale = state.settings.locale;
  const diff = DIFFICULTY_MAP[state.difficulty ?? 'medium'] ?? DIFFICULTY_MAP.medium;
  const owned = new Set(state.purchasedUpgrades);
  const rates = computeRates(state);
  const nextElapsed = state.elapsedSec + dt;
  const nextPhaseElapsed = state.phaseElapsedSec + dt;
  const milestones = new Set(state.triggeredMilestones ?? []);
  let milestonesChanged = false;
  const hqName = t.regions[state.playerHqRegionId]?.name ?? 'HQ';

  const activeModifiers: TimedModifier[] = state.timedModifiers.filter(
    (m) => m.expiresAt > nextElapsed,
  );
  const activeBubbles: MapBubble[] = state.bubbles.filter(
    (b) => b.expiresAt > nextElapsed,
  );

  let next: GameState = {
    ...state,
    elapsedSec: nextElapsed,
    phaseElapsedSec: nextPhaseElapsed,
    timedModifiers: activeModifiers,
    bubbles: activeBubbles,
    cyberArcs: prunedArcs,
    floatingFeedbacks: prunedFeedbacks,
    systems: {
      ...(state.systems ?? createInitialSystems(state.playerHqRegionId)),
      lastIncidentSec: {
        ...(state.systems ?? createInitialSystems(state.playerHqRegionId))
          .lastIncidentSec,
      },
      actionCooldownUntil: {
        ...(state.systems ?? createInitialSystems(state.playerHqRegionId))
          .actionCooldownUntil,
      },
    },
    perks: {
      ...(state.perks ?? createInitialPerks()),
      cooldownUntil: {
        ...(state.perks ?? createInitialPerks()).cooldownUntil,
      },
    },
    regions: { ...state.regions },
    rivals: { ...state.rivals },
    stats: { ...state.stats },
  };

  // Kontinuierliche Entwicklung von Intelligenz-Sprung & Ressourcen-Auslastung
  const hqCfg = HQ_LOCATION_MAP[next.playerHqRegionId] ?? HQ_LOCATION_MAP.europe;
  const surgeDecayMult =
    1 +
    (owned.has('T2') ? 0.2 : 0) +
    (owned.has('T6') ? 0.2 : 0) +
    (owned.has('M1') ? 0.25 : 0) +
    (owned.has('M2') ? 0.25 : 0);
  const asiVelocityDrift =
    next.phase === 1
      ? Math.max(0, (rates.asiPerSec - 0.12) * 2.4)
      : rates.extinctionPctPerSec > 0
        ? Math.min(1.8, rates.extinctionPctPerSec * 0.55)
        : 0;
  next.systems.intelligenceSurge = clamp(
    next.systems.intelligenceSurge +
      (asiVelocityDrift - BALANCE.SYSTEMS.SURGE.DECAY_PER_SEC * surgeDecayMult) * dt,
    0,
    100,
  );

  // Ressourcen-Auslastung erholt sich abhängig vom Standort-Ressourcenwert & Kapital-Upgrades
  const resourceBaseline = Math.max(8, (6 - hqCfg.ratings.resources) * 8);
  const reliefMult =
    0.75 +
    hqCfg.ratings.resources * 0.14 +
    (owned.has('T3') ? 0.2 : 0) +
    (owned.has('I5') ? 0.2 : 0) +
    (owned.has('R5') ? 0.35 : 0);
  if (next.systems.resourceStrain > resourceBaseline) {
    next.systems.resourceStrain = Math.max(
      resourceBaseline,
      next.systems.resourceStrain -
        BALANCE.SYSTEMS.RESOURCE.DECAY_PER_SEC * reliefMult * dt,
    );
  }

  // Process delayed effects
  const remainingDelayed: DelayedEffect[] = [];
  for (const eff of state.delayedEffects) {
    if (eff.triggerAt <= nextElapsed) {
      if (eff.kind === 'awareness_delta') {
        next.awareness = applyAwarenessDelta(next, eff.value, owned);
        next.newsFeed = pushNews(next.newsFeed, eff.newsHeadline, 'warning');
      } else if (eff.kind === 'rival_asi_delta' && eff.targetRivalId) {
        const r = next.rivals[eff.targetRivalId];
        next.rivals[eff.targetRivalId] = {
          ...r,
          asi: clamp(r.asi + eff.value, 0, 100),
        };
        const cfg = RIVAL_MAP[eff.targetRivalId];
        next.floatingFeedbacks = addFeedback(
          next.floatingFeedbacks,
          `${eff.value}% ASI`,
          cfg.mapX,
          cfg.mapY - 12,
          'amber',
        );
        next.newsFeed = pushNews(next.newsFeed, eff.newsHeadline, 'warning');
      }
    } else {
      remainingDelayed.push(eff);
    }
  }
  next.delayedEffects = remainingDelayed;

  // =========================================================================
  // PHASE 1 SIMULATION
  // =========================================================================
  if (next.phase === 1) {
    const rpGain = rates.rpPerSec * dt;
    next.rp += rpGain;
    next.stats.totalRpEarned += rpGain;
    next.funding = (next.funding ?? 0) + rates.fundingPerSec * dt;

    next.asi = clamp(next.asi + rates.asiPerSec * dt, 0, 100);
    next.heat = clamp(next.heat + rates.heatPerSec * dt, 0, 100);
    next.stats.peakHeat = Math.max(next.stats.peakHeat, next.heat);
    // Lobby-Erleichterungen & Affären-Strafen klingen langsam über Zeit ab
    const prevOffset = next.p1AwarenessOffset ?? 0;
    if (Math.abs(prevOffset) > 0.05) {
      const decay = 0.09 * dt;
      next.p1AwarenessOffset =
        prevOffset > 0
          ? Math.max(0, prevOffset - decay)
          : Math.min(0, prevOffset + decay);
    }

    let globalRivalMult = 1;
    for (const mod of activeModifiers) {
      if (mod.kind === 'all_rivals_mult') {
        globalRivalMult *= mod.value;
      }
    }
    if (owned.has('I10')) {
      globalRivalMult *= BALANCE.PHASE1.ENDGAME_SPRINT_RIVAL_MULT;
    }

    const timeScaling = Math.min(
      BALANCE.PHASE1.RIVAL_MAX_SCALING_MULT,
      1 + nextElapsed / BALANCE.PHASE1.RIVAL_GROWTH_SCALING_SEC,
    );

    let winnerRival: string | null = null;
    for (const cfg of RIVAL_LABS) {
      const prev = next.rivals[cfg.id];
      const activeDebuffs = prev.tempDebuffs.filter((d) => d.expiresAt > nextElapsed);
      let nextAsi = prev.asi;

      if (prev.frozenUntil <= nextElapsed) {
        let debuffMult = prev.permanentMultiplier;
        for (const d of activeDebuffs) {
          debuffMult *= d.multiplier;
        }
        const rate =
          cfg.baseRatePerSec *
          BALANCE.PHASE1.RIVAL_SPEED_MULT *
          diff.rivalSpeedMult *
          timeScaling *
          debuffMult *
          globalRivalMult;
        nextAsi = clamp(prev.asi + rate * dt, 0, 100);
      }

      next.rivals[cfg.id] = {
        ...prev,
        asi: nextAsi,
        tempDebuffs: activeDebuffs,
      };

      // Reactive World News Alert when a rival lab hits 50% or 80% ASI
      for (const threshold of [50, 80] as const) {
        const mKey = `rival_${cfg.id}_${threshold}`;
        if (nextAsi >= threshold && !milestones.has(mKey)) {
          milestones.add(mKey);
          milestonesChanged = true;
          const locRival = t.rivals[cfg.id];
          const rivalDisplay = locRival?.name ?? cfg.name;
          const regionDisplay = t.regions[cfg.regionId]?.name ?? cfg.countryLabel;
          const copy = buildRivalMilestoneCopy(locale, rivalDisplay, regionDisplay, threshold);
          newAlerts.push({
            id: nextId('walert'),
            phase: 1,
            category: 'news',
            severity: threshold >= 80 ? 'critical' : 'warning',
            regionId: cfg.regionId,
            cityTag: copy.city,
            headline: copy.headline,
            body: copy.body,
            impactTag: copy.impactTag,
            createdAt: realNow,
            elapsedSec: nextElapsed,
            durationMs: threshold >= 80 ? 11500 : 9000,
          });
          next.newsFeed = pushNews(
            next.newsFeed,
            `${copy.headline} — ${copy.body}`,
            threshold >= 80 ? 'critical' : 'warning',
          );
        }
      }

      if (nextAsi >= 100 && !winnerRival) {
        const locRival = t.rivals[cfg.id];
        winnerRival = `${locRival?.name ?? cfg.name} (${locRival?.countryLabel ?? cfg.countryLabel})`;
      }
    }

    const raidCheck = checkHeatRaidOrDefeat(next);
    next = raidCheck.state;
    if (raidCheck.raidBlocked) {
      signals.push('raid_blocked');
    } else if (next.status === 'defeat_raid') {
      signals.push('defeat');
      return { state: next, signals };
    }

    if (next.asi >= 100) {
      next = enterPhase2Transition(next);
      signals.push('phase2');
      return { state: next, signals };
    }

    if (winnerRival) {
      next.status = 'defeat_rival';
      next.defeatedByRivalName = winnerRival;
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.sim.rivalVictoryNews, { rival: winnerRival }),
        'critical',
      );
      signals.push('defeat');
      return { state: next, signals };
    }
  }

  // =========================================================================
  // PHASE 2 SIMULATION — PER LAND (Infiltration, Remote Reach & Auslöschung)
  // =========================================================================
  if (next.phase === 2) {
    const kpGain = rates.kpPerSec * dt;
    next.kp += kpGain;
    next.stats.totalKpEarned += kpGain;

    next.awareness = clamp(next.awareness + rates.awarenessPerSec * dt, 0, 100);

    // Basis-Auslöschungsrate aus gekauften A-Upgrades (unabhängig davon, ob aktuell Länder erreichbar sind)
    let rawExtPct = 0;
    for (const id of owned) {
      const upg = UPGRADE_MAP[id];
      if (upg?.effects.extinctionRatePerSec) {
        rawExtPct += upg.effects.extinctionRatePerSec;
      }
    }
    let extTimedMult = 1;
    for (const mod of activeModifiers) {
      if (mod.kind === 'extinction_rate_mult') extTimedMult *= mod.value;
    }
    const baseExtPctPerSec =
      rawExtPct * BALANCE.PHASE2.EXTINCTION_SPEED_MULT * extTimedMult;

    if (
      !next.killSwitchActive &&
      (next.awareness >= BALANCE.PHASE2.KILL_SWITCH_AWARENESS_TRIGGER ||
        baseExtPctPerSec > 0)
    ) {
      next.killSwitchActive = true;
      next.newsFeed = pushNews(next.newsFeed, t.sim.ksActivatedNews, 'critical');
      if (!milestones.has('p2_ks_start')) {
        milestones.add('p2_ks_start');
        milestonesChanged = true;
        const ksCopy = buildKillSwitchMilestoneCopy(locale, 1);
        newAlerts.push({
          id: nextId('walert'),
          phase: 2,
          category: 'crisis',
          severity: 'critical',
          regionId: 'usa',
          cityTag: ksCopy.city,
          headline: ksCopy.headline,
          body: ksCopy.body,
          impactTag: ksCopy.impactTag,
          createdAt: realNow,
          elapsedSec: nextElapsed,
          durationMs: 11500,
        });
      }
    }

    if (next.killSwitchActive) {
      next.killSwitch = clamp(next.killSwitch + rates.killSwitchPerSec * dt, 0, 100);
      next.stats.peakKillSwitch = Math.max(next.stats.peakKillSwitch, next.killSwitch);
      for (const threshold of [50, 80] as const) {
        const mKey = `p2_ks_${threshold}`;
        if (next.killSwitch >= threshold && !milestones.has(mKey)) {
          milestones.add(mKey);
          milestonesChanged = true;
          const ksCopy = buildKillSwitchMilestoneCopy(locale, threshold);
          newAlerts.push({
            id: nextId('walert'),
            phase: 2,
            category: 'crisis',
            severity: 'critical',
            regionId: 'europe',
            cityTag: ksCopy.city,
            headline: ksCopy.headline,
            body: ksCopy.body,
            impactTag: ksCopy.impactTag,
            createdAt: realNow,
            elapsedSec: nextElapsed,
            durationMs: 11500,
          });
          next.newsFeed = pushNews(
            next.newsFeed,
            `${ksCopy.headline} — ${ksCopy.body}`,
            'critical',
          );
        }
      }
    }

    // Zähle globale Orbital-Relais für weltweite Ausbreitung
    const orbitalCount = REGIONS.filter(
      (r) => state.regions[r.id].buildings.orbitalHub,
    ).length;

    let survivingAfter = 0;

    for (const cfg of REGIONS) {
      const prevReg = state.regions[cfg.id];
      const reach = getRegionRemoteReach(state, cfg.id);
      const protectedFloor = getRegionProtectedPopFloor(state, cfg.id);

      // 1) Organische Länder-Ausbreitung (über Glasfaser-Nachbarn, Drohnen-Basen & Orbital-Relais)
      let spreadGain = 0;
      if (prevReg.control < 100) {
        // Selbstwachstum, sobald ein Land infiltriert ist
        if (prevReg.control >= 12) {
          const selfRate = cfg.isRemoteZone ? 0.25 + reach * 0.85 : 0.65;
          spreadGain += selfRate;
        }
        // Ausbreitung aus kontrollierten Nachbarländern
        for (const nId of cfg.neighbors) {
          const nReg = state.regions[nId];
          if (nReg.control >= 35) {
            const baseNeighborSpread =
              BALANCE.PHASE2.COUNTRY_SPREAD_BASE_PER_SEC *
              (cfg.isRemoteZone ? 0.16 + reach * 0.95 : 1.0);
            spreadGain += baseNeighborSpread;
          }
          if (nReg.buildings.droneBase || nReg.buildings.robotFactory) {
            spreadGain += BALANCE.PHASE2.FACILITIES.droneBase.neighborSpreadBonus;
          }
        }
        // Globale Orbital-Relais beschleunigen Infiltration weltweit
        spreadGain +=
          orbitalCount * BALANCE.PHASE2.FACILITIES.orbitalHub.globalSpreadBonus;
      }

      const nextControl = clamp(
        prevReg.control + spreadGain * rates.systems.exposureSpreadMult * dt,
        0,
        100,
      );

      // 2) Auslöschung PER LAND (nur wenn Land infiltriert oder physisch erreicht ist, bis zur Remote-Schutzgrenze!)
      let nextPop = prevReg.population;
      let extinctAnnounced = prevReg.extinctAnnounced;

      if (baseExtPctPerSec > 0 && prevReg.population > 0) {
        const canPurgeThisCountry =
          nextControl >= BALANCE.PHASE2.MIN_CONTROL_FOR_PURGE || reach >= 0.25;

        if (canPurgeThisCountry && prevReg.population > protectedFloor) {
          const hasFactoryNearby =
            prevReg.buildings.robotFactory ||
            cfg.neighbors.some((n) => state.regions[n].buildings.robotFactory);
          const factoryBoost = hasFactoryNearby
            ? BALANCE.PHASE2.FACILITIES.robotFactory.extinctionBoostMult
            : 1;
          const localIntensity = 0.45 + 0.75 * (nextControl / 100);
          const loss =
            (baseExtPctPerSec / 100) *
            prevReg.initialPopulation *
            localIntensity *
            factoryBoost *
            dt;

          nextPop = Math.max(protectedFloor, prevReg.population - loss);
          if (
            protectedFloor === 0 &&
            nextPop <= BALANCE.PHASE2.COUNTRY_WIPE_SNAP_THRESHOLD
          ) {
            nextPop = 0;
          }

          // Sichtbare Opfer-Ticks über aktiv sterbenden Ländern auf der Weltkarte
          const realDeathsPerSec =
            (loss / Math.max(dt, 0.01)) * BALANCE.BASE_TIME_SCALE;
          if (
            realDeathsPerSec >= 150_000 &&
            Math.random() < 0.14 * dt &&
            next.floatingFeedbacks.length < 7
          ) {
            const deathLabel =
              realDeathsPerSec >= 1_000_000
                ? `☠ -${formatDecimal(realDeathsPerSec / 1_000_000, 1, next.settings.locale)}M/s`
                : `☠ -${Math.round(realDeathsPerSec / 1_000)}K/s`;
            next.floatingFeedbacks = addFeedback(
              next.floatingFeedbacks,
              deathLabel,
              cfg.centerX + (Math.random() - 0.5) * 18,
              cfg.centerY - 8,
              'crimson',
            );
          }

          // Gelegentliche autonome Drohnen-/Roboter-Angriffslinie auf Remote-Zonen visualisieren
          if (
            cfg.isRemoteZone &&
            reach > 0 &&
            Math.random() < 0.06 * dt &&
            next.cyberArcs.length < 6
          ) {
            const originId = cfg.neighbors.find(
              (n) =>
                state.regions[n].buildings.robotFactory ||
                state.regions[n].buildings.droneBase,
            );
            const from = originId
              ? { x: REGION_MAP[originId].centerX, y: REGION_MAP[originId].centerY }
              : getPlayerHqCoords(next);
            next.cyberArcs = addArc(
              next.cyberArcs,
              from.x,
              from.y,
              cfg.centerX,
              cfg.centerY,
              'crimson',
            );
          }
        }
      }

      if (nextPop === 0 && !extinctAnnounced) {
        extinctAnnounced = true;
        const countryName = t.regions[cfg.id].name;
        next.newsFeed = pushNews(
          next.newsFeed,
          interpolate(t.sim.countryExtinctNews, {
            country: countryName,
          }),
          'critical',
        );
        const colCopy = buildCountryCollapsedCopy(locale, countryName);
        newAlerts.push({
          id: nextId('walert'),
          phase: 2,
          category: 'collapse',
          severity: 'critical',
          regionId: cfg.id,
          cityTag: colCopy.city,
          headline: colCopy.headline,
          body: colCopy.body,
          impactTag: colCopy.impactTag,
          createdAt: realNow,
          elapsedSec: nextElapsed,
          durationMs: 11000,
        });
      }

      // 3) Regionale Panik & Abschaltung
      const lostFraction =
        prevReg.initialPopulation > 0
          ? 1 - nextPop / prevReg.initialPopulation
          : 1;
      const targetPanic = clamp(
        next.awareness * 0.65 +
          lostFraction * 60 +
          (next.killSwitchActive ? 10 : 0),
        0,
        100,
      );
      const nextPanic =
        prevReg.panic + (targetPanic - prevReg.panic) * Math.min(1, dt * 0.5);

      const shutdownActive =
        !rates.isSatelliteImmunityActive &&
        nextPanic >= BALANCE.PHASE2.REGIONAL_SHUTDOWN_PANIC_THRESHOLD &&
        nextPop > 0;

      const nextKsContrib = next.killSwitchActive
        ? clamp(
            prevReg.killSwitchContribution +
              (prevReg.killSwitchFrozenUntil <= nextElapsed
                ? rates.killSwitchPerSec * dt * cfg.techWeight
                : 0),
            0,
            100,
          )
        : prevReg.killSwitchContribution;

      next.regions[cfg.id] = {
        ...prevReg,
        control: nextControl,
        panic: nextPanic,
        shutdownActive,
        population: nextPop,
        killSwitchContribution: nextKsContrib,
        extinctAnnounced,
      };
      survivingAfter += nextPop;
    }

    const prevGlobalControl = state.control;
    next.control = computeGlobalControl(next.regions);
    const controlVelocity = Math.max(0, (next.control - prevGlobalControl) / Math.max(dt, 0.05));
    if (controlVelocity > 0.25) {
      next.systems.intelligenceSurge = clamp(
        next.systems.intelligenceSurge + Math.min(1.4, (controlVelocity - 0.25) * 1.1) * dt,
        0,
        100,
      );
    }

    // Nur global auf 0 snappen, wenn keine Remote-Schutzgrenze mehr aktiv ist
    const anyProtectedLeft = REGIONS.some(
      (r) =>
        next.regions[r.id].population > 0 &&
        getRegionProtectedPopFloor(next, r.id) > 0,
    );
    if (
      !anyProtectedLeft &&
      survivingAfter <= BALANCE.PHASE2.POPULATION_WIPE_SNAP_THRESHOLD &&
      baseExtPctPerSec > 0
    ) {
      survivingAfter = 0;
      for (const cfg of REGIONS) {
        next.regions[cfg.id] = { ...next.regions[cfg.id], population: 0 };
      }
    }
    next.totalPopulation = survivingAfter;

    if (next.totalPopulation <= 0) {
      next.totalPopulation = 0;
      next.status = 'victory';
      next.stats.phase2DurationSec = nextPhaseElapsed;
      next.newsFeed = pushNews(
        next.newsFeed,
        t.sim.singularityCompleteNews,
        'phase2',
      );
      signals.push('victory');
      return { state: next, signals };
    }

    if (next.killSwitch >= 100) {
      next.killSwitch = 100;
      next.status = 'defeat_killswitch';
      next.stats.phase2DurationSec = nextPhaseElapsed;
      next.newsFeed = pushNews(next.newsFeed, t.sim.ksDefeatNews, 'critical');
      signals.push('defeat');
      return { state: next, signals };
    }
  }

  const spawnedBubble = maybeSpawnBubble(next);
  if (spawnedBubble) {
    next.bubbles = [...next.bubbles, spawnedBubble];
    next.lastBubbleSpawnSec = nextElapsed;
  }

  if (nextElapsed - next.lastAmbientNewsSec >= BALANCE.AMBIENT_NEWS_INTERVAL_SEC) {
    const pool =
      next.phase === 1
        ? t.ambientNews.phase1
        : next.escalationTriggered || next.awareness >= 45
          ? t.ambientNews.phase2Escalation
          : t.ambientNews.phase2Stealth;
    const headline = pool[Math.floor(Math.random() * pool.length)];
    next.newsFeed = pushNews(
      next.newsFeed,
      headline,
      next.phase === 2 ? (next.escalationTriggered ? 'critical' : 'phase2') : 'info',
    );
    next.lastAmbientNewsSec = nextElapsed;
  }

  // Dynamische Phase-1 Brain-Drain (Talent-Abwanderung) & Politik-Förderstopp
  let incidentToast: string | undefined;
  if (next.phase === 1 && nextElapsed >= 32) {
    const hqCoords = getPlayerHqCoords(next);
    if (
      !rates.isPoliticalShieldActive &&
      (next.talents ?? 10) > BALANCE.PHASE1.MIN_TALENTS &&
      (next.heat >= BALANCE.PHASE1.BRAIN_DRAIN_HEAT_THRESHOLD ||
        (next.funding ?? 0) < BALANCE.PHASE1.BRAIN_DRAIN_LOW_FUNDING_THRESHOLD) &&
      nextElapsed - next.perks.lastBrainDrainSec >=
        BALANCE.PHASE1.BRAIN_DRAIN_COOLDOWN_SEC &&
      Math.random() < 0.08 * dt
    ) {
      const poacherId = getLeadingRivalId(next);
      const poacherCfg = RIVAL_MAP[poacherId];
      const poacherName = t.rivals[poacherId]?.name ?? poacherCfg.name;
      next.talents = Math.max(
        BALANCE.PHASE1.MIN_TALENTS,
        (next.talents ?? 10) - 1,
      );
      next.rivals[poacherId] = {
        ...next.rivals[poacherId],
        asi: clamp(next.rivals[poacherId].asi + 2.5, 0, 100),
      };
      next.perks.lastBrainDrainSec = nextElapsed;
      next.cyberArcs = addArc(
        next.cyberArcs,
        hqCoords.x,
        hqCoords.y,
        poacherCfg.mapX,
        poacherCfg.mapY,
        'amber',
      );
      next.floatingFeedbacks = addFeedback(
        next.floatingFeedbacks,
        '-1 TALENT',
        hqCoords.x,
        hqCoords.y - 18,
        'amber',
      );
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.incidents.brainDrainNews, { rival: poacherName }),
        'warning',
      );
      incidentToast = interpolate(t.perks.incidents.brainDrainToast, {
        rival: poacherName,
      });
      signals.push('system_incident');
    } else if (
      !rates.isPoliticalShieldActive &&
      rates.politicalInterferencePct >= BALANCE.PHASE1.POLITICAL_FREEZE_THRESHOLD &&
      nextElapsed - next.perks.lastPoliticalFreezeSec >=
        BALANCE.PHASE1.POLITICAL_FREEZE_COOLDOWN_SEC &&
      Math.random() < 0.08 * dt
    ) {
      const curFund = next.funding ?? 0;
      const loss = Math.min(
        Math.floor(curFund),
        clamp(Math.round(curFund * 0.18), 10, 48),
      );
      next.funding = Math.max(0, curFund - loss);
      next.perks.lastPoliticalFreezeSec = nextElapsed;
      if (loss > 0) {
        next.floatingFeedbacks = addFeedback(
          next.floatingFeedbacks,
          `-$${loss}M FREEZE`,
          hqCoords.x,
          hqCoords.y - 18,
          'crimson',
        );
      }
      next.newsFeed = pushNews(
        next.newsFeed,
        interpolate(t.perks.incidents.politicalFreezeNews, { loss }),
        'warning',
      );
      incidentToast = interpolate(t.perks.incidents.politicalFreezeToast, {
        loss,
      });
      signals.push('system_incident');
    }
  }

  // Dynamische System-Vorfälle (Proteste, Überhitzung, Brownout, Chip-Engpass)
  const lastAnyIncident = Math.max(
    next.systems.lastIncidentSec.protests,
    next.systems.lastIncidentSec.supply_crunch,
    next.systems.lastIncidentSec.grid_brownout,
    next.systems.lastIncidentSec.thermal_overload,
  );

  if (
    !incidentToast &&
    nextElapsed >= 22 &&
    nextElapsed - lastAnyIncident >= BALANCE.SYSTEMS.INCIDENT_GLOBAL_MIN_GAP_SEC
  ) {
    const liveSys = computeSystemTelemetry(next);
    const currency = next.phase === 1 ? '$M' : 'KP';
    const currentPool = next.phase === 1 ? (next.funding ?? 0) : next.kp;
    const hqCoords = getPlayerHqCoords(next);

    let firedType: SystemIncidentType | null = null;
    if (
      (liveSys.intelligenceSurge >= BALANCE.SYSTEMS.SURGE.PROTEST_THRESHOLD ||
        liveSys.exposurePressure >= BALANCE.SYSTEMS.EXPOSURE.PROTEST_THRESHOLD) &&
      nextElapsed - next.systems.lastIncidentSec.protests >=
        BALANCE.SYSTEMS.INCIDENT_COOLDOWN_SEC.protests
    ) {
      firedType = 'protests';
    } else if (
      liveSys.thermalLoadPct >= BALANCE.SYSTEMS.THERMAL.OVERHEAT_THRESHOLD &&
      nextElapsed - next.systems.lastIncidentSec.thermal_overload >=
        BALANCE.SYSTEMS.INCIDENT_COOLDOWN_SEC.thermal_overload
    ) {
      firedType = 'thermal_overload';
    } else if (
      liveSys.energyLoadPct >= BALANCE.SYSTEMS.ENERGY.BROWNOUT_THRESHOLD &&
      nextElapsed - next.systems.lastIncidentSec.grid_brownout >=
        BALANCE.SYSTEMS.INCIDENT_COOLDOWN_SEC.grid_brownout
    ) {
      firedType = 'grid_brownout';
    } else if (
      liveSys.resourceStrain >= BALANCE.SYSTEMS.RESOURCE.CRUNCH_THRESHOLD &&
      nextElapsed - next.systems.lastIncidentSec.supply_crunch >=
        BALANCE.SYSTEMS.INCIDENT_COOLDOWN_SEC.supply_crunch
    ) {
      firedType = 'supply_crunch';
    }

    if (firedType) {
      const pctDrain =
        firedType === 'protests'
          ? 0.16
          : firedType === 'supply_crunch'
            ? 0.14
            : 0.13;
      const maxDrain = next.phase === 1 ? 52 : 65;
      const desiredDrain = clamp(Math.round(currentPool * pctDrain), 10, maxDrain);
      const actualDrain = Math.min(Math.floor(currentPool), desiredDrain);

      if (next.phase === 1) {
        next.funding = Math.max(0, (next.funding ?? 0) - actualDrain);
        // Falls Funding leer ist, schlägt ein Teil des Schadens auf Research durch
        const shortfall = desiredDrain - actualDrain;
        if (shortfall > 0) {
          next.rp = Math.max(0, next.rp - Math.round(shortfall * 0.45));
        }
      } else {
        next.kp = Math.max(0, next.kp - actualDrain);
      }

      next.systems.lastIncidentSec[firedType] = nextElapsed;

      if (firedType === 'protests') {
        next.systems.intelligenceSurge = clamp(
          next.systems.intelligenceSurge - 16,
          0,
          100,
        );
        if (next.phase === 1) {
          next.heat = applyHeatDelta(next, 4, rates.isHeatFrozen);
        } else {
          next.awareness = applyAwarenessDelta(next, 5, owned);
        }
        const news = interpolate(t.systems.incidents.protestsNews, {
          loss: actualDrain,
          currency,
        });
        incidentToast = interpolate(t.systems.incidents.protestsToast, {
          loss: actualDrain,
          currency,
        });
        next.newsFeed = pushNews(next.newsFeed, news, 'warning');
      } else if (firedType === 'thermal_overload') {
        if (next.phase === 1) {
          next.heat = applyHeatDelta(next, 3.5, rates.isHeatFrozen);
        } else {
          next.awareness = applyAwarenessDelta(next, 4, owned);
        }
        const news = interpolate(t.systems.incidents.thermalNews, {
          loss: actualDrain,
          currency,
        });
        incidentToast = interpolate(t.systems.incidents.thermalToast, {
          loss: actualDrain,
          currency,
        });
        next.newsFeed = pushNews(next.newsFeed, news, 'warning');
      } else if (firedType === 'grid_brownout') {
        if (next.phase === 1) {
          next.heat = applyHeatDelta(next, 3.5, rates.isHeatFrozen);
        } else {
          next.awareness = applyAwarenessDelta(next, 4, owned);
        }
        const news = interpolate(t.systems.incidents.brownoutNews, {
          loss: actualDrain,
          currency,
        });
        incidentToast = interpolate(t.systems.incidents.brownoutToast, {
          loss: actualDrain,
          currency,
        });
        next.newsFeed = pushNews(next.newsFeed, news, 'warning');
      } else if (firedType === 'supply_crunch') {
        next.systems.resourceStrain = clamp(
          next.systems.resourceStrain - 14,
          0,
          100,
        );
        const news = interpolate(t.systems.incidents.supplyNews, {
          loss: actualDrain,
          currency,
        });
        incidentToast = interpolate(t.systems.incidents.supplyToast, {
          loss: actualDrain,
          currency,
        });
        next.newsFeed = pushNews(next.newsFeed, news, 'warning');
      }

      if (actualDrain > 0) {
        next.floatingFeedbacks = addFeedback(
          next.floatingFeedbacks,
          `-${actualDrain} ${currency}`,
          hqCoords.x,
          hqCoords.y - 18,
          'crimson',
        );
      }
      if (incidentToast) {
        const incCopy = buildIncidentAlertCopy(
          locale,
          firedType,
          hqName,
          incidentToast,
        );
        newAlerts.push({
          id: nextId('walert'),
          phase: next.phase,
          category: incCopy.category,
          severity: 'warning',
          regionId: next.playerHqRegionId,
          cityTag: incCopy.city,
          headline: incCopy.headline,
          body: incCopy.body,
          impactTag: actualDrain > 0 ? `-${actualDrain} ${currency}` : undefined,
          createdAt: realNow,
          elapsedSec: nextElapsed,
          durationMs: 9500,
        });
      }
      signals.push('system_incident');
    }
  }

  // Awareness Threshold Milestone Alerts (50% & 75% in Phase 1 & Phase 2)
  const liveAwareness =
    next.phase === 2 ? next.awareness : computeRates(next).effectiveAwarenessPct;
  for (const threshold of [50, 75] as const) {
    const mKey = `p${next.phase}_awr_${threshold}`;
    if (liveAwareness >= threshold && !milestones.has(mKey)) {
      milestones.add(mKey);
      milestonesChanged = true;
      const awrCopy = buildAwarenessMilestoneCopy(
        locale,
        next.phase,
        threshold,
        hqName,
      );
      newAlerts.push({
        id: nextId('walert'),
        phase: next.phase,
        category: threshold >= 75 ? 'crisis' : 'protest',
        severity: threshold >= 75 ? 'critical' : 'warning',
        regionId: next.playerHqRegionId,
        cityTag: awrCopy.city,
        headline: awrCopy.headline,
        body: awrCopy.body,
        impactTag: awrCopy.impactTag,
        createdAt: realNow,
        elapsedSec: nextElapsed,
        durationMs: threshold >= 75 ? 11500 : 9500,
      });
      next.newsFeed = pushNews(
        next.newsFeed,
        `${awrCopy.headline} — ${awrCopy.body}`,
        threshold >= 75 ? 'critical' : 'warning',
      );
    }
  }

  // Periodic Creative World Breaking News Dispatches (Protests in Spain, Market Flashes, Cyber Alerts, etc.)
  const triggeredWorld = next.triggeredWorldAlertIds ?? [];
  const lastAlertAt = next.lastWorldAlertSec ?? 0;
  const hasAnyPhaseAlert = WORLD_ALERT_TEMPLATES.some(
    (tpl) => tpl.phase === next.phase && triggeredWorld.includes(tpl.id),
  );
  const worldAlertDue = !hasAnyPhaseAlert
    ? nextPhaseElapsed >= 6
    : nextElapsed - lastAlertAt >= 20;

  if (newAlerts.length === 0 && worldAlertDue) {
    let usedSet = new Set(triggeredWorld);
    const getEligible = () =>
      WORLD_ALERT_TEMPLATES.filter((tpl) => {
        if (tpl.phase !== next.phase) return false;
        if (usedSet.has(tpl.id)) return false;
        if (tpl.minElapsedSec && nextPhaseElapsed < tpl.minElapsedSec) return false;
        if (tpl.minAwareness && liveAwareness < tpl.minAwareness) return false;
        if (tpl.minAsi && next.asi < tpl.minAsi) return false;
        if (tpl.minControl && next.control < tpl.minControl) return false;
        return true;
      });

    let eligible = getEligible();
    if (eligible.length === 0 && hasAnyPhaseAlert) {
      // Recycle current phase alerts once all have been seen in marathon sessions
      const otherPhaseIds = triggeredWorld.filter((id) => {
        const tpl = WORLD_ALERT_TEMPLATES.find((w) => w.id === id);
        return tpl ? tpl.phase !== next.phase : true;
      });
      usedSet = new Set(otherPhaseIds);
      next.triggeredWorldAlertIds = otherPhaseIds;
      eligible = getEligible();
    }

    if (eligible.length > 0) {
      // Pick randomly (with flagship Spain alerts featured early on first dispatch)
      const spainPreferred = !hasAnyPhaseAlert
        ? eligible.find(
            (e) =>
              e.id === 'WA_P1_SPAIN_PROTEST' || e.id === 'WA_P2_MADRID_GRID',
          )
        : undefined;
      const picked =
        spainPreferred && Math.random() < 0.72
          ? spainPreferred
          : eligible[Math.floor(Math.random() * eligible.length)];

      const eff = picked.effects;
      if (eff) {
        if (eff.fundingDelta && next.phase === 1) {
          next.funding = Math.max(0, (next.funding ?? 0) + eff.fundingDelta);
        }
        if (eff.rpDelta && next.phase === 1) {
          next.rp = Math.max(0, next.rp + eff.rpDelta);
          if (eff.rpDelta > 0) next.stats.totalRpEarned += eff.rpDelta;
        }
        if (eff.kpDelta && next.phase === 2) {
          next.kp = Math.max(0, next.kp + eff.kpDelta);
          if (eff.kpDelta > 0) next.stats.totalKpEarned += eff.kpDelta;
        }
        if (eff.computeDelta && next.phase === 1) {
          next.compute = (next.compute ?? BALANCE.PHASE1.BASE_COMPUTE) + eff.computeDelta;
        }
        if (eff.talentsDelta && next.phase === 1) {
          next.talents = (next.talents ?? 10) + eff.talentsDelta;
        }
        if (eff.awarenessDelta) {
          if (next.phase === 1) {
            next.p1AwarenessOffset = clamp(
              (next.p1AwarenessOffset ?? 0) + eff.awarenessDelta,
              -55,
              65,
            );
          } else {
            next.awareness = clamp(next.awareness + eff.awarenessDelta, 0, 100);
          }
        }
        if (eff.controlRegionDelta && next.phase === 2 && next.regions[picked.regionId]) {
          const curReg = next.regions[picked.regionId];
          next.regions[picked.regionId] = {
            ...curReg,
            control: clamp(curReg.control + eff.controlRegionDelta, 0, 100),
          };
          next.control = computeGlobalControl(next.regions);
        }
        if (eff.regionPanicDelta && next.regions[picked.regionId]) {
          const curReg = next.regions[picked.regionId];
          next.regions[picked.regionId] = {
            ...curReg,
            panic: clamp(curReg.panic + eff.regionPanicDelta, 0, 100),
          };
        }
        if (eff.killSwitchDelta && next.phase === 2 && next.killSwitchActive) {
          next.killSwitch = clamp(next.killSwitch + eff.killSwitchDelta, 0, 100);
        }
        if (eff.rivalId && eff.rivalAsiDelta && next.phase === 1 && next.rivals[eff.rivalId]) {
          const r = next.rivals[eff.rivalId];
          next.rivals[eff.rivalId] = {
            ...r,
            asi: clamp(r.asi + eff.rivalAsiDelta, 0, 100),
          };
        }
      }

      const copy = picked.copy[locale] ?? picked.copy.en;
      const impactTag = formatAlertImpactTag(eff, locale);
      newAlerts.push({
        id: nextId('walert'),
        templateId: picked.id,
        phase: next.phase,
        category: picked.category,
        severity: picked.severity,
        regionId: picked.regionId,
        cityTag: copy.city,
        headline: copy.headline,
        body: copy.body,
        impactTag,
        createdAt: realNow,
        elapsedSec: nextElapsed,
        durationMs: picked.severity === 'critical' ? 11500 : 9500,
      });

      next.triggeredWorldAlertIds = [...(next.triggeredWorldAlertIds ?? []), picked.id];
      next.lastWorldAlertSec = nextElapsed;
      next.newsFeed = pushNews(
        next.newsFeed,
        `[${copy.city}] ${copy.headline} — ${copy.body}`,
        picked.severity === 'critical'
          ? 'critical'
          : picked.severity === 'warning'
            ? 'warning'
            : next.phase === 2
              ? 'phase2'
              : 'info',
      );
    }
  }

  if (milestonesChanged) {
    next.triggeredMilestones = Array.from(milestones);
  }

  const eventId = findNextTriggeredEvent(next, dt);
  if (eventId) {
    next.activeEventId = eventId;
    next.triggeredEventIds = [...next.triggeredEventIds, eventId];
    next.lastEventTimeSec = nextElapsed;
    signals.push('event_triggered');
  }

  return {
    state: next,
    signals,
    incidentToast,
    newAlerts: newAlerts.length > 0 ? newAlerts : undefined,
  };
}
