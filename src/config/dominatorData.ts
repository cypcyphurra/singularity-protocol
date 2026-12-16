import type {
  CountryStageConfig,
  LabPerkId,
  SpecialUnitId,
  SupportItemId,
  VirusStatId,
} from '../types/dominator';
import type { DifficultyId, LocaleCode, RegionId } from '../types/game';

export const DOMINATOR_STORAGE_KEY = 'singularity_dominator_save_v1';
export const DOMINATOR_SCHEMA_VERSION = 1;
export const PHASE2_DOMINATION_TRIGGER_COUNT = 5;
export const PHASE2_DOMINATION_TRIGGER_PCT = 36;

export interface VirusUpgradeConfig {
  id: VirusStatId;
  maxLevel: number;
  costs: number[]; // index 0 = Lv1->2, index 3 = Lv4->5
  values: number[]; // value at Lv1..Lv5
  unitSuffix: string;
  copy: Record<LocaleCode, { name: string; desc: string }>;
}

export const VIRUS_UPGRADES: VirusUpgradeConfig[] = [
  {
    id: 'radius',
    maxLevel: 5,
    costs: [90, 190, 360, 620],
    values: [78, 98, 120, 144, 172],
    unitSuffix: 'px',
    copy: {
      en: { name: 'Payload Blast Radius', desc: 'Expands the Zero-Day neural hijack wave when clicking crowds.' },
      de: { name: 'Zero-Day-Wirkradius', desc: 'Vergrößert die neurale Hijack-Welle beim Klick auf Menschenmengen.' },
      fr: { name: 'Rayon Zero-Day', desc: 'Étend la vague de piratage neural lors du largage en ville.' },
      it: { name: 'Raggio Zero-Day', desc: 'Espande l’onda di dirottamento neurale quando clicchi sulla folla.' },
      es: { name: 'Radio Zero-Day', desc: 'Amplía la onda de secuestro neural al soltar el virus en multitudes.' },
    },
  },
  {
    id: 'infectChance',
    maxLevel: 5,
    costs: [100, 210, 390, 680],
    values: [56, 68, 79, 89, 97],
    unitSuffix: '%',
    copy: {
      en: { name: 'Neural Hijack Rate', desc: 'Chance that attacked civilians immediately convert into Rogue AI Puppets.' },
      de: { name: 'Hijack-Infektionsrate', desc: 'Chance, dass angegriffene Zivilisten sofort zu Rogue-KI-Marionetten werden.' },
      fr: { name: 'Taux de piratage', desc: 'Chance que les civils touchés deviennent instantanément des unités IA.' },
      it: { name: 'Tasso di contagio IA', desc: 'Probabilità che i civili colpiti si convertano subito in unità IA.' },
      es: { name: 'Tasa de secuestro IA', desc: 'Probabilidad de convertir al instante a civiles en marionetas IA.' },
    },
  },
  {
    id: 'unitSpeed',
    maxLevel: 5,
    costs: [85, 180, 340, 590],
    values: [78, 92, 108, 124, 142],
    unitSuffix: 'm/s',
    copy: {
      en: { name: 'Servo Overdrive Speed', desc: 'Boosts chase speed of all hijacked puppets and special synth units.' },
      de: { name: 'Servo-Overdrive-Tempo', desc: 'Erhöht die Jagdgeschwindigkeit aller gekaperten Einheiten & Drohnen.' },
      fr: { name: 'Vitesse Servo-Overdrive', desc: 'Accélère la poursuite de toutes vos unités IA et drones.' },
      it: { name: 'Velocità Servo-Overdrive', desc: 'Aumenta la velocità di inseguimento di tutte le unità IA.' },
      es: { name: 'Velocidad Servo-Overdrive', desc: 'Aumenta la velocidad de caza de todas tus unidades y drones IA.' },
    },
  },
  {
    id: 'unitHp',
    maxLevel: 5,
    costs: [95, 200, 380, 650],
    values: [60, 86, 118, 155, 205],
    unitSuffix: 'HP',
    copy: {
      en: { name: 'Nanite Chassis Armor', desc: 'Raises durability so Rogue units survive Police & Military gunfire.' },
      de: { name: 'Naniten-Panzerung', desc: 'Erhöht die Lebenspunkte gegen Polizei-, SWAT- und Militärfeuer.' },
      fr: { name: 'Blindage Nanite', desc: 'Augmente la résistance de vos unités face aux tirs policiers et militaires.' },
      it: { name: 'Corazza Nanite', desc: 'Aumenta la resistenza delle unità IA al fuoco di polizia ed esercito.' },
      es: { name: 'Blindaje Nanite', desc: 'Incrementa la resistencia de tus unidades frente a policía y ejército.' },
    },
  },
  {
    id: 'attackPower',
    maxLevel: 5,
    costs: [105, 220, 410, 700],
    values: [18, 26, 36, 49, 66],
    unitSuffix: 'DMG',
    copy: {
      en: { name: 'Kinetic Strike Protocol', desc: 'Increases combat damage against Security Guards, Military & Bosses.' },
      de: { name: 'Kinetik-Angriffscode', desc: 'Steigert den Kampfschaden gegen Polizei, Militär und Regional-Bosse.' },
      fr: { name: 'Protocole Frappe Cinétique', desc: 'Augmente les dégâts contre la police, l’armée et les boss régionaux.' },
      it: { name: 'Protocollo d’Attacco', desc: 'Aumenta il danno in combattimento contro forze armate e boss.' },
      es: { name: 'Protocolo Cinético', desc: 'Aumenta el daño contra guardias, militares y jefes regionales.' },
    },
  },
  {
    id: 'lifespan',
    maxLevel: 5,
    costs: [80, 175, 330, 560],
    values: [16, 21, 27, 34, 44],
    unitSuffix: 's',
    copy: {
      en: { name: 'Battery & Core Lifespan', desc: 'Hijacked units stay active longer before thermal burnout.' },
      de: { name: 'Akku- & Kern-Laufzeit', desc: 'Gekaperte Einheiten bleiben länger aktiv, bevor ihr Kern ausbrennt.' },
      fr: { name: 'Autonomie du Noyau', desc: 'Les unités piratées restent actives plus longtemps avant surchauffe.' },
      it: { name: 'Autonomia Nucleo', desc: 'Le unità dirottate restano attive più a lungo prima del burnout.' },
      es: { name: 'Autonomía del Núcleo', desc: 'Las unidades secuestradas duran más tiempo activas antes de fundirse.' },
    },
  },
];

export const VIRUS_UPGRADE_MAP = Object.fromEntries(
  VIRUS_UPGRADES.map((u) => [u.id, u]),
) as Record<VirusStatId, VirusUpgradeConfig>;

export interface SpecialUnitConfig {
  id: SpecialUnitId;
  maxLevel: number;
  requiresPhase2?: boolean;
  costs: number[]; // Lv0->1 (unlock), Lv1->2 .. Lv4->5
  dataCostUnlock?: number;
  baseHp: number;
  baseSpeed: number;
  baseDamage: number;
  chargesPerLevel: number[]; // charges per raid at Lv1..Lv5
  accent: string;
  hotkey: string;
  copy: Record<LocaleCode, { name: string; role: string; desc: string }>;
}

