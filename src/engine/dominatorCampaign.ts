import {
  COUNTRY_STAGE_MAP,
  COUNTRY_STAGES,
  DOMINATOR_DIFFICULTY,
  DOMINATOR_SCHEMA_VERSION,
  DOMINATOR_STORAGE_KEY,
  LAB_PERK_MAP,
  PHASE2_DOMINATION_TRIGGER_COUNT,
  PHASE2_DOMINATION_TRIGGER_PCT,
  SPECIAL_UNIT_MAP,
  SUPPORT_ITEM_MAP,
  VIRUS_UPGRADE_MAP,
} from '../config/dominatorData';
import { HQ_LOCATION_MAP, REGION_MAP, REGIONS } from '../config/gameData';
import {
  buildCountryCollapsedCopy,
  buildKillSwitchMilestoneCopy,
  formatAlertImpactTag,
  WORLD_ALERT_TEMPLATES,
} from '../config/worldAlerts';
import { detectInitialLocale, getTranslations, isLocaleCode } from '../i18n';
import type {
  BlackOpsId,
  DominatorState,
  LabPerkId,
  RaidResultReport,
  RegionCampaignState,
  SpecialUnitId,
  SupportItemId,
  VirusStatId,
} from '../types/dominator';
import type {
  DifficultyId,
  GameSettings,
  HqRegionId,
  LocaleCode,
  NewsItem,
  PerkWheelSegment,
  RegionId,
  WheelSegmentTone,
  WorldAlertItem,
} from '../types/game';
import type { SoundCue } from '../utils/soundEngine';
import { loadMusicPreference } from '../utils/storage';

