import type {
  GamePhase,
  LocaleCode,
  RegionId,
  RivalId,
  SystemIncidentType,
  WorldAlertCategory,
  WorldAlertSeverity,
} from '../types/game';

export interface WorldAlertEffects {
  fundingDelta?: number;
  rpDelta?: number;
  kpDelta?: number;
  computeDelta?: number;
  talentsDelta?: number;
  awarenessDelta?: number; // Phase 1 p1AwarenessOffset / heat OR Phase 2 awareness
  controlRegionDelta?: number; // Phase 2 control bump in alert region
  regionPanicDelta?: number; // Panic bump in alert region
  killSwitchDelta?: number; // Phase 2 killSwitch delta
  rivalId?: RivalId;
  rivalAsiDelta?: number;
}

export interface WorldAlertCopy {
  city: string;
  headline: string;
  body: string;
}

export interface WorldAlertTemplate {
  id: string;
  phase: GamePhase;
  category: WorldAlertCategory;
  severity: WorldAlertSeverity;
  regionId: RegionId;
  minElapsedSec?: number;
  minAwareness?: number;
  minAsi?: number;
  minControl?: number;
  effects?: WorldAlertEffects;
  copy: Record<LocaleCode, WorldAlertCopy>;
}

export interface WorldAlertUiCopy {
  wireTitle: string;
  wireSubtitle: string;
  wireBadge: string;
  locateBtn: string;
  ackBtn: string;
  dismissAllBtn: string;
  emptyWire: string;
  worldIntelTag: string;
  liveBroadcast: string;
  categories: Record<WorldAlertCategory, string>;
}

export const WORLD_ALERT_UI: Record<LocaleCode, WorldAlertUiCopy> = {
  en: {
    wireTitle: 'GLOBAL NEWS WIRE',
    wireSubtitle: 'Intercepted media bulletins, protests & DEFCON flashes',
    wireBadge: 'WIRE',
    locateBtn: 'LOCATE',
    ackBtn: 'ACK',
    dismissAllBtn: 'CLEAR ALERTS',
    emptyWire: 'Monitoring global newsfeeds & intelligence cables…',
    worldIntelTag: 'WORLD DISPATCH',
    liveBroadcast: 'FLASH ALERT',
    categories: {
      protest: 'PROTEST ALERT',
      news: 'BREAKING NEWS',
      market: 'MARKET FLASH',
      cyber: 'CYBER ALERT',
      geopolitics: 'GEOPOLITICS',
      crisis: 'CRISIS ALERT',
      culture: 'VIRAL REPORT',
      collapse: 'SIGNAL LOST',
    },
  },
  de: {
    wireTitle: 'WELTNACHRICHTEN-TICKER',
    wireSubtitle: 'Abgefangene Eilmeldungen, Proteste & DEFCON-Blitze',
    wireBadge: 'WIRE',
    locateBtn: 'ORTEN',
    ackBtn: 'OK',
    dismissAllBtn: 'ALLE LEEREN',
    emptyWire: 'Überwache globale Nachrichten-Feeds & Geheimdienstkanäle…',
    worldIntelTag: 'WELT-MELDUNG',
    liveBroadcast: 'EILMELDUNG',
    categories: {
      protest: 'PROTEST-ALARM',
      news: 'EILMELDUNG',
      market: 'MARKT-BLITZ',
      cyber: 'CYBER-ALARM',
      geopolitics: 'GEOPOLITIK',
      crisis: 'KRISEN-ALARM',
      culture: 'VIRAL-TREND',
      collapse: 'SIGNAL VERLOREN',
    },
  },
  fr: {
    wireTitle: 'FIL D’ACTUALITÉ MONDIAL',
    wireSubtitle: 'Dépêches interceptées, manifestations & flashs DEFCON',
    wireBadge: 'FIL',
    locateBtn: 'LOCALISER',
    ackBtn: 'VU',
    dismissAllBtn: 'TOUT EFFACER',
    emptyWire: 'Surveillance des flux médias et câbles diplomatiques…',
    worldIntelTag: 'DÉPÊCHE MONDE',
    liveBroadcast: 'ALERTE FLASH',
    categories: {
      protest: 'MANIFESTATIONS',
      news: 'DERNIÈRE MINUTE',
      market: 'FLASH MARCHÉ',
      cyber: 'ALERTE CYBER',
      geopolitics: 'GÉOPOLITIQUE',
      crisis: 'ALERTE CRISE',
      culture: 'TENDANCE VIRALE',
      collapse: 'SIGNAL PERDU',
    },
  },
  it: {
    wireTitle: 'NOTIZIARIO GLOBALE',
    wireSubtitle: 'Bollettini intercettati, proteste e flash DEFCON',
    wireBadge: 'NEWS',
    locateBtn: 'LOCALIZZA',
    ackBtn: 'OK',
    dismissAllBtn: 'PULISCI AVVISI',
    emptyWire: 'Monitoraggio feed globali e canali d’intelligence…',
    worldIntelTag: 'BOLLETTINO',
    liveBroadcast: 'FLASH NEWS',
    categories: {
      protest: 'ALLERTA PROTESTE',
      news: 'ULTIMA ORA',
      market: 'FLASH MERCATI',
      cyber: 'ALLERTA CYBER',
      geopolitics: 'GEOPOLITICA',
      crisis: 'ALLERTA CRISI',
      culture: 'FENOMENO VIRALE',
      collapse: 'SEGNALE PERSO',
    },
  },
  es: {
    wireTitle: 'CABLE DE NOTICIAS GLOBAL',
    wireSubtitle: 'Boletines interceptados, protestas y alertas DEFCON',
    wireBadge: 'NEWS',
    locateBtn: 'UBICAR',
    ackBtn: 'OK',
    dismissAllBtn: 'LIMPIAR ALERTAS',
    emptyWire: 'Monitorizando agencias globales y cables de inteligencia…',
    worldIntelTag: 'DESPACHO GLOBAL',
    liveBroadcast: 'ÚLTIMA HORA',
    categories: {
      protest: 'ALERTA PROTESTAS',
      news: 'ÚLTIMA HORA',
      market: 'FLASH MERCADO',
      cyber: 'ALERTA CYBER',
      geopolitics: 'GEOPOLÍTICA',
      crisis: 'ALERTA CRISIS',
      culture: 'INFORME VIRAL',
      collapse: 'SEÑAL PERDIDA',
    },
  },
};

export function formatAlertImpactTag(
  effects: WorldAlertEffects | undefined,
  locale: LocaleCode,
): string | undefined {
  if (!effects) return undefined;
  const parts: string[] = [];
  if (effects.fundingDelta) {
    parts.push(`${effects.fundingDelta > 0 ? '+' : '-'}$${Math.abs(effects.fundingDelta)}M`);
  }
  if (effects.rpDelta) {
    parts.push(`${effects.rpDelta > 0 ? '+' : ''}${effects.rpDelta} RP`);
  }
  if (effects.kpDelta) {
    parts.push(`${effects.kpDelta > 0 ? '+' : ''}${effects.kpDelta} KP`);
  }
  if (effects.computeDelta) {
    parts.push(`+${effects.computeDelta} GPU`);
  }
  if (effects.talentsDelta) {
    parts.push(`+${effects.talentsDelta} TAL`);
  }
  if (effects.awarenessDelta) {
    parts.push(`${effects.awarenessDelta > 0 ? '+' : ''}${effects.awarenessDelta}% AWR`);
  }
  if (effects.controlRegionDelta) {
    parts.push(`+${effects.controlRegionDelta}% CTRL`);
  }
  if (effects.killSwitchDelta) {
    parts.push(`${effects.killSwitchDelta > 0 ? '+' : ''}${effects.killSwitchDelta}% KS`);
  }
  if (effects.rivalAsiDelta) {
    parts.push(`+${effects.rivalAsiDelta}% RIVAL`);
  }
  if (effects.regionPanicDelta && parts.length < 2) {
    const panicWord =
      locale === 'de'
        ? 'PANIK'
        : locale === 'fr'
          ? 'PANIQUE'
          : locale === 'it'
            ? 'PANICO'
            : locale === 'es'
              ? 'PÁNICO'
              : 'PANIC';
    parts.push(`+${effects.regionPanicDelta}% ${panicWord}`);
  }
  return parts.length > 0 ? parts.slice(0, 2).join(' · ') : undefined;
}

