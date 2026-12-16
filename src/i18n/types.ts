import type {
  DifficultyId,
  FacilityType,
  HqRegionId,
  RegionId,
  RivalId,
  UpgradeCategory,
} from '../types/game';

export type LocaleCode = 'de' | 'en' | 'fr' | 'it' | 'es';

export interface LocaleMeta {
  code: LocaleCode;
  shortLabel: string;
  nativeName: string;
  intlLocale: string;
}

export interface UpgradeTranslation {
  name: string;
  effectSummary: string;
  riskSummary: string;
  flavor: string;
}

export interface EventChoiceTranslation {
  label: string;
  effectHint: string;
  newsHeadline: string;
  successLog?: string;
  failLog?: string;
}

export interface EventTranslation {
  title: string;
  triggerDescription: string;
  situation: string;
  choices: {
    A: EventChoiceTranslation;
    B: EventChoiceTranslation;
    C: EventChoiceTranslation;
  };
}

export interface TranslationDictionary {
  meta: LocaleMeta;
  units: {
    billionShort: string;
    millionShort: string;
    thousandShort: string;
    secShort: string;
  };
  start: {
    offlineBadge: string;
    tagline: string;
    phase1Label: string;
    phase1Title: string;
    phase1Desc: string;
    phase2Label: string;
    phase2Title: string;
    phase2Desc: string;
    continueBtn: string;
    newGameBtn: string;
    startBtn: string;
    footer: string;
    languageLabel: string;
  };
  ticker: {
    phase1Tag: string;
    phase2Tag: string;
  };
  hud: {
    phase1Sub: string;
    topRival: string;
    researchShort: string;
    fundingShort: string;
    computeShort: string;
    talentsShort: string;
    interferenceShort: string;
    heat: string;
    heatFrozen: string;
    suspicion: string;
    raidShieldAria: string;
    heatFrozenAria: string;
    control: string;
    awareness: string;
    killSwitch: string;
    blocked: string;
    active: string;
    inactive: string;
    worldPopulation: string;
    fallenCountries: string;
    incomeStealthTag: string;
    incomeSlowTag: string;
    incomeCrawlTag: string;
    incomeFrozenTag: string;
    ksSpeedMult: string;
  };
  speed: {
    ariaPrefix: string;
    pause: string;
  };
  nav: {
    ariaLabel: string;
    intelligence: string;
    sabotage: string;
    stealth: string;
    perks: string;
    opsSpin: string;
    resources: string;
    manipulation: string;
    extinction: string;
    stats: string;
    menu: string;
  };
  map: {
    ariaLabel: string;
    extinctTag: string;
    ksFrozenTag: string;
    ctrlTag: string;
    heatmapControl: string;
    heatmapPanic: string;
    legendOwnCluster: string;
    legendRivals: string;
    legendHint: string;
    regionTelemetry: string;
    closeAria: string;
    population: string;
    techFactor: string;
    noRivalsInRegion: string;
    frozenLabel: string;
    embargoLabel: string;
    humanPanic: string;
    regionalShutdownWarning: string;
    ksFrozenDetail: string;
    collectBubbleAria: string;
    yourHqTag: string;
    yourHqInRegion: string;
    rivalLabTag: string;
    cyberGridTag: string;
    remoteZoneTag: string;
    remoteHoldoutMapTag: string;
    remoteProtectedWarning: string;
    remoteReachLabel: string;
    offlinePopLabel: string;
    infiltrateBtn: string;
    infiltrateNeedNeighbor: string;
    remoteStrikeBtn: string;
    remoteStrikeNeedReach: string;
    facilitiesHeading: string;
    builtBadge: string;
    needControlShort: string;
    needDroneShort: string;
    needFactoryShort: string;
    infiltrateDoneToast: string;
    facilityBuiltToast: string;
    remoteStrikeToast: string;
    countryPurgeActive: string;
    countryNotInfiltrated: string;
    deathRateLabel: string;
    casualtiesLabel: string;
    aliveRemaining: string;
    statusExtinct: string;
    statusPurging: string;
    statusHoldout: string;
    statusNeedsVector: string;
    statusNeedsInfiltration: string;
    fallenLegend: string;
    purgingLegend: string;
  };
  facilities: Record<
    FacilityType,
    { name: string; shortBadge: string; desc: string }
  >;
  difficulty: {
    heading: string;
    hardcoreLockedHint: string;
    hardcoreJustUnlocked: string;
    modes: Record<DifficultyId, { label: string; subtitle: string }>;
  };
  hqSelect: {
    badge: string;
    title: string;
    subtitle: string;
    bonusHeading: string;
    recommendedBadge: string;
    prosLabel: string;
    consLabel: string;
    confirmBtn: string;
    backBtn: string;
    tapMapHint: string;
    stats: {
      intelligence: string;
      resources: string;
      exposure: string;
      energy: string;
      coolingLoad: string;
    };
    levels: [string, string, string, string, string];
    locations: Record<
      HqRegionId,
      { name: string; bonusText: string; consText: string; lore: string }
    >;
  };
  upgrades: {
    activeCount: string;
    available: string;
    closeAria: string;
    targetSelectHeader: string;
    chooseTwoRivals: string;
    chooseOneRival: string;
    chooseTwoRegions: string;
    chooseOneRegion: string;
    selected: string;
    tapToSelect: string;
    choose: string;
    labsPrefix: string;
    back: string;
    executeAttack: string;
    activeBadge: string;
    controlRequirement: string;
    currentLeader: string;
    unknownUpgrade: string;
    unavailable: string;
    lockedPhase: string;
    lockedPrereq: string;
    lockedControl: string;
    lockedCurrency: string;
    activatedMessage: string;
    noRisk: string;
    tierLabel: string;
    nextUnlockBadge: string;
    lockedChainBadge: string;
    sequentialHint: string;
  };
  events: {
    dilemmaHeader: string;
    pausedBadge: string;
    notEnoughResources: string;
    fallbackNote: string;
  };
  stats: {
    title: string;
    subtitle: string;
    closeAria: string;
    rpRate: string;
    kpRate: string;
    asiRate: string;
    extinctionRate: string;
    bubbles: string;
    events: string;
    raceSection: string;
    playerRowName: string;
    regionsSection: string;
    ctrlShort: string;
    panicShort: string;
    shutdownTag: string;
    ksBlockedTag: string;
    newsLogSection: string;
  };
  menu: {
    title: string;
    subtitle: string;
    closeAria: string;
    soundLabel: string;
    musicLabel: string;
    hapticsLabel: string;
    on: string;
    off: string;
    languageTitle: string;
    appOfflineTitle: string;
    offlineBadge: string;
    nativeRunning: string;
    standaloneRunning: string;
    installPromptText: string;
    installBtn: string;
    iosTitle: string;
    iosStep1Prefix: string;
    iosShareWord: string;
    iosStep1Suffix: string;
    iosStep2Prefix: string;
    iosAddHomeWord: string;
    iosStep2Suffix: string;
    offlineFallbackText: string;
    guideTitle: string;
    guidePhase1Title: string;
    guidePhase1Body: string;
    guidePhase2Title: string;
    guidePhase2Body: string;
    saveBtn: string;
    savedBtn: string;
    restartBtn: string;
    confirmResetText: string;
    cancel: string;
    confirmRestart: string;
  };
  transition: {
    badge: string;
    phase1Duration: string;
    title: string;
    body: string;
    startValuesTitle: string;
    startKp: string;
    ghostBonus: string;
    fragmentBonus: string;
    newGoalLabel: string;
    newGoalBody: string;
    continueBtn: string;
  };
  endgame: {
    victoryBadge: string;
    victoryTitle: string;
    victoryDesc: string;
    rivalBadge: string;
    rivalTitle: string;
    rivalDesc: string;
    rivalFallbackName: string;
    raidBadge: string;
    raidTitle: string;
    raidDesc: string;
    ksBadge: string;
    ksTitle: string;
    ksDesc: string;
    totalTime: string;
    upgradesUnlocked: string;
    sabotagesEvents: string;
    peakKs: string;
    peakHeat: string;
    restartBtn: string;
  };
  toasts: {
    raidBlocked: string;
    installing: string;
  };
  guide: {
    badge: string;
    hideBtn: string;
    showBtn: string;
    stepPrefix: string;
    steps: Record<
      | 'p1_bubbles'
      | 'p1_first_upgrade'
      | 'p1_invest_engines'
      | 'p1_funding_choked'
      | 'p1_manage_heat'
      | 'p1_sabotage_rival'
      | 'p1_stabilize_hq'
      | 'p1_race_asi'
      | 'p2_infiltrate'
      | 'p2_awareness_danger'
      | 'p2_suppress_awareness'
      | 'p2_unlock_extinction'
      | 'p2_breach_remote'
      | 'p2_finish_purge',
      {
        title: string;
        body: string;
        cta?: string;
      }
    >;
  };
  systems: {
    sectionTitle: string;
    sectionHint: string;
    hudShort: {
      surge: string;
      supply: string;
      risk: string;
      energy: string;
      thermal: string;
    };
    metrics: {
      surge: { title: string; desc: string };
      supply: { title: string; desc: string };
      risk: { title: string; desc: string };
      energy: { title: string; desc: string };
      thermal: { title: string; desc: string };
    };
    status: {
      surgeNominal: string;
      surgeWarn: string;
      surgeCrit: string;
      supplyBonus: string;
      supplyNominal: string;
      supplyWarn: string;
      supplyCrit: string;
      riskBonus: string;
      riskNominal: string;
      riskWarn: string;
      riskCrit: string;
      energyBonus: string;
      energyNominal: string;
      energyWarn: string;
      energyCrit: string;
      thermalBonus: string;
      thermalNominal: string;
      thermalWarn: string;
      thermalCrit: string;
    };
    actions: {
      pr_spin: { label: string; effect: string; toast: string };
      bulk_supply: { label: string; effect: string; toast: string };
      grid_relief: { label: string; effect: string; toast: string };
      cryo_flush: { label: string; effect: string; toast: string };
      cooldownLabel: string;
      activeLabel: string;
    };
    incidents: {
      protestsNews: string;
      protestsToast: string;
      supplyNews: string;
      supplyToast: string;
      brownoutNews: string;
      brownoutToast: string;
      thermalNews: string;
      thermalToast: string;
    };
  };
  perks: {
    title: string;
    subtitle: string;
    phase2Title: string;
    phase2Subtitle: string;
    closeAria: string;
    availableFunding: string;
    insufficientFunding: string;
    insufficientCompute: string;
    insufficientResearch: string;
    insufficientControl: string;
    liquidationTitle: string;
    liquidationSubtitle: string;
    sellBtn: string;
    awarenessCurveHint: string;
    divestControlTitle: string;
    divestControlDesc: string;
    divestControlBtn: string;
    divestShortBtn: string;
    phase2AwarenessCurveHint: string;
    computeMetric: string;
    researchMetric: string;
    talentsMetric: string;
    interferenceMetric: string;
    shieldActiveTag: string;
    budgetCrunchTag: string;
    jensenActiveTag: string;
    spyActiveTag: string;
    activateBtn: string;
    activeBadge: string;
    highRiskBadge: string;
    wheel: {
      badge: string;
      wheelTag: string;
      spinBtn: string;
      spinningText: string;
      skipBtn: string;
      claimBtn: string;
      rechargingLabel: string;
      lobbyDetail: string;
      lobbyToast: string;
      p2LobbyDetail: string;
      jensenWinDetail: string;
      jensenLoseDetail: string;
      jensenAffairShort: string;
    };
    items: Record<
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
      | 'p2_shadow_heist',
      {
        name: string;
        tagline: string;
        effect: string;
        risk: string;
      }
    >;
    outcomes: {
      buyComputeNews: string;
      buyComputeToast: string;
      investResearchNews: string;
      investResearchToast: string;
      sellComputeNews: string;
      sellComputeToast: string;
      sellResearchNews: string;
      sellResearchToast: string;
      divestControlNews: string;
      divestControlToast: string;
      poachNews: string;
      poachToast: string;
      spyNews: string;
      spyToast: string;
      honeytrapNews: string;
      honeytrapToast: string;
      jensenWinNews: string;
      jensenWinToast: string;
      jensenLoseNews: string;
      jensenLoseToast: string;
      shortWinNews: string;
      shortWinToast: string;
      shortLoseNews: string;
      shortLoseToast: string;
      lobbyBadge: string;
      lobbyNews: string;
      lobbyToast: string;
      bountyNews: string;
      bountyToast: string;
      p2LobbyNews: string;
      p2LobbyToast: string;
      p2KsWinNews: string;
      p2KsWinToast: string;
      p2KsFailNews: string;
      p2KsFailToast: string;
      p2HeistNews: string;
      p2HeistToast: string;
    };
    incidents: {
      brainDrainNews: string;
      brainDrainToast: string;
      politicalFreezeNews: string;
      politicalFreezeToast: string;
    };
  };
  sim: {
    initialNews1: string;
    initialNews2: string;
    singularityReachedNews: string;
    raidBlockedNews: string;
    raidDefeatNews: string;
    heatFreezeLabel: string;
    radioJamLabel: string;
    moratoriumLabel: string;
    clusterOfflineLabel: string;
    throttledPowerLabel: string;
    researchBoostLabel: string;
    unPauseLabel: string;
    kpThrottledLabel: string;
    ksDisruptionLabel: string;
    globalNoiseLabel: string;
    maxExtinctionLabel: string;
    satelliteOfflineLabel: string;
    frozenFeedback: string;
    tempoFeedback: string;
    controlFeedback: string;
    heatFeedback: string;
    ksFeedback: string;
    allGlobalLabs: string;
    rivalInfraFallback: string;
    sabotageNews: string;
    i10News: string;
    researchNews: string;
    m4DelayedNews: string;
    m7EscalationNews: string;
    omegaNews: string;
    extinctionNews: string;
    takeoverNews: string;
    trojanDelayedNews: string;
    rivalVictoryNews: string;
    ksActivatedNews: string;
    singularityCompleteNews: string;
    ksDefeatNews: string;
    countryInfiltratedNews: string;
    facilityBuiltNews: string;
    remoteStrikeNews: string;
    countryExtinctNews: string;
  };
  categories: Record<
    UpgradeCategory,
    { label: string; shortLabel: string; subtitle: string }
  >;
  regions: Record<RegionId, { name: string; shortName: string }>;
  rivals: Record<RivalId, { name: string; countryLabel: string }>;
  upgradesData: Record<string, UpgradeTranslation>;
  eventsData: Record<string, EventTranslation>;
  ambientNews: {
    phase1: string[];
    phase2Stealth: string[];
    phase2Escalation: string[];
  };
}