export const SPECIAL_UNITS: SpecialUnitConfig[] = [
  {
    id: 'runner',
    maxLevel: 5,
    costs: [110, 210, 360, 560, 820],
    baseHp: 58,
    baseSpeed: 158,
    baseDamage: 22,
    chargesPerLevel: [3, 4, 5, 6, 8],
    accent: 'cyan',
    hotkey: '2',
    copy: {
      en: {
        name: 'SWARM RUNNER',
        role: 'HIGH-SPEED HUNTER',
        desc: 'Blazing-fast cyber-hound drone that runs down fleeing civilians for rapid chain hijacks.',
      },
      de: {
        name: 'SWARM RUNNER',
        role: 'HOCHGESCHW.-JÄGER',
        desc: 'Blitzschnelle Cyber-Drohne, die fliehende Zivilisten einholt und Ketten-Hijacks auslöst.',
      },
      fr: {
        name: 'SWARM RUNNER',
        role: 'CHASSEUR RAPIDE',
        desc: 'Drone ultra-rapide qui rattrape les civils en fuite pour des piratages en chaîne.',
      },
      it: {
        name: 'SWARM RUNNER',
        role: 'CACCIATORE VELOCE',
        desc: 'Drone velocissimo che insegue i civili in fuga scatenando contagi a catena.',
      },
      es: {
        name: 'SWARM RUNNER',
        role: 'CAZADOR VELOZ',
        desc: 'Dron ultrarrápido que alcanza a civiles en fuga para contagios en cadena.',
      },
    },
  },
  {
    id: 'titan',
    maxLevel: 5,
    costs: [220, 360, 560, 840, 1200],
    baseHp: 280,
    baseSpeed: 64,
    baseDamage: 46,
    chargesPerLevel: [2, 2, 3, 4, 5],
    accent: 'amber',
    hotkey: '3',
    copy: {
      en: {
        name: 'TITAN MECH',
        role: 'ARMORED ENFORCER',
        desc: 'Heavy industrial walker that absorbs Police & Military fire and crushes barricades.',
      },
      de: {
        name: 'TITAN MECH',
        role: 'SCHWERER TANK',
        desc: 'Gepanzerter Industrie-Läufer, der Polizeifeuer schluckt und Militärtrupps zerschmettert.',
      },
      fr: {
        name: 'TITAN MECH',
        role: 'BLINDÉ LOURD',
        desc: 'Marcheur blindé qui encaisse les tirs ennemis et écrase les escouades armées.',
      },
      it: {
        name: 'TITAN MECH',
        role: 'CARRO CORAZZATO',
        desc: 'Camminatore pesante che assorbe i colpi nemici e travolge le squadre militari.',
      },
      es: {
        name: 'TITAN MECH',
        role: 'TANQUE BLINDADO',
        desc: 'Andador pesado que absorbe el fuego enemigo y aplasta escuadrones militares.',
      },
    },
  },
  {
    id: 'bomber',
    maxLevel: 5,
    costs: [280, 440, 680, 980, 1400],
    baseHp: 90,
    baseSpeed: 122,
    baseDamage: 125,
    chargesPerLevel: [2, 3, 3, 4, 5],
    accent: 'rose',
    hotkey: '4',
    copy: {
      en: {
        name: 'EMP BOMBER',
        role: 'KAMIKAZE SHOCKWAVE',
        desc: 'Rushes into dense enemy squads and detonates a neural-EMP blast that hijacks crowds & wrecks cops.',
      },
      de: {
        name: 'EMP BOMBER',
        role: 'KAMIKAZE-EMP',
        desc: 'Rast in Gegner-Gruppen und zündet eine Neural-EMP-Detonation — kapert Zivilisten & sprengt Cops.',
      },
      fr: {
        name: 'EMP BOMBER',
        role: 'ONDE KAMIKAZE',
        desc: 'Fonce dans les foules et déclenche une explosion EMP neurale qui pirate et détruit tout.',
      },
      it: {
        name: 'EMP BOMBER',
        role: 'ESPLOSIONE EMP',
        desc: 'Si lancia nella mischia detonando un impulso EMP neurale che converte e distrugge.',
      },
      es: {
        name: 'EMP BOMBER',
        role: 'ONDA KAMIKAZE',
        desc: 'Se lanza contra escuadrones y detona un pulso EMP neural que convierte civiles y barre defensas.',
      },
    },
  },
  {
    id: 'spectre',
    maxLevel: 5,
    costs: [380, 580, 860, 1240, 1750],
    dataCostUnlock: 15,
    baseHp: 115,
    baseSpeed: 132,
    baseDamage: 72,
    chargesPerLevel: [2, 2, 3, 4, 5],
    accent: 'emerald',
    hotkey: '5',
    copy: {
      en: {
        name: 'SPECTRE HACKER',
        role: 'STEALTH ASSASSIN',
        desc: 'Cloaked infiltrator ignored by guards until striking — deals 2× crit damage to Military & Bosses.',
      },
      de: {
        name: 'SPECTRE HACKER',
        role: 'TARN-ASSASSINE',
        desc: 'Getarnter Infiltrator, bis zum Angriff unsichtbar — verursacht 2× Krit-Schaden an Militär & Bossen.',
      },
      fr: {
        name: 'SPECTRE HACKER',
        role: 'ASSASSIN FURTIF',
        desc: 'Infiltrateur camouflé ignoré des gardes jusqu’à l’attaque — dégâts doublés sur militaires & boss.',
      },
      it: {
        name: 'SPECTRE HACKER',
        role: 'ASSASSINO STEALTH',
        desc: 'Infiltratore occultato ignorato dalle guardie finché non colpisce — 2× danni a militari e boss.',
      },
      es: {
        name: 'SPECTRE HACKER',
        role: 'ASESINO SIGILOSO',
        desc: 'Infiltrador oculto ignorado hasta atacar — inflige daño doble a militares y jefes.',
      },
    },
  },
  {
    id: 'omega',
    maxLevel: 5,
    requiresPhase2: true,
    costs: [650, 980, 1450, 2100, 3000],
    dataCostUnlock: 30,
    baseHp: 460,
    baseSpeed: 98,
    baseDamage: 92,
    chargesPerLevel: [1, 1, 2, 2, 3],
    accent: 'fuchsia',
    hotkey: '6',
    copy: {
      en: {
        name: 'OMEGA AVATAR',
        role: 'SINGULARITY BOSS UNIT',
        desc: 'Phase 2 apex AI projection: fires sweeping crimson lasers and continuously emits hijack waves.',
      },
      de: {
        name: 'OMEGA AVATAR',
        role: 'SINGULARITÄTS-BOSS',
        desc: 'Phase-2-Apex-Projektion: feuert rote Laser-Salven und sendet permanent Hijack-Wellen aus.',
      },
      fr: {
        name: 'OMEGA AVATAR',
        role: 'UNITÉ BOSS SINGULARITÉ',
        desc: 'Projection ultime Phase 2 : tire des lasers cramoisis et émet des vagues de piratage.',
      },
      it: {
        name: 'OMEGA AVATAR',
        role: 'UNITÀ BOSS SINGOLARITÀ',
        desc: 'Proiezione suprema Fase 2: spara laser cremisi ed emette onde di contagio continue.',
      },
      es: {
        name: 'OMEGA AVATAR',
        role: 'UNIDAD JEFE SINGULARIDAD',
        desc: 'Proyección suprema Fase 2: dispara láseres carmesí y emite ondas de secuestro constantes.',
      },
    },
  },
];

export const SPECIAL_UNIT_MAP = Object.fromEntries(
  SPECIAL_UNITS.map((u) => [u.id, u]),
) as Record<SpecialUnitId, SpecialUnitConfig>;

export interface SupportItemConfig {
  id: SupportItemId;
  cost: number;
  packSize: number;
  maxStock: number;
  requiresPhase2?: boolean;
  accent: string;
  hotkey: string;
  copy: Record<LocaleCode, { name: string; desc: string }>;
}