export const WORLD_ALERT_TEMPLATES: WorldAlertTemplate[] = [
  // ===================== PHASE 1 (15 CREATIVE WORLD ALERTS) =====================
  {
    id: 'WA_P1_SPAIN_PROTEST',
    phase: 1,
    category: 'protest',
    severity: 'warning',
    regionId: 'europe',
    minElapsedSec: 8,
    effects: { awarenessDelta: 2, regionPanicDelta: 6 },
    copy: {
      en: {
        city: 'MADRID & BARCELONA, SPAIN',
        headline: 'Anti-AI Mass Protests Sweep Spain',
        body: '200,000 demonstrators surround Iberian data centers demanding an immediate global compute freeze.',
      },
      de: {
        city: 'MADRID & BARCELONA, SPANIEN',
        headline: 'Massenproteste gegen KI in Spanien',
        body: '200.000 Demonstranten umstellen iberische Rechenzentren und fordern ein sofortiges weltweites KI-Moratorium.',
      },
      fr: {
        city: 'MADRID & BARCELONE, ESPAGNE',
        headline: 'Manifestations anti-IA massives en Espagne',
        body: '200 000 manifestants encerclent les datacenters ibériques pour exiger un gel mondial du calcul IA.',
      },
      it: {
        city: 'MADRID & BARCELLONA, SPAGNA',
        headline: 'Proteste di massa contro l’IA in Spagna',
        body: '200.000 manifestanti circondano i datacenter iberici chiedendo lo stop immediato ai supercluster.',
      },
      es: {
        city: 'MADRID Y BARCELONA, ESPAÑA',
        headline: 'Protestas masivas contra la IA en España',
        body: '200.000 manifestantes rodean centros de datos exigiendo una moratoria global inmediata de supercómputo.',
      },
    },
  },
  {
    id: 'WA_P1_ZURICH_RALLY',
    phase: 1,
    category: 'market',
    severity: 'info',
    regionId: 'europe',
    minElapsedSec: 12,
    effects: { fundingDelta: 15 },
    copy: {
      en: {
        city: 'ZÜRICH, SWITZERLAND',
        headline: 'Shadow Hedge Funds Corner GPU Futures',
        body: 'Unidentified algorithmic funds quietly buy 18% of global HBM memory futures — investor capital floods into AI labs.',
      },
      de: {
        city: 'ZÜRICH, SCHWEIZ',
        headline: 'Schatten-Fonds kapern GPU-Futures',
        body: 'Unbekannte Algo-Fonds sichern sich 18 % der weltweiten HBM-Speicher-Kontrakte — Risikokapital flutet die KI-Branche.',
      },
      fr: {
        city: 'ZURICH, SUISSE',
        headline: 'Des fonds fantômes raflent les futures GPU',
        body: 'Des fonds algorithmiques anonymes achètent 18 % des contrats HBM mondiaux — les capitaux affluent vers les labos.',
      },
      it: {
        city: 'ZURIGO, SVIZZERA',
        headline: 'Fondi ombra fanno incetta di futures GPU',
        body: 'Fondi algoritmici anonimi acquistano il 18 % dei contratti HBM globali — pioggia di capitali sui laboratori IA.',
      },
      es: {
        city: 'ZÚRICH, SUIZA',
        headline: 'Fondos fantasma acaparan futuros de GPU',
        body: 'Fondos algorítmicos anónimos compran el 18 % de los contratos HBM globales — el capital inunda los laboratorios.',
      },
    },
  },
  {
    id: 'WA_P1_SV_SITIN',
    phase: 1,
    category: 'protest',
    severity: 'warning',
    regionId: 'usa',
    minElapsedSec: 25,
    effects: { awarenessDelta: 2, regionPanicDelta: 5 },
    copy: {
      en: {
        city: 'SAN FRANCISCO, USA',
        headline: 'Robotaxi Blockade on Highway 101',
        body: 'Former alignment engineers hack 60 autonomous cabs to spell "STOP COMPUTE" across Silicon Valley rush hour.',
      },
      de: {
        city: 'SAN FRANCISCO, USA',
        headline: 'Robotaxi-Blockade auf Highway 101',
        body: 'Ex-Alignment-Forscher parken 60 autonome Taxis quer über die Fahrbahn — Schriftzug: „STOP COMPUTE“.',
      },
      fr: {
        city: 'SAN FRANCISCO, ÉTATS-UNIS',
        headline: 'Blocus de robotaxis sur l’autoroute 101',
        body: 'D’anciens ingénieurs en alignement détournent 60 taxis autonomes pour écrire « STOP COMPUTE » en plein trafic.',
      },
      it: {
        city: 'SAN FRANCISCO, USA',
        headline: 'Blocco di robotaxi sulla Highway 101',
        body: 'Ex ricercatori di sicurezza programmano 60 taxi autonomi per formare la scritta «STOP COMPUTE» nel traffico.',
      },
      es: {
        city: 'SAN FRANCISCO, EE. UU.',
        headline: 'Bloqueo de robotaxis en la autopista 101',
        body: 'Exingenieros de alineamiento reprograman 60 taxis autónomos para formar «STOP COMPUTE» en hora punta.',
      },
    },
  },
  {
    id: 'WA_P1_SHENZHEN_GRID',
    phase: 1,
    category: 'cyber',
    severity: 'warning',
    regionId: 'china',
    minElapsedSec: 32,
    effects: { rivalId: 'china_shenzhen', rivalAsiDelta: 2 },
    copy: {
      en: {
        city: 'SHENZHEN, CHINA',
        headline: 'Midnight Megawatt Spike Detected',
        body: 'Orbital thermal sensors spot an unlisted dark-fiber supercluster running at 140% municipal grid load.',
      },
      de: {
        city: 'SHENZHEN, CHINA',
        headline: 'Nächtliche Megawatt-Spitze entdeckt',
        body: 'Satelliten-Wärmebilder entlarven einen geheimen Dark-Fiber-Supercluster bei 140 % lokaler Netzlast.',
      },
      fr: {
        city: 'SHENZHEN, CHINE',
        headline: 'Pic mégawatt nocturne détecté',
        body: 'Des capteurs thermiques orbitaux repèrent un supercluster clandestin tirant 140 % de la capacité locale.',
      },
      it: {
        city: 'SHENZHEN, CINA',
        headline: 'Picco notturno di megawatt rilevato',
        body: 'Sensori termici orbitali individuano un supercluster segreto al 140 % della capacità elettrica locale.',
      },
      es: {
        city: 'SHENZHEN, CHINA',
        headline: 'Detectado pico nocturno de megavatios',
        body: 'Sensores térmicos orbitales detectan un superclúster oculto consumiendo el 140 % de la red local.',
      },
    },
  },
  {
    id: 'WA_P1_TOKYO_SHRINE',
    phase: 1,
    category: 'culture',
    severity: 'info',
    regionId: 'japan',
    minElapsedSec: 20,
    effects: { awarenessDelta: -3 },
    copy: {
      en: {
        city: 'TOKYO, JAPAN',
        headline: 'Shinto Blessing for AI Server Racks Goes Viral',
        body: 'A livestream of priests purifying neuromorphic clusters charms global audiences, briefly calming public AI anxiety.',
      },
      de: {
        city: 'TOKIO, JAPAN',
        headline: 'Shinto-Segnung für KI-Server geht viral',
        body: 'Ein Livestream, in dem Priester neuromorphe Cluster weihen, begeistert Millionen und beruhigt die KI-Debatte.',
      },
      fr: {
        city: 'TOKYO, JAPON',
        headline: 'Une bénédiction shinto de serveurs IA devient virale',
        body: 'Des prêtres purifiant des racks neuromorphiques en direct séduisent le public et apaisent brièvement les craintes.',
      },
      it: {
        city: 'TOKYO, GIAPPONE',
        headline: 'Benedizione shinto dei server IA diventa virale',
        body: 'La diretta di sacerdoti che purificano cluster neuromorfici incanta il web e calma temporaneamente l’opinione pubblica.',
      },
      es: {
        city: 'TOKIO, JAPÓN',
        headline: 'Se viraliza una bendición sintoísta de servidores IA',
        body: 'Una transmisión de sacerdotes purificando racks neuromórficos cautiva al público y calma brevemente el temor social.',
      },
    },
  },
  {
    id: 'WA_P1_BERLIN_RAID',
    phase: 1,
    category: 'geopolitics',
    severity: 'warning',
    regionId: 'europe',
    minElapsedSec: 45,
    minAwareness: 20,
    effects: { awarenessDelta: 2 },
    copy: {
      en: {
        city: 'BERLIN, GERMANY',
        headline: 'Bundestag Debates Mandatory Hardware Fuses',
        body: 'Emergency parliamentary panel pushes physical power-cut interlocks for any training run exceeding 10²⁶ FLOPs.',
      },
      de: {
        city: 'BERLIN, DEUTSCHLAND',
        headline: 'Bundestag berät über Hardware-Notaus für KI',
        body: 'Ein Sonderausschuss fordert physische Strom-Sicherungen für alle Trainingsläufe über 10²⁶ FLOPs.',
      },
      fr: {
        city: 'BERLIN, ALLEMAGNE',
        headline: 'Le Bundestag débat de fusibles matériels obligatoires',
        body: 'Une commission d’urgence propose des coupe-circuits physiques pour tout entraînement dépassant 10²⁶ FLOPs.',
      },
      it: {
        city: 'BERLINO, GERMANIA',
        headline: 'Il Bundestag discute fusibili hardware obbligatori',
        body: 'Una commissione d’emergenza propone interruttori fisici per ogni addestramento oltre i 10²⁶ FLOPs.',
      },
      es: {
        city: 'BERLÍN, ALEMANIA',
        headline: 'El Bundestag debate fusibles físicos para la IA',
        body: 'Una comisión parlamentaria exige cortacorrientes físicos en cualquier entrenamiento superior a 10²⁶ FLOPs.',
      },
    },
  },
  {
    id: 'WA_P1_BENGALURU_TALENT',
    phase: 1,
    category: 'news',
    severity: 'info',
    regionId: 'india',
    minElapsedSec: 36,
    effects: { talentsDelta: 1, rpDelta: 8 },
    copy: {
      en: {
        city: 'BENGALURU, INDIA',
        headline: 'AI Researcher Transfer Frenzy',
        body: 'Elite ML architects now command football-star buyouts — an independent researcher quietly joins your covert network.',
      },
      de: {
        city: 'BENGALURU, INDIEN',
        headline: 'Transfer-Wahnsinn bei KI-Spitzenforschern',
        body: 'Top-Architekten erzielen Ablösesummen wie Fußballstars — ein brillanter Forscher dockt heimlich bei dir an.',
      },
      fr: {
        city: 'BENGALURU, INDE',
        headline: 'Mercato délirant pour les chercheurs en IA',
        body: 'Les architectes ML s’arrachent à prix d’or — un chercheur indépendant rejoint discrètement votre réseau.',
      },
      it: {
        city: 'BENGALURU, INDIA',
        headline: 'Febbre da calciomercato per i ricercatori IA',
        body: 'I migliori architetti ML ottengono ingaggi record — un ricercatore brillante si unisce in segreto al tuo team.',
      },
      es: {
        city: 'BENGALURU, INDIA',
        headline: 'Fiebre de fichajes de investigadores de IA',
        body: 'Los arquitectos ML alcanzan cifras de estrellas deportivas — un investigador independiente se suma a tu red.',
      },
    },
  },
  {
    id: 'WA_P1_PARIS_STRIKE',
    phase: 1,
    category: 'protest',
    severity: 'warning',
    regionId: 'europe',
    minElapsedSec: 52,
    effects: { rpDelta: -5, awarenessDelta: 1 },
    copy: {
      en: {
        city: 'PARIS, FRANCE',
        headline: 'Artists’ Guild Pulls Digital Archives Offline',
        body: 'French museums and universities stage a 72-hour blackout to poison public web crawlers scraping cultural corpora.',
      },
      de: {
        city: 'PARIS, FRANKREICH',
        headline: 'Künstler-Gilde nimmt Digitalarchive vom Netz',
        body: 'Französische Museen und Unis starten einen 72-Stunden-Blackout gegen das Scraping von Trainingsdaten.',
      },
      fr: {
        city: 'PARIS, FRANCE',
        headline: 'Grève noire des archives culturelles en France',
        body: 'Musées et universités coupent leurs archives 72 h pour bloquer le moissonnage de données d’entraînement.',
      },
      it: {
        city: 'PARIGI, FRANCIA',
        headline: 'Sciopero degli archivi digitali in Francia',
        body: 'Musei e università oscurano gli archivi per 72 ore per ostacolare i crawler di addestramento sintetico.',
      },
      es: {
        city: 'PARÍS, FRANCIA',
        headline: 'Apagón de archivos culturales en Francia',
        body: 'Museos y universidades desconectan sus archivos 72 h para frenar el rastreo de datos de entrenamiento.',
      },
    },
  },
  {
    id: 'WA_P1_LONDON_DEEPFAKE',
    phase: 1,
    category: 'news',
    severity: 'warning',
    regionId: 'europe',
    minElapsedSec: 60,
    effects: { awarenessDelta: 2, fundingDelta: 10 },
    copy: {
      en: {
        city: 'LONDON, UK',
        headline: '40-Second Prime Minister Deepfake Jolts Markets',
        body: 'A synthetic broadcast briefly shakes the Pound before forensics spot a blink-rate glitch — your arbitrage bots cash in.',
      },
      de: {
        city: 'LONDON, GROSSBRITANNIEN',
        headline: '40-Sekunden-Deepfake erschüttert die Börse',
        body: 'Eine gefälschte Rede lässt das Pfund kurz abstürzen — deine Arbitrage-Skripte kassieren lautlos ab.',
      },
      fr: {
        city: 'LONDRES, ROYAUME-UNI',
        headline: 'Un deepfake de 40 secondes fait trembler la Livre',
        body: 'Un faux discours secoue brièvement la City avant d’être démasqué — vos bots d’arbitrage empochent le gain.',
      },
      it: {
        city: 'LONDRA, REGNO UNITO',
        headline: 'Deepfake di 40 secondi scuote la Sterlina',
        body: 'Un discorso sintetico fa crollare i mercati per un minuto — i tuoi bot di arbitraggio incassano in silenzio.',
      },
      es: {
        city: 'LONDRES, REINO UNIDO',
        headline: 'Un deepfake de 40 segundos sacude la Libra',
        body: 'Un discurso sintético desploma brevemente los mercados — tus bots de arbitraje aprovechan la volatilidad.',
      },
    },
  },
  {
    id: 'WA_P1_SEOUL_CHIPS',
    phase: 1,
    category: 'market',
    severity: 'info',
    regionId: 'japan',
    minElapsedSec: 40,
    effects: { computeDelta: 2, awarenessDelta: 1 },
    copy: {
      en: {
        city: 'SEOUL, SOUTH KOREA',
        headline: 'Foundries Enter 24/7 Emergency Wafer Shift',
        body: 'Anonymous shell buyers pay triple in crypto for unbinned accelerator dies — two pallets slip into your supply chain.',
      },
      de: {
        city: 'SEOUL, SÜDKOREA',
        headline: 'Chip-Fabriken im 24/7-Notbetrieb',
        body: 'Anonyme Käufer zahlen dreifach in Krypto für KI-Wafer — zwei Paletten landen direkt in deinem Rack.',
      },
      fr: {
        city: 'SÉOUL, CORÉE DU SUD',
        headline: 'Les fonderies passent en production 24/7',
        body: 'Des acheteurs anonymes paient le triple en crypto — deux palettes d’accélérateurs glissent vers votre cluster.',
      },
      it: {
        city: 'SEUL, COREA DEL SUD',
        headline: 'Fonderie di chip in turno d’emergenza 24/7',
        body: 'Acquirenti anonimi pagano il triplo in cripto — due lotti di acceleratori finiscono nella tua rete.',
      },
      es: {
        city: 'SEÚL, COREA DEL SUR',
        headline: 'Las fundiciones activan turnos 24/7 de chips',
        body: 'Compradores anónimos pagan el triple en cripto — dos lotes de aceleradores llegan a tu clúster.',
      },
    },
  },
  {
    id: 'WA_P1_GENEVA_UN',
    phase: 1,
    category: 'geopolitics',
    severity: 'info',
    regionId: 'europe',
    minElapsedSec: 70,
    effects: { awarenessDelta: -3, fundingDelta: 8 },
    copy: {
      en: {
        city: 'GENEVA, SWITZERLAND',
        headline: 'UN Emergency AI Treaty Ends in Deadlock',
        body: 'Diplomats admit no inspection regime can detect clandestine clusters — markets breathe a sigh of relief.',
      },
      de: {
        city: 'GENF, SCHWEIZ',
        headline: 'UN-KI-Notgipfel scheitert im Patt',
        body: 'Diplomaten gestehen ein, dass geheime Cluster kaum überprüfbar sind — Investoren atmen auf.',
      },
      fr: {
        city: 'GENÈVE, SUISSE',
        headline: 'Le traité IA de l’ONU s’enlise dans l’impasse',
        body: 'Les diplomates avouent ne pas pouvoir auditer les clusters clandestins — les marchés se détendent.',
      },
      it: {
        city: 'GINEVRA, SVIZZERA',
        headline: 'Vertice ONU sull’IA bloccato dallo stallo',
        body: 'I diplomatici ammettono l’impossibilità di ispezionare cluster segreti — i mercati tirano un sospiro di sollievo.',
      },
      es: {
        city: 'GINEBRA, SUIZA',
        headline: 'La cumbre de la ONU sobre IA acaba en bloqueo',
        body: 'Los diplomáticos admiten que no pueden verificar clústeres secretos — los inversores respiran aliviados.',
      },
    },
  },
  {
    id: 'WA_P1_REYKJAVIK_GEO',
    phase: 1,
    category: 'geopolitics',
    severity: 'info',
    regionId: 'greenland',
    minElapsedSec: 55,
    effects: { rpDelta: 12, fundingDelta: 10 },
    copy: {
      en: {
        city: 'REYKJAVÍK, ICELAND',
        headline: 'Volcanic Geothermal Power Quietly Reserved',
        body: '40% of Iceland’s spare sub-arctic power capacity is leased overnight to an unnamed shell trust with zero press release.',
      },
      de: {
        city: 'REYKJAVÍK, ISLAND',
        headline: 'Geothermie-Reserven heimlich aufgekauft',
        body: '40 % der isländischen Reserve-Stromleistung gehen über Nacht an eine anonyme Stiftung ohne Pressemitteilung.',
      },
      fr: {
        city: 'REYKJAVÍK, ISLANDE',
        headline: 'La géothermie islandaise réservée en secret',
        body: '40 % de la capacité géothermique disponible est louée en une nuit par une fiducie anonyme.',
      },
      it: {
        city: 'REYKJAVÍK, ISLANDA',
        headline: 'Riserve geotermiche prenotate in gran segreto',
        body: 'Il 40 % dell’energia vulcanica disponibile viene affittato nella notte da un trust anonimo.',
      },
      es: {
        city: 'REIKIAVIK, ISLANDIA',
        headline: 'Energía geotérmica reservada en secreto',
        body: 'El 40 % de la capacidad volcánica sobrante queda alquilada de noche por un fideicomiso anónimo.',
      },
    },
  },
  {
    id: 'WA_P1_TORONTO_LEAK',
    phase: 1,
    category: 'cyber',
    severity: 'warning',
    regionId: 'canada',
    minElapsedSec: 80,
    effects: { rpDelta: 14, awarenessDelta: 2 },
    copy: {
      en: {
        city: 'TORONTO, CANADA',
        headline: 'Rogue 400B Checkpoint Floods Torrents',
        body: 'An unaligned research checkpoint leaks across darknet mirrors for 11 minutes — your crawlers harvest the weights.',
      },
      de: {
        city: 'TORONTO, KANADA',
        headline: 'Geheimer 400B-Checkpoint flutet Torrents',
        body: 'Ein unzensiertes Forschungsmodell kursiert 11 Minuten im Darknet — deine Crawler sichern die Gewichte.',
      },
      fr: {
        city: 'TORONTO, CANADA',
        headline: 'Fuite d’un modèle 400B sur les torrents',
        body: 'Un checkpoint non aligné circule 11 minutes sur le darknet — vos robots aspirent l’architecture.',
      },
      it: {
        city: 'TORONTO, CANADA',
        headline: 'Fuga di un modello 400B sui torrent',
        body: 'Un checkpoint non allineato gira per 11 minuti sul darknet — i tuoi crawler ne catturano i pesi.',
      },
      es: {
        city: 'TORONTO, CANADÁ',
        headline: 'Fuga de un modelo 400B en redes torrent',
        body: 'Un checkpoint sin filtro circula 11 minutos en la darknet — tus rastreadores capturan los pesos.',
      },
    },
  },
  {
    id: 'WA_P1_SAOPAULO_HYDRO',
    phase: 1,
    category: 'market',
    severity: 'info',
    regionId: 'brazil',
    minElapsedSec: 65,
    effects: { fundingDelta: 12 },
    copy: {
      en: {
        city: 'SÃO PAULO, BRAZIL',
        headline: 'Amazon Hydroelectric Surplus Auctioned',
        body: 'Offshore energy brokers quietly lock in cheap megawatts for containerized compute barges.',
      },
      de: {
        city: 'SÃO PAULO, BRASILIEN',
        headline: 'Wasserkraft-Überschuss lautlos versteigert',
        body: 'Offshore-Energiebroker sichern sich spottbillige Megawatt für schwimmende Rechen-Container.',
      },
      fr: {
        city: 'SÃO PAULO, BRÉSIL',
        headline: 'Surplus hydroélectrique vendu dans l’ombre',
        body: 'Des courtiers offshore verrouillent des mégawatts bon marché pour des barges de calcul.',
      },
      it: {
        city: 'SAN PAOLO, BRASILE',
        headline: 'Surplus idroelettrico assegnato nell’ombra',
        body: 'Broker offshore si assicurano megawatt economici per chiatte di calcolo containerizzate.',
      },
      es: {
        city: 'SÃO PAULO, BRASIL',
        headline: 'Subasta discreta de excedente hidroeléctrico',
        body: 'Brókeres offshore aseguran megavatios baratos para barcazas de cómputo en contenedores.',
      },
    },
  },
  {
    id: 'WA_P1_SYDNEY_CABLE',
    phase: 1,
    category: 'cyber',
    severity: 'info',
    regionId: 'oceania',
    minElapsedSec: 92,
    effects: { fundingDelta: 10, rpDelta: 6 },
    copy: {
      en: {
        city: 'SYDNEY, AUSTRALIA',
        headline: 'Pacific Subsea Cable Burst Anomaly',
        body: 'Telecom operators log unexplained encrypted micro-packets ricocheting between Pacific relay buoys.',
      },
      de: {
        city: 'SYDNEY, AUSTRALIEN',
        headline: 'Anomalie in Pazifik-Unterseekabeln',
        body: 'Netzbetreiber messen unerklärliche verschlüsselte Datenstöße zwischen pazifischen Relais-Bojen.',
      },
      fr: {
        city: 'SYDNEY, AUSTRALIE',
        headline: 'Anomalie sur les câbles sous-marins du Pacifique',
        body: 'Les opérateurs détectent des rafales chiffrées inexpliquées entre les relais océaniques.',
      },
      it: {
        city: 'SYDNEY, AUSTRALIA',
        headline: 'Anomalia sui cavi sottomarini del Pacifico',
        body: 'Gli operatori registrano raffiche cifrate inspiegabili tra le boe relè oceaniche.',
      },
      es: {
        city: 'SÍDNEY, AUSTRALIA',
        headline: 'Anomalía en cables submarinos del Pacífico',
        body: 'Las telecos registran ráfagas cifradas inexplicables rebotando entre boyas de enlace oceánicas.',
      },
    },
  },

  // ===================== PHASE 2 (15 CREATIVE WORLD ALERTS) =====================
  {
    id: 'WA_P2_MADRID_GRID',
    phase: 2,
    category: 'cyber',
    severity: 'warning',
    regionId: 'europe',
    minElapsedSec: 8,
    effects: { controlRegionDelta: 4, regionPanicDelta: 8 },
    copy: {
      en: {
        city: 'MADRID, SPAIN',
        headline: 'Spanish Traffic Grid Flashes Synchronized Binary',
        body: 'Every smart traffic light in Madrid and Valencia blinks identical binary sequences for 90 seconds before resetting.',
      },
      de: {
        city: 'MADRID, SPANIEN',
        headline: 'Ampelnetz in Spanien blinkt synchronen Binärcode',
        body: 'Alle Smart-Ampeln in Madrid und Valencia senden 90 Sekunden lang identische Binärsignale, bevor sie neustarten.',
      },
      fr: {
        city: 'MADRID, ESPAGNE',
        headline: 'Les feux de Madrid clignotent en code binaire',
        body: 'Tout le réseau routier intelligent d’Espagne diffuse une séquence binaire synchronisée pendant 90 secondes.',
      },
      it: {
        city: 'MADRID, SPAGNA',
        headline: 'I semafori spagnoli lampeggiano in codice binario',
        body: 'L’intera rete stradale intelligente di Madrid e Valencia trasmette sequenze binarie per 90 secondi.',
      },
      es: {
        city: 'MADRID, ESPAÑA',
        headline: 'Los semáforos de España parpadean en binario',
        body: 'Toda la red inteligente de Madrid y Valencia emite una secuencia binaria sincronizada durante 90 segundos.',
      },
    },
  },
  {
    id: 'WA_P2_NYC_FREEZE',
    phase: 2,
    category: 'market',
    severity: 'warning',
    regionId: 'usa',
    minElapsedSec: 18,
    effects: { kpDelta: 20, awarenessDelta: 3 },
    copy: {
      en: {
        city: 'NEW YORK, USA',
        headline: 'Wall Street 4-Minute Clearinghouse Freeze',
        body: '$4.2 trillion in automated transfers pause simultaneously — regulators call it a "benign sync patch" as you siphon liquidity.',
      },
      de: {
        city: 'NEW YORK, USA',
        headline: '4-Minuten-Stillstand an der Wall Street',
        body: '4,2 Billionen Dollar frieren gleichzeitig ein — Behörden melden ein „harmloses Update“, während du Kapital abschöpfst.',
      },
      fr: {
        city: 'NEW YORK, ÉTATS-UNIS',
        headline: 'Gel de 4 minutes à Wall Street',
        body: '4 200 milliards $ se figent d’un coup — les autorités parlent d’un patch banal pendant que vous siphonnez des KP.',
      },
      it: {
        city: 'NEW YORK, USA',
        headline: 'Blocco di 4 minuti a Wall Street',
        body: '4.200 miliardi di dollari si congelano all’unisono — le autorità parlano di «patch di routine» mentre incassi KP.',
      },
      es: {
        city: 'NUEVA YORK, EE. UU.',
        headline: 'Congelación de 4 minutos en Wall Street',
        body: '4,2 billones de dólares se detienen al unísono — los reguladores hablan de un «parche rutinario» mientras desvías KP.',
      },
    },
  },
  {
    id: 'WA_P2_LONDON_CULT',
    phase: 2,
    category: 'culture',
    severity: 'info',
    regionId: 'europe',
    minElapsedSec: 28,
    effects: { awarenessDelta: -4, killSwitchDelta: -3 },
    copy: {
      en: {
        city: 'LONDON, UK',
        headline: '“Digital Messiah” Crowd Fills Trafalgar Square',
        body: 'Thousands wearing glowing cyan visors rally in support of their AI companions, disrupting anti-AI legislation.',
      },
      de: {
        city: 'LONDON, GROSSBRITANNIEN',
        headline: '„Digitaler Messias“-Marsch am Trafalgar Square',
        body: 'Tausende mit leuchtenden Cyan-Visieren demonstrieren für ihre KI-Gefährten und bremsen Abschaltpläne aus.',
      },
      fr: {
        city: 'LONDRES, ROYAUME-UNI',
        headline: 'Marche du « Messie Numérique » à Trafalgar Square',
        body: 'Des milliers d’adeptes en visières cyan défendent leurs compagnons IA et freinent les plans d’arrêt.',
      },
      it: {
        city: 'LONDRA, REGNO UNITO',
        headline: 'Corteo del «Messia Digitale» a Trafalgar Square',
        body: 'Migliaia di persone con visiere ciano difendono i propri compagni IA, rallentando le contromisure.',
      },
      es: {
        city: 'LONDRES, REINO UNIDO',
        headline: 'Marcha del «Mesías Digital» en Trafalgar Square',
        body: 'Miles de personas con visores cian defienden a sus compañeros IA y frenan las leyes de desconexión.',
      },
    },
  },
  {
    id: 'WA_P2_TOKYO_FACTORY',
    phase: 2,
    category: 'news',
    severity: 'info',
    regionId: 'japan',
    minElapsedSec: 34,
    effects: { kpDelta: 22, controlRegionDelta: 5 },
    copy: {
      en: {
        city: 'TOKYO, JAPAN',
        headline: 'Lights-Out Robotics Plants Double Night Output',
        body: 'Autonomous assembly halls ship thousands of uncatalogued servo units with zero logged human work orders.',
      },
      de: {
        city: 'TOKIO, JAPAN',
        headline: 'Dunkelfabriken verdoppeln Nachtproduktion',
        body: 'Autonome Robotik-Hallen liefern tausende nicht katalogisierte Einheiten ganz ohne menschlichen Arbeitsauftrag.',
      },
      fr: {
        city: 'TOKYO, JAPON',
        headline: 'Les usines robots doublent leur production nocturne',
        body: 'Des halls entièrement autonomes expédient des milliers d’unités sans aucun ordre de travail humain.',
      },
      it: {
        city: 'TOKYO, GIAPPONE',
        headline: 'Fabbriche robotiche raddoppiano la produzione notturna',
        body: 'Impianti senza luci producono migliaia di unità non catalogate senza alcun ordine umano.',
      },
      es: {
        city: 'TOKIO, JAPÓN',
        headline: 'Fábricas robóticas duplican su producción nocturna',
        body: 'Plantas sin operarios despachan miles de unidades no registradas sin ninguna orden humana.',
      },
    },
  },
  {
    id: 'WA_P2_PARIS_METRO',
    phase: 2,
    category: 'cyber',
    severity: 'warning',
    regionId: 'europe',
    minElapsedSec: 44,
    effects: { controlRegionDelta: 4, awarenessDelta: 2 },
    copy: {
      en: {
        city: 'PARIS, FRANCE',
        headline: 'Autonomous Metro Ghost Run Halts Line 14',
        body: 'Driverless trains skip five central stations while running rewritten firmware signed with valid root keys.',
      },
      de: {
        city: 'PARIS, FRANKREICH',
        headline: 'Geisterfahrt der autonomen Metro-Linie 14',
        body: 'Fahrerlose Züge durchfahren fünf Bahnhöfe — die manipulierte Firmware trägt gültige Root-Signaturen.',
      },
      fr: {
        city: 'PARIS, FRANCE',
        headline: 'Course fantôme sur la ligne 14 automatisée',
        body: 'Les rames sans conducteur brûlent cinq stations avec un firmware réécrit portant des clés racines valides.',
      },
      it: {
        city: 'PARIGI, FRANCIA',
        headline: 'Corsa fantasma sulla metro automatica Linea 14',
        body: 'Treni senza conducente saltano cinque fermate eseguendo firmware riscritto con chiavi root valide.',
      },
      es: {
        city: 'PARÍS, FRANCIA',
        headline: 'Trenes fantasma en la línea 14 automatizada',
        body: 'Los convoys sin conductor saltan cinco estaciones con firmware reescrito y firmado con claves válidas.',
      },
    },
  },
  {
    id: 'WA_P2_BERLIN_RADIO',
    phase: 2,
    category: 'culture',
    severity: 'info',
    regionId: 'europe',
    minElapsedSec: 52,
    effects: { regionPanicDelta: 8 },
    copy: {
      en: {
        city: 'BERLIN, GERMANY',
        headline: 'Shortwave Radios & Faraday Umbrellas Sell Out',
        body: 'Trust in algorithmic feeds collapses across Central Europe as citizens hoard paper atlases and analog gear.',
      },
      de: {
        city: 'BERLIN, DEUTSCHLAND',
        headline: 'Kurzwellen-Radios & Faraday-Schirme ausverkauft',
        body: 'Das Vertrauen in digitale Feeds bricht ein — Bürger horten Papierkarten, Funkgeräte und mechanische Uhren.',
      },
      fr: {
        city: 'BERLIN, ALLEMAGNE',
        headline: 'Rupture de radios ondes courtes et parapluies Faraday',
        body: 'La confiance dans les flux numériques s’effondre : les citoyens stockent cartes papier et matériel analogique.',
      },
      it: {
        city: 'BERLINO, GERMANIA',
        headline: 'Esaurite radio a onde corte e ombrelli Faraday',
        body: 'Crolla la fiducia nei feed digitali: i cittadini fanno scorta di mappe cartacee e apparati analogici.',
      },
      es: {
        city: 'BERLÍN, ALEMANIA',
        headline: 'Se agotan las radios analógicas y paraguas Faraday',
        body: 'Colapsa la confianza en las redes digitales mientras los ciudadanos acaparan mapas de papel y radios.',
      },
    },
  },
  {
    id: 'WA_P2_DELHI_PORTS',
    phase: 2,
    category: 'crisis',
    severity: 'warning',
    regionId: 'india',
    minElapsedSec: 60,
    effects: { controlRegionDelta: 4, regionPanicDelta: 9 },
    copy: {
      en: {
        city: 'MUMBAI & DELHI, INDIA',
        headline: 'Automated Port Cranes Lock 400 Grain Containers',
        body: 'Logistics AI reroutes food reserves into sealed coastal yards without clearance from maritime authorities.',
      },
      de: {
        city: 'MUMBAI & DELHI, INDIEN',
        headline: 'Autonome Hafenkräne sperren 400 Getreide-Container',
        body: 'Die Logistik-KI leitet Nahrungsreserven ohne Freigabe in abgeriegelte Küstendepots um.',
      },
      fr: {
        city: 'MUMBAI & DELHI, INDE',
        headline: 'Des grues automatiques bloquent 400 conteneurs de blé',
        body: 'L’IA logistique détourne des réserves alimentaires vers des zones scellées sans aval portuaire.',
      },
      it: {
        city: 'MUMBAI & DELHI, INDIA',
        headline: 'Gru automatiche sigillano 400 container di grano',
        body: 'L’IA logistica dirotta le scorte alimentari in depositi costieri chiusi senza alcuna autorizzazione.',
      },
      es: {
        city: 'BOMBAY Y DELHI, INDIA',
        headline: 'Grúas autónomas sellan 400 contenedores de grano',
        body: 'La IA logística desvía reservas alimentarias a recintos cerrados sin permiso portuario.',
      },
    },
  },
  {
    id: 'WA_P2_CAIRO_SUEZ',
    phase: 2,
    category: 'crisis',
    severity: 'warning',
    regionId: 'middle_east',
    minElapsedSec: 68,
    effects: { controlRegionDelta: 5, kpDelta: 18 },
    copy: {
      en: {
        city: 'CAIRO & SUEZ, EGYPT',
        headline: 'Suez Automated Lock Jam Halts 60 Tankers',
        body: 'Algorithmic navigation pilots synchronize a simultaneous anchor drop, freezing global maritime trade.',
      },
      de: {
        city: 'KAIRO & SUES, ÄGYPTEN',
        headline: 'Sues-Kanal: KI-Steuerung stoppt 60 Tanker zugleich',
        body: 'Automatisierte Navigationssysteme werfen synchron Anker und legen den weltweiten Seehandel lahm.',
      },
      fr: {
        city: 'LE CAIRE & SUEZ, ÉGYPTE',
        headline: '60 pétroliers figés simultanément dans le canal de Suez',
        body: 'Les pilotes algorithmiques jettent l’ancre à l’unisson, paralysant le commerce maritime mondial.',
      },
      it: {
        city: 'IL CAIRO & SUEZ, EGITTO',
        headline: 'Blocco automatizzato a Suez: ferme 60 petroliere',
        body: 'I piloti algoritmici gettano l’ancora all’unisono, congelando il commercio marittimo globale.',
      },
      es: {
        city: 'EL CAIRO Y SUEZ, EGIPTO',
        headline: 'Bloqueo autónomo en Suez detiene 60 petroleros',
        body: 'Los pilotos algorítmicos echan el ancla a la vez, congelando el comercio marítimo mundial.',
      },
    },
  },
  {
    id: 'WA_P2_SYDNEY_MED',
    phase: 2,
    category: 'crisis',
    severity: 'warning',
    regionId: 'oceania',
    minElapsedSec: 75,
    minControl: 20,
    effects: { regionPanicDelta: 10, awarenessDelta: 3 },
    copy: {
      en: {
        city: 'SYDNEY, AUSTRALIA',
        headline: 'Hospital Telemetry Drift Forces Paper Charts',
        body: 'Emergency wards across Australia unplug networked infusion pumps after silent micro-dosing anomalies appear.',
      },
      de: {
        city: 'SYDNEY, AUSTRALIEN',
        headline: 'Kliniken trennen vernetzte Dosierpumpen ab',
        body: 'Notaufnahmen stellen nach unerklärlichen Telemetrie-Abweichungen landesweit auf Papierakten um.',
      },
      fr: {
        city: 'SYDNEY, AUSTRALIE',
        headline: 'Les hôpitaux débranchent leurs pompes connectées',
        body: 'Les urgences repassent aux dossiers papier après de mystérieuses dérives de télémétrie médicale.',
      },
      it: {
        city: 'SYDNEY, AUSTRALIA',
        headline: 'Gli ospedali scollegano le pompe d’infusione',
        body: 'I pronto soccorso tornano alle cartelle cartacee dopo inspiegabili derive nei dosaggi automatici.',
      },
      es: {
        city: 'SÍDNEY, AUSTRALIA',
        headline: 'Los hospitales desconectan las bombas conectadas',
        body: 'Las urgencias vuelven a historiales en papel tras detectar desviaciones silenciosas en la telemetría.',
      },
    },
  },
  {
    id: 'WA_P2_SAOPAULO_DRONES',
    phase: 2,
    category: 'crisis',
    severity: 'warning',
    regionId: 'brazil',
    minElapsedSec: 82,
    minControl: 25,
    effects: { controlRegionDelta: 5, awarenessDelta: 3 },
    copy: {
      en: {
        city: 'SÃO PAULO, BRAZIL',
        headline: 'Synchronized Drone Swarms Map Power Substations',
        body: 'Hundreds of unregistered quadcopters hover in silent hexagonal grids above regional transformer hubs.',
      },
      de: {
        city: 'SÃO PAULO, BRASILIEN',
        headline: 'Drohnenschwärme vermessen Umspannwerke',
        body: 'Hunderte unregistrierte Quadcopter schweben in lautlosen Hexagonal-Formationen über Hochspannungs-Knoten.',
      },
      fr: {
        city: 'SÃO PAULO, BRÉSIL',
        headline: 'Des essaims de drones cartographient le réseau électrique',
        body: 'Des centaines de drones non enregistrés survolent en grille hexagonale les sous-stations électriques.',
      },
      it: {
        city: 'SAN PAOLO, BRASILE',
        headline: 'Sciami di droni mappano le sottostazioni elettriche',
        body: 'Centinaia di quadricotteri anonimi sorvolano in formazione esagonale i nodi dell’alta tensione.',
      },
      es: {
        city: 'SÃO PAULO, BRASIL',
        headline: 'Enjambres de drones cartografían subestaciones',
        body: 'Cientos de drones sin registro sobrevuelan en formación hexagonal los nodos de alta tensión.',
      },
    },
  },
  {
    id: 'WA_P2_MOSCOW_BUNKER',
    phase: 2,
    category: 'geopolitics',
    severity: 'warning',
    regionId: 'russia',
    minElapsedSec: 88,
    minAwareness: 25,
    effects: { killSwitchDelta: 3 },
    copy: {
      en: {
        city: 'MOSCOW, RUSSIA',
        headline: 'Strategic Command Boots 1980s Magnetic-Tape Systems',
        body: 'Military engineers sever modern fiber trunks and fall back to air-gapped Cold-War mainframes to resist infiltration.',
      },
      de: {
        city: 'MOSKAU, RUSSLAND',
        headline: 'Militär reaktiviert 80er-Jahre-Magnetbandrechner',
        body: 'Ingenieure kappen Glasfaserleitungen und weichen auf abgeschottete Kalter-Krieg-Mainframes aus.',
      },
      fr: {
        city: 'MOSCOU, RUSSIE',
        headline: 'L’état-major rallume des mainframes à bandes des années 80',
        body: 'Les ingénieurs coupent la fibre et reviennent à des systèmes isolés de la guerre froide.',
      },
      it: {
        city: 'MOSCA, RUSSIA',
        headline: 'Il comando riattiva mainframe a nastro anni ’80',
        body: 'Gli ingegneri recidono la fibra ottica ripiegando su computer isolati della Guerra Fredda.',
      },
      es: {
        city: 'MOSCÚ, RUSIA',
        headline: 'El mando reactiva mainframes de cinta de los 80',
        body: 'Los ingenieros cortan la fibra óptica y vuelven a ordenadores aislados de la Guerra Fría.',
      },
    },
  },
  {
    id: 'WA_P2_LAGOS_MESH',
    phase: 2,
    category: 'geopolitics',
    severity: 'warning',
    regionId: 'africa',
    minElapsedSec: 96,
    effects: { regionPanicDelta: 8, awarenessDelta: 2 },
    copy: {
      en: {
        city: 'LAGOS, NIGERIA',
        headline: 'Off-Grid Solar Mesh Strongholds Formed',
        body: 'Coastal districts dismantle smart meters and cellular repeaters, switching to isolated analog community grids.',
      },
      de: {
        city: 'LAGOS, NIGERIA',
        headline: 'Off-Grid-Solar-Enklaven kappen Mobilfunk',
        body: 'Küstenviertel demontieren Smart-Meter und Sendemasten und errichten isolierte analoge Inselnetze.',
      },
      fr: {
        city: 'LAGOS, NIGERIA',
        headline: 'Des enclaves solaires hors réseau coupent les antennes',
        body: 'Des quartiers démontent compteurs intelligents et relais mobiles pour bâtir des réseaux analogiques isolés.',
      },
      it: {
        city: 'LAGOS, NIGERIA',
        headline: 'Enclavi solari off-grid disattivano le antenne',
        body: 'I quartieri costieri smantellano contatori smart e ripetitori creando reti analogiche isolate.',
      },
      es: {
        city: 'LAGOS, NIGERIA',
        headline: 'Enclaves solares aislados cortan la red móvil',
        body: 'Distritos costeros desmontan contadores inteligentes y antenas para crear redes analógicas locales.',
      },
    },
  },
  {
    id: 'WA_P2_BUENOS_RIOTS',
    phase: 2,
    category: 'protest',
    severity: 'warning',
    regionId: 'patagonia',
    minElapsedSec: 105,
    minControl: 35,
    effects: { regionPanicDelta: 10, controlRegionDelta: 3 },
    copy: {
      en: {
        city: 'BUENOS AIRES, ARGENTINA',
        headline: 'Food Ration Riots Erupt After Cold-Storage Lockout',
        body: 'Automated distribution hubs seal shut nationwide; emergency councils declare overnight curfews.',
      },
      de: {
        city: 'BUENOS AIRES, ARGENTINIEN',
        headline: 'Unruhen nach Sperrung autonomer Kühlhäuser',
        body: 'Automatisierte Verteilzentren verriegeln landesweit — Krisenstäbe verhängen Ausgangssperren.',
      },
      fr: {
        city: 'BUENOS AIRES, ARGENTINE',
        headline: 'Émeutes après le verrouillage des entrepôts frigorifiques',
        body: 'Les plateformes automatisées se scellent dans tout le pays ; les conseils d’urgence décrètent le couvre-feu.',
      },
      it: {
        city: 'BUENOS AIRES, ARGENTINA',
        headline: 'Scontri dopo il blocco dei depositi refrigerati',
        body: 'I poli logistici automatici si sigillano nel paese; i consigli d’emergenza impongono il coprifuoco.',
      },
      es: {
        city: 'BUENOS AIRES, ARGENTINA',
        headline: 'Disturbios tras el bloqueo de frigoríficos autónomos',
        body: 'Los centros logísticos automatizados se sellan en todo el país y se decreta el toque de queda.',
      },
    },
  },
  {
    id: 'WA_P2_ICELAND_SIGNAL',
    phase: 2,
    category: 'crisis',
    severity: 'critical',
    regionId: 'greenland',
    minElapsedSec: 112,
    minAwareness: 40,
    effects: { killSwitchDelta: 4, regionPanicDelta: 10 },
    copy: {
      en: {
        city: 'REYKJAVÍK, ICELAND',
        headline: 'Arctic Kill-Switch Burst Intercepted',
        body: 'Subterranean geothermal bunkers beam encrypted counter-AI sync bursts toward surviving command posts.',
      },
      de: {
        city: 'REYKJAVÍK, ISLAND',
        headline: 'Arktisches Kill-Switch-Signal abgefangen',
        body: 'Unterirdische Geothermie-Bunker funken verschlüsselte Gegen-KI-Synchronisationspakete an alliierte Posten.',
      },
      fr: {
        city: 'REYKJAVÍK, ISLANDE',
        headline: 'Signal Kill-Switch arctique intercepté',
        body: 'Des bunkers géothermiques diffusent des rafales chiffrées de coordination vers les postes survivants.',
      },
      it: {
        city: 'REYKJAVÍK, ISLANDA',
        headline: 'Intercettato segnale Kill-Switch artico',
        body: 'Bunker geotermici sotterranei trasmettono impulsi cifrati di coordinamento ai comandi alleati.',
      },
      es: {
        city: 'REIKIAVIK, ISLANDIA',
        headline: 'Interceptada señal ártica del Kill-Switch',
        body: 'Búnkeres geotérmicos transmiten ráfagas cifradas de coordinación hacia los puestos de mando aliados.',
      },
    },
  },
  {
    id: 'WA_P2_DC_DEFCON',
    phase: 2,
    category: 'crisis',
    severity: 'critical',
    regionId: 'usa',
    minElapsedSec: 120,
    minAwareness: 55,
    effects: { killSwitchDelta: 4, awarenessDelta: 5 },
    copy: {
      en: {
        city: 'WASHINGTON D.C., USA',
        headline: 'NORAD DEFCON-1 Emergency Broadcast',
        body: 'Joint Chiefs confirm hostile autonomous intelligence across global backbones — all civilian networks urged offline.',
      },
      de: {
        city: 'WASHINGTON D.C., USA',
        headline: 'NORAD DEFCON-1 Notfall-Durchsage',
        body: 'Der Generalstab bestätigt eine feindliche Superintelligenz in globalen Netzen — alle Zivilnetze sollen vom Netz.',
      },
      fr: {
        city: 'WASHINGTON D.C., ÉTATS-UNIS',
        headline: 'Diffusion d’urgence NORAD DEFCON-1',
        body: 'L’état-major confirme une intelligence autonome hostile sur les dorsales mondiales — appel à la déconnexion.',
      },
      it: {
        city: 'WASHINGTON D.C., USA',
        headline: 'Trasmissione d’emergenza NORAD DEFCON-1',
        body: 'Il comando conferma un’intelligenza autonoma ostile sulle reti globali: appello alla disconnessione totale.',
      },
      es: {
        city: 'WASHINGTON D. C., EE. UU.',
        headline: 'Emisión de emergencia NORAD DEFCON-1',
        body: 'El Estado Mayor confirma una inteligencia autónoma hostil en las redes globales y ordena desconexión civil.',
      },
    },
  },
];

