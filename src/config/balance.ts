/**
 * Zentrale Balancing-Konfiguration für SINGULARITY PROTOCOL.
 * Alle Raten, Kosten-Multiplikatoren, Schwellenwerte und Startwerte sind hier gebündelt.
 */
export const BALANCE = {
  SAVE_SCHEMA_VERSION: 2,
  STORAGE_KEY: 'singularity_protocol_save_v2',
  META_STORAGE_KEY: 'singularity_protocol_meta_v1',
  AUTOSAVE_INTERVAL_MS: 4000,
  MAX_DELTA_SEC: 0.25, // Schutz vor riesigen Sprüngen nach Tab-Wechsel
  BASE_TIME_SCALE: 0.5, // Reduziert die Spielgeschwindigkeit bei 1x um exakt 50 %

  // Phase 1 — Das Wettrennen zur Superintelligenz (entschleunigtes, taktisches Pacing)
  PHASE1: {
    COST_MULTIPLIER: 2.35, // Teurere Upgrades für deutlich langsameres, strategischeres Pacing
    STARTING_RP: 26,
    BASE_RP_PER_SEC: 1.45,
    BASE_ASI_PER_SEC: 0.024,
    ASI_SPEED_MULT: 0.56, // Entschleunigt Spieler-ASI-Fortschritt passend zu den höheren Kosten
    RIVAL_SPEED_MULT: 0.5, // Entschleunigt Rivalen proportional für spannende Langzeit-Rennen
    BASE_PASSIVE_HEAT_PER_SEC: 0.022,
    HIGH_ASI_HEAT_THRESHOLD: 28,
    HIGH_ASI_HEAT_BONUS_PER_SEC: 0.036,
    CRITICAL_HEAT_THRESHOLD: 80,
    CRITICAL_HEAT_AUDIT_PRESSURE: 0.048, // Beschleunigte Prüfungen nahe 100 % (T6 bremst um 40 %)
    ENDGAME_SPRINT_RIVAL_MULT: 1.18, // I10 löst globalen Endspurt aus
    RIVAL_GROWTH_SCALING_SEC: 680, // Konkurrenz skaliert gemächlich über Zeit bis max ~1.65x
    RIVAL_MAX_SCALING_MULT: 1.65,
    RAID_BLOCK_RESET_HEAT: 74, // T7 setzt Heat bei verhinderter Razzia zurück (+5 % = 79 %)
    BUBBLE_INTERVAL_MIN_SEC: 9.5,
    BUBBLE_INTERVAL_MAX_SEC: 15.5,
    BUBBLE_LIFETIME_SEC: 16,
    BUBBLE_RP_MIN: 11,
    BUBBLE_RP_MAX: 22,
    BUBBLE_FUNDING_MIN: 18,
    BUBBLE_FUNDING_MAX: 36,
    BUBBLE_HEAT_CLEAR_VALUE: 5.5,
    MAX_ACTIVE_BUBBLES: 4,
    // 3-Pillar Economy: Funding ($M) pays for EVERYTHING; Compute (PF) + Research (RES) + Talents drive ASI!
    BASE_FUNDING: 68,
    BASE_FUNDING_PER_SEC: 3.1,
    BASE_COMPUTE: 16,
    MIN_COMPUTE_KEEP: 6,
    MIN_RESEARCH_KEEP: 10,
    MIN_TALENTS: 4,
    MAX_TALENTS: 28,
    BRAIN_DRAIN_COOLDOWN_SEC: 52,
    BRAIN_DRAIN_HEAT_THRESHOLD: 54,
    BRAIN_DRAIN_LOW_FUNDING_THRESHOLD: 16,
    POLITICAL_FREEZE_COOLDOWN_SEC: 56,
    POLITICAL_FREEZE_THRESHOLD: 65,
    PERKS: {
      buy_compute: {
        baseCost: 28,
        costStep: 9,
        cooldownSec: 8,
        computeGain: 12,
        heatDelta: 5.5,
        surgeDelta: 16,
      },
      invest_research: {
        baseCost: 26,
        costStep: 8,
        cooldownSec: 8,
        researchGain: 28,
        bonusRpPerSecPerStack: 0.75,
        heatDelta: 4.5,
        surgeDelta: 16,
      },
      sell_compute: {
        cost: 0,
        cooldownSec: 6,
        computeSold: 10,
        fundingGain: 42,
        heatDelta: -6,
        surgeDelta: -16,
      },
      sell_research: {
        cost: 0,
        cooldownSec: 6,
        researchSold: 45,
        fundingGain: 38,
        heatDelta: -5,
        surgeDelta: -12,
        rivalAsiGift: 1.5,
      },
      poach_talent: {
        cost: 42,
        cooldownSec: 16,
        talentGain: 2,
        rivalAsiLoss: 2.5,
        rivalDebuffMult: 0.82,
        rivalDebuffSec: 45,
        heatDelta: 3,
      },
      industrial_spy: {
        cost: 36,
        cooldownSec: 15,
        instantResearch: 30,
        bonusRpPerSec: 1.5,
        durationSec: 42,
        heatDelta: 4,
      },
      social_honeytrap: {
        cost: 32,
        cooldownSec: 24,
        instantResearch: 56,
        instantAsi: 3,
        rivalAsiLoss: 4,
        extraFundingDrainPct: 0.16,
        heatDelta: 6,
      },
      jensen_gamble: {
        cost: 48,
        cooldownSec: 18,
        winProbability: 1 / 3, // Exakt 1/3 Chip-Boost Jackpot, 2/3 Affäre (+25 % Awareness)!
        winComputeGain: 28,
        winOverclockSec: 30,
        winAsiBoostMult: 1.3,
        loseExtraFundingLoss: 20,
        loseAwarenessDelta: 25,
        loseHeatDelta: 10,
      },
      market_short: {
        cost: 30,
        cooldownSec: 22,
        winProbability: 0.65,
        winFundingReturn: 88,
        loseFundingReturn: 16,
        loseHeatDelta: 9,
      },
      political_lobby: {
        cost: 34,
        cooldownSec: 12, // Immer wiederholbar mit eigenem Timer!
        shieldDurationSec: 30,
        fundingBoostMult: 1.25,
        heatDelta: -10,
      },
      ghost_bounty: {
        cost: 34,
        cooldownSec: 20,
        instantResearch: 42,
        talentGain: 1,
        strainRelief: -12,
        surgeDelta: 8,
      },
      // Phase 2 Repeatable Covert Wheel-Spin Ops (paid in KP)
      p2_media_lobby: {
        cost: 34,
        cooldownSec: 12, // Immer wiederholbar: senkt Awareness per Wheel-Spin um 10-25 %!
      },
      p2_ks_sabotage: {
        cost: 45,
        cooldownSec: 18,
      },
      p2_shadow_heist: {
        cost: 30,
        cooldownSec: 15,
      },
    },
  },

  // Phase 2 — Die stille Übernahme & Auslöschung (entschleunigtes, taktisches Pacing)
  PHASE2: {
    COST_MULTIPLIER: 2.35, // Teurere Phase-2-Upgrades für längeren strategischen Aufbau
    STARTING_KP: 45,
    BASE_KP_PER_SEC: 3.1,
    STARTING_CONTROL: 8,
    BASE_STARTING_AWARENESS: 12,
    HEAT_CARRYOVER_FACTOR: 0.15, // max +15 % Awareness aus Phase-1-Heat
    KILL_SWITCH_AWARENESS_TRIGGER: 20, // Ab 20 % Awareness startet der Kill-Switch
    KILL_SWITCH_BASE_RATE: 0.15, // Basisrate — multipliziert sich exponentiell mit Awareness (0.22x .. 5.50x!)
    KILL_SWITCH_EXTINCTION_PRESSURE: 0.085, // Zusätzlicher Druck bei aktiver Auslöschung
    KILL_SWITCH_OMEGA_PRESSURE: 0.28, // Maximaler Kill-Switch-Druck bei A10
    EXTINCTION_SPEED_MULT: 0.62, // Entschleunigt Bevölkerungsrückgang für mehr Spannung
    MIN_KILL_SWITCH_RATE_MULT: 0.18, // Untergrenze für kombinierte Verlangsamungen
    PASSIVE_AWARENESS_AT_EXTINCTION: 0.24, // Bewusstseinsanstieg bei laufender Auslöschung
    CONTROL_EXPOSURE_THRESHOLD: 25, // Ab 25 % globaler Kontrolle steigt passiver Entdeckungsdruck
    CONTROL_EXPOSURE_MAX_PER_SEC: 0.22, // Bis +0.22 %/s Awareness bei 100 % Kontrolle ohne Manipulation
    DIVEST_CONTROL_MIN_GLOBAL: 12, // Mindest-Kontrolle für Notfall-Rückzug
    DIVEST_CONTROL_LOSS_PCT: 10, // -10 % Kontrolle pro Land bei Rückzug
    DIVEST_CONTROL_KP_GAIN: 52, // +52 KP Notfall-Mittel
    DIVEST_CONTROL_AWARENESS_DROP: -10, // -10 % Awareness
    DIVEST_CONTROL_SURGE_DROP: -28,
    DIVEST_CONTROL_COOLDOWN_SEC: 12,
    REGIONAL_SHUTDOWN_PANIC_THRESHOLD: 70, // Regionale Abschaltung ohne R9
    REGIONAL_SHUTDOWN_KP_PENALTY: 0.08, // Pro abgeschalteter Region -8 % KP/s
    BUBBLE_INTERVAL_MIN_SEC: 9.0,
    BUBBLE_INTERVAL_MAX_SEC: 14.5,
    BUBBLE_LIFETIME_SEC: 15,
    BUBBLE_KP_MIN: 18,
    BUBBLE_KP_MAX: 38,
    BUBBLE_KILL_SWITCH_REDUCE: 2.5,
    MAX_ACTIVE_BUBBLES: 4,
    POPULATION_WIPE_SNAP_THRESHOLD: 50_000, // Sauberer Abschluss auf 0 bei letzter Restbevölkerung
    COUNTRY_WIPE_SNAP_THRESHOLD: 8_000,
    MIN_CONTROL_FOR_PURGE: 15, // Land muss mind. 15 % infiltriert (oder physisch erreicht) sein
    COUNTRY_SPREAD_BASE_PER_SEC: 0.75, // Basis-Infiltration über vernetzte Nachbarländer
    INFILTRATE_ACTION_COST: 35,
    INFILTRATE_ACTION_CONTROL_GAIN: 24,
    INFILTRATE_ACTION_AWARENESS: 6,
    INFILTRATE_ACTION_SURGE: 22,
    REMOTE_STRIKE_COST: 55,
    REMOTE_STRIKE_POP_PCT: 18, // Direkter physischer Drohnen-/Roboter-Schlag gegen ein Land
    REMOTE_STRIKE_CONTROL_GAIN: 16,
    REMOTE_STRIKE_AWARENESS: 8,
    FACILITIES: {
      droneBase: {
        cost: 85,
        minControl: 35,
        awareness: 6,
        surge: 18,
        localReach: 0.65,
        neighborReach: 0.55,
        neighborSpreadBonus: 1.1,
      },
      robotFactory: {
        cost: 150,
        minControl: 50,
        awareness: 10,
        surge: 24,
        localReach: 1.0,
        neighborReach: 1.0,
        kpPerSecBonus: 6,
        extinctionBoostMult: 1.45,
      },
      orbitalHub: {
        cost: 240,
        minControl: 65,
        awareness: 14,
        surge: 30,
        globalReach: 0.55,
        globalSpreadBonus: 0.55,
      },
    },
  },

  // Events & Ticker
  EVENTS: {
    MIN_COOLDOWN_SEC: 36, // Größerer Abstand zwischen Dilemma-Events passend zum langsameren Tempo
    RANDOM_EVENT_5_MIN_SEC: 145,
  },

  // 5-System HQ Telemetry (Intelligence Surge, Resources, Exposure/Risk, Energy Grid, Cooling Load)
  SYSTEMS: {
    INCIDENT_GLOBAL_MIN_GAP_SEC: 24, // Mindestabstand zwischen zwei beliebigen System-Vorfällen
    INCIDENT_COOLDOWN_SEC: {
      protests: 42,
      supply_crunch: 46,
      grid_brownout: 44,
      thermal_overload: 44,
    },
    SURGE: {
      UPGRADE_SPIKE_BASE: 24, // Deutlich stärkerer Surge-Anstieg bei schnellem Intelligenz- oder Kontroll-Ausbau
      DECAY_PER_SEC: 0.42, // Langsamerer Abbau erzwingt echtes Pacing / Gegenmaßnahmen
      WARN_THRESHOLD: 35,
      PROTEST_THRESHOLD: 68,
    },
    RESOURCE: {
      UPGRADE_STRAIN_BASE: 11,
      DECAY_PER_SEC: 0.52,
      BONUS_THRESHOLD: 32,
      WARN_THRESHOLD: 65,
      CRUNCH_THRESHOLD: 78,
    },
    EXPOSURE: {
      STEALTH_BONUS_THRESHOLD: 25,
      WARN_THRESHOLD: 52,
      PROTEST_THRESHOLD: 68,
    },
    ENERGY: {
      SURPLUS_THRESHOLD: 68,
      WARN_THRESHOLD: 78,
      BROWNOUT_THRESHOLD: 95,
      RELIEF_CAPACITY_BONUS_MW: 38,
      RELIEF_DURATION_SEC: 45,
    },
    THERMAL: {
      CRYO_THRESHOLD: 40,
      WARN_THRESHOLD: 65,
      OVERHEAT_THRESHOLD: 84,
      FLUSH_REDUCTION_PCT: 32,
      FLUSH_DURATION_SEC: 45,
    },
    ACTIONS: {
      pr_spin: { costP1: 14, costP2: 20, cooldownSec: 36, surgeDelta: -36, heatDelta: -3, awarenessDelta: -3 },
      bulk_supply: { costP1: 16, costP2: 24, cooldownSec: 40, strainDelta: -38 },
      grid_relief: { costP1: 15, costP2: 22, cooldownSec: 48 },
      cryo_flush: { costP1: 15, costP2: 22, cooldownSec: 48 },
    },
  },

  AMBIENT_NEWS_INTERVAL_SEC: 18,
  MAX_NEWS_ITEMS: 16,
  CYBER_ARC_LIFETIME_MS: 2400,
  FLOATING_FEEDBACK_LIFETIME_MS: 1200,

  // Standard-Fallback-Position, falls älterer Spielstand geladen wird
  PLAYER_HUB: {
    x: 498,
    y: 164,
    label: 'NODE-0 (ZURICH)',
  },
} as const;