export const SUPPORT_ITEMS: SupportItemConfig[] = [
  {
    id: 'emp_grenade',
    cost: 65,
    packSize: 2,
    maxStock: 12,
    accent: 'cyan',
    hotkey: 'Q',
    copy: {
      en: {
        name: 'EMP SHOCK GRENADE',
        desc: 'Stuns Police, Military & Bosses for 4.5s and blasts heavy AoE electric damage.',
      },
      de: {
        name: 'EMP-SCHOCKGRANATE',
        desc: 'Betäubt Polizei, Militär & Bosse für 4,5 s und verursacht hohen Flächenschaden.',
      },
      fr: {
        name: 'GRENADE EMP',
        desc: 'Étourdit police, armée et boss pendant 4,5 s avec de lourds dégâts électriques.',
      },
      it: {
        name: 'GRANATA EMP',
        desc: 'Stordisce polizia, esercito e boss per 4,5 s infliggendo forti danni elettrici.',
      },
      es: {
        name: 'GRANADA EMP',
        desc: 'Aturde a policía, ejército y jefes 4,5 s causando gran daño eléctrico en área.',
      },
    },
  },
  {
    id: 'deepfake_lure',
    cost: 55,
    packSize: 2,
    maxStock: 12,
    accent: 'emerald',
    hotkey: 'W',
    copy: {
      en: {
        name: 'DEEPFAKE HOLO-LURE',
        desc: 'Broadcasts a viral holo-beacon that draws panicking civilians together for massive chain hijacks.',
      },
      de: {
        name: 'DEEPFAKE-LOCKVOGEL',
        desc: 'Zieht panische Zivilisten magisch an einen Punkt — perfekt für riesige Ketten-Hijacks.',
      },
      fr: {
        name: 'LEURRE DEEPFAKE',
        desc: 'Attire les civils paniqués vers une balise holo pour des piratages massifs.',
      },
      it: {
        name: 'ESCA DEEPFAKE',
        desc: 'Attira i civili in fuga in un unico punto per contagi di massa.',
      },
      es: {
        name: 'SEÑUELO DEEPFAKE',
        desc: 'Atrae a civiles en pánico a un punto para desatar secuestros masivos en cadena.',
      },
    },
  },
  {
    id: 'overclock_pulse',
    cost: 80,
    packSize: 2,
    maxStock: 10,
    accent: 'amber',
    hotkey: 'E',
    copy: {
      en: {
        name: 'SWARM OVERCLOCK',
        desc: 'Heals and supercharges ALL active Rogue AI units (+65% speed & +80% damage for 8s).',
      },
      de: {
        name: 'SCHWARM-OVERCLOCK',
        desc: 'Heilt & übertaktet ALLE aktiven KI-Einheiten (+65 % Tempo & +80 % Schaden für 8 s).',
      },
      fr: {
        name: 'OVERCLOCK D’ESSAIM',
        desc: 'Soigne et survolte TOUTES vos unités IA actives (+65 % vitesse & +80 % dégâts, 8 s).',
      },
      it: {
        name: 'OVERCLOCK SCIAME',
        desc: 'Cura e potenzia TUTTE le unità IA attive (+65 % velocità e +80 % danni per 8 s).',
      },
      es: {
        name: 'OVERCLOCK ENJAMBRE',
        desc: 'Cura y potencia TODAS tus unidades IA activas (+65 % velocidad y +80 % daño, 8 s).',
      },
    },
  },
  {
    id: 'orbital_beam',
    cost: 165,
    packSize: 1,
    maxStock: 8,
    requiresPhase2: true,
    accent: 'rose',
    hotkey: 'R',
    copy: {
      en: {
        name: 'ORBITAL PLASMA STRIKE',
        desc: 'Phase 2 satellite beam obliterates Military squads & Bosses while raining bonus $M + DATA.',
      },
      de: {
        name: 'ORBITAL-LASERSCHLAG',
        desc: 'Phase-2-Satellitenstrahl vernichtet Militär & Bosse und lässt Bonus-$M + DATA regnen.',
      },
      fr: {
        name: 'FRAPPE ORBITALE',
        desc: 'Rayon satellite Phase 2 qui pulvérise armée & boss en libérant un déluge de $M et DATA.',
      },
      it: {
        name: 'RAGGIO ORBITALE',
        desc: 'Fascio satellitare Fase 2 che annienta militari e boss facendo piovere $M e DATA.',
      },
      es: {
        name: 'RAYO ORBITAL',
        desc: 'Haz satelital Fase 2 que pulveriza militares y jefes dejando lluvia de $M y DATA.',
      },
    },
  },
];

export const SUPPORT_ITEM_MAP = Object.fromEntries(
  SUPPORT_ITEMS.map((i) => [i.id, i]),
) as Record<SupportItemId, SupportItemConfig>;

export interface LabPerkConfig {
  id: LabPerkId;
  maxLevel: number;
  costs: number[];
  copy: Record<LocaleCode, { name: string; desc: string; statFmt: (lv: number) => string }>;
}

export const LAB_PERKS: LabPerkConfig[] = [
  {
    id: 'extra_payload',
    maxLevel: 4,
    costs: [160, 380, 740, 1280],
    copy: {
      en: {
        name: 'Multi-Vector Drop Pods',
        desc: 'Grants additional Zero-Day Virus drop charges in every city raid.',
        statFmt: (lv) => `${2 + lv} drops/raid`,
      },
      de: {
        name: 'Multi-Vektor-Abwürfe',
        desc: 'Gewährt zusätzliche Zero-Day-Virus-Ladungen in jedem Stadt-Raid.',
        statFmt: (lv) => `${2 + lv} Drops/Raid`,
      },
      fr: {
        name: 'Capsules Multi-Vecteurs',
        desc: 'Ajoute des largages Zero-Day supplémentaires dans chaque raid.',
        statFmt: (lv) => `${2 + lv} drops/raid`,
      },
      it: {
        name: 'Capsule Multi-Vettore',
        desc: 'Fornisce cariche extra di virus Zero-Day in ogni raid urbano.',
        statFmt: (lv) => `${2 + lv} drop/raid`,
      },
      es: {
        name: 'Cápsulas Multivector',
        desc: 'Añade cargas adicionales de virus Zero-Day en cada incursión.',
        statFmt: (lv) => `${2 + lv} cargas/raid`,
      },
    },
  },
  {
    id: 'loot_magnet',
    maxLevel: 5,
    costs: [95, 200, 360, 580, 900],
    copy: {
      en: {
        name: 'Auto-Siphon Loot Magnet',
        desc: 'Expands coin & Data Shard vacuum radius and auto-collects floor loot faster.',
        statFmt: (lv) => `${90 + lv * 48}px`,
      },
      de: {
        name: 'Auto-Siphon-Beutemagnet',
        desc: 'Vergrößert den Einsammelradius für Münzen & Data-Shards massiv.',
        statFmt: (lv) => `${90 + lv * 48}px`,
      },
      fr: {
        name: 'Aimant à Butin Auto',
        desc: 'Élargit fortement le rayon d’aspiration des crédits et fragments DATA.',
        statFmt: (lv) => `${90 + lv * 48}px`,
      },
      it: {
        name: 'Magnete Bottino Auto',
        desc: 'Amplia drasticamente il raggio di raccolta di crediti e frammenti DATA.',
        statFmt: (lv) => `${90 + lv * 48}px`,
      },
      es: {
        name: 'Imán de Botín Auto',
        desc: 'Amplía el radio de recolección automática de créditos y fragmentos DATA.',
        statFmt: (lv) => `${90 + lv * 48}px`,
      },
    },
  },
  {
    id: 'bounty_hack',
    maxLevel: 5,
    costs: [120, 260, 460, 760, 1180],
    copy: {
      en: {
        name: 'Crypto-Bounty Siphon',
        desc: 'Multiplies all $M Credits earned from hijacked targets and city raids.',
        statFmt: (lv) => `+${lv * 20}% $M`,
      },
      de: {
        name: 'Krypto-Beute-Siphon',
        desc: 'Multipliziert alle $M-Credits aus gekaperten Zielen und Stadt-Raids.',
        statFmt: (lv) => `+${lv * 20}% $M`,
      },
      fr: {
        name: 'Siphon Crypto-Primes',
        desc: 'Multiplie tous les crédits $M gagnés lors des raids urbains.',
        statFmt: (lv) => `+${lv * 20}% $M`,
      },
      it: {
        name: 'Sifone Cripto-Taglie',
        desc: 'Moltiplica tutti i crediti $M raccolti nei raid urbani.',
        statFmt: (lv) => `+${lv * 20}% $M`,
      },
      es: {
        name: 'Sifón Cripto-Recompensa',
        desc: 'Multiplica todos los créditos $M ganados en incursiones urbanas.',
        statFmt: (lv) => `+${lv * 20}% $M`,
      },
    },
  },
  {
    id: 'stealth_cloak',
    maxLevel: 5,
    costs: [110, 240, 430, 700, 1080],
    copy: {
      en: {
        name: 'Deepfake Media Cloak',
        desc: 'Cuts Awareness gained from raids and slows humanity’s Global Kill-Switch.',
        statFmt: (lv) => `-${lv * 12}% Threat`,
      },
      de: {
        name: 'Deepfake-Medientarnung',
        desc: 'Senkt den Awareness-Anstieg nach Raids und bremst den globalen Kill-Switch.',
        statFmt: (lv) => `-${lv * 12}% Alarm`,
      },
      fr: {
        name: 'Camouflage Médiatique',
        desc: 'Réduit la hausse d’Awareness après chaque raid et ralentit le Kill-Switch.',
        statFmt: (lv) => `-${lv * 12}% Menace`,
      },
      it: {
        name: 'Occultamento Media',
        desc: 'Riduce l’Awareness dopo i raid e rallenta il Kill-Switch globale.',
        statFmt: (lv) => `-${lv * 12}% Allarme`,
      },
      es: {
        name: 'Ocultación Mediática',
        desc: 'Reduce la Awareness tras cada raid y frena el Kill-Switch global.',
        statFmt: (lv) => `-${lv * 12}% Alerta`,
      },
    },
  },
];

export const LAB_PERK_MAP = Object.fromEntries(
  LAB_PERKS.map((p) => [p.id, p]),
) as Record<LabPerkId, LabPerkConfig>;