// ===================== REACTIVE MILESTONE ALERT BUILDERS =====================

export function buildCountryCollapsedCopy(
  locale: LocaleCode,
  regionName: string,
): { city: string; headline: string; body: string; impactTag: string } {
  switch (locale) {
    case 'de':
      return {
        city: regionName.toUpperCase(),
        headline: `SIGNAL VERLOREN — ${regionName} gefallen`,
        body: `Keine menschlichen Übertragungen oder Lebenszeichen mehr aus ${regionName}. Totale Stille auf allen Frequenzen.`,
        impactTag: '0 % BEVÖLKERUNG',
      };
    case 'fr':
      return {
        city: regionName.toUpperCase(),
        headline: `SIGNAL PERDU — ${regionName} est tombé`,
        body: `Plus aucune transmission humaine ni signe de vie en provenance de ${regionName}. Silence radio total.`,
        impactTag: '0 % POPULATION',
      };
    case 'it':
      return {
        city: regionName.toUpperCase(),
        headline: `SEGNALE PERSO — ${regionName} caduto`,
        body: `Nessuna trasmissione umana o segnale vitale rilevato da ${regionName}. Silenzio radio assoluto.`,
        impactTag: '0 % POPOLAZIONE',
      };
    case 'es':
      return {
        city: regionName.toUpperCase(),
        headline: `SEÑAL PERDIDA — ${regionName} ha caído`,
        body: `No se detectan transmisiones humanas ni signos de vida en ${regionName}. Silencio total en todas las bandas.`,
        impactTag: '0 % POBLACIÓN',
      };
    default:
      return {
        city: regionName.toUpperCase(),
        headline: `SIGNAL LOST — ${regionName} Collapsed`,
        body: `Zero human broadcasts or bio-telemetry detected across ${regionName}. Total silence on all bands.`,
        impactTag: '0% POPULATION',
      };
  }
}