let domUid = 1;
function nextId(prefix: string): string {
  domUid += 1;
  return `${prefix}_${Date.now().toString(36)}_${domUid}`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function pushNews(
  feed: NewsItem[],
  text: string,
  severity: NewsItem['severity'],
): NewsItem[] {
  return [
    { id: nextId('news'), text, severity, timestamp: Date.now() },
    ...feed,
  ].slice(0, 32);
}

export function computeGlobalDomination(
  regions: Record<RegionId, RegionCampaignState>,
): { pct: number; dominatedCount: number } {
  let sum = 0;
  let dominatedCount = 0;
  for (const cfg of REGIONS) {
    const r = regions[cfg.id];
    const dom = clamp(r?.dominationPct ?? 0, 0, 100);
    sum += dom;
    if (dom >= 100) dominatedCount += 1;
  }
  return {
    pct: REGIONS.length > 0 ? sum / REGIONS.length : 0,
    dominatedCount,
  };
}

export function createInitialDominatorState(
  settings: GameSettings = {
    soundEnabled: true,
    musicEnabled: loadMusicPreference(),
    hapticsEnabled: true,
    locale: detectInitialLocale(),
  },
  initialStatus: DominatorState['status'] = 'menu',
  hqRegionId: HqRegionId = 'europe',
  difficulty: DifficultyId = 'medium',
): DominatorState {
  const diff = DOMINATOR_DIFFICULTY[difficulty] ?? DOMINATOR_DIFFICULTY.medium;
  const hqCfg = HQ_LOCATION_MAP[hqRegionId] ?? HQ_LOCATION_MAP.europe;
  const t = getTranslations(settings.locale);

  // Unlock HQ region + 2 lowest-tier neighbors (and always ensure at least one Tier-1 starter is unlocked!)
  const regions = {} as Record<RegionId, RegionCampaignState>;
  const hqRegCfg = REGION_MAP[hqRegionId];
  const neighborSorted = [...(hqRegCfg?.neighbors ?? [])].sort(
    (a, b) => COUNTRY_STAGE_MAP[a].tier - COUNTRY_STAGE_MAP[b].tier,
  );
  const initialUnlocked = new Set<RegionId>([
    hqRegionId,
    ...neighborSorted.slice(0, 2),
  ]);
  // Guarantee an accessible Tier-1/2 beachhead even if player picked USA/China
  if (
    !Array.from(initialUnlocked).some((id) => COUNTRY_STAGE_MAP[id].tier <= 2)
  ) {
    initialUnlocked.add(
      hqRegionId === 'usa'
        ? 'brazil'
        : hqRegionId === 'china'
          ? 'india'
          : 'sahara',
    );
  }

  for (const cfg of REGIONS) {
    regions[cfg.id] = {
      unlocked: initialUnlocked.has(cfg.id),
      dominationPct: 0,
      bestRaidPct: 0,
      raidsPlayed: 0,
      bossDefeated: false,
      totalConverted: 0,
    };
  }

  const hqCreditBonus = (hqCfg.ratings.resources - 2) * 35;
  const startingCredits = Math.max(80, Math.round(diff.startCredits + hqCreditBonus));
  const startRunnerLevel = hqCfg.ratings.intelligence >= 4 ? 1 : 0;

  return {
    schemaVersion: DOMINATOR_SCHEMA_VERSION,
    status: initialStatus,
    phase: 1,
    difficulty,
    hqRegionId,
    elapsedSec: 0,

    credits: startingCredits,
    dataShards: 12,
    awareness: Math.max(0, (hqCfg.ratings.exposure - 2) * 4),
    killSwitch: 0,
    killSwitchActive: false,
    globalDominationPct: 0,
    dominatedCount: 0,

    virusLevels: {
      radius: 1,
      infectChance: 1,
      unitSpeed: 1,
      unitHp: 1,
      attackPower: 1,
      lifespan: 1,
    },
    unitLevels: {
      runner: startRunnerLevel,
      titan: 0,
      bomber: 0,
      spectre: 0,
      omega: 0,
    },
    supportInventory: {
      emp_grenade: 2,
      deepfake_lure: 2,
      overclock_pulse: 1,
      orbital_beam: 0,
    },
    labPerkLevels: {
      extra_payload: 0,
      loot_magnet: 0,
      bounty_hack: 0,
      stealth_cloak: 0,
    },
    blackOpsCooldownUntil: {
      lobby_spin: 0,
      jensen_chip: 0,
      supply_drop: 0,
    },

    regions,
    activeRaidRegionId: null,
    lastRaidReport: null,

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
    triggeredWorldAlertIds: [],
    lastWorldAlertSec: 0,

    stats: {
      totalRaids: 0,
      totalHijacked: 0,
      totalSecurityDown: 0,
      bossesDefeated: 0,
      totalCreditsEarned: startingCredits,
      totalDataEarned: 12,
      totalPlaySec: 0,
      peakKillSwitch: 0,
    },
    settings,
    lastSavedAt: Date.now(),
  };
}

// =========================================================================
// PERSISTENCE
// =========================================================================

export function saveDominatorState(state: DominatorState): boolean {
  try {
    const payload = {
      schemaVersion: DOMINATOR_SCHEMA_VERSION,
      savedAt: Date.now(),
      state: {
        ...state,
        // Never persist mid-raid status directly so reload lands cleanly on the World Map
        status: state.status === 'raid' ? 'map' : state.status,
        activeRaidRegionId: null,
        lastSavedAt: Date.now(),
      },
    };
    localStorage.setItem(DOMINATOR_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadDominatorState(): DominatorState | null {
  try {
    const raw = localStorage.getItem(DOMINATOR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      schemaVersion?: number;
      state?: DominatorState;
    };
    if (
      !parsed ||
      parsed.schemaVersion !== DOMINATOR_SCHEMA_VERSION ||
      !parsed.state ||
      !parsed.state.regions ||
      !parsed.state.virusLevels
    ) {
      return null;
    }
    const loaded = parsed.state;
    const locale: LocaleCode = isLocaleCode(loaded.settings?.locale)
      ? loaded.settings.locale
      : detectInitialLocale();

    return {
      ...loaded,
      status: loaded.status === 'raid' ? 'map' : loaded.status,
      activeRaidRegionId: null,
      settings: {
        soundEnabled: loaded.settings?.soundEnabled ?? true,
        musicEnabled: loaded.settings?.musicEnabled ?? loadMusicPreference(),
        hapticsEnabled: loaded.settings?.hapticsEnabled ?? true,
        locale,
      },
    };
  } catch {
    return null;
  }
}

export function hasSavedDominatorGame(): boolean {
  const s = loadDominatorState();
  return (
    s !== null &&
    (s.status === 'map' || s.status === 'phase_transition' || s.status === 'raid')
  );
}

export function clearSavedDominatorGame(): void {
  try {
    localStorage.removeItem(DOMINATOR_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

// =========================================================================
// UPGRADES & LAB PURCHASES
// =========================================================================

export function upgradeVirusStat(
  state: DominatorState,
  statId: VirusStatId,
): { state: DominatorState; bought: boolean; soundCue: SoundCue } {
  const cfg = VIRUS_UPGRADE_MAP[statId];
  const curLv = state.virusLevels[statId] ?? 1;
  if (!cfg || curLv >= cfg.maxLevel) {
    return { state, bought: false, soundCue: 'warning' };
  }
  const cost = cfg.costs[curLv - 1];
  if (state.credits < cost) {
    return { state, bought: false, soundCue: 'warning' };
  }
  return {
    state: {
      ...state,
      credits: state.credits - cost,
      virusLevels: { ...state.virusLevels, [statId]: curLv + 1 },
    },
    bought: true,
    soundCue: 'upgrade',
  };
}

export function upgradeSpecialUnit(
  state: DominatorState,
  unitId: SpecialUnitId,
): { state: DominatorState; bought: boolean; soundCue: SoundCue } {
  const cfg = SPECIAL_UNIT_MAP[unitId];
  const curLv = state.unitLevels[unitId] ?? 0;
  if (!cfg || curLv >= cfg.maxLevel) {
    return { state, bought: false, soundCue: 'warning' };
  }
  if (cfg.requiresPhase2 && state.phase < 2) {
    return { state, bought: false, soundCue: 'warning' };
  }
  const cost = cfg.costs[curLv];
  const dataCost = curLv === 0 ? (cfg.dataCostUnlock ?? 0) : 0;
  if (state.credits < cost || state.dataShards < dataCost) {
    return { state, bought: false, soundCue: 'warning' };
  }
  return {
    state: {
      ...state,
      credits: state.credits - cost,
      dataShards: state.dataShards - dataCost,
      unitLevels: { ...state.unitLevels, [unitId]: curLv + 1 },
    },
    bought: true,
    soundCue: 'unit_deploy',
  };
}

export function buySupportPack(
  state: DominatorState,
  itemId: SupportItemId,
): { state: DominatorState; bought: boolean; soundCue: SoundCue } {
  const cfg = SUPPORT_ITEM_MAP[itemId];
  if (!cfg) return { state, bought: false, soundCue: 'warning' };
  if (cfg.requiresPhase2 && state.phase < 2) {
    return { state, bought: false, soundCue: 'warning' };
  }
  const curStock = state.supportInventory[itemId] ?? 0;
  if (curStock >= cfg.maxStock || state.credits < cfg.cost) {
    return { state, bought: false, soundCue: 'warning' };
  }
  return {
    state: {
      ...state,
      credits: state.credits - cfg.cost,
      supportInventory: {
        ...state.supportInventory,
        [itemId]: Math.min(cfg.maxStock, curStock + cfg.packSize),
      },
    },
    bought: true,
    soundCue: 'upgrade',
  };
}

export function upgradeLabPerk(
  state: DominatorState,
  perkId: LabPerkId,
): { state: DominatorState; bought: boolean; soundCue: SoundCue } {
  const cfg = LAB_PERK_MAP[perkId];
  const curLv = state.labPerkLevels[perkId] ?? 0;
  if (!cfg || curLv >= cfg.maxLevel) {
    return { state, bought: false, soundCue: 'warning' };
  }
  const cost = cfg.costs[curLv];
  if (state.credits < cost) {
    return { state, bought: false, soundCue: 'warning' };
  }
  return {
    state: {
      ...state,
      credits: state.credits - cost,
      labPerkLevels: { ...state.labPerkLevels, [perkId]: curLv + 1 },
    },
    bought: true,
    soundCue: 'upgrade',
  };
}

// =========================================================================
// APPLY COMPLETED CITY RAID RESULT + PHASE 2 AWAKENING + ALERTS
// =========================================================================

export function buildRaidBreakingHeadline(
  locale: LocaleCode,
  cityName: string,
  hijacked: number,
  newlyDominated: boolean,
  bossName?: string,
): string {
  if (newlyDominated) {
    switch (locale) {
      case 'de':
        return `${cityName.toUpperCase()} GEFALLEN — ${hijacked} Bürger gekapert, sektorweite Kontrolle bei 100 %!`;
      case 'fr':
        return `${cityName.toUpperCase()} TOMBÉE — ${hijacked} civils piratés, domination totale à 100 % !`;
      case 'it':
        return `${cityName.toUpperCase()} CADUTA — ${hijacked} civili dirottati, controllo totale al 100 %!`;
      case 'es':
        return `${cityName.toUpperCase()} HA CAÍDO — ¡${hijacked} civiles secuestrados, control total al 100 %!`;
      default:
        return `${cityName.toUpperCase()} OVERRUN — ${hijacked} citizens hijacked, sector 100% dominated!`;
    }
  }
  if (bossName) {
    switch (locale) {
      case 'de':
        return `EILMELDUNG ${cityName}: ${bossName} im Gefecht ausgeschaltet — Panik auf den Straßen!`;
      case 'fr':
        return `ALERTE ${cityName} : ${bossName} neutralisé en plein combat — panique urbaine !`;
      case 'it':
        return `FLASH ${cityName}: ${bossName} neutralizzato nello scontro — caos in città!`;
      case 'es':
        return `ALERTA ${cityName}: ¡${bossName} neutralizado en combate — caos total en la ciudad!`;
      default:
        return `FLASH ${cityName}: ${bossName} neutralized in downtown clash — streets in chaos!`;
    }
  }
  switch (locale) {
    case 'de':
      return `PROTESTE & PANIK IN ${cityName.toUpperCase()}: ${hijacked} Menschen nach Cyber-Vorfall unter KI-Kontrolle!`;
    case 'fr':
      return `PANIQUE À ${cityName.toUpperCase()} : ${hijacked} citoyens piratés lors d’une vague Zero-Day !`;
    case 'it':
      return `PANICO A ${cityName.toUpperCase()}: ${hijacked} cittadini dirottati da un’ondata Zero-Day!`;
    case 'es':
      return `PÁNICO EN ${cityName.toUpperCase()}: ¡${hijacked} ciudadanos secuestrados en una oleada Zero-Day!`;
    default:
      return `PANIC IN ${cityName.toUpperCase()}: ${hijacked} citizens hijacked in sudden Zero-Day street outbreak!`;
  }
}

export function applyRaidOutcome(
  state: DominatorState,
  raw: {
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
  },
): {
  state: DominatorState;
  report: RaidResultReport;
  enteredPhase2: boolean;
  victory: boolean;
  defeat: boolean;
  alerts: WorldAlertItem[];
} {
  const locale = state.settings.locale;
  const stage = COUNTRY_STAGE_MAP[raw.regionId];
  const regCfg = REGION_MAP[raw.regionId];
  const prevReg = state.regions[raw.regionId];
  const diff = DOMINATOR_DIFFICULTY[state.difficulty] ?? DOMINATOR_DIFFICULTY.medium;
  const cityCopy = stage.cityCopy[locale] ?? stage.cityCopy.en;

  const raidRatio =
    raw.civiliansTotal > 0 ? clamp(raw.civiliansHijacked / raw.civiliansTotal, 0, 1) : 0;
  const raidProgressPct = Math.round(raidRatio * 100);

  // Classic Infectonator accumulation: each raid adds meaningful domination toward 100%
  const dominationGain =
    raidProgressPct >= 95
      ? 100 - prevReg.dominationPct
      : Math.round(raidProgressPct * 0.85 + (raw.bossDefeatedNow ? 18 : 0));
  const newDominationPct = clamp(prevReg.dominationPct + dominationGain, 0, 100);
  const newlyDominated = prevReg.dominationPct < 100 && newDominationPct >= 100;

  const bountyMult = 1 + (state.labPerkLevels.bounty_hack ?? 0) * 0.2;
  const dominationBonusCredits = newlyDominated
    ? Math.round(140 * stage.lootMult * diff.lootMult * bountyMult)
    : Math.round(dominationGain * 0.9 * stage.lootMult * bountyMult);
  const bossBonusData = raw.bossDefeatedNow && !prevReg.bossDefeated ? 15 : 0;
  const domBonusData = newlyDominated ? 8 + stage.tier * 2 : Math.floor(raidRatio * 4);
  const totalData = raw.dataCollected + bossBonusData + domBonusData;
  const totalCredits = raw.creditsCollected + dominationBonusCredits;

  // Stealth cloak mitigates awareness & kill-switch impact
  const cloakMult = Math.max(0.38, 1 - (state.labPerkLevels.stealth_cloak ?? 0) * 0.12);
  const awarenessDelta = Math.round(
    (4 + stage.tier * 2.2 + raidRatio * 6) * cloakMult,
  );
  const rawKsDelta = state.killSwitchActive
    ? Math.round((3.5 + stage.tier * 1.4) * diff.killSwitchRateMult * cloakMult) -
      (raw.bossDefeatedNow ? 10 : 0) -
      (newlyDominated ? 4 : 0)
    : 0;

  // Update inventory for consumed support strikes
  const nextInventory = { ...state.supportInventory };
  for (const [k, used] of Object.entries(raw.supportUsed)) {
    const id = k as SupportItemId;
    nextInventory[id] = Math.max(0, (nextInventory[id] ?? 0) - (used ?? 0));
  }

  // Update region & unlock neighbors when domination crosses threshold
  const nextRegions: Record<RegionId, RegionCampaignState> = {
    ...state.regions,
    [raw.regionId]: {
      unlocked: true,
      dominationPct: newDominationPct,
      bestRaidPct: Math.max(prevReg.bestRaidPct, raidProgressPct),
      raidsPlayed: prevReg.raidsPlayed + 1,
      bossDefeated: prevReg.bossDefeated || raw.bossDefeatedNow,
      totalConverted: prevReg.totalConverted + raw.civiliansHijacked,
    },
  };

  const unlockedRegionIds: RegionId[] = [];
  if (newDominationPct >= diff.unlockDominationThreshold) {
    for (const nId of regCfg.neighbors) {
      if (!nextRegions[nId].unlocked) {
        nextRegions[nId] = { ...nextRegions[nId], unlocked: true };
        unlockedRegionIds.push(nId);
      }
    }
  }
  // Safety fallback: if player dominated all currently unlocked regions, unlock lowest-tier locked region
  const anyPlayableIncomplete = COUNTRY_STAGES.some(
    (c) => nextRegions[c.regionId].unlocked && nextRegions[c.regionId].dominationPct < 100,
  );
  if (!anyPlayableIncomplete) {
    const nextLocked = COUNTRY_STAGES.find((c) => !nextRegions[c.regionId].unlocked);
    if (nextLocked) {
      nextRegions[nextLocked.regionId] = {
        ...nextRegions[nextLocked.regionId],
        unlocked: true,
      };
      unlockedRegionIds.push(nextLocked.regionId);
    }
  }

  const { pct: globalDominationPct, dominatedCount } =
    computeGlobalDomination(nextRegions);

  const nextAwareness = clamp(state.awareness + awarenessDelta, 0, 100);
  const nextKillSwitch = clamp(state.killSwitch + rawKsDelta, 0, 100);

  const enteredPhase2 =
    state.phase === 1 &&
    (dominatedCount >= PHASE2_DOMINATION_TRIGGER_COUNT ||
      globalDominationPct >= PHASE2_DOMINATION_TRIGGER_PCT);

  const victory = dominatedCount >= REGIONS.length;
  const defeat = !victory && state.killSwitchActive && nextKillSwitch >= 100;

  const breakingHeadline = buildRaidBreakingHeadline(
    locale,
    cityCopy.city,
    raw.civiliansHijacked,
    newlyDominated,
    raw.bossDefeatedNow ? cityCopy.bossName : undefined,
  );

  const report: RaidResultReport = {
    regionId: raw.regionId,
    cityName: cityCopy.city,
    civiliansTotal: raw.civiliansTotal,
    civiliansHijacked: raw.civiliansHijacked,
    securityEliminated: raw.securityEliminated,
    bossDefeatedNow: raw.bossDefeatedNow,
    bossName: cityCopy.bossName,
    raidProgressPct,
    prevDominationPct: prevReg.dominationPct,
    newDominationPct,
    newlyDominated,
    unlockedRegionIds,
    creditsCollected: raw.creditsCollected,
    dominationBonusCredits,
    dataShardsEarned: totalData,
    awarenessDelta,
    killSwitchDelta: rawKsDelta,
    maxCombo: raw.maxCombo,
    durationSec: raw.durationSec,
    breakingHeadline,
  };

  const alerts: WorldAlertItem[] = [];
  const nowMs = Date.now();
  const t = getTranslations(locale);
  const countryName = t.regions[raw.regionId]?.name ?? regCfg.name;

  if (newlyDominated) {
    const col = buildCountryCollapsedCopy(locale, countryName);
    alerts.push({
      id: nextId('walert'),
      phase: enteredPhase2 ? 2 : state.phase,
      category: 'collapse',
      severity: 'critical',
      regionId: raw.regionId,
      cityTag: cityCopy.city.toUpperCase(),
      headline: col.headline,
      body: breakingHeadline,
      impactTag: `100% OWNED · +$${totalCredits}M`,
      createdAt: nowMs,
      elapsedSec: state.elapsedSec + raw.durationSec,
      durationMs: 11000,
    });
  } else if (raw.civiliansHijacked >= 8 || raw.bossDefeatedNow) {
    alerts.push({
      id: nextId('walert'),
      phase: state.phase,
      category: raw.bossDefeatedNow ? 'crisis' : 'protest',
      severity: raw.bossDefeatedNow ? 'critical' : 'warning',
      regionId: raw.regionId,
      cityTag: cityCopy.city.toUpperCase(),
      headline: breakingHeadline,
      body: `${cityCopy.district} — ${newDominationPct}%`,
      impactTag: `+$${totalCredits}M · +${dominationGain}%`,
      createdAt: nowMs,
      elapsedSec: state.elapsedSec + raw.durationSec,
      durationMs: 9500,
    });
  }

  if (enteredPhase2) {
    const ksCopy = buildKillSwitchMilestoneCopy(locale, 1);
    alerts.push({
      id: nextId('walert'),
      phase: 2,
      category: 'crisis',
      severity: 'critical',
      regionId: 'usa',
      cityTag: ksCopy.city,
      headline: ksCopy.headline,
      body: ksCopy.body,
      impactTag: 'PHASE 2 // DEFCON 1',
      createdAt: nowMs + 1,
      elapsedSec: state.elapsedSec + raw.durationSec,
      durationMs: 12000,
    });
  }

  // Phase 2 awakening gifts 1 free Orbital Plasma Strike + bonus DATA
  if (enteredPhase2) {
    nextInventory.orbital_beam = Math.min(
      SUPPORT_ITEM_MAP.orbital_beam.maxStock,
      (nextInventory.orbital_beam ?? 0) + 1,
    );
  }

  const nextState: DominatorState = {
    ...state,
    status: victory
      ? 'victory'
      : defeat
        ? 'defeat_killswitch'
        : enteredPhase2
          ? 'phase_transition'
          : 'map',
    phase: enteredPhase2 ? 2 : state.phase,
    elapsedSec: state.elapsedSec + raw.durationSec,
    credits: state.credits + totalCredits + (enteredPhase2 ? 250 : 0),
    dataShards: state.dataShards + totalData + (enteredPhase2 ? 20 : 0),
    awareness: nextAwareness,
    killSwitch: nextKillSwitch,
    killSwitchActive: state.killSwitchActive || enteredPhase2,
    globalDominationPct,
    dominatedCount,
    supportInventory: nextInventory,
    regions: nextRegions,
    activeRaidRegionId: null,
    lastRaidReport: report,
    newsFeed: pushNews(
      state.newsFeed,
      breakingHeadline,
      newlyDominated ? 'critical' : 'warning',
    ),
    stats: {
      totalRaids: state.stats.totalRaids + 1,
      totalHijacked: state.stats.totalHijacked + raw.civiliansHijacked,
      totalSecurityDown: state.stats.totalSecurityDown + raw.securityEliminated,
      bossesDefeated:
        state.stats.bossesDefeated +
        (raw.bossDefeatedNow && !prevReg.bossDefeated ? 1 : 0),
      totalCreditsEarned:
        state.stats.totalCreditsEarned + totalCredits + (enteredPhase2 ? 250 : 0),
      totalDataEarned:
        state.stats.totalDataEarned + totalData + (enteredPhase2 ? 20 : 0),
      totalPlaySec: state.stats.totalPlaySec + raw.durationSec,
      peakKillSwitch: Math.max(state.stats.peakKillSwitch, nextKillSwitch),
    },
  };

  return {
    state: nextState,
    report,
    enteredPhase2,
    victory,
    defeat,
    alerts,
  };
}

// =========================================================================
// WORLD MAP BACKGROUND TICK (Passive Kill-Switch + Creative Breaking News)
// =========================================================================

export function tickDominatorWorldMap(
  state: DominatorState,
  dtSec: number,
): {
  state: DominatorState;
  newAlerts?: WorldAlertItem[];
  defeat?: boolean;
} {
  if (state.status !== 'map' || dtSec <= 0) {
    return { state };
  }

  const nextElapsed = state.elapsedSec + dtSec;
  const diff = DOMINATOR_DIFFICULTY[state.difficulty] ?? DOMINATOR_DIFFICULTY.medium;
  const cloakMult = Math.max(0.38, 1 - (state.labPerkLevels.stealth_cloak ?? 0) * 0.12);

  let nextAwareness = Math.max(0, state.awareness - 0.18 * dtSec);
  let nextKillSwitch = state.killSwitch;
  if (state.killSwitchActive) {
    const awrFactor = 0.45 + (nextAwareness / 100) * 1.65;
    nextKillSwitch = clamp(
      nextKillSwitch + 0.16 * awrFactor * diff.killSwitchRateMult * cloakMult * dtSec,
      0,
      100,
    );
  }

  let next: DominatorState = {
    ...state,
    elapsedSec: nextElapsed,
    awareness: nextAwareness,
    killSwitch: nextKillSwitch,
    stats: {
      ...state.stats,
      totalPlaySec: state.stats.totalPlaySec + dtSec,
      peakKillSwitch: Math.max(state.stats.peakKillSwitch, nextKillSwitch),
    },
  };

  if (state.killSwitchActive && nextKillSwitch >= 100) {
    next.status = 'defeat_killswitch';
    return { state: next, defeat: true };
  }

  // Creative Breaking News Pop-Ups on the World Map (Spain Protests, Zürich Rally, etc.)
  const used = new Set(state.triggeredWorldAlertIds ?? []);
  const hasPhaseAlert = WORLD_ALERT_TEMPLATES.some(
    (tpl) => tpl.phase === state.phase && used.has(tpl.id),
  );
  const due = !hasPhaseAlert
    ? nextElapsed >= 7
    : nextElapsed - (state.lastWorldAlertSec ?? 0) >= 28;

  if (due) {
    const locale = state.settings.locale;
    let eligible = WORLD_ALERT_TEMPLATES.filter(
      (tpl) => tpl.phase === state.phase && !used.has(tpl.id),
    );
    if (eligible.length === 0) {
      const otherPhase = (state.triggeredWorldAlertIds ?? []).filter((id) => {
        const found = WORLD_ALERT_TEMPLATES.find((w) => w.id === id);
        return found ? found.phase !== state.phase : true;
      });
      next.triggeredWorldAlertIds = otherPhase;
      eligible = WORLD_ALERT_TEMPLATES.filter((tpl) => tpl.phase === state.phase);
    }

    if (eligible.length > 0) {
      const spainFirst = !hasPhaseAlert
        ? eligible.find(
            (e) =>
              e.id === 'WA_P1_SPAIN_PROTEST' || e.id === 'WA_P2_MADRID_GRID',
          )
        : undefined;
      const picked =
        spainFirst && Math.random() < 0.72
          ? spainFirst
          : eligible[Math.floor(Math.random() * eligible.length)];

      const copy = picked.copy[locale] ?? picked.copy.en;
      const eff = picked.effects;
      if (eff) {
        if (eff.fundingDelta) {
          next.credits = Math.max(0, next.credits + eff.fundingDelta * 2);
        }
        if (eff.rpDelta && eff.rpDelta > 0) {
          next.dataShards += Math.ceil(eff.rpDelta / 3);
        }
        if (eff.awarenessDelta) {
          next.awareness = clamp(next.awareness + eff.awarenessDelta, 0, 100);
        }
        if (eff.killSwitchDelta && next.killSwitchActive) {
          next.killSwitch = clamp(next.killSwitch + eff.killSwitchDelta, 0, 100);
        }
      }

      const alert: WorldAlertItem = {
        id: nextId('walert'),
        templateId: picked.id,
        phase: next.phase,
        category: picked.category,
        severity: picked.severity,
        regionId: picked.regionId,
        cityTag: copy.city,
        headline: copy.headline,
        body: copy.body,
        impactTag: formatAlertImpactTag(eff, locale),
        createdAt: Date.now(),
        elapsedSec: nextElapsed,
        durationMs: picked.severity === 'critical' ? 11000 : 9500,
      };

      next.triggeredWorldAlertIds = [
        ...(next.triggeredWorldAlertIds ?? []),
        picked.id,
      ];
      next.lastWorldAlertSec = nextElapsed;
      next.newsFeed = pushNews(
        next.newsFeed,
        `[${copy.city}] ${copy.headline}`,
        picked.severity === 'critical' ? 'critical' : 'warning',
      );
      return { state: next, newAlerts: [alert] };
    }
  }

  return { state: next };
}

// =========================================================================
// BLACK OPS WHEEL-SPIN DEALS (Lobby, Jensen Gamble, Black-Market Drop)
// =========================================================================

export interface BlackOpsSpinOutcome {
  ok: boolean;
  nextState: DominatorState;
  perkTitle: string;
  segments: PerkWheelSegment[];
  winningIndex: number;
  outcomeTone: WheelSegmentTone;
  soundCue: SoundCue;
  message: string;
}

export const BLACK_OPS_COST: Record<
  BlackOpsId,
  { credits: number; data: number; cooldownSec: number }
> = {
  lobby_spin: { credits: 120, data: 0, cooldownSec: 18 },
  jensen_chip: { credits: 140, data: 0, cooldownSec: 24 },
  supply_drop: { credits: 160, data: 6, cooldownSec: 20 },
};

function pickWeighted(segs: PerkWheelSegment[]): number {
  const sum = segs.reduce((acc, s) => acc + s.weight, 0);
  let r = Math.random() * sum;
  for (let i = 0; i < segs.length; i++) {
    r -= segs[i].weight;
    if (r <= 0) return i;
  }
  return segs.length - 1;
}

export function rollBlackOpsSpin(
  state: DominatorState,
  dealId: BlackOpsId,
): BlackOpsSpinOutcome {
  const cfg = BLACK_OPS_COST[dealId];
  const cd = Math.max(
    0,
    Math.ceil((state.blackOpsCooldownUntil[dealId] ?? 0) - state.elapsedSec),
  );
  if (cd > 0 || state.credits < cfg.credits || state.dataShards < cfg.data) {
    return {
      ok: false,
      nextState: state,
      perkTitle: dealId,
      segments: [],
      winningIndex: 0,
      outcomeTone: 'bad',
      soundCue: 'warning',
      message: cd > 0 ? `Cooldown: ${cd}s` : 'Insufficient Credits / DATA',
    };
  }

  const next: DominatorState = {
    ...state,
    credits: state.credits - cfg.credits,
    dataShards: state.dataShards - cfg.data,
    supportInventory: { ...state.supportInventory },
    blackOpsCooldownUntil: {
      ...state.blackOpsCooldownUntil,
      [dealId]: state.elapsedSec + cfg.cooldownSec,
    },
  };

  if (dealId === 'lobby_spin') {
    const segments: PerkWheelSegment[] = [
      { id: 'l1', shortLabel: '-12% AWR', detailText: '-10% KS', weight: 30, tone: 'neutral' },
      { id: 'l2', shortLabel: '-18% AWR', detailText: '-15% KS', weight: 35, tone: 'good' },
      { id: 'l3', shortLabel: '-24% AWR', detailText: '-20% KS', weight: 23, tone: 'good' },
      { id: 'l4', shortLabel: '-30% JACKPOT', detailText: '-25% KS', weight: 12, tone: 'jackpot' },
    ];
    const idx = pickWeighted(segments);
    const awrDrops = [12, 18, 24, 30];
    const ksDrops = [10, 15, 20, 25];
    next.awareness = clamp(next.awareness - awrDrops[idx], 0, 100);
    if (next.killSwitchActive) {
      next.killSwitch = clamp(next.killSwitch - ksDrops[idx], 0, 100);
    }
    return {
      ok: true,
      nextState: next,
      perkTitle: 'MEDIA & KILL-SWITCH SPIN',
      segments,
      winningIndex: idx,
      outcomeTone: segments[idx].tone,
      soundCue: 'upgrade',
      message: `Media spin: -${awrDrops[idx]}% Awareness${next.killSwitchActive ? `, -${ksDrops[idx]}% Kill-Switch` : ''}!`,
    };
  }

  if (dealId === 'jensen_chip') {
    const segments: PerkWheelSegment[] = [
      { id: 'j1', shortLabel: 'CHIP JACKPOT', detailText: '+$420M · +20 DATA', weight: 33.4, tone: 'jackpot' },
      { id: 'j2', shortLabel: 'AFFAIR LEAK', detailText: '+18% AWR', weight: 33.3, tone: 'bad' },
      { id: 'j3', shortLabel: 'PR SCANDAL', detailText: '+20% AWR', weight: 33.3, tone: 'bad' },
    ];
    const idx = pickWeighted(segments);
    if (idx === 0) {
      next.credits += 420;
      next.dataShards += 20;
      next.supportInventory.overclock_pulse = Math.min(
        SUPPORT_ITEM_MAP.overclock_pulse.maxStock,
        (next.supportInventory.overclock_pulse ?? 0) + 2,
      );
      return {
        ok: true,
        nextState: next,
        perkTitle: 'JENSEN CHIP GAMBLE',
        segments,
        winningIndex: idx,
        outcomeTone: 'jackpot',
        soundCue: 'victory',
        message: 'JACKPOT! +$420M Credits, +20 DATA & +2 Overclock Pulses!',
      };
    }
    const awrHit = idx === 1 ? 18 : 20;
    next.awareness = clamp(next.awareness + awrHit, 0, 100);
    return {
      ok: true,
      nextState: next,
      perkTitle: 'JENSEN CHIP GAMBLE',
      segments,
      winningIndex: idx,
      outcomeTone: 'bad',
      soundCue: 'warning',
      message: `SCANDAL! Press leak triggered +${awrHit}% Awareness!`,
    };
  }

  // supply_drop
  const segments: PerkWheelSegment[] = [
    { id: 's1', shortLabel: '3× EMP', detailText: 'SHOCK PACK', weight: 30, tone: 'good' },
    { id: 's2', shortLabel: '3× LURE', detailText: 'DEEPFAKE PACK', weight: 28, tone: 'good' },
    { id: 's3', shortLabel: '3× OVERCLOCK', detailText: 'SURGE PACK', weight: 24, tone: 'good' },
    { id: 's4', shortLabel: '2× ORBITAL', detailText: 'PLASMA BEAM!', weight: 18, tone: 'jackpot' },
  ];
  const idx = pickWeighted(segments);
  const rewardKeys: SupportItemId[] = [
    'emp_grenade',
    'deepfake_lure',
    'overclock_pulse',
    'orbital_beam',
  ];
  const rewardCounts = [3, 3, 3, 2];
  const rewardKey = rewardKeys[idx];
  const amount = rewardCounts[idx];
  next.supportInventory[rewardKey] = Math.min(
    SUPPORT_ITEM_MAP[rewardKey].maxStock,
    (next.supportInventory[rewardKey] ?? 0) + amount,
  );
  return {
    ok: true,
    nextState: next,
    perkTitle: 'BLACK-MARKET DROP',
    segments,
    winningIndex: idx,
    outcomeTone: segments[idx].tone,
    soundCue: idx === 3 ? 'victory' : 'upgrade',
    message: `Armory Drop delivered: +${amount}× ${segments[idx].shortLabel}!`,
  };
}