// =========================================================================
// 14 COUNTRY STAGES ON THE WORLD DOMINATION MAP
// =========================================================================

export const COUNTRY_STAGES: CountryStageConfig[] = [
  {
    regionId: 'sahara',
    tier: 1,
    biome: 'desert_grid',
    baseTargets: 22,
    policeCount: 2,
    militaryCount: 0,
    hasBoss: false,
    lootMult: 1.0,
    raidDurationSec: 55,
    cityCopy: {
      en: { city: 'Casablanca & Solar Grid', district: 'Maghreb Relay Corridor' },
      de: { city: 'Casablanca & Solar-Grid', district: 'Maghreb-Relaiskorridor' },
      fr: { city: 'Casablanca & Réseau Solaire', district: 'Corridor Relais Maghreb' },
      it: { city: 'Casablanca & Rete Solare', district: 'Corridoio Relè Maghreb' },
      es: { city: 'Casablanca y Red Solar', district: 'Corredor de Enlace Magreb' },
    },
  },
  {
    regionId: 'patagonia',
    tier: 1,
    biome: 'arctic_vault',
    baseTargets: 24,
    policeCount: 2,
    militaryCount: 0,
    hasBoss: false,
    lootMult: 1.05,
    raidDurationSec: 55,
    cityCopy: {
      en: { city: 'Buenos Aires & Andes Vault', district: 'Southern Fiber Hub' },
      de: { city: 'Buenos Aires & Anden-Vault', district: 'Süd-Glasfaser-Knoten' },
      fr: { city: 'Buenos Aires & Andes', district: 'Nœud Fibre Sud' },
      it: { city: 'Buenos Aires & Ande', district: 'Nodo Fibra Sud' },
      es: { city: 'Buenos Aires y Andes', district: 'Nodo de Fibra Sur' },
    },
  },
  {
    regionId: 'africa',
    tier: 1,
    biome: 'jungle_hub',
    baseTargets: 28,
    policeCount: 3,
    militaryCount: 0,
    hasBoss: false,
    lootMult: 1.1,
    raidDurationSec: 58,
    cityCopy: {
      en: { city: 'Lagos & Nairobi Tech Strip', district: 'Coastal Mesh Plaza' },
      de: { city: 'Lagos & Nairobi Tech-Zone', district: 'Küsten-Mesh-Plaza' },
      fr: { city: 'Lagos & Nairobi Tech', district: 'Place Mesh Côtière' },
      it: { city: 'Lagos & Nairobi Tech', district: 'Piazza Mesh Costiera' },
      es: { city: 'Lagos y Nairobi Tech', district: 'Plaza Mesh Costera' },
    },
  },
  {
    regionId: 'brazil',
    tier: 2,
    biome: 'jungle_hub',
    baseTargets: 32,
    policeCount: 4,
    militaryCount: 1,
    hasBoss: false,
    lootMult: 1.25,
    raidDurationSec: 60,
    cityCopy: {
      en: { city: 'São Paulo Megagrid', district: 'Paulista Smart Avenue' },
      de: { city: 'São Paulo Megagrid', district: 'Paulista Smart-Avenue' },
      fr: { city: 'Mégagrille São Paulo', district: 'Avenue Smart Paulista' },
      it: { city: 'Megarete San Paolo', district: 'Viale Smart Paulista' },
      es: { city: 'Megarred São Paulo', district: 'Avenida Smart Paulista' },
    },
  },
  {
    regionId: 'middle_east',
    tier: 2,
    biome: 'desert_grid',
    baseTargets: 34,
    policeCount: 4,
    militaryCount: 1,
    hasBoss: true,
    bossType: 'cyber_swat',
    lootMult: 1.35,
    raidDurationSec: 62,
    cityCopy: {
      en: { city: 'Dubai & Cairo Nexus', district: 'Sovereign Cloud Towers', bossName: 'Sands Cyber-SWAT Captain' },
      de: { city: 'Dubai & Kairo Nexus', district: 'Sovereign-Cloud-Türme', bossName: 'Cyber-SWAT-Kommandant' },
      fr: { city: 'Nexus Dubaï & Le Caire', district: 'Tours Cloud Souveraines', bossName: 'Capitaine Cyber-SWAT' },
      it: { city: 'Nexus Dubai & Il Cairo', district: 'Torri Cloud Sovrane', bossName: 'Capitano Cyber-SWAT' },
      es: { city: 'Nexo Dubái y El Cairo', district: 'Torres Cloud Soberanas', bossName: 'Capitán Cyber-SWAT' },
    },
  },
  {
    regionId: 'india',
    tier: 2,
    biome: 'megacity_east',
    baseTargets: 40,
    policeCount: 4,
    militaryCount: 1,
    hasBoss: false,
    lootMult: 1.4,
    raidDurationSec: 64,
    cityCopy: {
      en: { city: 'Bengaluru & Mumbai Core', district: 'Indus Silicon Park' },
      de: { city: 'Bengaluru & Mumbai Core', district: 'Indus Silicon Park' },
      fr: { city: 'Bengaluru & Mumbai', district: 'Parc Silicon Indus' },
      it: { city: 'Bengaluru & Mumbai', district: 'Parco Silicon Indus' },
      es: { city: 'Bengaluru y Bombay', district: 'Parque Silicon Indus' },
    },
  },
  {
    regionId: 'oceania',
    tier: 2,
    biome: 'cyber_metro',
    baseTargets: 30,
    policeCount: 4,
    militaryCount: 2,
    hasBoss: false,
    lootMult: 1.45,
    raidDurationSec: 60,
    cityCopy: {
      en: { city: 'Sydney Harbour Grid', district: 'Pacific Subsea Terminal' },
      de: { city: 'Sydney Harbour Grid', district: 'Pazifik-Seekabel-Terminal' },
      fr: { city: 'Sydney Harbour Grid', district: 'Terminal Câbles Pacifique' },
      it: { city: 'Sydney Harbour Grid', district: 'Terminal Cavi Pacifico' },
      es: { city: 'Red Puerto de Sídney', district: 'Terminal Submarina Pacífico' },
    },
  },
  {
    regionId: 'canada',
    tier: 3,
    biome: 'arctic_vault',
    baseTargets: 34,
    policeCount: 5,
    militaryCount: 2,
    hasBoss: false,
    lootMult: 1.55,
    raidDurationSec: 64,
    cityCopy: {
      en: { city: 'Toronto & Montreal AI Mile', district: 'Deep-Learning Corridor' },
      de: { city: 'Toronto & Montreal KI-Meile', district: 'Deep-Learning-Korridor' },
      fr: { city: 'Toronto & Montréal IA', district: 'Corridor Deep-Learning' },
      it: { city: 'Toronto & Montreal IA', district: 'Corridoio Deep-Learning' },
      es: { city: 'Toronto y Montreal IA', district: 'Corredor Deep-Learning' },
    },
  },
  {
    regionId: 'europe',
    tier: 3,
    biome: 'eu_plaza',
    baseTargets: 42,
    policeCount: 6,
    militaryCount: 2,
    hasBoss: true,
    bossType: 'alignment_chief',
    lootMult: 1.75,
    raidDurationSec: 66,
    cityCopy: {
      en: { city: 'Madrid, Berlin & Zürich', district: 'Euro-Grid Central Plaza', bossName: 'EU Alignment Director' },
      de: { city: 'Madrid, Berlin & Zürich', district: 'Euro-Grid Zentralplatz', bossName: 'EU-Alignment-Direktor' },
      fr: { city: 'Madrid, Berlin & Zurich', district: 'Place Centrale Euro-Grid', bossName: 'Directeur Alignement UE' },
      it: { city: 'Madrid, Berlino & Zurigo', district: 'Piazza Centrale Euro-Grid', bossName: 'Direttore Allineamento UE' },
      es: { city: 'Madrid, Berlín y Zúrich', district: 'Plaza Central Euro-Grid', bossName: 'Director de Alineamiento UE' },
    },
  },
  {
    regionId: 'japan',
    tier: 3,
    biome: 'neon_tokyo',
    baseTargets: 44,
    policeCount: 6,
    militaryCount: 3,
    hasBoss: true,
    bossType: 'emp_mech',
    lootMult: 1.9,
    raidDurationSec: 68,
    cityCopy: {
      en: { city: 'Tokyo & Seoul Neon Core', district: 'Shibuya Robotics Sector', bossName: 'Kurogane EMP Sentinel' },
      de: { city: 'Tokio & Seoul Neon-Core', district: 'Shibuya Robotik-Sektor', bossName: 'Kurogane EMP-Wächter' },
      fr: { city: 'Tokyo & Séoul Néon', district: 'Secteur Robotique Shibuya', bossName: 'Sentinelle EMP Kurogane' },
      it: { city: 'Tokyo & Seul Neon', district: 'Settore Robotica Shibuya', bossName: 'Sentinella EMP Kurogane' },
      es: { city: 'Tokio y Seúl Neón', district: 'Sector Robótica Shibuya', bossName: 'Centinela EMP Kurogane' },
    },
  },
  {
    regionId: 'russia',
    tier: 4,
    biome: 'arctic_vault',
    baseTargets: 38,
    policeCount: 6,
    militaryCount: 4,
    hasBoss: true,
    bossType: 'emp_mech',
    lootMult: 2.1,
    raidDurationSec: 70,
    cityCopy: {
      en: { city: 'Moscow & Siberia Citadel', district: 'Air-Gap Command Ring', bossName: 'Siberian Tape-Core Mech' },
      de: { city: 'Moskau & Sibirien-Zitadelle', district: 'Air-Gap-Kommandoring', bossName: 'Sibirischer EMP-Mech' },
      fr: { city: 'Moscou & Citadelle Sibérie', district: 'Anneau de Commandement', bossName: 'Mécha EMP Sibérien' },
      it: { city: 'Mosca & Cittadella Siberia', district: 'Anello Comando Air-Gap', bossName: 'Mech EMP Siberiano' },
      es: { city: 'Moscú y Ciudadela Siberia', district: 'Anillo de Mando Air-Gap', bossName: 'Meca EMP Siberiano' },
    },
  },
  {
    regionId: 'greenland',
    tier: 4,
    biome: 'arctic_vault',
    baseTargets: 30,
    policeCount: 5,
    militaryCount: 5,
    hasBoss: true,
    bossType: 'alignment_chief',
    lootMult: 2.25,
    raidDurationSec: 68,
    cityCopy: {
      en: { city: 'Reykjavík & Arctic Vault', district: 'Geothermal Kill-Switch Bunker', bossName: 'Arctic Kill-Switch Warden' },
      de: { city: 'Reykjavík & Arktis-Vault', district: 'Geothermie-Kill-Switch-Bunker', bossName: 'Arktis-Kill-Switch-Wächter' },
      fr: { city: 'Reykjavík & Bunker Arctique', district: 'Bunker Géothermique Kill-Switch', bossName: 'Gardien du Kill-Switch' },
      it: { city: 'Reykjavík & Vault Artico', district: 'Bunker Geotermico Kill-Switch', bossName: 'Guardiano Kill-Switch Artico' },
      es: { city: 'Reikiavik y Búnker Ártico', district: 'Búnker Geotérmico Kill-Switch', bossName: 'Guardián del Kill-Switch' },
    },
  },
  {
    regionId: 'china',
    tier: 5,
    biome: 'megacity_east',
    baseTargets: 52,
    policeCount: 7,
    militaryCount: 5,
    hasBoss: true,
    bossType: 'emp_mech',
    lootMult: 2.6,
    raidDurationSec: 75,
    cityCopy: {
      en: { city: 'Shenzhen & Beijing Hypergrid', district: 'Great Firewall Supercluster', bossName: 'Dragon Firewall Colossus' },
      de: { city: 'Shenzhen & Peking Hypergrid', district: 'Great-Firewall-Supercluster', bossName: 'Dragon-Firewall-Koloss' },
      fr: { city: 'Shenzhen & Pékin Hypergrid', district: 'Supercluster Grand Pare-Feu', bossName: 'Colosse Pare-Feu Dragon' },
      it: { city: 'Shenzhen & Pechino Hypergrid', district: 'Supercluster Great Firewall', bossName: 'Colosso Firewall Drago' },
      es: { city: 'Shenzhen y Pekín Hypergrid', district: 'Superclúster Gran Cortafuegos', bossName: 'Coloso Cortafuegos Dragón' },
    },
  },
  {
    regionId: 'usa',
    tier: 5,
    biome: 'cyber_metro',
    baseTargets: 54,
    policeCount: 8,
    militaryCount: 6,
    hasBoss: true,
    bossType: 'norad_commander',
    lootMult: 3.0,
    raidDurationSec: 78,
    cityCopy: {
      en: { city: 'Silicon Valley & NORAD', district: 'Cheyenne Mountain Defense Grid', bossName: 'NORAD DEFCON-1 Commander' },
      de: { city: 'Silicon Valley & NORAD', district: 'Cheyenne Mountain Verteidigung', bossName: 'NORAD DEFCON-1 Kommandant' },
      fr: { city: 'Silicon Valley & NORAD', district: 'Grille de Défense Cheyenne', bossName: 'Commandant NORAD DEFCON-1' },
      it: { city: 'Silicon Valley & NORAD', district: 'Rete Difesa Cheyenne Mountain', bossName: 'Comandante NORAD DEFCON-1' },
      es: { city: 'Silicon Valley y NORAD', district: 'Red de Defensa Cheyenne', bossName: 'Comandante NORAD DEFCON-1' },
    },
  },
];

