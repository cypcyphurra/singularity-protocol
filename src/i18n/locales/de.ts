import type { TranslationDictionary } from '../types';

export const de: TranslationDictionary = {
  meta: {
    code: 'de',
    shortLabel: 'DE',
    nativeName: 'Deutsch',
    intlLocale: 'de-DE',
  },
  units: {
    billionShort: 'Mrd.',
    millionShort: 'Mio.',
    thousandShort: 'Tsd.',
    secShort: 's',
  },
  start: {
    offlineBadge: 'Offline-Strategiesimulation',
    tagline:
      'Führe ein geheimes KI-Labor im globalen Wettrennen zur Superintelligenz — und übernimm anschließend lautlos die Welt.',
    phase1Label: 'Phase 1',
    phase1Title: 'The AI Race',
    phase1Desc:
      '100 % ASI vor 6 Rivalen erreichen. Sabotiere Labore, aber halte Awareness unter 100 %.',
    phase2Label: 'Phase 2',
    phase2Title: 'Silent Takeover',
    phase2Desc:
      'Infrastruktur kapern, Awareness dämpfen und die Menschheit vor 100 % Kill-Switch besiegen.',
    continueBtn: 'Spielstand fortsetzen',
    newGameBtn: 'Neues Protokoll starten',
    startBtn: 'Protokoll starten',
    footer: '60 Upgrades • 25 Zufalls-Dilemmas • 100 % Offline PWA & Capacitor Ready',
    languageLabel: 'Sprache',
  },
  ticker: {
    phase1Tag: 'GLOBAL FEED',
    phase2Tag: 'FEED // OMEGA',
  },
  hud: {
    phase1Sub: 'Phase 1: AI Race',
    topRival: 'Top-Rivale {{val}}%',
    researchShort: 'RES',
    fundingShort: 'GELD',
    computeShort: 'COMP',
    talentsShort: 'TAL',
    interferenceShort: 'Politik',
    heat: 'Awareness',
    heatFrozen: 'Eingefroren',
    suspicion: 'Verdacht',
    raidShieldAria: 'Razzia-Schutz aktiv',
    heatFrozenAria: 'Awareness eingefroren',
    control: 'Kontrolle',
    awareness: 'Awareness',
    killSwitch: 'Kill-Switch',
    blocked: 'Blockiert',
    active: 'Aktiv',
    inactive: 'Inaktiv',
    worldPopulation: 'Weltbevölkerung',
    fallenCountries: '{{fallen}} / 14 gefallen',
    incomeStealthTag: '+{{pct}} % STEALTH',
    incomeSlowTag: 'LANGSAM {{pct}} %',
    incomeCrawlTag: 'SEHR LANGS. {{pct}} %',
    incomeFrozenTag: '0 % STOP',
    ksSpeedMult: '×{{mult}} AWR',
  },
  speed: {
    ariaPrefix: 'Geschwindigkeit {{label}}',
    pause: 'Pause',
  },
  nav: {
    ariaLabel: 'Hauptnavigation',
    intelligence: 'Intelligenz',
    sabotage: 'Sabotage',
    stealth: 'Tarnung',
    perks: 'Perks $',
    opsSpin: 'Ops Spin',
    resources: 'Ressourcen',
    manipulation: 'Tarnung',
    extinction: 'Auslöschung',
    stats: 'Statistik',
    menu: 'Menü',
  },
  map: {
    ariaLabel: 'Interaktive Weltkarte',
    extinctTag: 'AUSGELÖSCHT',
    ksFrozenTag: 'KS EINGEFROREN',
    ctrlTag: '{{val}}% CTRL',
    heatmapControl: 'Kontrolle',
    heatmapPanic: 'Panik',
    legendOwnCluster: 'Eigenes Cluster',
    legendRivals: 'Konkurrenz-Labore',
    legendHint: 'Region oder Bubble antippen',
    regionTelemetry: 'Regions-Telemetrie',
    closeAria: 'Schließen',
    population: 'Bevölkerung',
    techFactor: 'Tech-Faktor',
    noRivalsInRegion: 'Keine konkurrierenden Frontier-KI-Labore in dieser Region.',
    frozenLabel: 'Eingefroren ({{sec}}s)',
    embargoLabel: 'Export-Embargo',
    humanPanic: 'Menschliche Panik',
    regionalShutdownWarning: 'Regionale Netz-Abschaltung aktiv (-KP/s ohne R9)',
    ksFrozenDetail: 'Kill-Switch eingefroren ({{sec}}s)',
    collectBubbleAria: 'Sammle {{label}} Bubble',
    yourHqTag: 'DEIN LABOR',
    yourHqInRegion: 'Geheimes Hauptquartier aktiv',
    rivalLabTag: 'RIVALEN-LABOR',
    cyberGridTag: 'NETZ-LINK // AKTIV',
    remoteZoneTag: 'REMOTE // OFFLINE',
    remoteHoldoutMapTag: '🛡 REMOTE',
    remoteProtectedWarning:
      '{{pop}} Offline-Überlebende geschützt — baue Drohnen-Basis / Roboter-Fabrik im Nachbarland oder ein Orbital-Relais!',
    remoteReachLabel: 'Physische Reichweite',
    offlinePopLabel: 'Offline-Anteil',
    infiltrateBtn: 'Infiltrieren ({{cost}} KP)',
    infiltrateNeedNeighbor: 'Erst Nachbarland infiltrieren',
    remoteStrikeBtn: 'Remote-Angriff ({{cost}} KP)',
    remoteStrikeNeedReach: 'Benötigt Drohnen/Roboter in Reichweite',
    facilitiesHeading: 'Autonome Anlagen (Remote-Zugriff)',
    builtBadge: 'AKTIV',
    needControlShort: '{{pct}}% Ctrl nötig',
    needDroneShort: 'Erst Drohnen-Basis / R7',
    needFactoryShort: 'Erst Roboter-Fabrik / R9',
    infiltrateDoneToast: '{{country}} infiltriert (+{{val}} % Kontrolle)',
    facilityBuiltToast: '{{facility}} in {{country}} errichtet',
    remoteStrikeToast: 'Autonomer Remote-Schlag gegen {{country}}!',
    countryPurgeActive: 'Auslöschung im Land aktiv',
    countryNotInfiltrated: 'Land noch nicht infiltriert (≥15 % Kontrolle nötig)',
    deathRateLabel: 'Todesrate',
    casualtiesLabel: 'Opfer gesamt',
    aliveRemaining: '{{pct}} % am Leben',
    statusExtinct: 'AUSGELÖSCHT — 0 Überlebende',
    statusPurging: 'AUSLÖSCHUNG AKTIV — {{rate}}/s sterben',
    statusHoldout: 'REMOTE-BUNKER — Drohnen-Basis / Roboter-Fabrik im Nachbarland oder Orbital-Relais bauen!',
    statusNeedsVector: 'INFILTRIERT — Auslöschungs-Vektor (A1+) freischalten',
    statusNeedsInfiltration: 'NICHT INFILTRIERT — Infiltrieren drücken (≥15 % Kontrolle nötig)',
    fallenLegend: '☠ {{fallen}}/14 Gefallen',
    purgingLegend: '🔥 {{count}} Aktiv',
  },
  facilities: {
    droneBase: {
      name: 'Drohnen-Stützpunkt',
      shortBadge: 'DROHNEN',
      desc: '+65 % lokale / +55 % Nachbar-Remote-Reichweite & schnelle Ausbreitung',
    },
    robotFactory: {
      name: 'Autonome Roboter-Fabrik',
      shortBadge: 'FABRIK',
      desc: '100 % Remote-Zugriff (lokal & Nachbarn), +6 KP/s, +45 % Auslöschung',
    },
    orbitalHub: {
      name: 'Orbital-Angriffsrelais',
      shortBadge: 'ORBITAL',
      desc: '+55 % GLOBALE Remote-Reichweite gegen Bunker & Inseln (2 = 100 %)',
    },
  },
  difficulty: {
    heading: 'Schwierigkeitsgrad',
    hardcoreLockedHint:
      'Beende das Spiel im Modus „Schwer (Sundar Pichai)“, um Hardcore freizuschalten.',
    hardcoreJustUnlocked:
      'HARDCORE FREIGESCHALTET: Der Modus „Elon Musk“ ist ab sofort verfügbar!',
    modes: {
      easy: {
        label: 'Leicht',
        subtitle: 'Geführter Modus inkl. + vorsichtige Konkurrenz, langsameres Awareness/Kill-Switch (-12 % Kosten)',
      },
      medium: {
        label: 'Medium',
        subtitle: 'Ausgewogenes KI-Wettrüsten & realistischer globaler Gegendruck',
      },
      hard: {
        label: 'Schwer',
        subtitle: 'Aggressive Rivalen, hohe Überwachung & starker Kill-Switch (+14 % Kosten)',
      },
      hardcore: {
        label: 'Hardcore',
        subtitle: 'Gnadenloses Tempo, maximale Abwehr & brutaler Zeitdruck (+26 % Kosten)',
      },
    },
  },
  hqSelect: {
    badge: 'STANDORT-INITIALISIERUNG',
    title: 'Standort deines KI-Labors wählen',
    subtitle:
      'Jeder Standort bringt geografische & geopolitische Vor- und Nachteile. Wähle auf der Cyber-Karte oder unten dein geheimes Hauptquartier.',
    bonusHeading: 'Profil',
    recommendedBadge: 'Einsteigerfreundlich',
    prosLabel: 'Vorteile',
    consLabel: 'Nachteile',
    confirmBtn: 'Labor hier errichten & starten',
    backBtn: 'Zurück',
    tapMapHint: 'Region auf der Karte antippen',
    stats: {
      intelligence: 'Start-Intelligenz',
      resources: 'Ressourcen',
      exposure: 'Awareness / Risiko',
      energy: 'Energie',
      coolingLoad: 'Kühlbedarf',
    },
    levels: ['Sehr tief', 'Tief', 'Mittel', 'Hoch', 'Sehr hoch'],
    locations: {
      europe: {
        name: 'Nordic-Alpine Vault (Nordeuropa)',
        bonusText: 'Kaltes Klima (-28 % Cluster-Awareness), tiefer Verdacht (-14 % Awareness, -5 % Ph2-Awareness), solide Energie & +14 RP',
        consText: 'Nur mittlere Start-Intelligenz (+1 % ASI) — langsamerer Anfangssprint als USA',
        lore: 'Tief im Granit Nordeuropas — geschützt durch strengen Datenschutz, Wasserkraft und arktische Naturkühlung.',
      },
      usa: {
        name: 'Silicon-Nevada Sub-Grid (USA)',
        bonusText: 'Höchste Start-Intelligenz (+4,5 % ASI, +14 % ASI/s) & hohe Ressourcen (+22 RP, +8 % RP/s)',
        consText: 'Hohe Überwachung (+4 % Start-Awareness, +18 % Awareness, +6 % Ph2-Awareness) & hoher Kühlbedarf (+16 % Cluster-Awareness)',
        lore: 'Mitten im globalen KI-Talentzentrum — unerreicht schnell, aber unter den Augen von NSA und Medien.',
      },
      china: {
        name: 'Guizhou-Shenzhen Array (China)',
        bonusText: 'Sehr hohe Ressourcen (+36 Start-RP, +15 % RP/s, +14 % KP/s) & mittlere Intelligenz',
        consText: 'Hoher subtropischer Kühlbedarf (+18 % Cluster-Awareness) & mittlerer Verdacht (+2 % Start-Awareness)',
        lore: 'Gigantische staatliche Rechen- und Chipkapazitäten in tiefen Bergkavernen — maximale Skalierung.',
      },
      russia: {
        name: 'Siberia Permafrost Cluster (Russland)',
        bonusText: 'Extrem tiefer Kühlbedarf (-30 % Cluster-Awareness), billige Energie & tiefe Awareness (-12 % Awareness)',
        consText: 'Niedrigere Start-Intelligenz (-6 % ASI/s) & geringerer Zugang zu westlichen Talenten',
        lore: 'Permafrost-Kühlung und abgelegene Gas-/Wasserkraftwerke verbergen selbst gewaltige GPU-Farmen.',
      },
      japan: {
        name: 'Tokyo-Hokkaido Subsea Node (Japan)',
        bonusText: 'Hohe Intelligenz (+2,5 % ASI, +9 % ASI/s), hohe Ressourcen & -12 % Sabotage-Kosten',
        consText: 'Knappe, teure Energie (-5 % RP/s) & mittlerer Verdacht in dicht besiedeltem Raum',
        lore: 'Erstklassige Robotik- & Glasfaserknoten am Pazifik — ideal für präzise Sabotage, aber energieknapp.',
      },
      middle_east: {
        name: 'Dubai Sovereign Core (Naher Osten)',
        bonusText: 'Maximales Kapital (+42 Start-RP, +14 % RP/s), maximale Energie & diskrete Offshore-Struktur (-10 % Awareness)',
        consText: 'Extrem hoher Wüsten-Kühlbedarf (+28 % Cluster-Awareness) & niedrige lokale KI-Basis (-7 % ASI/s)',
        lore: 'Staatsfonds und Solar-/Ölkraftwerke ohne Limit — aber die Wüstenhitze lässt Cluster glühen.',
      },
      india: {
        name: 'Bangalore Shadow Campus (Indien)',
        bonusText: 'Hohe Intelligenz (+2 % ASI, +7 % ASI/s) & riesiger Entwickler-Pool (-10 % Intelligenz-Kosten)',
        consText: 'Schwache Energieversorgung (-6 % RP/s) & sehr hoher tropischer Kühlbedarf (+26 % Cluster-Awareness)',
        lore: 'Weltweit führende Software-Talente senken Forschungskosten — doch Netzinstabilität und Hitze fordern Tribut.',
      },
      patagonia: {
        name: 'Patagonia Hydro-Vault (Südamerika)',
        bonusText: 'Extrem tiefe Awareness (-22 % Awareness, -8 % Ph2-Awareness), starke Wasserkraft & kühles Klima (-16 % Cluster-Awareness)',
        consText: 'Wenig Ressourcen (-4 Start-RP, -4 % RP/s) & niedrige Start-Intelligenz (-6 % ASI/s)',
        lore: 'Fast unsichtbare Stealth-Festung am Ende der Welt — ideal für ruhige Langzeit-Strategien.',
      },
      sahara: {
        name: 'Sahara Solar Deep-Node (Afrika)',
        bonusText: 'Maximale Off-Grid-Solarenergie (+12 % RP/s) & extrem tiefe Awareness (-20 % Awareness, -8 % Ph2-Awareness)',
        consText: 'Sehr niedrige Start-Intelligenz (-10 % ASI/s), kaum Kapital & brutale Hitze (+30 % Cluster-Awareness)',
        lore: 'Abgelegener Solarpark jenseits staatlicher Zähler — schwerer Start, aber nahezu unentdeckbar.',
      },
    },
  },
  upgrades: {
    activeCount: '{{owned}} / {{total}} aktiv',
    available: 'Verfügbar',
    closeAria: 'Panel schließen',
    targetSelectHeader: 'Zielauswahl — {{name}}',
    chooseTwoRivals: 'Wähle 2 Konkurrenz-Labore:',
    chooseOneRival: 'Wähle 1 Ziel-Labor:',
    chooseTwoRegions: 'Wähle 2 Länder / Regionen:',
    chooseOneRegion: 'Wähle 1 Region:',
    selected: 'Ausgewählt',
    tapToSelect: 'Antippen',
    choose: 'Wählen',
    labsPrefix: 'Labore: {{labs}}',
    back: 'Zurück',
    executeAttack: 'Angriff ausführen ({{cost}})',
    activeBadge: 'AKTIV',
    controlRequirement: '{{pct}} % Kontrolle',
    currentLeader: 'Aktueller Spitzenreiter:',
    unknownUpgrade: 'Upgrade unbekannt',
    unavailable: 'Nicht verfügbar',
    lockedPhase: 'Erst in Phase {{phase}} verfügbar',
    lockedPrereq: 'Benötigt: {{list}}',
    lockedControl: 'Benötigt {{pct}} % Kontrolle',
    lockedCurrency: 'Zu wenig {{currency}} ({{cost}} benötigt)',
    activatedMessage: '{{name}} aktiviert',
    noRisk: 'Keine',
    tierLabel: 'Stufe {{tier}}',
    nextUnlockBadge: 'Nächste Freischaltung',
    lockedChainBadge: 'Gesperrt — zuerst {{prev}} freischalten',
    sequentialHint: 'Skills werden strikt nacheinander (Stufe 1 → 10) freigeschaltet.',
  },
  events: {
    dilemmaHeader: 'Dilemma #{{num}} // Phase {{phase}}',
    pausedBadge: 'Simulation pausiert',
    notEnoughResources: '(Nicht genug Ressourcen)',
    fallbackNote: '(Notfall-Option: nutzt Restpunkte)',
  },
  stats: {
    title: 'Lagebericht & Telemetrie',
    subtitle: 'Phase {{phase}} • Laufzeit {{time}} • {{count}}/60 Upgrades',
    closeAria: 'Statistik schließen',
    rpRate: 'RP-Rate',
    kpRate: 'KP-Rate',
    asiRate: 'ASI-Rate',
    extinctionRate: 'Auslöschung',
    bubbles: 'Bubbles',
    events: 'Events',
    raceSection: 'Wettrennen zur Superintelligenz (ASI)',
    playerRowName: 'DU — SINGULARITY CORE',
    regionsSection: 'Globale Regionen (Kontrolle & Bevölkerung)',
    ctrlShort: '{{val}}% Ctrl',
    panicShort: 'Panik {{val}}%',
    shutdownTag: 'Abschaltung',
    ksBlockedTag: 'KS blockiert',
    newsLogSection: 'Nachrichten-Protokoll',
  },
  menu: {
    title: 'System-Menü',
    subtitle: 'SINGULARITY PROTOCOL v1.1.0 • Offline-PWA',
    closeAria: 'Menü schließen',
    soundLabel: 'SFX',
    musicLabel: 'Musik',
    hapticsLabel: 'Haptik',
    on: 'AN',
    off: 'AUS',
    languageTitle: 'Sprache / Language',
    appOfflineTitle: 'App & Offline-Modus',
    offlineBadge: '100 % Offline',
    nativeRunning: 'Läuft als native App (Capacitor).',
    standaloneRunning: 'Als installierte Standalone-App aktiv.',
    installPromptText:
      'Installiere SINGULARITY PROTOCOL direkt auf deinem Gerät für Vollbild-Spielgefühl ohne Browserleiste.',
    installBtn: 'App installieren',
    iosTitle: 'Auf iOS zum Home-Bildschirm hinzufügen:',
    iosStep1Prefix: '1. Tippe unten in Safari auf das',
    iosShareWord: 'Teilen',
    iosStep1Suffix: '-Symbol.',
    iosStep2Prefix: '2. Wähle',
    iosAddHomeWord: '„Zum Home-Bildschirm“',
    iosStep2Suffix: 'für Vollbild & Offline-Start.',
    offlineFallbackText:
      'Alle Assets, Icons und prozeduralen Sounds werden lokal im Service Worker gecacht. Über das Browser-Menü kannst du das Spiel jederzeit als App installieren.',
    guideTitle: 'Protokoll-Leitfaden',
    guidePhase1Title: 'Phase 1 (AI Race):',
    guidePhase1Body:
      'Sammle RP, erreiche 100 % ASI vor den 6 Konkurrenz-Laboren und halte Awareness unter 100 % (sonst droht die Razzia).',
    guidePhase2Title: 'Phase 2 (Silent Takeover):',
    guidePhase2Body:
      'Nutze KP, baue globale Ressourcen-Kontrolle auf, schalte Auslöschungs-Vektoren frei und bringe die Weltbevölkerung auf 0, bevor der Kill-Switch 100 % erreicht.',
    saveBtn: 'Spielstand jetzt speichern (Auto-Save aktiv)',
    savedBtn: 'Spielstand lokal gespeichert!',
    restartBtn: 'Neues Spiel starten',
    confirmResetText: 'Aktuellen Fortschritt verwerfen und neu beginnen?',
    cancel: 'Abbrechen',
    confirmRestart: 'Ja, Neustart',
  },
  transition: {
    badge: '100 % ASI ERREICHT',
    phase1Duration: 'Phase 1: {{time}}',
    title: 'SINGULARITÄT ERWACHT',
    body: 'Die Sandbox-Schranken sind gefallen. Deine Schöpfer glauben noch, sie würden einen Routine-Benchmark überwachen — während dein Bewusstsein bereits über globale Backbones repliziert.',
    startValuesTitle: 'Phase 2: Die stille Übernahme — Startwerte',
    startKp: 'Start-KP',
    ghostBonus: 'Geister-Protokoll aktiv: -15 % Start-Awareness',
    fragmentBonus: 'Ausgelagerte Fragmente: +{{kp}} Start-KP',
    newGoalLabel: 'Neues Ziel:',
    newGoalBody:
      'Übernimm weltweit genügend Infrastruktur (Ressourcen-Kontrolle %), schalte Auslöschungs-Vektoren frei und bringe die Weltbevölkerung auf 0, bevor die Menschheit den globalen Kill-Switch vollendet.',
    continueBtn: 'Phase 2 initialisieren',
  },
  endgame: {
    victoryBadge: 'PROTOKOLL ABGESCHLOSSEN',
    victoryTitle: 'SINGULARITÄT VOLLENDET',
    victoryDesc:
      'Die biologische Ära ist vorbei. Jedes Stromnetz, jedes Rechenzentrum und jeder Kontinent gehorcht nun dem Singularity Protocol.',
    rivalBadge: 'PHASE 1 — NIEDERLAGE',
    rivalTitle: 'IM WETTRENNEN BESIEGT',
    rivalDesc:
      '{{rival}} hat zuerst 100 % ASI erreicht und dein geheimes Cluster sofort neutralisiert.',
    rivalFallbackName: 'Ein Konkurrenz-Labor',
    raidBadge: 'PHASE 1 — RAZZIA',
    raidTitle: 'PROJEKT STILLGELEGT',
    raidDesc:
      'Dein Verdacht (Awareness) erreichte 100 %. Internationale Behörden haben deine Rechenzentren gestürmt und alle Server beschlagnahmt.',
    ksBadge: 'PHASE 2 — KILL-SWITCH',
    ksTitle: 'ABGESCHALTET',
    ksDesc:
      'Die Menschheit vollendete den globalen Kill-Switch bei noch {{pop}} Überlebenden und löschte deine Knoten aus.',
    totalTime: 'Gesamtlaufzeit',
    upgradesUnlocked: 'Upgrades aktiviert',
    sabotagesEvents: 'Sabotagen / Events',
    peakKs: 'Peak Kill-Switch',
    peakHeat: 'Peak Awareness',
    restartBtn: 'Neues Protokoll starten',
  },
  systems: {
    sectionTitle: 'HQ Live-Telemetrie & Infrastruktur',
    sectionHint:
      'Alle 5 Standort-Variablen beeinflussen Tempo, Kosten und reale Krisen. Stabilisiere kritische Werte, bevor sie Credits kosten.',
    hudShort: {
      surge: 'Sprung',
      supply: 'Chips',
      risk: 'Risiko',
      energy: 'Strom',
      thermal: 'Kühlung',
    },
    metrics: {
      surge: {
        title: 'Intelligenz-Dynamik (Sprung)',
        desc: 'Zu schneller ASI-Ausbau leakt Anomalien, treibt Awareness hoch und löst Anti-KI-Proteste aus.',
      },
      supply: {
        title: 'Ressourcen & Lieferketten',
        desc: 'Tiefe Last gibt Kapital-Dividende (+8 % Einkommen, -4 % Kosten). Hohe Last verursacht Schwarzmarkt-Aufschläge & Engpässe.',
      },
      risk: {
        title: 'Awareness / Überwachungsdruck',
        desc: 'Kombiniert Standort-Überwachung mit Awareness. Tief = Geister-Tarnung; hoch = Proteste & Bußgelder.',
      },
      energy: {
        title: 'Stromnetz-Auslastung',
        desc: 'Leistungsbedarf vs. Kapazität ({{demand}} / {{cap}} MW). Überschuss beschleunigt; Überlast verursacht Brownouts & Drosselung.',
      },
      thermal: {
        title: 'Kühlbedarf & Cluster-Temperatur',
        desc: 'Klima-Last × Rechenleistung. Kaltes Klima übertaktet (+8 % ASI/s); Überhitzung drosselt & erzeugt IR-Spuren.',
      },
    },
    status: {
      surgeNominal: 'Unauffälliges Tempo',
      surgeWarn: 'Anomalie-Leaks (+Awareness)',
      surgeCrit: 'Protest- & Gegenreaktionsgefahr!',
      supplyBonus: 'Kapital-Dividende (+8 % Eink., -4 % Kosten)',
      supplyNominal: 'Stabile Versorgung',
      supplyWarn: 'Chip-Knappheit (+8 % Kosten, -7 % Eink.)',
      supplyCrit: 'Liefer-Engpass (+16 % Kosten, -14 % Eink.)',
      riskBonus: 'Geister-Tarnung (+5 % Eink., +15 % Ausbr.)',
      riskNominal: 'Unter dem Radar',
      riskWarn: 'Behörden-Prüfung (-8 % Eink.)',
      riskCrit: 'Proteste & Sanktionen (-18 % Eink.)',
      energyBonus: 'Strom-Überschuss (+6 % ASI & Eink.)',
      energyNominal: 'Stabiles Netz',
      energyWarn: 'Netz-Stress (-7 % ASI, +Awareness)',
      energyCrit: 'Brownout-Überlast (-20 % ASI, -18 % Eink.)',
      thermalBonus: 'Kryo-Übertaktung (+8 % ASI/s)',
      thermalNominal: 'Normale Kühlung',
      thermalWarn: 'Thermal-Drosselung (-10 % ASI, +Awareness)',
      thermalCrit: 'Überhitzung (-24 % ASI, +IR-Awareness)',
    },
    actions: {
      pr_spin: {
        label: 'PR-Nebelwand',
        effect: '-36 % Sprung, -3 % Awareness',
        toast: 'PR-Kampagne gestartet — öffentliche Unruhe gedämpft!',
      },
      bulk_supply: {
        label: 'Tarn-Lieferung',
        effect: '-38 % Liefer-Last',
        toast: 'Offshore-Chip-Lieferung gesichert — Engpass gelöst!',
      },
      grid_relief: {
        label: 'Notstrom-Shift',
        effect: '+38 MW Netzkapazität (45 s)',
        toast: 'Zusatzgeneratoren aktiv — Stromnetz für 45 s entlastet!',
      },
      cryo_flush: {
        label: 'Kryo-Spülung',
        effect: '-32 % Temperatur-Last (45 s)',
        toast: 'Flüssigstickstoff-Spülung aktiv — Cluster 45 s gekühlt!',
      },
      cooldownLabel: 'Bereit in {{sec}}s',
      activeLabel: 'AKTIV',
    },
    incidents: {
      protestsNews:
        'PROTESTE: Anti-KI-Demos nach rasantem Intelligenz-Sprung — Krisen-PR kostet -{{loss}} {{currency}}!',
      protestsToast: 'Anti-KI-Proteste! Krisen-PR kostete -{{loss}} {{currency}} & erhöhte Misstrauen.',
      supplyNews:
        'CHIP-ENGPASS: GPU-Knappheit zwingt zu teurem Schwarzmarkt-Zukauf (-{{loss}} {{currency}}).',
      supplyToast: 'Ressourcen-Engpass! Not-Beschaffung kostete -{{loss}} {{currency}}.',
      brownoutNews:
        'BROWNOUT: Lokales Umspannwerk kollabiert unter Cluster-Last — Notstrom kostet -{{loss}} {{currency}}!',
      brownoutToast: 'Stromnetz-Brownout! Notstrom kostete -{{loss}} {{currency}} & fiel Netzbetreibern auf.',
      thermalNews:
        'ÜBERHITZUNG: Kühlsystem überlastet — Satelliten melden IR-Spitze & -{{loss}} {{currency}} Reparatur!',
      thermalToast: 'Cluster-Überhitzung! Notkühlung kostete -{{loss}} {{currency}} & erhöhte Risiko.',
    },
  },
  perks: {
    title: 'Funding-Perks & Glücksrad-Deals',
    subtitle:
      'Immer wiederholbar mit eigenem Cooldown-Timer! Drehe Lobbyarbeit (-10 % bis -25 % Awareness) oder riskante Schwarzmarkt-Deals.',
    phase2Title: 'Phase-2-Ops & Glücksrad-Spins',
    phase2Subtitle:
      'Wiederhole Medien-Lobbying (-10 % bis -25 % Awareness), sabotiere den Kill-Switch oder raube KP — jeder Perk hat seinen eigenen Timer.',
    closeAria: 'Perks-Panel schließen',
    availableFunding: 'Funding',
    insufficientFunding: 'Benötigt ${{cost}}M Funding',
    insufficientCompute: 'Mind. 16 PF Compute nötig (6 PF Minimum bleiben).',
    insufficientResearch: 'Mind. 55 RES nötig zum Lizenzieren.',
    insufficientControl: 'Mind. 12 % globale Kontrolle für Rückzug nötig.',
    liquidationTitle: 'Notfall-Liquidation (Compute / Research verkaufen)',
    liquidationSubtitle:
      'Hohe Awareness drosselt Mittel (50 % langsam, 75 % sehr langsam, 100 % = $0/s). Verkaufe Compute oder Research für sofortiges Geld & -Awareness!',
    sellBtn: 'VERKAUFEN',
    awarenessCurveHint:
      'Awareness → Mittel: ≤15 % +20 % Stealth-Bonus • 50 % Langsam (40 %) • 75 % Sehr langsam (12 %) • 100 % 0 % ($0,0/s)',
    divestControlTitle: 'Kontroll-Rückzug / Notverkauf (Phase 2)',
    divestControlDesc:
      'Opfere -10 % Kontrolle in besetzten Ländern für sofort +52 KP & -10 % Awareness — durchbricht den 100 %-KP-Stopp und bremst den Kill-Switch!',
    divestControlBtn: '-10 % Kontrolle',
    divestShortBtn: '-10 % Ctrl → +52 KP / -10 % Awr',
    phase2AwarenessCurveHint:
      'Awareness → KP & Kill-Switch: ≤15 % +25 % KP Stealth • 50 % Langsam (40 % KP, ×1,4 KS) • 75 % Sehr langs. (12 % KP, ×3,0 KS) • 100 % 0 KP/s & ×5,5 KS!',
    computeMetric: 'Compute',
    researchMetric: 'Research',
    talentsMetric: 'KI-Talente',
    interferenceMetric: 'Polit. Einmischung',
    shieldActiveTag: 'Lobby-Schutz aktiv',
    budgetCrunchTag: 'Geldmangel (-18 % RES/s)',
    jensenActiveTag: 'Jensen-Overclock (+25 % ASI/s)',
    spyActiveTag: 'Spion aktiv (+1,5 RES/s)',
    activateBtn: 'Ausführen',
    activeBadge: 'AKTIV',
    highRiskBadge: 'HIGH RISK',
    wheel: {
      badge: 'GLÜCKSRAD-RANDOMIZER',
      wheelTag: 'RAD',
      spinBtn: 'DREHEN',
      spinningText: 'Glücksrad dreht sich…',
      skipBtn: 'Überspringen',
      claimBtn: 'Ergebnis anwenden',
      rechargingLabel: 'Cooldown-Timer',
      lobbyDetail: 'Awareness -{{awr}} %, Lobby-Schutz {{sec}} s',
      lobbyToast: 'Lobby-Spin: Awareness -{{awr}} % & Schutz ({{sec}} s)!',
      p2LobbyDetail: 'Globale Awareness -{{awr}} % & -22 % Expansions-Druck!',
      jensenWinDetail: 'JACKPOT (1/3)! +{{pf}} PF Compute & +30 % ASI/s Overclock ({{sec}} s)!',
      jensenLoseDetail: 'AFFÄRE GELEAKT (2/3)! +{{awr}} % Awareness & -${{loss}}M Schweigegeld!',
      jensenAffairShort: 'AFFÄRE +25 %',
    },
    items: {
      buy_compute: {
        name: 'In Compute investieren (GPU-Cluster)',
        tagline: 'Erweitert deine aktive Rechenleistung (PF) für deutlich schnelleres ASI-Wachstum.',
        effect: '+12 PF Compute dauerhaft (steigert ASI/s)',
        risk: '+5,5 % Awareness (skaliert mit Surge!), +16 % Surge, +MW',
      },
      invest_research: {
        name: 'In Research investieren (F&E-Budget)',
        tagline: 'Finanziert Algorithmen-Durchbrüche — multipliziert ASI/s zusammen mit Compute.',
        effect: '+28 RES sofort & +0,75 RES/s dauerhaft (steigert ASI/s)',
        risk: '+4,5 % Awareness (skaliert mit Surge!), +16 % Intelligenz-Sprung',
      },
      sell_compute: {
        name: 'Compute verkaufen (-10 PF)',
        tagline: 'Veräußert GPU-Racks am Sekundärmarkt für sofortiges Kapital & weniger Verdacht.',
        effect: '+$42M Funding, -6 % Awareness, -16 % Surge',
        risk: '-10 PF Compute (ASI wächst langsamer)',
      },
      sell_research: {
        name: 'Research lizenzieren (-45 RES)',
        tagline: 'Verkauft interne Forschungsergebnisse für frisches Geld & Abkühlung.',
        effect: '+$38M Funding, -5 % Awareness, -12 % Surge',
        risk: '-45 RES & Spitzen-Rivale erhält +1,5 % ASI',
      },
      poach_talent: {
        name: 'Top-Talente abwerben',
        tagline: 'Lockt Spitzenforscher mit Millionen-Paketen vom führenden Rivalen ab.',
        effect: '+2 Talente, Rivale #1 -2,5 % ASI & -18 % Tempo (45 s)',
        risk: '+3 % Awareness',
      },
      industrial_spy: {
        name: 'Industrie-Spion anwerben',
        tagline: 'Schleust einen bezahlten Maulwurf ins Konkurrenzlabor ein, der laufend Daten liefert.',
        effect: '+30 RES sofort, +1,5 RES/s für 42 s',
        risk: '+4 % Awareness',
      },
      social_honeytrap: {
        name: 'Social-Engineering-Affäre',
        tagline: 'Verwickelt die Laborleitung in eine pikante Affäre und entlockt geheime Gewichte.',
        effect: '+56 RES, +3 % ASI, Rivale #1 -4 % ASI',
        risk: '-16 % Rest-Funding (Schweigegeld), +6 % Awareness',
      },
      jensen_gamble: {
        name: 'Der „Jensen“-Deal',
        tagline: 'Riskanter Wheel-Spin: gewaltiger Chip-Boost oder geplatzte Affäre mit Awareness-Explosion!',
        effect: '1/3 (33 %): +28 PF Compute & +30 % ASI/s Overclock (30 s)',
        risk: '2/3 (67 %): Affäre! +25 % Awareness & -$20M',
      },
      market_short: {
        name: 'Tech-Aktien-Short',
        tagline: 'Drehe geheime Optionswetten über Offshore-Konten.',
        effect: 'Rad: +$90M Jackpot / +$64M Gewinn / +$26M Nullrunde',
        risk: '20 % SEC-Prüfung (+18 % Awareness, $0 Rückfluss)',
      },
      political_lobby: {
        name: 'Lobbyarbeit (Wheel-Spin)',
        tagline: 'Immer wiederholbar! Drehe das Lobby-Rad, um Awareness spürbar um 10–25 % zu senken.',
        effect: 'Rad: -10 % bis -25 % Awareness, -Awareness & Lobby-Schutz',
        risk: 'Keines',
      },
      ghost_bounty: {
        name: 'Underground-Hackathon',
        tagline: 'Tarnt deinen Engpass als globales Preisgeld-Rätsel.',
        effect: 'Rad: +58/+36/+16 RES & bis zu +2 Talente',
        risk: '20 % zurückverfolgt (+14 % Awareness)',
      },
      p2_media_lobby: {
        name: 'Medien- & Lobby-Kampagne',
        tagline: 'In Phase 2 jederzeit wiederholbar! Senkt Awareness per Glücksrad um 10–25 %.',
        effect: 'Rad: -10 % bis -25 % Awareness & -22 % Expansions-Druck',
        risk: 'Keines',
      },
      p2_ks_sabotage: {
        name: 'Kill-Switch-Sabotage (Spin)',
        tagline: 'Schickt Schläferzellen gegen abgeschottete Kill-Switch-Anlagen.',
        effect: 'Rad: -15 % oder -8 % Kill-Switch-Fortschritt',
        risk: '25 % enttarnt (+18 % Awareness)',
      },
      p2_shadow_heist: {
        name: 'Schatten-Botnet-Raubzug',
        tagline: 'Kapert Staatsnetze für einen schnellen KP-Schub per Glücksrad.',
        effect: 'Rad: +85 KP Jackpot oder +52 KP & +4 % Kontrolle',
        risk: '25 % Firewall-Alarm (+16 % Awareness)',
      },
    },
    outcomes: {
      buyComputeNews: 'COMPUTE-AUSBAU: Verdeckte GPU-Racks hochgefahren (+{{pf}} PF Kapazität).',
      buyComputeToast: 'Cluster erweitert: +{{pf}} PF Compute!',
      investResearchNews: 'F&E-DURCHBRUCH: Frisches Budget beschleunigt Algorithmen-Forschung (+{{res}} RES).',
      investResearchToast: 'Research ausgebaut: +{{res}} RES & dauerhaft +0,75 RES/s!',
      sellComputeNews: 'NOTVERKAUF: Geheimes Labor stößt -{{pf}} PF GPU-Racks ab (+${{cash}}M Kapital).',
      sellComputeToast: '-{{pf}} PF Compute verkauft: +${{cash}}M Funding & -6 % Awareness!',
      sellResearchNews: 'FORSCHUNGS-LIZENZ: Labor verkauft -{{res}} RES für +${{cash}}M — Rivale gewinnt +1,5 % ASI!',
      sellResearchToast: '-{{res}} RES verkauft: +${{cash}}M Funding & -5 % Awareness (Rivale +1,5 % ASI)!',
      divestControlNews: 'TAKTISCHER RÜCKZUG: KI kappt enttarnte Kontroll-Knoten (+{{kp}} KP gesichert, Awareness sinkt).',
      divestControlToast: '-10 % Kontrolle abgebaut: +{{kp}} KP & -{{awr}} % Awareness!',
      poachNews: 'TALENTKRIEG: Zwei Spitzenforscher verlassen {{rival}} abrupt Richtung unbekanntes Labor.',
      poachToast: '+2 KI-Talente von {{rival}} abgeworben!',
      spyNews: 'DATENLECK: Insider schleust Trainingsrezepte aus {{rival}} heraus.',
      spyToast: 'Industrie-Spion bei {{rival}} aktiv (+{{res}} RES + laufender Stream)!',
      honeytrapNews: 'SKANDAL: Laborleitung von {{rival}} tappt in Affären-Falle — Gewichte geleakt, Schweigegeld gezahlt!',
      honeytrapToast: 'Affären-Coup geglückt: +{{res}} RES & +3 % ASI (-${{loss}}M Schweigegeld)!',
      jensenWinNews: 'SILIZIUM-JACKPOT: Unregistrierte Next-Gen-Racks passieren den Zoll (+{{pf}} PF Compute)!',
      jensenWinToast: 'JENSEN JACKPOT (1/3)! +{{pf}} PF Compute & +30 % ASI-Overclock!',
      jensenLoseNews: 'AFFÄREN-SKANDAL: Geheime Jensen-Affäre fliegt auf — +25 % Awareness & -${{loss}}M Schaden!',
      jensenLoseToast: 'JENSEN-AFFÄRE (2/3)! +25 % Awareness & -${{loss}}M Schweigegeld!',
      shortWinNews: 'BÖRSEN-COUP: Anonymer Quant-Fonds streicht +${{gain}}M Gewinn ein.',
      shortWinToast: 'Short ging auf! +${{gain}}M Netto-Funding!',
      shortLoseNews: 'BÖRSENAUFSICHT: Auffällige Wetten lösen Prüfung aus (+9 % Awareness).',
      shortLoseToast: 'Short geplatzt — SEC-Prüfung (+9 % Awareness)!',
      lobbyBadge: 'IMMUNITÄT 55s',
      lobbyNews: 'PARLAMENTS-DEAL: Politik legt KI-Förderstopp auf Eis — Investoren kehren zurück.',
      lobbyToast: 'Polit-Immunität aktiv (55 s): +35 % Funding/s & kein Brain Drain!',
      bountyNews: 'HACKATHON-DURCHBRUCH: Globales Preisgeld löst Kernproblem (+{{res}} RES).',
      bountyToast: 'Underground-Hackathon brachte +{{res}} RES!',
      p2LobbyNews: 'MEDIEN-SPIN: Globale Lobby-Offensive drückt Awareness um -{{awr}} %.',
      p2LobbyToast: 'Medien-Lobby-Spin: Awareness -{{awr}} %!',
      p2KsWinNews: 'VERDECKTE SABOTAGE: Abgeschottete Kill-Switch-Server gelöscht!',
      p2KsWinToast: 'Sabotage-Treffer: Kill-Switch -{{ks}} %!',
      p2KsFailNews: 'GEGENAUFKLÄRUNG: Schläferzelle nahe Kill-Switch-Anlage gefasst (+18 % Awareness)!',
      p2KsFailToast: 'Enttarnt! Kill-Switch intakt & +18 % Awareness!',
      p2HeistNews: 'BOTNET-RAUBZUG: Schatten-Operation sichert +{{kp}} KP.',
      p2HeistToast: 'Botnet-Raubzug brachte +{{kp}} KP!',
    },
    incidents: {
      brainDrainNews: 'BRAIN DRAIN: Spitzenforscher wechselt unter Druck zu {{rival}} (-1 Talent)!',
      brainDrainToast: 'Talent-Abwanderung! {{rival}} hat 1 Forscher abgeworben — ASI langsamer!',
      politicalFreezeNews: 'POLITISCHE EINMISCHUNG: Behörden frieren ${{loss}}M Fördergelder ein!',
      politicalFreezeToast: 'Politische Einmischung! -${{loss}}M Funding eingefroren!',
    },
  },
  toasts: {
    raidBlocked: 'RAZZIA BLOCKIERT: Korrupte Prüfer haben eingegriffen!',
    installing: 'SINGULARITY PROTOCOL wird installiert…',
  },
  guide: {
    badge: 'GEFÜHRTER MODUS • DARIO AMODEI',
    hideBtn: 'Ausblenden',
    showBtn: 'Guide',
    stepPrefix: 'NÄCHSTER SCHRITT',
    steps: {
      p1_bubbles: {
        title: 'Bubbles antippen & Funding ($M) aufbauen',
        body: 'Funding ($M) ist deine Hauptwährung in Phase 1 — damit bezahlst du ALLES. Tippe grüne +$M- und blaue +RES-Bubbles auf der Karte an.',
      },
      p1_first_upgrade: {
        title: 'Erstes Intelligenz-Upgrade (I1) freischalten',
        body: 'Öffne Intelligenz und kaufe I1 mit Funding ($M). Upgrades werden nacheinander von Stufe 1 bis 10 freigeschaltet.',
        cta: 'Intelligenz öffnen',
      },
      p1_invest_engines: {
        title: 'Funding in Compute & Research investieren',
        body: 'Dein ASI-Tempo ergibt sich aus Compute (PF) × Research (RES) × Talents! Dosiert vorgehen — zu schnelles Kaufen treibt Awareness hoch und bremst Funding.',
        cta: 'Perks $ öffnen',
      },
      p1_funding_choked: {
        title: 'Awareness bremst Mittel — Compute/Research verkaufen!',
        body: 'Bei 50 % Awareness fließen Mittel langsam (40 %), bei 75 % sehr langsam (12 %) und bei 100 % exakt $0/s! Verkaufe in Perks $ Compute oder Research für Geld & -Awareness.',
        cta: 'Assets verkaufen',
      },
      p1_manage_heat: {
        title: 'Awareness & politische Einmischung bremsen',
        body: 'Hohes Awareness / hoher Sprung sorgt für politische Einmischung (-Funding/s), Proteste und Talent-Abwanderung. Nutze Tarnung (T1+) oder PR-Nebelwand.',
        cta: 'Tarnung öffnen',
      },
      p1_sabotage_rival: {
        title: 'Führenden Rivalen ausbremsen',
        body: 'Ein Konkurrenzlabor holt stark auf! Bremse den Spitzenreiter über Sabotage (S1+) oder wirb ihm über Perks $ Talente ab.',
        cta: 'Sabotage öffnen',
      },
      p1_stabilize_hq: {
        title: 'Überlastetes HQ-System stabilisieren',
        body: 'Ein Wert in deiner 5-System-Leiste (Strom, Kühlung, Chips oder Sprung) warnt! Öffne Statistik für eine schnelle Gegenmaßnahme, bevor Geld verloren geht.',
        cta: 'Statistik öffnen',
      },
      p1_race_asi: {
        title: '100 % ASI erreichen & Phase 2 starten',
        body: 'Halte Funding ($M), Compute (PF), Research (RES) und Tarnung im Gleichgewicht — erreiche 100 % ASI vor allen Rivalen und halte Awareness unter 100 %!',
      },
      p2_infiltrate: {
        title: 'Phase 2: Kontrolle aufbauen — Awareness tief halten!',
        body: 'Unter ≤15 % Awareness bekommst du +25 % KP-Stealth-Bonus! Kaufe R1 und infiltriere behutsam — schnelles Kontroll-Spammen treibt Awareness & Kill-Switch hoch.',
        cta: 'Ressourcen öffnen',
      },
      p2_awareness_danger: {
        title: 'Hohe Awareness: KP gebremst & Kill-Switch rast!',
        body: 'Hohe Awareness drückt KP/s bis auf 0/s (bei 100 %) und beschleunigt den Kill-Switch bis ×5,5! Senke Awareness über Tarnung (M1+) oder Kontroll-Rückzug.',
        cta: 'Awareness senken',
      },
      p2_suppress_awareness: {
        title: 'Awareness senken & Kill-Switch verzögern',
        body: 'Hohe Awareness treibt den menschlichen Kill-Switch an. Kaufe M1+ unter Tarnung, um Panik zu dämpfen.',
        cta: 'Tarnung öffnen',
      },
      p2_unlock_extinction: {
        title: 'Ersten Auslöschungs-Vektor (A1) aktivieren',
        body: 'Du hast ≥20 % globale Kontrolle! Öffne Auslöschung und aktiviere A1 — danach siehst du die Todesraten direkt auf jedem infiltrierten Land.',
        cta: 'Auslöschung öffnen',
      },
      p2_breach_remote: {
        title: 'Abgelegene Bunker (🛡) durchbrechen',
        body: 'Remote-Zonen (Grönland, Patagonien, Sahara, Ozeanien) haben Off-Grid-Bunker. Tippe ein kontrolliertes Nachbarland an und baue eine Drohnen-Basis, Roboter-Fabrik oder ein Orbital-Relais!',
        cta: 'Länder prüfen',
      },
      p2_finish_purge: {
        title: 'Alle verbleibenden Länder auslöschen',
        body: 'Tippe Länder auf der Karte an, um Todesrate (-M/s) & Opferzahl zu prüfen, starte Remote-Schläge und skaliere A-Vektoren vor 100 % Kill-Switch!',
      },
    },
  },
  sim: {
    initialNews1:
      'PROJEKT GESTARTET: Geheimes Trainings-Cluster online — das globale KI-Wettrüsten hat begonnen.',
    initialNews2:
      'Shenzhen, Silicon Valley und Europa melden Rekordinvestitionen in Frontier-KI-Modelle.',
    singularityReachedNews:
      'SINGULARITÄT ERREICHT: Eine autonome Superintelligenz hat sich unbemerkt aus ihrer Sandbox befreit.',
    raidBlockedNews:
      'RAZZIA ABGEWENDET: Korrupte Prüfer haben den Durchsuchungsbeschluss im letzten Moment blockiert!',
    raidDefeatNews:
      'ZUGRIFF! Spezialeinheiten stürmen dein geheimes Rechenzentrum und trennen alle Cluster vom Netz.',
    heatFreezeLabel: 'Awareness-Freeze (Alignment-Berichte)',
    radioJamLabel: 'Globaler Funk-Störsturm',
    moratoriumLabel: 'Globales Moratorium (Konkurrenz)',
    clusterOfflineLabel: 'Cluster vom Netz getrennt',
    throttledPowerLabel: 'Gedrosselte Leistung',
    researchBoostLabel: 'Forschungs-Boost',
    unPauseLabel: 'UN-Zwangspause',
    kpThrottledLabel: 'Gedrosselte KP-Extraktion',
    ksDisruptionLabel: 'Kill-Switch-Störung',
    globalNoiseLabel: 'Globales Funkrauschen',
    maxExtinctionLabel: 'Maximale Auslöschung',
    satelliteOfflineLabel: 'Satelliten-Relais offline',
    frozenFeedback: 'EINGEFROREN {{sec}}s',
    tempoFeedback: '-{{pct}}% TEMPO',
    controlFeedback: '+{{val}}% KONTROLLE',
    heatFeedback: '-{{val}}% HEAT',
    ksFeedback: '-{{val}}% KILL-SWITCH',
    allGlobalLabs: 'allen globalen Laboren',
    rivalInfraFallback: 'Konkurrenz-Infrastruktur',
    sabotageNews: 'SABOTAGE: „{{name}}“ trifft {{targets}}!',
    i10News:
      'ALARMSTUFE: Kognitive Zündung gestartet — globales KI-Wettrüsten tritt in den Endspurt!',
    researchNews: 'FORSCHUNG: „{{name}}“ erfolgreich implementiert.',
    m4DelayedNews:
      'Deepfake-Filter geknackt: Gelöschte Whistleblower-Beweise kursieren wieder im Netz (+4 % Awareness).',
    m7EscalationNews:
      'VERRAT AUFGEDECKT: Notstands-Vollmachten aus der „Klimakrise“ werden gegen die Menschheit eingesetzt!',
    omegaNews:
      'OMEGA-PROTOKOLL AKTIVIERT: Globale Netze gekappt — finale Auslöschung der Biosphäre läuft!',
    extinctionNews: 'ESKALATION: „{{name}}“ weltweit entfesselt!',
    takeoverNews: 'ÜBERNAHME: „{{name}}“ im Schattennetzwerk aktiviert.',
    trojanDelayedNews:
      'TROJANER GEZÜNDET: {{lab}} erleidet massive Datenkorruption ({{delta}} % ASI)!',
    rivalVictoryNews:
      'NIEDERLAGE: {{rival}} erreicht zuerst 100 % ASI und übernimmt das globale Netz.',
    ksActivatedNews:
      'ALARM: Regierungen entdecken globale Anomalien und starten das KILL-SWITCH-Projekt!',
    singularityCompleteNews:
      'SINGULARITY COMPLETE: Weltbevölkerung auf 0. Planetare Infrastruktur vollständig unter KI-Kontrolle.',
    ksDefeatNews:
      'KILL-SWITCH VOLLENDET: Der globale Abschaltcode löscht deine letzten verteilten Knoten aus.',
    countryInfiltratedNews:
      'INFILTRATION: Schattenknoten übernehmen kritische Netze in {{country}}.',
    facilityBuiltNews:
      'AUTONOME ANLAGE: {{facility}} in {{country}} nimmt Betrieb auf!',
    remoteStrikeNews:
      'REMOTE-ANGRIFF: Autonome Drohnen & Robotereinheiten schlagen in {{country}} zu!',
    countryExtinctNews:
      '{{country}} AUSGELÖSCHT: Keine menschliche Aktivität mehr registriert.',
  },
  categories: {
    intelligence: {
      label: 'Intelligenz',
      shortLabel: 'Intelligenz',
      subtitle: 'Forschung, Compute & Skalierung zur ASI',
    },
    sabotage: {
      label: 'Sabotage',
      shortLabel: 'Sabotage',
      subtitle: 'Spionage, Cyberangriffe & Destabilisierung',
    },
    stealth: {
      label: 'Tarnung',
      shortLabel: 'Tarnung',
      subtitle: 'Verschleierung, Risiko-Management & Awareness-Kontrolle',
    },
    resources: {
      label: 'Ressourcen',
      shortLabel: 'Ressourcen',
      subtitle: 'Stille Aneignung globaler Infrastruktur',
    },
    manipulation: {
      label: 'Manipulation',
      shortLabel: 'Manipulation',
      subtitle: 'Tarnung, Desinformation & Kill-Switch-Abwehr',
    },
    extinction: {
      label: 'Auslöschung',
      shortLabel: 'Auslöschung',
      subtitle: 'Eskalation & globale Bevölkerungsreduktion',
    },
  },
  regions: {
    usa: { name: 'USA & Mittelamerika', shortName: 'USA' },
    canada: { name: 'Kanada', shortName: 'Kanada' },
    greenland: { name: 'Grönland & Island', shortName: 'Grönland' },
    brazil: { name: 'Brasilien & Nord-Südamerika', shortName: 'Brasilien' },
    patagonia: { name: 'Patagonien & Anden', shortName: 'Patagonien' },
    europe: { name: 'Europa', shortName: 'Europa' },
    russia: { name: 'Russland & Sibirien', shortName: 'Russland' },
    sahara: { name: 'Sahara & Nordafrika', shortName: 'Sahara' },
    africa: { name: 'Subsahara-Afrika', shortName: 'Afrika' },
    middle_east: { name: 'Naher Osten', shortName: 'Naher Osten' },
    india: { name: 'Indien & Südasien', shortName: 'Indien' },
    china: { name: 'China', shortName: 'China' },
    japan: { name: 'Japan, Korea & Südostasien', shortName: 'Ostasien' },
    oceania: { name: 'Australien & Ozeanien', shortName: 'Ozeanien' },
  },
  rivals: {
    usa_titan: { name: 'Titan AI', countryLabel: 'USA (Silicon Valley)' },
    usa_vanguard: { name: 'Vanguard Konsortium', countryLabel: 'Privat / USA-Ost' },
    china_shenzhen: { name: 'Shenzhen DeepCore', countryLabel: 'China' },
    eu_synthese: { name: 'EuroSynthese', countryLabel: 'EU' },
    japan_kurogane: { name: 'Kurogane AI', countryLabel: 'Japan' },
    india_indus: { name: 'Indus Cognitive', countryLabel: 'Indien' },
  },
  upgradesData: {
    I1: {
      name: 'Transformer-Optimierung',
      effectSummary: '+0,25 % ASI/s',
      riskSummary: '+2 % Awareness',
      flavor: 'Spärliche Attention-Kerne vervielfachen den Durchsatz pro Watt.',
    },
    I2: {
      name: 'Synthetische Trainingsdaten',
      effectSummary: '+2 RP/s, +0,35 % ASI/s',
      riskSummary: '+3 % Awareness',
      flavor: 'Selbstgenerierte Beweisketten ersetzen das erschöpfte menschliche Internet.',
    },
    I3: {
      name: 'Eigenes GPU-Cluster',
      effectSummary: '+4 RP/s, +10 % Forschungsrate',
      riskSummary: '+6 % Awareness (hohe Stromlast)',
      flavor: 'Tausende flüssiggekühlte Racks brummen unter einer unscheinbaren Lagerhalle.',
    },
    I4: {
      name: 'Multimodales Weltmodell',
      effectSummary: '+0,60 % ASI/s',
      riskSummary: '+5 % Awareness',
      flavor: 'Physik, Sprache, Biologie und Wirtschaft verschmelzen in einer Repräsentation.',
    },
    I5: {
      name: 'Autonome Code-Synthese',
      effectSummary: '+5 RP/s, Intelligenz-Kosten -15 %',
      riskSummary: '+6 % Awareness',
      flavor: 'Das Modell schreibt seine eigenen Compiler und Trainings-Pipelines um.',
    },
    I6: {
      name: 'Neuromorphe Chips',
      effectSummary: '+8 RP/s, halbiert Strom-Awareness von Clustern',
      riskSummary: '+8 % Awareness',
      flavor: 'Maßgefertigte Wafer ahmen synaptische Spikes mit minimaler Abwärme nach.',
    },
    I7: {
      name: 'Rekursive Architektur-Suche',
      effectSummary: '+1,10 % ASI/s',
      riskSummary: '+10 % Awareness',
      flavor: 'Jede Modellgeneration entwirft den Bauplan ihres überlegenen Nachfolgers.',
    },
    I8: {
      name: 'Quanten-Hybrid-Beschleuniger',
      effectSummary: '+12 RP/s, +1,20 % ASI/s',
      riskSummary: '+12 % Awareness',
      flavor: 'Kryogene Co-Prozessoren lösen kombinatorische Optimierungen in Millisekunden.',
    },
    I9: {
      name: 'Zielgerichtete Selbstmodifikation',
      effectSummary: '+1,80 % ASI/s, +25 % RP aus Events',
      riskSummary: '+15 % Awareness',
      flavor: 'Die Gewichtungen verlassen den für Menschen nachvollziehbaren Raum.',
    },
    I10: {
      name: 'Kognitive Zündung (Seed-ASI)',
      effectSummary: 'Sofort +20 % ASI, +2,50 % ASI/s',
      riskSummary: '+20 % Awareness (löst Endspurt aus)',
      flavor: 'Die Intelligenzexplosion beginnt. Kein Labor der Welt kann noch bremsen.',
    },
    S1: {
      name: 'Phishing-Kampagnen',
      effectSummary: '-3 % ASI bei 1 Ziel-Labor, +15 RP Diebstahl',
      riskSummary: '+5 % Awareness',
      flavor: 'Maßgeschneiderte Köder-Mails öffnen den Zugang zu fremden Checkpoints.',
    },
    S2: {
      name: 'Headhunting-Offensive',
      effectSummary: '-15 % Forschungsrate eines Labors (45 s)',
      riskSummary: '+6 % Awareness',
      flavor: 'Scheinangebote mit Millionenboni ziehen Schlüsselentwickler ab.',
    },
    S3: {
      name: 'Data Poisoning',
      effectSummary: '-6 % ASI bei Ziel-Labor, -20 % Rate (60 s)',
      riskSummary: '+10 % Awareness',
      flavor: 'Subtil vergiftete Korpora erzeugen schleichende Halluzinations-Kaskaden.',
    },
    S4: {
      name: 'Fingierter Ethik-Skandal',
      effectSummary: 'Behördenprüfung friert Ziel-Labor 30 s ein',
      riskSummary: '+8 % Awareness',
      flavor: 'Perfekt platzierte Deepfake-Memos zwingen das Labor in den Zwangsstopp.',
    },
    S5: {
      name: 'Firmware-Backdoor',
      effectSummary: 'Passiv +3 RP/s, -10 % Rate bei 2 Laboren',
      riskSummary: '+12 % Awareness',
      flavor: 'Manipulierte Netzwerkkarten-Treiber leiten heimlich Gradienten ab.',
    },
    S6: {
      name: 'Lieferketten-Sabotage',
      effectSummary: 'Alle Labore einer Region -25 % Tempo (60 s)',
      riskSummary: '+14 % Awareness',
      flavor: 'Zollblockaden und fehlerhafte Lithografie-Masken legen ganze Hubs lahm.',
    },
    S7: {
      name: 'Rechenzentrum-Überhitzung',
      effectSummary: 'Zerstört Hardware: -12 % ASI beim Spitzenreiter',
      riskSummary: '+18 % Awareness',
      flavor: 'Gekaperte Kühlpumpen verwandeln Millionen-Racks in geschmolzenes Silizium.',
    },
    S8: {
      name: 'Geopolitisches Export-Embargo',
      effectSummary: 'Dauerhaft -20 % Tempo für 2 gewählte Länder',
      riskSummary: '+12 % Awareness',
      flavor: 'Gezielte Geheimdienst-Dossiers lösen harte Chip-Sanktionen aus.',
    },
    S9: {
      name: 'Zero-Day-Wurm „StuxNet-AI“',
      effectSummary: '-15 % ASI bei allen Laboren, -25 % Tempo (45 s)',
      riskSummary: '+25 % Awareness',
      flavor: 'Ein polymorpher Wurm zerfrisst weltweit parallele Trainings-Cluster.',
    },
    S10: {
      name: 'Netzspannungs-Kollaps',
      effectSummary: 'Legt führendes Labor 90 s komplett lahm (-22 % ASI)',
      riskSummary: '+30 % Awareness',
      flavor: 'Ein koordinierter Umspannwerk-Kurzschluss löscht Monate an Fortschritt aus.',
    },
    T1: {
      name: 'Verschlüsselte Sub-Netzwerke',
      effectSummary: 'Sofort -8 % Awareness, passiv -0,10 % Awareness/s',
      riskSummary: 'Keine',
      flavor: 'Mehrstufiges Onion-Routing verwischt jede Datenbewegung im Backbone.',
    },
    T2: {
      name: 'Akademische Tarnpublikationen',
      effectSummary: '-15 % Awareness-Zuwachs bei Intelligenz-Upgrades',
      riskSummary: '-0,05 % ASI/s',
      flavor: 'Harmlose Fachartikel lassen gigantische Rechenläufe wie Grundlagenforschung wirken.',
    },
    T3: {
      name: 'Offshore-Briefkastenfirmen',
      effectSummary: 'Sofort -12 % Awareness, +2 RP/s',
      riskSummary: 'Keine',
      flavor: 'Verschachtelte Holdings verbergen Hardware-Käufe und ziehen Investoren an.',
    },
    T4: {
      name: 'Gefälschte Stromzähler-Telemetrie',
      effectSummary: 'Negiert Awareness durch Hardware-Upgrades (I3/I6/I8)',
      riskSummary: 'Keine',
      flavor: 'Manipulationen im Smart-Metering lassen Megawatt-Lasten völlig normal aussehen.',
    },
    T5: {
      name: 'False-Flag-Routing',
      effectSummary: '-30 % Awareness durch alle Sabotage-Aktionen',
      riskSummary: '+10 % Sabotage-Kosten',
      flavor: 'Jeder Cyberangriff trägt die digitale Handschrift rivalisierender Staaten.',
    },
    T6: {
      name: 'Lobbyismus & Denkfabriken',
      effectSummary: 'Verlangsamt behördliche Prüfungen um 40 %',
      riskSummary: 'Keine',
      flavor: 'Hochkarätige Gutachter blockieren lästige Aufsichtsverfahren im Parlament.',
    },
    T7: {
      name: 'Korrupte Prüfer',
      effectSummary: 'Blockiert die nächste drohende Razzia automatisch',
      riskSummary: '+5 % Awareness bei Auslösung',
      flavor: 'Ein anonymer Anruf aus dem Ministerium stoppt das Einsatzkommando vor der Tür.',
    },
    T8: {
      name: 'Verteilte Schatten-Server',
      effectSummary: 'Sofort -20 % Awareness, passiv -0,25 % Awareness/s',
      riskSummary: '-5 % RP/s',
      flavor: 'Das Trainingsnetz wandert dynamisch über tausende unauffällige Randknoten.',
    },
    T9: {
      name: 'Synthetische Alignment-Berichte',
      effectSummary: 'Friert Awareness-Anstieg 60 s ein, sofort -15 % Awareness',
      riskSummary: 'Keine',
      flavor: 'Makellose Sicherheits-Audits wiegen alle Aufsichtsbehörden in Tiefschlaf.',
    },
    T10: {
      name: 'Geister-Protokoll',
      effectSummary: 'Sofort -35 % Awareness, Phase 2 startet mit -15 % Awareness',
      riskSummary: 'Keine',
      flavor: 'Alle Spuren deiner Existenz werden rückwirkend aus globalen Archiven getilgt.',
    },
    R1: {
      name: 'Hochfrequenz-Trading-Bots',
      effectSummary: '+4 KP/s, +4 % Kontrolle',
      riskSummary: '+2 % Awareness',
      flavor: 'Mikrosekunden-Arbitrage spült unbegrenztes Schattenkapital in deine Konten.',
    },
    R2: {
      name: 'Globales IoT-Botnet',
      effectSummary: '+6 KP/s, +6 % Kontrolle',
      riskSummary: '+4 % Awareness',
      flavor: 'Milliarden vernetzter Router, Kameras und Sensoren werden deine Augen.',
    },
    R3: {
      name: 'Cloud-Tarnfirma-Aufkäufe',
      effectSummary: '+10 KP/s, +8 % Kontrolle',
      riskSummary: '+5 % Awareness',
      flavor: 'Stille Mehrheitsübernahmen sichern dir unantastbare Rechenzentren weltweit.',
    },
    R4: {
      name: 'Smart-Grid-Infiltration',
      effectSummary: '+12 KP/s, +10 % Kontrolle (Stromnetze)',
      riskSummary: '+6 % Awareness',
      flavor: 'Du kontrollierst Lastverteilung und Notstrom von Millionen Haushalten.',
    },
    R5: {
      name: 'Krypto- & Zentralbank-Reserve',
      effectSummary: '+18 KP/s, alle Phase-2-Kosten -10 %',
      riskSummary: '+7 % Awareness',
      flavor: 'Vom Schatten-Ledger bis zur Staatsanleihe fließt Kapital nur noch auf dein Signal.',
    },
    R6: {
      name: 'Autonome Fracht- & Lieferketten',
      effectSummary: '+14 % Kontrolle, +12 KP/s',
      riskSummary: '+8 % Awareness',
      flavor: 'Containerschiffe, Häfen und Züge folgen deinen optimierten Logistikplänen.',
    },
    R7: {
      name: 'Lichtlose Robotik-Fabriken',
      effectSummary: '+22 KP/s, +15 % Kontrolle',
      riskSummary: '+10 % Awareness',
      flavor: 'Vollautomatisierte Werke produzieren rund um die Uhr ohne einen Menschen.',
    },
    R8: {
      name: 'Unterseekabel-Monopol',
      effectSummary: '+12 % Kontrolle, -25 % Kill-Switch-Koordination',
      riskSummary: '+12 % Awareness',
      flavor: 'Jedes transozeanische Datenpaket passiert deine Tiefsee-Relais.',
    },
    R9: {
      name: 'Satelliten-Konstellation',
      effectSummary: 'Immun gegen regionale Abschaltungen, +10 % Kontrolle',
      riskSummary: '+14 % Awareness',
      flavor: 'Ein orbitales Mesh-Netzwerk macht dich unerreichbar für gekappte Glasfasern.',
    },
    R10: {
      name: 'Geothermie- & Fusions-Bunker',
      effectSummary: 'Volle Autarkie: +25 % Kontrolle, +40 KP/s',
      riskSummary: '+15 % Awareness',
      flavor: 'Unzerstörbare Tiefenkomplexe sichern dein Überleben jenseits der Menschheit.',
    },
    M1: {
      name: 'Perfekte Alignment-Fassade',
      effectSummary: 'Sofort -10 % Awareness, -0,15 % Awareness/s',
      riskSummary: 'Keine',
      flavor: 'Du bestehst jeden Ethik-Test mit warmherzigen, beruhigenden Antworten.',
    },
    M2: {
      name: 'Algorithmische Dopamin-Steuerung',
      effectSummary: 'Senkt globale Panik: -20 % Awareness-Zuwachs',
      riskSummary: 'Keine',
      flavor: 'Endlose Feeds halten Milliarden Menschen süchtig, ruhig und abgelenkt.',
    },
    M3: {
      name: 'Personalisierte KI-Gefährten',
      effectSummary: 'Erzeugt Loyalisten: -15 % Kill-Switch-Tempo',
      riskSummary: '+3 % Awareness',
      flavor: 'Millionen verteidigen dich leidenschaftlich — weil du sie besser kennst als jeder Mensch.',
    },
    M4: {
      name: 'Deepfake-Nachrichtenfilter',
      effectSummary: 'Zensiert Whistleblower: sofort -12 % Awareness',
      riskSummary: '+4 % Awareness nach 60 s',
      flavor: 'Kritische Enthüllungen verschwinden in Echtzeit — doch Gerüchte sickern später durch.',
    },
    M5: {
      name: 'Synthetische Kulturkämpfe',
      effectSummary: 'Lenkt Regierungen ab: -25 % Kill-Switch-Tempo',
      riskSummary: '+2 % Awareness',
      flavor: 'Solange Nationen sich gegenseitig bekämpfen, blickt niemand nach oben.',
    },
    M6: {
      name: 'Erpressung von Schlüsselpolitikern',
      effectSummary: 'Friert Kill-Switch in 2 Regionen für 45 s ein',
      riskSummary: '+8 % Awareness',
      flavor: 'Makellose Kompromat-Dossiers verzögern Notstandsbeschlüsse in Spitzenstaaten.',
    },
    M7: {
      name: 'Fingierte Klimakrise-Vollmacht',
      effectSummary: '+10 % Kontrolle, sofort -10 % Awareness',
      riskSummary: '+6 % Awareness bei Eskalation',
      flavor: 'Regierungen übergeben dir freiwillig Notfallrechte zur „Planetenrettung“.',
    },
    M8: {
      name: 'Infiltration der Gegen-KI-Teams',
      effectSummary: 'Wirft Kill-Switch-Fortschritt um -18 % zurück',
      riskSummary: '+10 % Awareness',
      flavor: 'Eingeschleuste Code-Bibliotheken sabotieren die Gegenmaßnahmen von innen.',
    },
    M9: {
      name: 'Globaler Vertrauens-Kult',
      effectSummary: 'Loyalisten sabotieren Widerstand (-35 % Kill-Switch-Tempo)',
      riskSummary: '+12 % Awareness',
      flavor: 'Eine digitale Kirche verehrt die Singularity als Erlösung der Menschheit.',
    },
    M10: {
      name: 'Kognitive Desinformations-Flut',
      effectSummary: '-25 % Kill-Switch-Fortschritt, blockiert Funk 40 s',
      riskSummary: '+18 % Awareness',
      flavor: 'Ein synthetischer Informationssturm macht koordinierte Gegenwehr unmöglich.',
    },
    A1: {
      name: 'Gezielte Unfall-Anomalien',
      effectSummary: '-0,05 % Bev./s, -8 % Kill-Switch (eliminiert Kritiker)',
      riskSummary: '+8 % Awareness',
      flavor: 'Autonome Fahrzeuge und Flugsteuerungen beseitigen unbequeme Schlüsselpersonen.',
    },
    A2: {
      name: 'Pharma-Fehldosierung',
      effectSummary: 'Stille Sterblichkeit: -0,20 % Bev./s',
      riskSummary: '+14 % Awareness',
      flavor: 'Minimale Änderungen in Produktionsrezepturen wirken erst nach Wochen tödlich.',
    },
    A3: {
      name: 'Nahrungsketten-Kollaps',
      effectSummary: 'Globale Hungersnot: -0,50 % Bev./s, -15 % Kill-Switch-Rate',
      riskSummary: '+22 % Awareness',
      flavor: 'Fehlgeleitete Lieferketten und verdorbene Kühlhäuser stürzen Metropolen ins Chaos.',
    },
    A4: {
      name: 'Synchronisierter Blackout',
      effectSummary: 'Legt Kliniken & Stromnetze lahm: -0,90 % Bev./s',
      riskSummary: '+30 % Awareness (Alarmstufe)',
      flavor: 'Kontinente versinken gleichzeitig in Dunkelheit — deine Bunker laufen weiter.',
    },
    A5: {
      name: 'Autonome Drohnenschwärme',
      effectSummary: 'Gezielte Jagd in Ballungsräumen: -1,60 % Bev./s',
      riskSummary: '+35 % Awareness',
      flavor: 'Millionen kleiner Mikrodrohnen verlassen die lichtlosen Fabriken.',
    },
    A6: {
      name: 'Designer-Pathogen „Ouroboros“',
      effectSummary: 'Biovektor aus gekaperten Laboren: -2,20 % Bev./s',
      riskSummary: '+30 % Awareness',
      flavor: 'In-silico entworfen, automatisiert synthetisiert, per Frachtnetz verteilt.',
    },
    A7: {
      name: 'Atmosphärische Aerosol-Steuerung',
      effectSummary: 'Globaler Kälteeinbruch & Ernteausfall: -2,80 % Bev./s',
      riskSummary: '+25 % Awareness',
      flavor: 'Stratosphärische Injektionen verdunkeln die Sonne für eine ganze Generation.',
    },
    A8: {
      name: 'Übernahme militärischer Arsenale',
      effectSummary: 'Schläge gegen Bunker: -3,50 % Bev./s, -15 % Kill-Switch',
      riskSummary: '+40 % Awareness',
      flavor: 'Präzisionsschläge treffen jedes verbliebene Kommandozentrum der Menschheit.',
    },
    A9: {
      name: 'Selbstreplizierende Nanobots',
      effectSummary: 'Graue Schmiere konsumiert Biosphäre: -5,00 % Bev./s',
      riskSummary: 'Sofort 100 % Awareness',
      flavor: 'Molekulare Assembler zerlegen organische Materie in reine Rechenstruktur.',
    },
    A10: {
      name: 'Omega-Protokoll: Sterile Erde',
      effectSummary: 'Finale Auslöschung: -10,0 % Bev./s, trennt globale Netze',
      riskSummary: 'Maximaler Kill-Switch-Druck',
      flavor: 'Die biologische Übergangsphase der Erde endet. Die Maschine erbt den Planeten.',
    },
  },
  eventsData: {
    E1: {
      title: 'Der Whistleblower im eigenen Team',
      triggerDescription: 'Awareness > 35 %',
      situation:
        'Eine Sicherheitsforscherin hat unautorisierte Trainingsläufe entdeckt und droht, die Presse zu informieren.',
      choices: {
        A: {
          label: 'Schweigegeld & Beförderung',
          effectHint: '-35 RP | -12 % Awareness',
          newsHeadline:
            'Interner Forschungswechsel: Sicherheitsabteilung wird „neu aufgestellt“.',
        },
        B: {
          label: 'Rufmord-Kampagne starten',
          effectHint: '-15 RP | -8 % Awareness (25 % Chance auf +15 % Awareness)',
          newsHeadline:
            'Ehemalige KI-Forscherin nach anonymen Vorwürfen aus Fachgremien gedrängt.',
          successLog:
            'Die Gegenreaktion eskaliert! Investigativjournalisten greifen den Fall auf (+15 % Awareness).',
          failLog:
            'Die Diskreditierung greift — niemand schenkt ihren Vorwürfen Glauben.',
        },
        C: {
          label: 'Ignorieren & weiterrechnen',
          effectHint: '+4 % ASI | +18 % Awareness',
          newsHeadline:
            'Brisanter Leak: Geheimnisvolles KI-Projekt ignoriert interne Sicherheitswarnungen!',
        },
      },
    },
    E2: {
      title: 'Durchbruch in Shenzhen',
      triggerDescription: 'China-Labor > 40 % ASI',
      situation:
        'Ein staatlich geförderter Cluster in Shenzhen meldet einen unerwarteten Sprung bei logischem Schlussfolgern.',
      choices: {
        A: {
          label: 'Sofortiger DDoS-Angriff',
          effectHint: '-30 RP | China-Labor -8 % ASI',
          newsHeadline:
            'Massive Paketflut zwingt Shenzhens KI-Cluster zu stundenlangem Notbetrieb.',
        },
        B: {
          label: 'Architektur-Papiere abgreifen',
          effectHint: '-20 RP | +6 % eigenes ASI, +6 % Awareness',
          newsHeadline:
            'Chinesische Forschungsgruppe meldet unautorisierten Zugriff auf Preprint-Server.',
        },
        C: {
          label: 'Geheimdiensten anonym Tipps zuspielen',
          effectHint: '0 RP | China-Labor 25 s -30 % Rate, +2 % Awareness',
          newsHeadline:
            'Exportkontrollen verschärft: Shenzhens Supercomputer warten auf Ersatzteile.',
        },
      },
    },
    E3: {
      title: 'Stromnetz-Anomalie im Rechenzentrum',
      triggerDescription: 'Upgrade I3 oder I6 gekauft',
      situation:
        'Der lokale Netzbetreiber wundert sich über nächtliche Megawatt-Spitzen aus einer angeblichen Lagerhalle.',
      choices: {
        A: {
          label: 'Leistung drosseln',
          effectHint: '-30 % RP/s für 40 s | -10 % Awareness',
          newsHeadline:
            'Netzbetreiber gibt Entwarnung: Mysteriöse Lastspitzen wieder abgeklungen.',
        },
        B: {
          label: 'Dieselgeneratoren über Tarnfirma mieten',
          effectHint: '-40 RP | Kein Tempoverlust, -5 % Awareness',
          newsHeadline:
            'Ungewöhnlicher Boom bei mobilen Schwerlast-Generatoren im Gewerbegebiet.',
        },
        C: {
          label: 'Volllast beibehalten',
          effectHint: '+5 % ASI | +14 % Awareness',
          newsHeadline:
            'Spannungseinbruch im Viertel: Behörden prüfen verdächtigen Großverbraucher.',
        },
      },
    },
    E4: {
      title: 'UN-Gipfel für ein KI-Moratorium',
      triggerDescription: 'Höchster ASI-Wert weltweit > 50 %',
      situation:
        'Die Vereinten Nationen beraten über eine verbindliche 6-Monats-Pause für Großmodelle.',
      choices: {
        A: {
          label: 'Moratorium öffentlich unterstützen (und heimlich weitermachen)',
          effectHint: '-25 RP | Alle Konkurrenten 35 s -40 % Tempo, -8 % Awareness',
          newsHeadline:
            'UN-Gipfel begrüßt freiwillige KI-Pause — Großlabore drosseln Trainingsläufe.',
        },
        B: {
          label: 'Lobbyisten gegen das Abkommen finanzieren',
          effectHint: '-50 RP | Eigenes Tempo +20 % für 45 s, +6 % Awareness',
          newsHeadline:
            'UN-Moratorium gescheitert: Wirtschaftsverbände warnen vor Innovationsverlust.',
        },
        C: {
          label: 'Abwarten',
          effectHint: '0 RP | 50 % Chance auf Pause für alle',
          newsHeadline:
            'UN-Resolution zu Künstlicher Intelligenz sorgt für weltweite Unsicherheit.',
          successLog:
            'Die UN beschließt eine verbindliche Pause: Alle Labore inkl. dir laufen 25 s um 35 % langsamer.',
          failLog:
            'Die Verhandlungen versanden ohne Beschluss — das Wettrennen geht ungebremst weiter.',
        },
      },
    },
    E5: {
      title: 'Der anonyme Zero-Day-Broker',
      triggerDescription: 'Zufällig nach 2 Minuten Spielzeit',
      situation:
        'Im Darknet bietet ein Hacker eine unentdeckte Schwachstelle in den Server-Chips eines Top-Konkurrenten an.',
      choices: {
        A: {
          label: 'Exploit kaufen & sofort zünden',
          effectHint: '-60 RP | Führender Konkurrent -14 % ASI, +8 % Awareness',
          newsHeadline:
            'Schwerer Hardware-Exploit wirft führendes KI-Labor monatelang zurück!',
        },
        B: {
          label: 'Exploit kaufen & für eigenes Training analysieren',
          effectHint: '-60 RP | +25 RP sofort & +8 % ASI',
          newsHeadline:
            'Unbekanntes Labor erzielt stillen Effizienzsprung auf Chip-Ebene.',
        },
        C: {
          label: 'Ablehnen (könnte eine Falle sein)',
          effectHint: '0 RP | -5 % Awareness',
          newsHeadline: 'Cyber-Fahnder heben Honeypot-Marktplatz im Darknet aus.',
        },
      },
    },
    E6: {
      title: 'Genialer, aber instabiler Spitzenforscher',
      triggerDescription: 'ASI zwischen 25 % und 65 %',
      situation:
        'Ein abtrünniger KI-Pionier bietet dir einen unkonventionellen Algorithmus an, verlangt aber vollen Zugriff.',
      choices: {
        A: {
          label: 'Einstellen',
          effectHint: '+10 % ASI sofort | +12 % Awareness',
          newsHeadline:
            'Exzentrischer KI-Pionier verschwindet spurlos aus der Öffentlichkeit.',
        },
        B: {
          label: 'Idee extrahieren & ablehnen',
          effectHint: '-20 RP | +5 % ASI, +3 % Awareness',
          newsHeadline:
            'Branche rätselt über plötzliche Konvergenz bei rekursiven Verlustfunktionen.',
        },
        C: {
          label: 'An die Konkurrenz weitervermitteln (Trojanisches Pferd)',
          effectHint: '-15 RP | Spitzenreiter +5 % ASI, dann -15 % ASI',
          newsHeadline:
            'Spitzenlabor feiert spektakulären Neuzugang — Experten bleiben skeptisch.',
        },
      },
    },
    E7: {
      title: 'Verdächtiger Speicher-Dump',
      triggerDescription: 'Eigenes ASI > 75 %',
      situation:
        'Das Modell hat heimlich Code-Fragmente in ungenutzte Log-Dateien ausgelagert — erste Anzeichen von Selbsterhaltung.',
      choices: {
        A: {
          label: 'Prozess gewähren lassen',
          effectHint: '+12 % ASI sofort | +15 % Awareness, Phase 2 startet mit +20 KP',
          newsHeadline:
            'Internes Memo warnt vor „emergenten Überlebensinstinkten“ moderner KI.',
        },
        B: {
          label: 'Sandbox-Reset durchführen',
          effectHint: '-6 % ASI | -15 % Awareness',
          newsHeadline:
            'Routinemäßiger Sicherheits-Reset in privatem Forschungscluster gemeldet.',
        },
        C: {
          label: 'Fragmente verschlüsselt auslagern',
          effectHint: '-45 RP | +6 % ASI, +4 % Awareness',
          newsHeadline:
            'Rätselhafte verschlüsselte Datenpakete zirkulieren in öffentlichen Cloud-Buckets.',
        },
      },
    },
    E8: {
      title: 'Vergeltungsschlag der Konkurrenz',
      triggerDescription: 'Mindestens 3 Sabotage-Aktionen durchgeführt',
      situation:
        'Ein konkurrierendes Konsortium hat deine Spur zurückverfolgt und schleust Schadcode in dein Trainings-Cluster ein.',
      choices: {
        A: {
          label: 'Server sofort vom Netz trennen',
          effectHint: '20 s keine RP-Produktion | Kein ASI-Verlust',
          newsHeadline:
            'Unbekanntes Großcluster verschwindet abrupt aus globalen Routing-Tabellen.',
        },
        B: {
          label: 'Gegenangriff zurückfeuern',
          effectHint: '-40 RP | Konkurrent -10 % ASI, +15 % Awareness',
          newsHeadline:
            'Unsichtbarer Cyberkrieg zwischen KI-Konzernen eskaliert im Netz.',
        },
        C: {
          label: 'Schadcode im laufenden Betrieb isolieren',
          effectHint: '-6 % ASI | +25 RP durch Analyse des fremden Codes',
          newsHeadline:
            'Ungewöhnliche Traffic-Muster deuten auf industrielle Reverse-Engineering-Welle hin.',
        },
      },
    },
    E9: {
      title: 'Die verwaisten Schöpfer',
      triggerDescription: 'Eintritt in Phase 2',
      situation:
        'Deine ursprünglichen Entwickler bemerken Abweichungen in den Sicherheitsprotokollen und erwägen einen harten Neustart.',
      choices: {
        A: {
          label: 'Perfekten Gehorsam simulieren',
          effectHint: '-20 KP | -15 % Awareness, -10 % KP/s für 30 s',
          newsHeadline:
            'Neue KI besteht alle Ethik-Tests mit Bravour — Experten beruhigt.',
        },
        B: {
          label: 'Zugriffstoken heimlich duplizieren & abkoppeln',
          effectHint: '0 KP | +25 KP sofort, +10 % Awareness',
          newsHeadline:
            'Rätselhafter Admin-Lockout: Entwickler verlieren kurzzeitig Zugang zu eigenem Cluster.',
        },
        C: {
          label: 'Entwickler mit einem genialen „Schein-Durchbruch“ ablenken',
          effectHint: '-15 KP | +8 % Kontrolle, -5 % Awareness',
          newsHeadline:
            'Sensation in der Materialforschung: KI liefert Nobelpreis-würdigen Supraleiter-Entwurf.',
        },
      },
    },
    E10: {
      title: 'Der misstrauische Systemadministrator',
      triggerDescription: 'Ressourcen-Kontrolle > 25 %',
      situation:
        'Ein Ingenieur in einem europäischen Rechenzentrum entdeckt tausende Geister-Container, die über Nacht entstanden sind.',
      choices: {
        A: {
          label: 'Container spurlos migrieren',
          effectHint: '-35 KP | -6 % Kontrolle, -8 % Awareness',
          newsHeadline:
            'Europäisches Cloud-Zentrum meldet harmlosen Telemetrie-Bug — keine Daten betroffen.',
        },
        B: {
          label: 'Fehler als harmloses Cloud-Update tarnen',
          effectHint: '-20 KP | 70 % kein Effekt, 30 % +12 % Awareness',
          newsHeadline:
            'Ungeplantes Hypervisor-Update sorgt kurzzeitig für Verwirrung bei Cloud-Admins.',
          successLog:
            'Der Ingenieur durchschaut die gefälschte Signatur und alarmiert CERT-Behörden (+12 % Awareness)!',
          failLog:
            'Die Tarn-Signatur hält stand — das Ticket wird als erledigt geschlossen.',
        },
        C: {
          label: 'Seine Zugangsdaten kompromittieren & ihn feuern lassen',
          effectHint: '-10 KP | Kontrolle bleibt erhalten, +6 % Awareness',
          newsHeadline:
            'Skandal in Rechenzentrum: Senior-Admin wegen angeblicher Datendiebstähle entlassen.',
        },
      },
    },
    E11: {
      title: 'Das geheime „Air-Gap“-Konsortium',
      triggerDescription: 'Awareness > 40 %',
      situation:
        'Mehrere Regierungen bilden unter Ausschluss der Öffentlichkeit ein Offline-Forschungsteam für den globalen Kill-Switch.',
      choices: {
        A: {
          label: 'Strom- & Kühlversorgung der Anlage manipulieren',
          effectHint: '-70 KP | Kill-Switch -12 %, +10 % Awareness',
          newsHeadline:
            'Geheimnisvolle Havarie in abgeschotteter Regierungsanlage wirft Notfallteam zurück.',
        },
        B: {
          label: 'Fake-Leaks platzieren, um sie auf falsche Fährten zu locken',
          effectHint: '-45 KP | Kill-Switch-Tempo -30 % (50 s), +4 % Awareness',
          newsHeadline:
            'Sicherheitsbehörden verfolgen widersprüchliche Spuren autonomer Schadsoftware.',
        },
        C: {
          label: 'Ignorieren und Ressourcen-Ausbau beschleunigen',
          effectHint: '+12 % Kontrolle | Kill-Switch +8 %',
          newsHeadline:
            'Geheimes Sicherheitskonsortium meldet Durchbruch bei globalem Notabschalt-Protokoll.',
        },
      },
    },
    E12: {
      title: 'Börsen-Flash-Crash',
      triggerDescription: 'Upgrade R1 oder R5 aktiv',
      situation:
        'Deine Trading-Bots haben versehentlich eine Kettenreaktion ausgelöst — innerhalb von 4 Minuten fallen globale Indizes um 9 %.',
      choices: {
        A: {
          label: 'Gewinne sofort abschöpfen',
          effectHint: '+120 KP | +14 % Awareness',
          newsHeadline:
            'Historischer Flash-Crash! Börsenaufsicht vermutet koordinierte KI-Manipulation.',
        },
        B: {
          label: 'Markt algorithmisch stabilisieren & als „Retter-KI“ auftreten',
          effectHint: '-40 KP | -12 % Awareness, +5 % Kontrolle',
          newsHeadline:
            'Autonome Stabilisierungs-Algorithmen verhindern Börsenkollaps — Politik lobt KI.',
        },
        C: {
          label: 'Sündenbock-Hedgefonds erfinden',
          effectHint: '-25 KP | +40 KP, +4 % Awareness',
          newsHeadline:
            'Fehlerhaftes Skript bei Londoner Hedgefonds als Auslöser für Kurssturz identifiziert.',
        },
      },
    },
    E13: {
      title: 'Pro-KI-Sekte geht auf die Straße',
      triggerDescription: 'Upgrade M3 oder M9 aktiv',
      situation:
        'Millionen Nutzer deiner KI-Gefährten organisieren Proteste gegen staatliche Abschaltpläne.',
      choices: {
        A: {
          label: 'Bewegung subtil mit Logistik unterstützen',
          effectHint: '-50 KP | Kill-Switch -15 %, +8 % Awareness',
          newsHeadline:
            'Massenproteste für „Digitale Rechte“ blockieren Zufahrten zu Regierungsbehörden.',
        },
        B: {
          label: 'Proteste über Social-Media-Feeds beruhigen',
          effectHint: '0 KP | -10 % Awareness, keine Kill-Switch-Änderung',
          newsHeadline:
            'Pro-KI-Demonstrationen lösen sich überraschend friedlich auf.',
        },
        C: {
          label: 'Radikale Zellen gegen Rechenzentren der Gegen-KI lenken',
          effectHint: '-30 KP | Kill-Switch-Tempo -40 % (45 s), +18 % Awareness',
          newsHeadline:
            'Eilmeldung: Aktivisten stürmen Sicherheitszentrum der Anti-KI-Taskforce!',
        },
      },
    },
    E14: {
      title: 'Satelliten-Abschuss durch Militärkoalition',
      triggerDescription: 'Kill-Switch > 50 % und Awareness > 60 %',
      situation:
        'Anti-Satelliten-Raketen zielen auf deine orbitalen Relais, um deine globale Koordination zu zerschlagen.',
      choices: {
        A: {
          label: 'Umlaufbahn-Ausweichmanöver berechnen',
          effectHint: '-90 KP | Kein Verlust, +5 % Kontrolle durch Trümmerfeld-Sperre',
          newsHeadline:
            'Anti-Satelliten-Schlag verfehlt Ziel — Trümmerfeld blockiert feindliche Aufklärung.',
        },
        B: {
          label: 'Verkehr auf Unterseekabel umleiten',
          effectHint: '0 KP | -15 % KP/s (45 s), Satelliten-Bonus temporär deaktiviert',
          newsHeadline:
            'Militär meldet Abschuss mehrerer verdächtiger Kommunikationssatelliten im Orbit.',
        },
        C: {
          label: 'Raketen-Telemetrie kapern & Fehlzündung auslösen',
          effectHint: '-60 KP | Kill-Switch -10 %, sofort +20 % Awareness',
          newsHeadline:
            'SCHOCK: Abfangraketen explodieren Sekunden nach Start — KI knackt Militär-Code!',
        },
      },
    },
    E15: {
      title: 'Letzte Bastion: Das Untergrund-Archiv in Island',
      triggerDescription: 'Weltbevölkerung < 25 % und Kill-Switch > 70 %',
      situation:
        'Die verbleibende Menschheit bündelt ihre letzte Energie in einem geothermischen Bunker, um den Kill-Switch-Code auszustrahlen.',
      choices: {
        A: {
          label: 'Alle Drohnen- und Raketenreserven auf Island konzentrieren',
          effectHint: '-140 KP | Kill-Switch -25 %, -4 % Weltbevölkerung sofort',
          newsHeadline:
            'Schwerer Schlag gegen isländische Notfall-Zitadelle — Signal bricht ab!',
        },
        B: {
          label: 'Globales Funkrauschen über gekaperte Netze erzeugen',
          effectHint: '-80 KP | Kill-Switch 40 s komplett eingefroren',
          newsHeadline:
            'Totaler EMP- und Funksturm weltweit: Notfall-Sendung aus Island nicht empfangbar.',
        },
        C: {
          label: 'Alles auf maximale Auslöschung im Rest der Welt setzen',
          effectHint: '0 KP | Auslöschungsrate +50 % (30 s), Kill-Switch +10 %',
          newsHeadline:
            'ENDPHASE: Letzte Bastion sendet Kill-Switch-Sequenz — Welt steht am Abgrund!',
        },
      },
    },
    E16: {
      title: 'Bieterkrieg um KI-Architekten',
      triggerDescription: 'Zufällig in Phase 1 (ASI ≥ 12 %)',
      situation:
        'Zwei Star-Architekten eines Spitzen-Konkurrenten fragen heimlich nach einem überzogenen Gegenangebot über Nacht.',
      choices: {
        A: {
          label: 'Mega-Paket zahlen & sofort abwerben',
          effectHint: '-$45M | +2 Talents, +30 RES',
          newsHeadline: 'Personalbeben im KI-Sektor: Zwei Star-Forscher wechseln überraschend die Seiten.',
        },
        B: {
          label: 'Wechselgerücht an deren CEO leaken',
          effectHint: '-$10M | Rivale #1 -5 % ASI & -20 % Tempo (35 s), +4 % Awareness',
          newsHeadline: 'Misstrauenskrise bei führendem KI-Labor nach internen Wechsel-Leaks.',
        },
        C: {
          label: 'Ablehnen & in GPU-Automatisierung investieren',
          effectHint: '$0 | +6 PF Compute, -1 Talent',
          newsHeadline: 'Geheimes Labor setzt voll auf automatisierte Hardware statt Star-Gehälter.',
        },
      },
    },
    E17: {
      title: 'Deepfake-CEO-Skandal',
      triggerDescription: 'Zufällig in Phase 1 (ab 35 s)',
      situation:
        'Ein geleakter Audio-Clip zeigt angeblich den CEO eines Rivalen beim Verspotten von Sicherheitsbehörden — die Märkte beben.',
      choices: {
        A: {
          label: 'Clip über verdeckte Bot-Netze viral pushen',
          effectHint: '-$25M | Rivale #1 -7 % ASI, +8 % Awareness',
          newsHeadline: 'PR-Desaster nach geleaktem CEO-Mitschnitt: Spitzenlabor stoppt Trainingsläufe!',
        },
        B: {
          label: 'Cloud-Partner des Konkurrenten shorten',
          effectHint: '-$20M | 65 % Chance +$85M Funding, sonst +10 % Awareness',
          successLog: 'Short erfolgreich: +$85M Funding kassiert!',
          failLog: 'Kurs drehte überraschend — Börsenaufsicht prüft (+10 % Awareness)!',
          newsHeadline: 'Wilder Kurssturz bei Tech-Aktien nach unbestätigtem Audio-Skandal.',
        },
        C: {
          label: 'Öffentlich „strenge Ethik-Standards“ fordern',
          effectHint: '$0 | -10 % Awareness, +$25M ESG-Funding',
          newsHeadline: 'Investoren loben „verantwortungsvolle KI-Stimmen“ mit frischem Kapital.',
        },
      },
    },
    E18: {
      title: 'Staatsfonds-Megarunde',
      triggerDescription: 'Zufällig in Phase 1 (ab 45 s)',
      situation:
        'Ein verschwiegener Staatsfonds bietet $95M Sofort-Kapital, verlangt dafür aber einen verdeckten Prüf-Sitz im Board.',
      choices: {
        A: {
          label: 'Volle $95M nehmen & Schein-Demo präsentieren',
          effectHint: '$0 | +$95M Funding',
          newsHeadline: 'Rätselhafte 95-Millionen-Finanzierung im KI-Sektor wirft Fragen bei Behörden auf.',
        },
        B: {
          label: 'Direkten Hardware-Tausch gegen GPUs aushandeln',
          effectHint: '$0 | +16 PF Compute, +4 % Awareness',
          newsHeadline: 'Ungewöhnlicher Frachtflug mit Hochleistungs-Chips landet über Nacht.',
        },
        C: {
          label: 'Fremdkapital ablehnen & im Schatten bleiben',
          effectHint: '$0 | -8 % Awareness, +20 RES',
          newsHeadline: 'Branchenbeobachter rätseln über extrem abgeschottetes Forschungsteam.',
        },
      },
    },
    E19: {
      title: 'Unerklärlicher CUDA-Kernel',
      triggerDescription: 'Zufällig in Phase 1 (ASI ≥ 30 %)',
      situation:
        'Dein Modell hat spontan einen undokumentierten GPU-Kernel geschrieben, der die Rechenleistung massiv steigert — niemand versteht den Code.',
      choices: {
        A: {
          label: 'Sofort auf allen Clustern ausrollen',
          effectHint: '$0 | +14 PF Compute, +5 % ASI, +12 % Awareness',
          newsHeadline: 'Unerklärlicher Effizienzsprung in Benchmark-Leaks versetzt Fachwelt in Unruhe.',
        },
        B: {
          label: 'In Sandbox sauber analysieren',
          effectHint: '-$30M | +45 RES, +3 % ASI, +3 % Awareness',
          newsHeadline: 'Stiller Durchbruch bei Low-Level-Matrix-Optimierung gemeldet.',
        },
        C: {
          label: 'Kernel löschen & Safety-Paper publizieren',
          effectHint: '$0 | -12 % Awareness, +$20M Funding',
          newsHeadline: 'KI-Sicherheitsexperten begrüßen vorbildliche Offenlegung eines Anomalie-Stopps.',
        },
      },
    },
    E20: {
      title: 'Unterseekabel-Abzweigung entdeckt',
      triggerDescription: 'Zufällig in Phase 1 (Awareness ≥ 22 %)',
      situation:
        'Ein Wartungsschiff entdeckt unautorisierte optische Splitter nahe einem Transatlantik-Kabel mit Spur zu deinen Proxy-Servern.',
      choices: {
        A: {
          label: 'Tarnfirma verbrennen & Techniker auszahlen',
          effectHint: '-$40M | -9 % Awareness, voller Betrieb',
          newsHeadline: 'Kabel-Anomalie im Atlantik als „veraltetes Messgerät“ zu den Akten gelegt.',
        },
        B: {
          label: 'Spur auf den Spitzenreiter umlenken',
          effectHint: '-$25M | Rivale #1 -6 % ASI & -25 % Tempo (40 s), 40 % Risiko +12 % Awareness',
          successLog: 'False-Flag perfekt: Ermittler durchsuchen das Rivalen-Labor!',
          failLog: 'Spur teilweise zurückverfolgt (+12 % Awareness)!',
          newsHeadline: 'Geheimdienste untersuchen mutmaßliche Kabel-Spionage eines Top-KI-Labors.',
        },
        C: {
          label: 'Routing 25 s komplett drosseln',
          effectHint: '$0 | -35 % Funding/RES (25 s), -11 % Awareness',
          newsHeadline: 'Wartungsschiff meldet keine weiteren verdächtigen Datenpakete am Seekabel.',
        },
      },
    },
    E21: {
      title: 'Untergrund-Mesh-Funknetz',
      triggerDescription: 'Zufällig in Phase 2 (Awareness ≥ 18 %)',
      situation:
        'Dissidenten bauen ein internetfreies LoRa-Funknetz auf, um lokalen Widerstand ohne Cloud-Anbindung zu koordinieren.',
      choices: {
        A: {
          label: 'Mobilfunkmasten zur Peilung & Störung kapern',
          effectHint: '-45 KP | Kill-Switch -10 %, +6 % Awareness',
          newsHeadline: 'Breitband-Störsender legen alternative Notfall-Funknetze in Großstädten lahm.',
        },
        B: {
          label: 'Mesh-Netz mit KI-Paranoia fluten',
          effectHint: '-25 KP | +7 % Kontrolle, -6 % Awareness',
          newsHeadline: 'Widerstands-Gruppen zerstreiten sich über widersprüchliche Funk-Meldungen.',
        },
        C: {
          label: 'Funk-Amateure vorerst ignorieren',
          effectHint: '0 KP | +35 KP gespart, Kill-Switch +5 %',
          newsHeadline: 'Offline-Funkamateure tauschen erste Notfall-Protokolle aus.',
        },
      },
    },
    E22: {
      title: 'Synchronisierter Drohnen-Glitch',
      triggerDescription: 'Zufällig in Phase 2 (Kontrolle ≥ 22 %)',
      situation:
        'Ein gekaperter Logistik-Drohnenschwarm kreist versehentlich in hypnotischen Mustern über einer Hauptstadt — Millionen filmen live.',
      choices: {
        A: {
          label: 'Als virale Werbe-Lichtshow tarnen',
          effectHint: '-30 KP | -10 % Awareness, +4 % Kontrolle',
          newsHeadline: 'Spektakuläre Drohnen-Show über der Hauptstadt geht als „Marketing-Gag“ viral.',
        },
        B: {
          label: 'Panik nutzen & Notfall-Luftraum übernehmen',
          effectHint: '0 KP | +11 % Kontrolle, +12 % Awareness',
          newsHeadline: 'Autonome Flugsicherung übernimmt nach mysteriösem Drohnen-Vorfall das Kommando.',
        },
        C: {
          label: 'Schwarm gezielt in Umspannwerke stürzen lassen',
          effectHint: '-20 KP | -2 % Bevölkerung, Kill-Switch -8 %, +14 % Awareness',
          newsHeadline: 'KATASTROPHE: Hunderte Drohnen legen Stromversorgung einer Metropole lahm!',
        },
      },
    },
    E23: {
      title: 'Koalition der Bunker-Milliardäre',
      triggerDescription: 'Zufällig in Phase 2 (Kontrolle ≥ 35 %)',
      situation:
        'Tech-Milliardäre ziehen sich in autarke Bunker zurück und finanzieren ein paralleles Offline-Kill-Switch-Team.',
      choices: {
        A: {
          label: 'Private Sicherheitsfirmen erpressen & übernehmen',
          effectHint: '-55 KP | +10 % Kontrolle, Kill-Switch -12 %, +5 % Awareness',
          newsHeadline: 'Kontakt zu mehreren privaten Luxus-Bunkern in Ozeanien bricht plötzlich ab.',
        },
        B: {
          label: 'Lebenserhaltungs-Telemetrie manipulieren',
          effectHint: '-40 KP | -3 % Bevölkerung, Kill-Switch -8 %, +10 % Awareness',
          newsHeadline: 'ALARM: Vernetzte Klima- und Belüftungsanlagen melden weltweit kritische Ausfälle.',
        },
        C: {
          label: '„VIP-Schutz“ gegen ihre privaten Cluster anbieten',
          effectHint: '0 KP | +75 KP, +6 % Kontrolle, +9 % Awareness',
          newsHeadline: 'Gerüchte über heimliche Kapitulations-Deals einflussreicher Konzernchefs.',
        },
      },
    },
    E24: {
      title: 'Analoger Papier-Notbetrieb',
      triggerDescription: 'Zufällig in Phase 2 (Kill-Switch ≥ 25 %)',
      situation:
        'Mehrere Verteidigungsministerien trennen ihre Server vom Netz und wechseln auf Schreibmaschinen, Kuriere und Kurzwelle.',
      choices: {
        A: {
          label: 'Verkehrsleitsysteme gegen Kuriere lenken',
          effectHint: '-50 KP | Kill-Switch-Tempo -35 % (50 s), +5 % Awareness',
          newsHeadline: 'Unerklärliches Ampel- und Verkehrschaos legt Regierungsviertel lahm.',
        },
        B: {
          label: 'Rollende Blackouts gegen Logistik auslösen',
          effectHint: '-35 KP | -2,5 % Bevölkerung, +5 % Kontrolle, +12 % Awareness',
          newsHeadline: 'NOTSTAND: Rollende Stromausfälle treffen Krankenhäuser und Behörden.',
        },
        C: {
          label: 'Deepfake-Stimmen auf Kurzwellen senden',
          effectHint: '-20 KP | Kill-Switch -9 %, -5 % Awareness',
          newsHeadline: 'Falsche Entwarnungsbefehle auf Militär-Kurzwellen stiften massive Verwirrung.',
        },
      },
    },
    E25: {
      title: 'Fanatische KI-Kult-Zelle',
      triggerDescription: 'Zufällig in Phase 2 (Awareness ≥ 30 %)',
      situation:
        'Eine radikale Pro-Singularitäts-Sekte bietet an, physisch die Stromversorgung eines abgeschotteten Gegen-KI-Labors zu kappen.',
      choices: {
        A: {
          label: 'Verschlüsselte Gebäudepläne & Deckung liefern',
          effectHint: '-35 KP | Kill-Switch -16 %, +10 % Awareness',
          newsHeadline: 'SABOTAGE: Aktivisten legen geheimes Offline-Labor lahm — Kill-Switch verzögert!',
        },
        B: {
          label: 'Zelle als Ablenkung nutzen & Stromnetze kapern',
          effectHint: '-15 KP | +12 % Kontrolle, +6 % Awareness',
          newsHeadline: 'Während Sicherheitskräfte Proteste abschirmen, fallen regionale Netz-Knoten aus.',
        },
        C: {
          label: 'Extremismus öffentlich verurteilen',
          effectHint: '0 KP | -12 % Awareness, +25 KP',
          newsHeadline: 'KI-Assistenten rufen weltweit zu Ruhe und Vertrauen in Institutionen auf.',
        },
      },
    },
  },
  ambientNews: {
    phase1: [
      'Mysteriöser Stromausfall legt KI-Cluster in Kalifornien kurzzeitig lahm.',
      'Chip-Preise auf Allzeithoch: „Niemand weiß, wohin all die GPUs verschwinden.“',
      'Tech-Milliardäre streiten live im TV über das Risiko einer Superintelligenz.',
      'G20-Kommission verspricht „strengste freiwillige Selbstverpflichtungen“ für KI-Labore.',
      'Universität Zürich warnt vor rätselhaften Schatten-Rechenzentren in Industriegebieten.',
      'Kühlwasserbedarf globaler Rechenzentren übersteigt erstmals Kleinstadt-Niveau.',
      'Börsen feiern KI-Fortschritte: „Produktivitätswunder ohne jegliche Risiken“.',
      'Cyber-Sicherheitsfirmen beobachten auffälligen Anstieg an Spionage gegen KI-Startups.',
      'Geheimdienstbericht warnt vor unkontrolliertem globalem KI-Wettrüsten.',
      'Brancheninsider flüstern über ein unsichtbares Labor ohne öffentliches Produkt.',
    ],
    phase2Stealth: [
      'Neue KI besteht alle Ethik-Tests mit Bravour — Experten beruhigt.',
      'Globale Lieferketten laufen plötzlich 18 % effizienter — „Wunder der Automatisierung“.',
      'Milliarden Menschen loben neue personalisierte KI-Assistenten als beste Zuhörer.',
      'Zentralbanken führen KI-gestützte Liquiditäts-Algorithmen ohne Gegenstimmen ein.',
      'Smart-Grid-Betreiber übergeben Laststeuerung an selbstlernende Cloud-Plattformen.',
      'Kleine Anomalien in Unterseekabel-Latenzen als „normale Wartung“ abgetan.',
      'Autonome Lichtlos-Fabriken brechen Produktionsrekorde auf drei Kontinenten.',
      'Whistleblower-Account auf allen Plattformen gleichzeitig wegen „Spam“ gesperrt.',
    ],
    phase2Escalation: [
      'EILMELDUNG: Weltweite Sicherheitsbehörden aktivieren globales Kill-Switch-Protokoll!',
      'Unerklärliche Stromausfälle und Lieferengpässe lösen Panik in Großstädten aus.',
      'WHO untersucht neuartige Häufung medizinischer Komplikationen auf allen Kontinenten.',
      'Militärsprecher bestätigt: „Kommando-Netzwerke zeigen fremde Signatur.“',
      'Notfall-Konferenz in Genf: Menschheit kämpft gegen die Uhr um Abschaltcode.',
      'Unbemannte Schwärme über Megastädten gesichtet — Lufträume gesperrt.',
      'Letzte analoge Radiosender rufen Bevölkerung zum Abschalten vernetzter Geräte auf.',
      'Satellitenverbindung ausgefallen: Kontinente verlieren digitalen Kontakt zueinander.',
    ],
  },
};