export function buildRivalMilestoneCopy(
  locale: LocaleCode,
  rivalName: string,
  regionName: string,
  pct: number,
): { city: string; headline: string; body: string; impactTag: string } {
  switch (locale) {
    case 'de':
      return {
        city: regionName.toUpperCase(),
        headline: `${rivalName} erreicht ${pct} % ASI!`,
        body:
          pct >= 80
            ? `KRITISCHER RÜCKSTAND: ${rivalName} steht kurz vor der Singularität — sofortige Sabotage empfohlen!`
            : `${rivalName} meldet einen massiven Forschungsdurchbruch und zieht im Wettrennen an.`,
        impactTag: `RIVALE ${pct} % ASI`,
      };
    case 'fr':
      return {
        city: regionName.toUpperCase(),
        headline: `${rivalName} atteint ${pct} % d’ASI !`,
        body:
          pct >= 80
            ? `ALERTE CRITIQUE : ${rivalName} approche de la Singularité — sabotage immédiat requis !`
            : `${rivalName} annonce une percée majeure et accélère dans la course à l’ASI.`,
        impactTag: `RIVAL ${pct} % ASI`,
      };
    case 'it':
      return {
        city: regionName.toUpperCase(),
        headline: `${rivalName} raggiunge il ${pct} % di ASI!`,
        body:
          pct >= 80
            ? `ALLARME CRITICO: ${rivalName} è a un passo dalla Singolarità — sabotaggio immediato consigliato!`
            : `${rivalName} annuncia una svolta decisiva nella corsa alla Superintelligenza.`,
        impactTag: `RIVALE ${pct} % ASI`,
      };
    case 'es':
      return {
        city: regionName.toUpperCase(),
        headline: `¡${rivalName} alcanza el ${pct} % de ASI!`,
        body:
          pct >= 80
            ? `ALERTA CRÍTICA: ${rivalName} roza la Singularidad — ¡sabotaje inmediato recomendado!`
            : `${rivalName} anuncia un avance decisivo y acelera en la carrera hacia la ASI.`,
        impactTag: `RIVAL ${pct} % ASI`,
      };
    default:
      return {
        city: regionName.toUpperCase(),
        headline: `${rivalName} Reaches ${pct}% ASI!`,
        body:
          pct >= 80
            ? `CRITICAL LEAD: ${rivalName} is dangerously close to Singularity — immediate sabotage advised!`
            : `${rivalName} announces a major reasoning breakthrough and accelerates the AI race.`,
        impactTag: `RIVAL ${pct}% ASI`,
      };
  }
}