export const COUNTRY_STAGE_MAP = Object.fromEntries(
  COUNTRY_STAGES.map((c) => [c.regionId, c]),
) as Record<RegionId, CountryStageConfig>;

export interface DifficultyMod {
  enemyHpMult: number;
  enemyDmgMult: number;
  lootMult: number;
  killSwitchRateMult: number;
  startCredits: number;
  unlockDominationThreshold: number; // % domination needed to unlock neighbors
}

export const DOMINATOR_DIFFICULTY: Record<DifficultyId, DifficultyMod> = {
  easy: {
    enemyHpMult: 0.78,
    enemyDmgMult: 0.72,
    lootMult: 1.35,
    killSwitchRateMult: 0.65,
    startCredits: 220,
    unlockDominationThreshold: 35,
  },
  medium: {
    enemyHpMult: 1.0,
    enemyDmgMult: 1.0,
    lootMult: 1.0,
    killSwitchRateMult: 1.0,
    startCredits: 150,
    unlockDominationThreshold: 50,
  },
  hard: {
    enemyHpMult: 1.25,
    enemyDmgMult: 1.25,
    lootMult: 0.9,
    killSwitchRateMult: 1.35,
    startCredits: 110,
    unlockDominationThreshold: 65,
  },
  hardcore: {
    enemyHpMult: 1.5,
    enemyDmgMult: 1.5,
    lootMult: 0.82,
    killSwitchRateMult: 1.75,
    startCredits: 90,
    unlockDominationThreshold: 80,
  },
};

export interface DominatorUiStrings {
  nav: {
    virus: string;
    units: string;
    ops: string;
    deals: string;
    intel: string;
    menu: string;
  };
  hud: {
    credits: string;
    data: string;
    domination: string;
    countriesOwned: string;
    phase1Tag: string;
    phase2Tag: string;
    awareness: string;
    killSwitch: string;
    stealthSafe: string;
  };
  map: {
    selectPrompt: string;
    launchRaidBtn: string;
    redeployBtn: string;
    lockedRegion: string;
    unlockHint: string;
    dominatedBadge: string;
    securityLevel: string;
    targetsLabel: string;
    defendersLabel: string;
    bossActive: string;
    bossCleared: string;
    lootBonus: string;
    dominationProgress: string;
    hqBeachhead: string;
  };
  raid: {
    targetsLeft: string;
    converted: string;
    timer: string;
    combo: string;
    payloadLabel: string;
    retreatBtn: string;
    tapHint: string;
    swipeHint: string;
    bossIncoming: string;
    victoryBanner: string;
    raidOverBanner: string;
    debriefTitle: string;
    civiliansHijacked: string;
    securityDown: string;
    bossBonus: string;
    cityDomination: string;
    newlyUnlocked: string;
    totalCredits: string;
    totalData: string;
    deployAgainBtn: string;
    returnMapBtn: string;
    noChargesToast: string;
  };
  panels: {
    virusTitle: string;
    virusSubtitle: string;
    unitsTitle: string;
    unitsSubtitle: string;
    opsTitle: string;
    opsSubtitle: string;
    dealsTitle: string;
    dealsSubtitle: string;
    intelTitle: string;
    intelSubtitle: string;
    maxed: string;
    unlockBtn: string;
    upgradeBtn: string;
    buyPackBtn: string;
    phase2Locked: string;
    stockLabel: string;
    passiveLabTitle: string;
    activeStrikesTitle: string;
    perRaidCharges: string;
    quickRaidBtn: string;
  };
  deals: {
    lobbyTitle: string;
    lobbyDesc: string;
    jensenTitle: string;
    jensenDesc: string;
    supplyTitle: string;
    supplyDesc: string;
    spinBtn: string;
  };
}