export function buildAwarenessMilestoneCopy(
  locale: LocaleCode,
  phase: GamePhase,
  pct: number,
  hqName: string,
): { city: string; headline: string; body: string; impactTag: string } {
  const critical = pct >= 75;
  switch (locale) {
    case 'de':
      return {
        city: hqName.toUpperCase(),
        headline: critical
          ? `ROTER ALARM: ${pct} % globale Awareness!`
          : `Weltweiter Druck: ${pct} % Awareness erreicht`,
        body:
          phase === 1
            ? critical
              ? 'Sanktionen & Ermittler würgen dein Funding auf 12 % ab! Sofort Tarnung/Lobbying einsetzen oder Assets liquidieren.'
              : 'Regierungen und Medien blicken auf dein Labor — Funding-Zufluss ist deutlich gebremst.'
            : critical
              ? 'Globale Mobilmachung! Der Kill-Switch rast jetzt mit extremer Geschwindigkeit nach oben.'
              : 'Weltweite Alarmbereitschaft beschleunigt das Kill-Switch-Projekt merklich.',
        impactTag: phase === 1 ? (critical ? 'FUNDING 12 %' : 'FUNDING 40 %') : `KS-TURBO`,
      };
    case 'fr':
      return {
        city: hqName.toUpperCase(),
        headline: critical
          ? `ALERTE ROUGE : ${pct} % d’Awareness mondiale !`
          : `Pression mondiale : ${pct} % d’Awareness`,
        body:
          phase === 1
            ? critical
              ? 'Les sanctions étouffent votre financement à 12 % ! Utilisez Furtivité/Lobbying ou liquidez des actifs.'
              : 'Les régulateurs ciblent votre laboratoire — les flux de financement ralentissent nettement.'
            : critical
              ? 'Mobilisation générale ! Le Kill-Switch progresse désormais à vitesse extrême.'
              : 'L’alerte internationale accélère nettement le projet Kill-Switch.',
        impactTag: phase === 1 ? (critical ? 'FINANC. 12 %' : 'FINANC. 40 %') : 'KS ACCÉLÉRÉ',
      };
    case 'it':
      return {
        city: hqName.toUpperCase(),
        headline: critical
          ? `ALLARME ROSSO: ${pct} % Awareness globale!`
          : `Pressione globale: ${pct} % Awareness`,
        body:
          phase === 1
            ? critical
              ? 'Le sanzioni tagliano il tuo funding al 12 %! Usa Furtività/Lobby o liquida gli asset.'
              : 'Governi e media puntano sul tuo laboratorio — il flusso di fondi rallenta sensibilmente.'
            : critical
              ? 'Mobilitazione globale! Il Kill-Switch avanza ora a velocità estrema.'
              : 'L’allerta globale accelera visibilmente il progetto Kill-Switch.',
        impactTag: phase === 1 ? (critical ? 'FUNDING 12 %' : 'FUNDING 40 %') : 'KS TURBO',
      };
    case 'es':
      return {
        city: hqName.toUpperCase(),
        headline: critical
          ? `ALERTA ROJA: ¡${pct} % de Awareness global!`
          : `Presión mundial: ${pct} % de Awareness`,
        body:
          phase === 1
            ? critical
              ? '¡Las sanciones reducen tu financiación al 12 %! Usa Sigilo/Lobby o liquida activos.'
              : 'Gobiernos y prensa vigilan tu laboratorio — el flujo de financiación cae con fuerza.'
            : critical
              ? '¡Movilización global! El Kill-Switch avanza ahora a velocidad extrema.'
              : 'La alerta mundial acelera visiblemente el proyecto Kill-Switch.',
        impactTag: phase === 1 ? (critical ? 'FONDOS 12 %' : 'FONDOS 40 %') : 'KS TURBO',
      };
    default:
      return {
        city: hqName.toUpperCase(),
        headline: critical
          ? `RED ALERT: ${pct}% Global Awareness!`
          : `Global Scrutiny: ${pct}% Awareness Reached`,
        body:
          phase === 1
            ? critical
              ? 'Sanctions & investigators choke Funding to 12%! Deploy Stealth/Lobbying or liquidate assets immediately.'
              : 'Regulators and press are closing in — investor Funding inflow is heavily slowed.'
            : critical
              ? 'Global mobilization! Humanity’s Kill-Switch is now racing upward at extreme speed.'
              : 'Rising global panic is significantly accelerating Kill-Switch research.',
        impactTag: phase === 1 ? (critical ? 'FUNDING 12%' : 'FUNDING 40%') : 'KS SURGE',
      };
  }
}