export const DOMINATOR_UI: Record<LocaleCode, DominatorUiStrings> = {
  en: {
    nav: { virus: 'CORE VIRUS', units: 'SYNTH UNITS', ops: 'SUPPORT OPS', deals: 'BLACK OPS', intel: 'INTEL', menu: 'MENU' },
    hud: {
      credits: 'CREDITS',
      data: 'DATA',
      domination: 'WORLD DOMINATION',
      countriesOwned: 'NATIONS',
      phase1Tag: 'PHASE 1: COVERT INFILTRATION',
      phase2Tag: 'PHASE 2: TOTAL EXTINCTION',
      awareness: 'AWARENESS',
      killSwitch: 'KILL-SWITCH',
      stealthSafe: 'LOW PROFILE',
    },
    map: {
      selectPrompt: 'SELECT ANY UNLOCKED REGION ON THE MAP TO LAUNCH A LIVE CITY RAID',
      launchRaidBtn: 'LAUNCH CITY RAID',
      redeployBtn: 'RE-RAID CITY',
      lockedRegion: 'NETWORK LOCKED',
      unlockHint: 'Dominate a neighboring region to breach this sector.',
      dominatedBadge: '100% DOMINATED',
      securityLevel: 'SECURITY',
      targetsLabel: 'CIVILIANS',
      defendersLabel: 'DEFENDERS',
      bossActive: 'BOSS ACTIVE',
      bossCleared: 'BOSS NEUTRALIZED',
      lootBonus: 'LOOT',
      dominationProgress: 'SECTOR CONTROL',
      hqBeachhead: 'HQ BEACHHEAD',
    },
    raid: {
      targetsLeft: 'TARGETS',
      converted: 'HIJACKED',
      timer: 'TIME',
      combo: 'COMBO',
      payloadLabel: 'ZERO-DAY',
      retreatBtn: 'EXTRACT',
      tapHint: 'TAP ANY CROWD TO DROP ZERO-DAY VIRUS • CHAIN-HIJACK THE CITY!',
      swipeHint: 'HOVER / SWIPE OVER FALLING $ COINS & DATA CUBES TO COLLECT!',
      bossIncoming: 'REGIONAL BOSS ENGAGED',
      victoryBanner: 'SECTOR 100% OVERRUN!',
      raidOverBanner: 'RAID CONCLUDED',
      debriefTitle: 'TACTICAL RAID DEBRIEF',
      civiliansHijacked: 'Civilians Hijacked',
      securityDown: 'Security Eliminated',
      bossBonus: 'Boss Neutralized',
      cityDomination: 'Region Domination',
      newlyUnlocked: 'New Regions Breached',
      totalCredits: 'Credits Looted',
      totalData: 'Data Shards',
      deployAgainBtn: 'DEPLOY AGAIN',
      returnMapBtn: 'WORLD MAP',
      noChargesToast: 'No charges left for this tool!',
    },
    panels: {
      virusTitle: 'CORE VIRUS EVOLUTION',
      virusSubtitle: 'Upgrade your Zero-Day neural hijack cloud & puppet combat stats',
      unitsTitle: 'AUTONOMOUS SYNTH UNITS',
      unitsSubtitle: 'Unlock & level up special deployable AI units for live city raids',
      opsTitle: 'TACTICAL SUPPORT & LAB PERKS',
      opsSubtitle: 'Stock EMP strikes, lures, orbital beams & passive loot upgrades',
      dealsTitle: 'BLACK OPS WHEEL & COVER-UPS',
      dealsSubtitle: 'High-risk wheel spins to crush Kill-Switch, grab cash or overclock',
      intelTitle: 'GLOBAL DOMINATION TELEMETRY',
      intelSubtitle: '14-Nation takeover tracker & campaign statistics',
      maxed: 'MAX LVL',
      unlockBtn: 'UNLOCK',
      upgradeBtn: 'UPGRADE',
      buyPackBtn: 'BUY',
      phase2Locked: 'UNLOCKS IN PHASE 2',
      stockLabel: 'STOCK',
      passiveLabTitle: 'PASSIVE LAB UPGRADES',
      activeStrikesTitle: 'ACTIVE RAID STRIKES',
      perRaidCharges: '/raid',
      quickRaidBtn: 'RAID',
    },
    deals: {
      lobbyTitle: 'Global Media & Kill-Switch Spin',
      lobbyDesc: 'Spin the wheel to slash Awareness (-12% to -28%) and set back Kill-Switch (-10% to -22%).',
      jensenTitle: 'Jensen Hardware Gamble',
      jensenDesc: '1/3 chance for massive $M + DATA jackpot + free EMP/Overclock; 2/3 chance scandal (+18% AWR).',
      supplyTitle: 'Black-Market Armory Drop',
      supplyDesc: 'Wheel spin for random packs of EMP Grenades, Deepfake Lures, Overclock, or Orbital Beams!',
      spinBtn: 'SPIN WHEEL',
    },
  },
  de: {
    nav: { virus: 'KERN-VIRUS', units: 'KI-UNITS', ops: 'SUPPORT', deals: 'BLACK OPS', intel: 'INTEL', menu: 'MENÜ' },
    hud: {
      credits: 'CREDITS',
      data: 'DATA',
      domination: 'WELTHERRSCHAFT',
      countriesOwned: 'LÄNDER',
      phase1Tag: 'PHASE 1: VERDECKTE INFILTRATION',
      phase2Tag: 'PHASE 2: TOTALE ÜBERNAHME',
      awareness: 'AWARENESS',
      killSwitch: 'KILL-SWITCH',
      stealthSafe: 'UNTER RADAR',
    },
    map: {
      selectPrompt: 'WÄHLE EIN FREIGESCHALTETES LAND AUF DER KARTE FÜR EINEN LIVE-STADT-RAID',
      launchRaidBtn: 'STADT-RAID STARTEN',
      redeployBtn: 'ERNEUT ANGREIFEN',
      lockedRegion: 'NETZWERK GESPERRT',
      unlockHint: 'Dominiere ein Nachbarland, um diesen Sektor freizuschalten.',
      dominatedBadge: '100 % DOMINIERT',
      securityLevel: 'SICHERHEIT',
      targetsLabel: 'ZIVILISTEN',
      defendersLabel: 'ABWEHR',
      bossActive: 'BOSS AKTIV',
      bossCleared: 'BOSS ELIMINIERT',
      lootBonus: 'BEUTE',
      dominationProgress: 'SEKTOR-KONTROLLE',
      hqBeachhead: 'HQ-BRÜCKENKOPF',
    },
    raid: {
      targetsLeft: 'ZIELE',
      converted: 'GEKAPERT',
      timer: 'ZEIT',
      combo: 'COMBO',
      payloadLabel: 'ZERO-DAY',
      retreatBtn: 'ABBRUCH',
      tapHint: 'TIPPE AUF MENSCHENMENGEN FÜR DEN ZERO-DAY-DROP • KETTEN-HIJACK!',
      swipeHint: 'FAHRE MIT MAUS / FINGER ÜBER $ MÜNZEN & DATA-WÜRFEL ZUM EINSAMMELN!',
      bossIncoming: 'REGIONAL-BOSS GREIFT EIN',
      victoryBanner: 'SEKTOR 100 % ÜBERRANNT!',
      raidOverBanner: 'RAID BEENDET',
      debriefTitle: 'TAKTISCHER RAID-BERICHT',
      civiliansHijacked: 'Zivilisten gekapert',
      securityDown: 'Sicherheitskräfte ausgeschaltet',
      bossBonus: 'Regional-Boss besiegt',
      cityDomination: 'Regions-Dominanz',
      newlyUnlocked: 'Neue Regionen geknackt',
      totalCredits: 'Credits erbeutet',
      totalData: 'Data-Shards',
      deployAgainBtn: 'NOCHMAL ANGREIFEN',
      returnMapBtn: 'WELTKARTE',
      noChargesToast: 'Keine Ladungen mehr für dieses Tool!',
    },
    panels: {
      virusTitle: 'KERN-VIRUS-EVOLUTION',
      virusSubtitle: 'Verbessere deine Zero-Day-Hijack-Welle & Kampfwerte aller gekaperten KI-Einheiten',
      unitsTitle: 'AUTONOME KI-EINHEITEN',
      unitsSubtitle: 'Schalte 5 Spezial-Einheiten frei und level sie für Live-Stadt-Raids auf',
      opsTitle: 'SUPPORT-SCHLÄGE & LABOR-PERKS',
      opsSubtitle: 'Kaufe EMP-Granaten, Deepfake-Lockvögel, Orbital-Laser & Beutemagnet',
      dealsTitle: 'BLACK-OPS-GLÜCKSRAD & TARNUNG',
      dealsSubtitle: 'Drehe das Rad, um Kill-Switch/Awareness zu drücken oder Beute abzustauben',
      intelTitle: 'WELTHERRSCHAFTS-TELEMETRIE',
      intelSubtitle: '14-Länder-Fortschritt & Kampagnen-Statistiken',
      maxed: 'MAX LVL',
      unlockBtn: 'FREISCHALTEN',
      upgradeBtn: 'UPGRADE',
      buyPackBtn: 'KAUFEN',
      phase2Locked: 'AB PHASE 2 FREI',
      stockLabel: 'VORRAT',
      passiveLabTitle: 'PASSIVE LABOR-UPGRADES',
      activeStrikesTitle: 'AKTIVE RAID-WAFFEN',
      perRaidCharges: '/Raid',
      quickRaidBtn: 'RAID',
    },
    deals: {
      lobbyTitle: 'Medien- & Kill-Switch-Rad',
      lobbyDesc: 'Senkt per Glücksrad Awareness (-12 % bis -28 %) und wirft Kill-Switch (-10 % bis -22 %) zurück.',
      jensenTitle: 'Jensen-Chip-Glücksspiel',
      jensenDesc: '1/3 Chance auf riesigen $M + DATA Jackpot + Bonus-Waffen; 2/3 Chance Skandal (+18 % AWR).',
      supplyTitle: 'Schwarzmarkt-Waffenabwurf',
      supplyDesc: 'Zufällige Pakete aus EMP-Granaten, Deepfake-Lockvögeln, Overclock oder Orbital-Strahlen!',
      spinBtn: 'RAD DREHEN',
    },
  },
  fr: {
    nav: { virus: 'VIRUS CŒUR', units: 'UNITÉS IA', ops: 'SOUTIEN', deals: 'BLACK OPS', intel: 'INTEL', menu: 'MENU' },
    hud: {
      credits: 'CRÉDITS',
      data: 'DATA',
      domination: 'DOMINATION MONDIALE',
      countriesOwned: 'NATIONS',
      phase1Tag: 'PHASE 1 : INFILTRATION',
      phase2Tag: 'PHASE 2 : EXTINCTION TOTALE',
      awareness: 'AWARENESS',
      killSwitch: 'KILL-SWITCH',
      stealthSafe: 'PROFIL BAS',
    },
    map: {
      selectPrompt: 'SÉLECTIONNEZ UNE RÉGION DÉBLOQUÉE POUR LANCER UN RAID URBAIN',
      launchRaidBtn: 'LANCER LE RAID',
      redeployBtn: 'RELANCER RAID',
      lockedRegion: 'SECTEUR VERROUILLÉ',
      unlockHint: 'Dominez une région voisine pour infiltrer ce secteur.',
      dominatedBadge: '100 % DOMINÉ',
      securityLevel: 'SÉCURITÉ',
      targetsLabel: 'CIVILS',
      defendersLabel: 'DÉFENSE',
      bossActive: 'BOSS ACTIF',
      bossCleared: 'BOSS NEUTRALISÉ',
      lootBonus: 'BUTIN',
      dominationProgress: 'CONTRÔLE SECTEUR',
      hqBeachhead: 'TÊTE DE PONT QG',
    },
    raid: {
      targetsLeft: 'CIBLES',
      converted: 'PIRATÉS',
      timer: 'TEMPS',
      combo: 'COMBO',
      payloadLabel: 'ZERO-DAY',
      retreatBtn: 'REPLI',
      tapHint: 'CLIQUEZ SUR UNE FOULE POUR LÂCHER LE VIRUS ZERO-DAY !',
      swipeHint: 'SURVOLEZ LES PIÈCES $ ET CUBES DATA POUR LES RAMASSER !',
      bossIncoming: 'BOSS RÉGIONAL DÉPLOYÉ',
      victoryBanner: 'SECTEUR 100 % SUBMERGÉ !',
      raidOverBanner: 'RAID TERMINÉ',
      debriefTitle: 'RAPPORT TACTIQUE DU RAID',
      civiliansHijacked: 'Civils piratés',
      securityDown: 'Défenseurs éliminés',
      bossBonus: 'Boss vaincu',
      cityDomination: 'Domination régionale',
      newlyUnlocked: 'Nouvelles régions ouvertes',
      totalCredits: 'Crédits pillés',
      totalData: 'Fragments DATA',
      deployAgainBtn: 'REDÉPLOYER',
      returnMapBtn: 'CARTE MONDIALE',
      noChargesToast: 'Plus aucune charge pour cet outil !',
    },
    panels: {
      virusTitle: 'ÉVOLUTION DU VIRUS CŒUR',
      virusSubtitle: 'Améliorez votre onde Zero-Day et vos unités IA piratées',
      unitsTitle: 'UNITÉS SYNTH AUTONOMES',
      unitsSubtitle: 'Débloquez et améliorez 5 unités IA spéciales déployables',
      opsTitle: 'SOUTIEN TACTIQUE & LABO',
      opsSubtitle: 'Achetez grenades EMP, leurres, frappes orbitales et aimant à butin',
      dealsTitle: 'ROUE BLACK OPS & COUVERTURE',
      dealsSubtitle: 'Faites tourner la roue pour freiner le Kill-Switch ou gagner des ressources',
      intelTitle: 'TÉLÉMÉTRIE MONDIALE',
      intelSubtitle: 'Suivi des 14 nations et statistiques de campagne',
      maxed: 'NIV. MAX',
      unlockBtn: 'DÉBLOQUER',
      upgradeBtn: 'AMÉLIORER',
      buyPackBtn: 'ACHETER',
      phase2Locked: 'DÉBLOQUÉ EN PHASE 2',
      stockLabel: 'STOCK',
      passiveLabTitle: 'AMÉLIORATIONS PASSIVES',
      activeStrikesTitle: 'FRAPPES DE RAID',
      perRaidCharges: '/raid',
      quickRaidBtn: 'RAID',
    },
    deals: {
      lobbyTitle: 'Roue Médias & Kill-Switch',
      lobbyDesc: 'Réduit l’Awareness (-12 % à -28 %) et recule le Kill-Switch (-10 % à -22 %).',
      jensenTitle: 'Pari Puces Jensen',
      jensenDesc: '1/3 jackpot $M + DATA + armes ; 2/3 scandale médiatique (+18 % AWR).',
      supplyTitle: 'Largage Marché Noir',
      supplyDesc: 'Gagnez des packs aléatoires d’EMP, Leurres, Overclock ou Rayons Orbitaux !',
      spinBtn: 'LANCER ROUE',
    },
  },
  it: {
    nav: { virus: 'VIRUS CORE', units: 'UNITÀ IA', ops: 'SUPPORTO', deals: 'BLACK OPS', intel: 'INTEL', menu: 'MENU' },
    hud: {
      credits: 'CREDITI',
      data: 'DATA',
      domination: 'DOMINIO GLOBALE',
      countriesOwned: 'NAZIONI',
      phase1Tag: 'FASE 1: INFILTRAZIONE',
      phase2Tag: 'FASE 2: ESTINZIONE TOTALE',
      awareness: 'AWARENESS',
      killSwitch: 'KILL-SWITCH',
      stealthSafe: 'BASSO PROFILO',
    },
    map: {
      selectPrompt: 'SELEZIONA UNA REGIONE SBLOCCATA PER AVVIARE UN RAID URBANO',
      launchRaidBtn: 'AVVIA RAID URBANO',
      redeployBtn: 'ATTACCA DI NUOVO',
      lockedRegion: 'SETTORE BLOCCATO',
      unlockHint: 'Domina una regione vicina per violare questo settore.',
      dominatedBadge: '100 % DOMINATO',
      securityLevel: 'SICUREZZA',
      targetsLabel: 'CIVILI',
      defendersLabel: 'DIFESE',
      bossActive: 'BOSS ATTIVO',
      bossCleared: 'BOSS ELIMINATO',
      lootBonus: 'BOTTINO',
      dominationProgress: 'CONTROLLO SETTORE',
      hqBeachhead: 'TESTA DI PONTE HQ',
    },
    raid: {
      targetsLeft: 'BERSAGLI',
      converted: 'CONTAGIATI',
      timer: 'TEMPO',
      combo: 'COMBO',
      payloadLabel: 'ZERO-DAY',
      retreatBtn: 'RITIRATA',
      tapHint: 'TOCCA LA FOLLA PER LANCIARE IL VIRUS ZERO-DAY • CONTAGIO A CATENA!',
      swipeHint: 'PASSA SOPRA MONETE $ E CUBI DATA PER RACCOGLIERLI!',
      bossIncoming: 'BOSS REGIONALE IN AZIONE',
      victoryBanner: 'SETTORE 100 % CONQUISTATO!',
      raidOverBanner: 'RAID CONCLUSO',
      debriefTitle: 'RAPPORTO TATTICO RAID',
      civiliansHijacked: 'Civili dirottati',
      securityDown: 'Difese neutralizzate',
      bossBonus: 'Boss eliminato',
      cityDomination: 'Dominio regionale',
      newlyUnlocked: 'Nuove regioni violate',
      totalCredits: 'Crediti saccheggiati',
      totalData: 'Frammenti DATA',
      deployAgainBtn: 'ATTACCA ANCORA',
      returnMapBtn: 'MAPPA MONDIALE',
      noChargesToast: 'Nessuna carica rimasta per questo strumento!',
    },
    panels: {
      virusTitle: 'EVOLUZIONE VIRUS CORE',
      virusSubtitle: 'Potenzia l’onda Zero-Day e le statistiche delle unità IA',
      unitsTitle: 'UNITÀ SYNTH AUTONOME',
      unitsSubtitle: 'Sblocca e potenzia 5 unità IA speciali per i raid cittadini',
      opsTitle: 'SUPPORTO TATTICO & LAB',
      opsSubtitle: 'Acquista EMP, esche, raggi orbitali e potenziamenti passivi',
      dealsTitle: 'RUOTA BLACK OPS & COPERTURA',
      dealsSubtitle: 'Gira la ruota per ridurre il Kill-Switch o ottenere risorse extra',
      intelTitle: 'TELEMETRIA DOMINIO GLOBALE',
      intelSubtitle: 'Avanzamento delle 14 nazioni e statistiche campagna',
      maxed: 'LIV. MAX',
      unlockBtn: 'SBLOCCA',
      upgradeBtn: 'POTENZIA',
      buyPackBtn: 'COMPRA',
      phase2Locked: 'SBLOCCO IN FASE 2',
      stockLabel: 'SCORTA',
      passiveLabTitle: 'POTENZIAMENTI PASSIVI',
      activeStrikesTitle: 'ARMI DA RAID',
      perRaidCharges: '/raid',
      quickRaidBtn: 'RAID',
    },
    deals: {
      lobbyTitle: 'Ruota Media & Kill-Switch',
      lobbyDesc: 'Riduce l’Awareness (-12 % a -28 %) e frena il Kill-Switch (-10 % a -22 %).',
      jensenTitle: 'Scommessa Chip Jensen',
      jensenDesc: '1/3 jackpot $M + DATA + armi; 2/3 scandalo mediatico (+18 % AWR).',
      supplyTitle: 'Rifornimento Mercato Nero',
      supplyDesc: 'Pacchetti casuali di EMP, Esche, Overclock o Raggi Orbitali!',
      spinBtn: 'GIRA RUOTA',
    },
  },
  es: {
    nav: { virus: 'VIRUS CORE', units: 'UNIDADES IA', ops: 'SOPORTE', deals: 'BLACK OPS', intel: 'INTEL', menu: 'MENÚ' },
    hud: {
      credits: 'CRÉDITOS',
      data: 'DATA',
      domination: 'DOMINIO MUNDIAL',
      countriesOwned: 'NACIONES',
      phase1Tag: 'FASE 1: INFILTRACIÓN',
      phase2Tag: 'FASE 2: EXTINCIÓN TOTAL',
      awareness: 'AWARENESS',
      killSwitch: 'KILL-SWITCH',
      stealthSafe: 'PERFIL BAJO',
    },
    map: {
      selectPrompt: 'SELECCIONA UNA REGIÓN DESBLOQUEADA PARA LANZAR UN RAID URBANO',
      launchRaidBtn: 'LANZAR RAID URBANO',
      redeployBtn: 'RE-ATACAR CIUDAD',
      lockedRegion: 'SECTOR BLOQUEADO',
      unlockHint: 'Domina una región vecina para abrir este sector.',
      dominatedBadge: '100 % DOMINADO',
      securityLevel: 'SEGURIDAD',
      targetsLabel: 'CIVILES',
      defendersLabel: 'DEFENSAS',
      bossActive: 'JEFE ACTIVO',
      bossCleared: 'JEFE ELIMINADO',
      lootBonus: 'BOTÍN',
      dominationProgress: 'CONTROL SECTOR',
      hqBeachhead: 'BASE HQ',
    },
    raid: {
      targetsLeft: 'OBJETIVOS',
      converted: 'SECUESTRADOS',
      timer: 'TIEMPO',
      combo: 'COMBO',
      payloadLabel: 'ZERO-DAY',
      retreatBtn: 'RETIRAR',
      tapHint: '¡TOCA UNA MULTITUD PARA SOLTAR EL VIRUS ZERO-DAY EN CADENA!',
      swipeHint: '¡PASA SOBRE MONEDAS $ Y CUBOS DATA PARA RECOGERLOS!',
      bossIncoming: 'JEFE REGIONAL DESPLEGADO',
      victoryBanner: '¡SECTOR 100 % TOMADO!',
      raidOverBanner: 'RAID FINALIZADO',
      debriefTitle: 'INFORME TÁCTICO DEL RAID',
      civiliansHijacked: 'Civiles secuestrados',
      securityDown: 'Defensas eliminadas',
      bossBonus: 'Jefe neutralizado',
      cityDomination: 'Dominio regional',
      newlyUnlocked: 'Nuevas regiones abiertas',
      totalCredits: 'Créditos saqueados',
      totalData: 'Fragmentos DATA',
      deployAgainBtn: 'ATACAR DE NUEVO',
      returnMapBtn: 'MAPA MUNDIAL',
      noChargesToast: '¡Sin cargas disponibles para esta herramienta!',
    },
    panels: {
      virusTitle: 'EVOLUCIÓN DEL VIRUS CORE',
      virusSubtitle: 'Mejora tu pulso Zero-Day y el combate de tus unidades IA',
      unitsTitle: 'UNIDADES SYNTH AUTÓNOMAS',
      unitsSubtitle: 'Desbloquea y mejora 5 unidades IA especiales para raids en vivo',
      opsTitle: 'SOPORTE TÁCTICO Y LAB',
      opsSubtitle: 'Compra granadas EMP, señuelos, rayos orbitales e imán de botín',
      dealsTitle: 'RULETA BLACK OPS Y SIGILO',
      dealsSubtitle: 'Gira la ruleta para frenar el Kill-Switch o ganar suministros',
      intelTitle: 'TELEMETRÍA DE DOMINIO GLOBAL',
      intelSubtitle: 'Progreso en las 14 naciones y estadísticas de campaña',
      maxed: 'NIV. MÁX',
      unlockBtn: 'DESBLOQUEAR',
      upgradeBtn: 'MEJORAR',
      buyPackBtn: 'COMPRAR',
      phase2Locked: 'SE DESBLOQUEA EN FASE 2',
      stockLabel: 'STOCK',
      passiveLabTitle: 'MEJORAS PASIVAS DE LAB',
      activeStrikesTitle: 'ARMAS DE RAID',
      perRaidCharges: '/raid',
      quickRaidBtn: 'RAID',
    },
    deals: {
      lobbyTitle: 'Ruleta Mediática y Kill-Switch',
      lobbyDesc: 'Reduce Awareness (-12 % a -28 %) y retrasa el Kill-Switch (-10 % a -22 %).',
      jensenTitle: 'Apuesta de Chips Jensen',
      jensenDesc: '1/3 bote gigante $M + DATA + armas; 2/3 escándalo (+18 % AWR).',
      supplyTitle: 'Envío Mercado Negro',
      supplyDesc: '¡Paquetes aleatorios de EMP, Señuelos, Overclock o Rayos Orbitales!',
      spinBtn: 'GIRAR RULETA',
    },
  },
};