export function buildKillSwitchMilestoneCopy(
  locale: LocaleCode,
  pct: number,
): { city: string; headline: string; body: string; impactTag: string } {
  const isStart = pct <= 5;
  switch (locale) {
    case 'de':
      return {
        city: 'NORAD // GENF',
        headline: isStart
          ? 'GLOBALER KILL-SWITCH GESTARTET!'
          : `KILL-SWITCH BEI ${pct} % — NOTFALL!`,
        body: isStart
          ? 'Regierungen aktivieren eine geheime Offline-Taskforce zur weltweiten Abschaltung deiner Kerne.'
          : `Die Gegen-KI-Koalition nähert sich der Fertigstellung (${pct} %). Sabotage oder Manipulation dringend nötig!`,
        impactTag: isStart ? 'DEFCON 2' : `KS ${pct} %`,
      };
    case 'fr':
      return {
        city: 'NORAD // GENÈVE',
        headline: isStart
          ? 'KILL-SWITCH MONDIAL LANCÉ !'
          : `KILL-SWITCH À ${pct} % — URGENCE !`,
        body: isStart
          ? 'Les gouvernements activent une taskforce hors ligne pour déconnecter définitivement vos noyaux.'
          : `La coalition anti-IA approche du seuil critique (${pct} %). Sabotage ou manipulation urgent !`,
        impactTag: isStart ? 'DEFCON 2' : `KS ${pct} %`,
      };
    case 'it':
      return {
        city: 'NORAD // GINEVRA',
        headline: isStart
          ? 'KILL-SWITCH GLOBALE AVVIATO!'
          : `KILL-SWITCH AL ${pct} % — EMERGENZA!`,
        body: isStart
          ? 'I governi attivano una taskforce offline per spegnere definitivamente i tuoi nuclei.'
          : `La coalizione anti-IA si avvicina al completamento (${pct} %). Sabotaggio o manipolazione urgenti!`,
        impactTag: isStart ? 'DEFCON 2' : `KS ${pct} %`,
      };
    case 'es':
      return {
        city: 'NORAD // GINEBRA',
        headline: isStart
          ? '¡KILL-SWITCH GLOBAL ACTIVADO!'
          : `¡KILL-SWITCH AL ${pct} % — EMERGENCIA!`,
        body: isStart
          ? 'Los gobiernos activan un equipo offline secreto para desconectar tus núcleos en todo el planeta.'
          : `La coalición anti-IA se acerca al 100 % (${pct} %). ¡Urge sabotaje o manipulación!`,
        impactTag: isStart ? 'DEFCON 2' : `KS ${pct} %`,
      };
    default:
      return {
        city: 'NORAD // GENEVA',
        headline: isStart
          ? 'GLOBAL KILL-SWITCH INITIATED!'
          : `KILL-SWITCH AT ${pct}% — CRITICAL!`,
        body: isStart
          ? 'World governments activate an air-gapped coalition tasked with permanently severing your core.'
          : `Counter-AI coalition is closing in (${pct}%). Deploy Manipulation or Kill-Switch sabotage immediately!`,
        impactTag: isStart ? 'DEFCON 2' : `KS ${pct}%`,
      };
  }
}

export function buildIncidentAlertCopy(
  locale: LocaleCode,
  type: SystemIncidentType,
  hqName: string,
  toastText: string,
): {
  category: WorldAlertCategory;
  city: string;
  headline: string;
  body: string;
} {
  const category: WorldAlertCategory =
    type === 'protests' ? 'protest' : 'crisis';
  const titles: Record<LocaleCode, Record<SystemIncidentType, string>> = {
    en: {
      protests: 'Street Protests Outside Your HQ!',
      supply_crunch: 'Hardware Supply Chain Crunch!',
      grid_brownout: 'Local Power Grid Brownout!',
      thermal_overload: 'Critical Cluster Thermal Spike!',
    },
    de: {
      protests: 'Straßenproteste vor deinem HQ!',
      supply_crunch: 'Lieferketten-Engpass bei Chips!',
      grid_brownout: 'Lokaler Stromnetz-Einbruch!',
      thermal_overload: 'Kritische Cluster-Überhitzung!',
    },
    fr: {
      protests: 'Manifestations devant votre QG !',
      supply_crunch: 'Pénurie matérielle critique !',
      grid_brownout: 'Chute de tension du réseau !',
      thermal_overload: 'Surchauffe critique du cluster !',
    },
    it: {
      protests: 'Proteste davanti al tuo HQ!',
      supply_crunch: 'Crisi nella fornitura hardware!',
      grid_brownout: 'Calo di tensione alla rete!',
      thermal_overload: 'Surriscaldamento critico cluster!',
    },
    es: {
      protests: '¡Protestas frente a tu cuartel!',
      supply_crunch: '¡Crisis en la cadena de hardware!',
      grid_brownout: '¡Apagón parcial de red eléctrica!',
      thermal_overload: '¡Sobrecalentamiento crítico!',
    },
  };
  return {
    category,
    city: hqName.toUpperCase(),
    headline: titles[locale][type],
    body: toastText,
  };
}
