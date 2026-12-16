import {
  COUNTRY_STAGE_MAP,
  DOMINATOR_DIFFICULTY,
  SPECIAL_UNIT_MAP,
  VIRUS_UPGRADE_MAP,
} from '../config/dominatorData';
import type {
  BossArchetype,
  CityBiome,
  DeployToolId,
  DominatorState,
  SpecialUnitId,
  SupportItemId,
} from '../types/dominator';
import type { GamePhase, RegionId } from '../types/game';
import type { SoundCue } from '../utils/soundEngine';

export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 540;

export interface BuildingRect {
  x: number;
  y: number;
  w: number;
  h: number;
  lights: Array<{ rx: number; ry: number; color: string }>;
}

export type HumanKind = 'civilian' | 'police' | 'military' | 'boss';
export type RogueKind = 'puppet' | SpecialUnitId;

export interface RaidAgent {
  id: number;
  side: 'human' | 'rogue';
  kind: HumanKind | RogueKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  radius: number;
  attackCooldown: number;
  stunTimer: number;
  lifeLeft: number; // only used by rogue puppets/units
  maxLife: number;
  panicking: boolean;
  cloaked?: boolean;
  bobPhase: number;
  hitFlash: number;
  wanderAngle: number;
  wanderTimer: number;
  bossType?: BossArchetype;
}

export interface RaidProjectile {
  id: number;
  fromSide: 'human' | 'rogue';
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  color: string;
  life: number;
}

export interface RaidLoot {
  id: number;
  kind: 'credit' | 'data';
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  age: number;
  maxAge: number;
}

export interface RaidShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  lineWidth: number;
}

export interface RaidBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  life: number;
  maxLife: number;
}

export interface RaidParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface RaidFloatText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale?: number;
}

export interface RaidLure {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface RaidHudSnapshot {
  civiliansRemaining: number;
  civiliansTotal: number;
  civiliansHijacked: number;
  securityRemaining: number;
  securityEliminated: number;
  roguesActive: number;
  bossHpPct: number | null;
  bossDefeated: boolean;
  timeLeft: number;
  durationSec: number;
  creditsCollected: number;
  dataCollected: number;
  combo: number;
  maxCombo: number;
  payloadDropsLeft: number;
  unitCharges: Record<SpecialUnitId, number>;
  supportStock: Record<SupportItemId, number>;
  overclockTimer: number;
  finished: boolean;
  allCleared: boolean;
  hasDroppedOnce: boolean;
}

export interface RaidSession {
  regionId: RegionId;
  phase: GamePhase;
  biome: CityBiome;
  cityName: string;
  bossName?: string;
  buildings: BuildingRect[];
  agents: RaidAgent[];
  projectiles: RaidProjectile[];
  loot: RaidLoot[];
  shockwaves: RaidShockwave[];
  beams: RaidBeam[];
  particles: RaidParticle[];
  floatTexts: RaidFloatText[];
  lures: RaidLure[];

  // Player upgraded stats for this raid
  payloadRadius: number;
  infectChance: number; // 0..1
  baseUnitSpeed: number;
  baseUnitHp: number;
  baseAttackDamage: number;
  baseLifespan: number;
  lootMagnetRadius: number;
  bountyMult: number;
  stageLootMult: number;

  // Counters & inventory
  nextEntityId: number;
  civiliansTotal: number;
  civiliansHijacked: number;
  securityTotal: number;
  securityEliminated: number;
  bossSpawned: boolean;
  bossDefeated: boolean;
  creditsCollected: number;
  dataCollected: number;
  combo: number;
  comboTimer: number;
  maxCombo: number;
  payloadDropsLeft: number;
  unitCharges: Record<SpecialUnitId, number>;
  supportStock: Record<SupportItemId, number>;
  supportUsed: Partial<Record<SupportItemId, number>>;
  overclockTimer: number;
  screenShake: number;

  // Timing & status
  elapsed: number;
  durationSec: number;
  idleGraceTimer: number;
  hasDroppedOnce: boolean;
  finished: boolean;
  allCleared: boolean;

  // Pointer for live coin vacuum & targeting preview
  pointerX: number;
  pointerY: number;
  pointerActive: boolean;

  // Audio cue queue consumed by React wrapper
  pendingCues: SoundCue[];
}

interface BiomeTheme {
  ground: string;
  road: string;
  roadLine: string;
  buildingFill: string;
  buildingStroke: string;
  accent: string;
}

const BIOME_THEMES: Record<CityBiome, BiomeTheme> = {
  cyber_metro: {
    ground: '#040b14',
    road: '#071423',
    roadLine: 'rgba(34, 211, 238, 0.18)',
    buildingFill: '#081726',
    buildingStroke: 'rgba(0, 229, 255, 0.36)',
    accent: '#22d3ee',
  },
  eu_plaza: {
    ground: '#050b13',
    road: '#091522',
    roadLine: 'rgba(56, 189, 248, 0.2)',
    buildingFill: '#0b1829',
    buildingStroke: 'rgba(56, 189, 248, 0.4)',
    accent: '#38bdf8',
  },
  neon_tokyo: {
    ground: '#080514',
    road: '#110a24',
    roadLine: 'rgba(232, 121, 249, 0.22)',
    buildingFill: '#140c2b',
    buildingStroke: 'rgba(217, 70, 239, 0.42)',
    accent: '#e879f9',
  },
  desert_grid: {
    ground: '#0e0a05',
    road: '#19120a',
    roadLine: 'rgba(251, 191, 36, 0.2)',
    buildingFill: '#1c150c',
    buildingStroke: 'rgba(245, 158, 11, 0.4)',
    accent: '#fbbf24',
  },
  arctic_vault: {
    ground: '#040c12',
    road: '#091924',
    roadLine: 'rgba(125, 211, 252, 0.22)',
    buildingFill: '#0a1f2e',
    buildingStroke: 'rgba(125, 211, 252, 0.42)',
    accent: '#7dd3fc',
  },
  jungle_hub: {
    ground: '#040e0b',
    road: '#091a14',
    roadLine: 'rgba(52, 211, 153, 0.2)',
    buildingFill: '#0a1f18',
    buildingStroke: 'rgba(16, 185, 129, 0.4)',
    accent: '#34d399',
  },
  megacity_east: {
    ground: '#0b040c',
    road: '#160917',
    roadLine: 'rgba(251, 113, 133, 0.2)',
    buildingFill: '#1a0b1c',
    buildingStroke: 'rgba(244, 63, 94, 0.4)',
    accent: '#fb7185',
  },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function distSq(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

function generateCityBuildings(biome: CityBiome, seed: number): BuildingRect[] {
  const theme = BIOME_THEMES[biome];
  // 4-column × 3-row city blocks with wide avenues + open central plaza for Infectonator crowds!
  const templates: Array<{ x: number; y: number; w: number; h: number }> = [
    { x: 52, y: 46, w: 148, h: 86 },
    { x: 266, y: 42, w: 144, h: 78 },
    { x: 550, y: 42, w: 144, h: 78 },
    { x: 760, y: 46, w: 148, h: 86 },

    { x: 54, y: 214, w: 122, h: 108 },
    { x: 784, y: 214, w: 122, h: 108 },

    { x: 52, y: 404, w: 148, h: 86 },
    { x: 266, y: 416, w: 144, h: 78 },
    { x: 550, y: 416, w: 144, h: 78 },
    { x: 760, y: 404, w: 148, h: 86 },
  ];

  // Add 2 flanking mid-plaza kiosks for variety based on seed
  if (seed % 2 === 0) {
    templates.push(
      { x: 288, y: 232, w: 72, h: 72 },
      { x: 600, y: 232, w: 72, h: 72 },
    );
  } else {
    templates.push(
      { x: 424, y: 174, w: 112, h: 46 },
      { x: 424, y: 320, w: 112, h: 46 },
    );
  }

  return templates.map((b, idx) => {
    const lights: Array<{ rx: number; ry: number; color: string }> = [];
    const cols = Math.max(2, Math.floor(b.w / 32));
    const rows = Math.max(1, Math.floor(b.h / 30));
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if ((c + r + idx + seed) % 3 !== 0) {
          lights.push({
            rx: 12 + c * ((b.w - 24) / Math.max(1, cols - 1 || 1)),
            ry: 12 + r * ((b.h - 24) / Math.max(1, rows - 1 || 1)),
            color: (c + idx) % 4 === 0 ? '#fbbf24' : theme.accent,
          });
        }
      }
    }
    return { ...b, lights };
  });
}

function pointInsideAnyBuilding(
  x: number,
  y: number,
  pad: number,
  buildings: BuildingRect[],
): boolean {
  for (const b of buildings) {
    if (
      x >= b.x - pad &&
      x <= b.x + b.w + pad &&
      y >= b.y - pad &&
      y <= b.y + b.h + pad
    ) {
      return true;
    }
  }
  return false;
}

function findOpenStreetPoint(
  buildings: BuildingRect[],
  preferCenter = false,
): { x: number; y: number } {
  for (let i = 0; i < 60; i++) {
    const x = preferCenter
      ? 220 + Math.random() * 520
      : 42 + Math.random() * (ARENA_WIDTH - 84);
    const y = preferCenter
      ? 120 + Math.random() * 300
      : 42 + Math.random() * (ARENA_HEIGHT - 84);
    if (!pointInsideAnyBuilding(x, y, 16, buildings)) {
      return { x, y };
    }
  }
  return { x: ARENA_WIDTH / 2, y: ARENA_HEIGHT / 2 };
}

function pushOutOfBuildings(
  agent: RaidAgent,
  buildings: BuildingRect[],
): void {
  const r = agent.radius + 2;
  for (const b of buildings) {
    const closestX = clamp(agent.x, b.x, b.x + b.w);
    const closestY = clamp(agent.y, b.y, b.y + b.h);
    const dx = agent.x - closestX;
    const dy = agent.y - closestY;
    const d2 = dx * dx + dy * dy;
    if (d2 < r * r) {
      if (d2 > 0.001) {
        const d = Math.sqrt(d2);
        const push = r - d;
        agent.x += (dx / d) * push;
        agent.y += (dy / d) * push;
      } else {
        // Inside rectangle center — eject along nearest edge
        const left = agent.x - b.x;
        const right = b.x + b.w - agent.x;
        const top = agent.y - b.y;
        const bottom = b.y + b.h - agent.y;
        const m = Math.min(left, right, top, bottom);
        if (m === left) agent.x = b.x - r;
        else if (m === right) agent.x = b.x + b.w + r;
        else if (m === top) agent.y = b.y - r;
        else agent.y = b.y + b.h + r;
      }
    }
  }
  agent.x = clamp(agent.x, 18, ARENA_WIDTH - 18);
  agent.y = clamp(agent.y, 18, ARENA_HEIGHT - 18);
}

export function createRaidSession(
  state: DominatorState,
  regionId: RegionId,
): RaidSession {
  const stage = COUNTRY_STAGE_MAP[regionId];
  const diff = DOMINATOR_DIFFICULTY[state.difficulty] ?? DOMINATOR_DIFFICULTY.medium;
  const cityCopy =
    stage.cityCopy[state.settings.locale] ?? stage.cityCopy.en;
  const seed = regionId.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const buildings = generateCityBuildings(stage.biome, seed);

  const vRadius = VIRUS_UPGRADE_MAP.radius.values[(state.virusLevels.radius ?? 1) - 1];
  const vInfect =
    VIRUS_UPGRADE_MAP.infectChance.values[(state.virusLevels.infectChance ?? 1) - 1] / 100;
  const vSpeed = VIRUS_UPGRADE_MAP.unitSpeed.values[(state.virusLevels.unitSpeed ?? 1) - 1];
  const vHp = VIRUS_UPGRADE_MAP.unitHp.values[(state.virusLevels.unitHp ?? 1) - 1];
  const vDmg = VIRUS_UPGRADE_MAP.attackPower.values[(state.virusLevels.attackPower ?? 1) - 1];
  const vLife = VIRUS_UPGRADE_MAP.lifespan.values[(state.virusLevels.lifespan ?? 1) - 1];

  const payloadDropsLeft = 2 + (state.labPerkLevels.extra_payload ?? 0);
  const lootMagnetRadius = 90 + (state.labPerkLevels.loot_magnet ?? 0) * 48;
  const bountyMult =
    (1 + (state.labPerkLevels.bounty_hack ?? 0) * 0.2) * diff.lootMult;

  const unitCharges: Record<SpecialUnitId, number> = {
    runner: 0,
    titan: 0,
    bomber: 0,
    spectre: 0,
    omega: 0,
  };
  for (const id of Object.keys(unitCharges) as SpecialUnitId[]) {
    const lv = state.unitLevels[id] ?? 0;
    if (lv > 0) {
      unitCharges[id] = SPECIAL_UNIT_MAP[id].chargesPerLevel[lv - 1] ?? 1;
    }
  }

  const agents: RaidAgent[] = [];
  let nextEntityId = 1;

  // Spawn dense clusters of civilians so first virus click immediately feels explosive!
  for (let i = 0; i < stage.baseTargets; i++) {
    const pt = findOpenStreetPoint(buildings, i < Math.ceil(stage.baseTargets * 0.65));
    agents.push({
      id: nextEntityId++,
      side: 'human',
      kind: 'civilian',
      x: pt.x,
      y: pt.y,
      vx: 0,
      vy: 0,
      hp: 26 * diff.enemyHpMult,
      maxHp: 26 * diff.enemyHpMult,
      speed: 38 + Math.random() * 14,
      damage: 0,
      radius: 7.5,
      attackCooldown: 0,
      stunTimer: 0,
      lifeLeft: 999,
      maxLife: 999,
      panicking: false,
      bobPhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 0.8 + Math.random() * 2.2,
    });
  }

  // Awareness adds extra patrolling security in high-alert worlds
  const extraPolice = state.awareness >= 55 ? 2 : state.awareness >= 30 ? 1 : 0;
  const totalPolice = stage.policeCount + extraPolice;
  const totalMilitary = stage.militaryCount + (state.phase === 2 ? 1 : 0);

  for (let i = 0; i < totalPolice; i++) {
    const pt = findOpenStreetPoint(buildings, false);
    agents.push({
      id: nextEntityId++,
      side: 'human',
      kind: 'police',
      x: pt.x,
      y: pt.y,
      vx: 0,
      vy: 0,
      hp: 65 * diff.enemyHpMult,
      maxHp: 65 * diff.enemyHpMult,
      speed: 52,
      damage: 11 * diff.enemyDmgMult,
      radius: 8.5,
      attackCooldown: 0.4 + Math.random() * 0.5,
      stunTimer: 0,
      lifeLeft: 999,
      maxLife: 999,
      panicking: false,
      bobPhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
    });
  }

  for (let i = 0; i < totalMilitary; i++) {
    const pt = findOpenStreetPoint(buildings, false);
    agents.push({
      id: nextEntityId++,
      side: 'human',
      kind: 'military',
      x: pt.x,
      y: pt.y,
      vx: 0,
      vy: 0,
      hp: 135 * diff.enemyHpMult,
      maxHp: 135 * diff.enemyHpMult,
      speed: 48,
      damage: 19 * diff.enemyDmgMult,
      radius: 9.5,
      attackCooldown: 0.5 + Math.random() * 0.4,
      stunTimer: 0,
      lifeLeft: 999,
      maxLife: 999,
      panicking: false,
      bobPhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      wanderAngle: Math.random() * Math.PI * 2,
      wanderTimer: 1 + Math.random() * 2,
    });
  }

  // Spawn Regional Boss if region has an undefeated boss (or on Tier 5 replays!)
  const shouldSpawnBoss =
    stage.hasBoss &&
    (!state.regions[regionId].bossDefeated || stage.tier >= 5);
  if (shouldSpawnBoss) {
    const bossHp = (340 + stage.tier * 110) * diff.enemyHpMult;
    agents.push({
      id: nextEntityId++,
      side: 'human',
      kind: 'boss',
      bossType: stage.bossType ?? 'cyber_swat',
      x: ARENA_WIDTH / 2,
      y: ARENA_HEIGHT / 2,
      vx: 0,
      vy: 0,
      hp: bossHp,
      maxHp: bossHp,
      speed: 44,
      damage: (24 + stage.tier * 4) * diff.enemyDmgMult,
      radius: 15,
      attackCooldown: 0.8,
      stunTimer: 0,
      lifeLeft: 999,
      maxLife: 999,
      panicking: false,
      bobPhase: 0,
      hitFlash: 0,
      wanderAngle: 0,
      wanderTimer: 1.2,
    });
  }

  return {
    regionId,
    phase: state.phase,
    biome: stage.biome,
    cityName: cityCopy.city,
    bossName: cityCopy.bossName,
    buildings,
    agents,
    projectiles: [],
    loot: [],
    shockwaves: [],
    beams: [],
    particles: [],
    floatTexts: [],
    lures: [],

    payloadRadius: vRadius,
    infectChance: vInfect,
    baseUnitSpeed: vSpeed,
    baseUnitHp: vHp,
    baseAttackDamage: vDmg,
    baseLifespan: vLife,
    lootMagnetRadius,
    bountyMult,
    stageLootMult: stage.lootMult,

    nextEntityId,
    civiliansTotal: stage.baseTargets,
    civiliansHijacked: 0,
    securityTotal: totalPolice + totalMilitary + (shouldSpawnBoss ? 1 : 0),
    securityEliminated: 0,
    bossSpawned: shouldSpawnBoss,
    bossDefeated: false,
    creditsCollected: 0,
    dataCollected: 0,
    combo: 0,
    comboTimer: 0,
    maxCombo: 0,
    payloadDropsLeft,
    unitCharges,
    supportStock: { ...state.supportInventory },
    supportUsed: {},
    overclockTimer: 0,
    screenShake: 0,

    elapsed: 0,
    durationSec: stage.raidDurationSec,
    idleGraceTimer: 0,
    hasDroppedOnce: false,
    finished: false,
    allCleared: false,

    pointerX: ARENA_WIDTH / 2,
    pointerY: ARENA_HEIGHT / 2,
    pointerActive: false,

    pendingCues: shouldSpawnBoss ? ['boss_alert'] : [],
  };
}

function queueCue(session: RaidSession, cue: SoundCue): void {
  if (session.pendingCues.length < 5 && !session.pendingCues.includes(cue)) {
    session.pendingCues.push(cue);
  }
}

function spawnParticles(
  session: RaidSession,
  x: number,
  y: number,
  color: string,
  count: number,
  speedScale = 1,
): void {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = (35 + Math.random() * 115) * speedScale;
    session.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: 2 + Math.random() * 2.8,
      color,
      life: 0.35 + Math.random() * 0.35,
      maxLife: 0.7,
    });
  }
  if (session.particles.length > 260) {
    session.particles.splice(0, session.particles.length - 260);
  }
}

function spawnFloat(
  session: RaidSession,
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1,
): void {
  session.floatTexts.push({
    x,
    y,
    text,
    color,
    life: 0.95,
    maxLife: 0.95,
    scale,
  });
  if (session.floatTexts.length > 42) {
    session.floatTexts.shift();
  }
}

function spawnLootBurst(
  session: RaidSession,
  x: number,
  y: number,
  creditCount: number,
  creditValueEach: number,
  dataCount = 0,
): void {
  for (let i = 0; i < creditCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 55 + Math.random() * 85;
    session.loot.push({
      id: session.nextEntityId++,
      kind: 'credit',
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 25,
      value: Math.max(3, Math.round(creditValueEach)),
      age: 0,
      maxAge: 14,
    });
  }
  for (let i = 0; i < dataCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 75;
    session.loot.push({
      id: session.nextEntityId++,
      kind: 'data',
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 30,
      value: 2,
      age: 0,
      maxAge: 16,
    });
  }
}

function bumpCombo(session: RaidSession): number {
  session.combo += 1;
  session.comboTimer = 3.2;
  if (session.combo > session.maxCombo) {
    session.maxCombo = session.combo;
  }
  return Math.min(2.2, 1 + Math.floor(session.combo / 4) * 0.25);
}

function convertHumanToPuppet(
  session: RaidSession,
  target: RaidAgent,
): void {
  const wasCivilian = target.kind === 'civilian';
  const wasSecurity = !wasCivilian;
  const wasBoss = target.kind === 'boss';

  const comboMult = bumpCombo(session);
  const baseVal =
    (wasBoss ? 28 : wasSecurity ? 12 : 7) *
    session.stageLootMult *
    session.bountyMult *
    comboMult;

  if (wasCivilian) {
    session.civiliansHijacked += 1;
    spawnLootBurst(session, target.x, target.y, 2, baseVal, Math.random() < 0.16 ? 1 : 0);
  } else {
    session.securityEliminated += 1;
    if (wasBoss) {
      session.bossDefeated = true;
      session.screenShake = Math.max(session.screenShake, 12);
      spawnLootBurst(session, target.x, target.y, 10, baseVal, 5);
      spawnFloat(session, target.x, target.y - 18, 'BOSS NEUTRALIZED!', '#f43f5e', 1.35);
      queueCue(session, 'emp_blast');
    } else {
      spawnLootBurst(session, target.x, target.y, 3, baseVal, Math.random() < 0.45 ? 1 : 0);
    }
  }

  const color = session.phase === 2 ? '#ff2d55' : '#22d3ee';
  spawnParticles(session, target.x, target.y, color, wasBoss ? 28 : 11);
  if (session.combo >= 4 && session.combo % 3 === 0) {
    spawnFloat(session, target.x, target.y - 14, `COMBO ×${session.combo}!`, '#fbbf24', 1.15);
  } else if (wasCivilian) {
    spawnFloat(session, target.x, target.y - 10, 'HIJACKED!', color, 0.92);
  }
  queueCue(session, 'hijack');

  // Transform civilian (or defeated guard) right into an autonomous Rogue AI Puppet!
  target.side = 'rogue';
  target.kind = 'puppet';
  target.hp = session.baseUnitHp * (wasSecurity ? 1.15 : 1);
  target.maxHp = target.hp;
  target.speed = session.baseUnitSpeed * (0.94 + Math.random() * 0.16);
  target.damage = session.baseAttackDamage;
  target.radius = 8.5;
  target.stunTimer = 0;
  target.panicking = false;
  target.lifeLeft = session.baseLifespan * (0.92 + Math.random() * 0.2);
  target.maxLife = target.lifeLeft;
  target.attackCooldown = 0.15;
  target.hitFlash = 0.25;
}

function spawnSpecialUnit(
  session: RaidSession,
  unitId: SpecialUnitId,
  x: number,
  y: number,
  unitLevel: number,
): void {
  const cfg = SPECIAL_UNIT_MAP[unitId];
  const scale = 1 + Math.max(0, unitLevel - 1) * 0.24;
  const spawnX = clamp(x, 26, ARENA_WIDTH - 26);
  const spawnY = clamp(y, 26, ARENA_HEIGHT - 26);

  const agent: RaidAgent = {
    id: session.nextEntityId++,
    side: 'rogue',
    kind: unitId,
    x: spawnX,
    y: spawnY,
    vx: 0,
    vy: 0,
    hp: cfg.baseHp * scale,
    maxHp: cfg.baseHp * scale,
    speed: cfg.baseSpeed * (1 + Math.max(0, unitLevel - 1) * 0.08),
    damage: cfg.baseDamage * scale,
    radius: unitId === 'omega' ? 14 : unitId === 'titan' ? 12.5 : 9.5,
    attackCooldown: 0.15,
    stunTimer: 0,
    lifeLeft: session.baseLifespan * (unitId === 'omega' ? 1.9 : unitId === 'titan' ? 1.55 : 1.25),
    maxLife: session.baseLifespan * (unitId === 'omega' ? 1.9 : unitId === 'titan' ? 1.55 : 1.25),
    panicking: false,
    cloaked: unitId === 'spectre',
    bobPhase: Math.random() * Math.PI * 2,
    hitFlash: 0.2,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 0.8,
  };
  pushOutOfBuildings(agent, session.buildings);
  session.agents.push(agent);

  const color =
    unitId === 'titan'
      ? '#fbbf24'
      : unitId === 'bomber'
        ? '#fb7185'
        : unitId === 'spectre'
          ? '#34d399'
          : unitId === 'omega'
            ? '#e879f9'
            : '#22d3ee';

  session.shockwaves.push({
    x: agent.x,
    y: agent.y,
    radius: 8,
    maxRadius: 48,
    color,
    alpha: 0.9,
    lineWidth: 2.5,
  });
  spawnParticles(session, agent.x, agent.y, color, 14);
  spawnFloat(session, agent.x, agent.y - 16, cfg.copy.en.name, color, 1.0);
  queueCue(session, 'unit_deploy');
}

function triggerBomberDetonation(
  session: RaidSession,
  bomber: RaidAgent,
): void {
  const blastR = 115;
  bomber.hp = 0;
  bomber.lifeLeft = 0;
  session.screenShake = Math.max(session.screenShake, 9);
  session.shockwaves.push({
    x: bomber.x,
    y: bomber.y,
    radius: 10,
    maxRadius: blastR,
    color: '#fb7185',
    alpha: 1,
    lineWidth: 4,
  });
  spawnParticles(session, bomber.x, bomber.y, '#fb7185', 26, 1.3);
  spawnFloat(session, bomber.x, bomber.y - 16, 'EMP DETONATION!', '#fb7185', 1.2);
  queueCue(session, 'emp_blast');

  for (const other of session.agents) {
    if (other.side !== 'human' || other.hp <= 0) continue;
    if (distSq(bomber.x, bomber.y, other.x, other.y) <= blastR * blastR) {
      if (other.kind === 'civilian') {
        convertHumanToPuppet(session, other);
      } else {
        other.hp -= bomber.damage;
        other.stunTimer = Math.max(other.stunTimer, 3.0);
        other.hitFlash = 0.35;
        if (other.hp <= 0) {
          convertHumanToPuppet(session, other);
        }
      }
    }
  }
}

export function deployRaidTool(
  session: RaidSession,
  tool: DeployToolId,
  x: number,
  y: number,
  unitLevels: Record<SpecialUnitId, number>,
): { deployed: boolean; outOfCharges?: boolean } {
  if (session.finished) return { deployed: false };

  const tx = clamp(x, 22, ARENA_WIDTH - 22);
  const ty = clamp(y, 22, ARENA_HEIGHT - 22);

  if (tool === 'payload') {
    if (session.payloadDropsLeft <= 0) {
      queueCue(session, 'warning');
      return { deployed: false, outOfCharges: true };
    }
    session.payloadDropsLeft -= 1;
    session.hasDroppedOnce = true;
    session.idleGraceTimer = 0;
    session.screenShake = Math.max(session.screenShake, 6);

    const waveColor = session.phase === 2 ? '#ff2d55' : '#00e5ff';
    session.shockwaves.push({
      x: tx,
      y: ty,
      radius: 10,
      maxRadius: session.payloadRadius,
      color: waveColor,
      alpha: 1,
      lineWidth: 3.5,
    });
    spawnParticles(session, tx, ty, waveColor, 22, 1.15);
    queueCue(session, 'virus_drop');

    const r2 = session.payloadRadius * session.payloadRadius;
    let converted = 0;
    const civiliansInBlast: RaidAgent[] = [];
    for (const a of session.agents) {
      if (a.side !== 'human' || a.hp <= 0) continue;
      if (distSq(tx, ty, a.x, a.y) <= r2) {
        if (a.kind === 'civilian') {
          civiliansInBlast.push(a);
        } else {
          a.hp -= session.baseAttackDamage * 1.4;
          a.stunTimer = Math.max(a.stunTimer, 1.4);
          a.hitFlash = 0.25;
          if (a.hp <= 0) {
            convertHumanToPuppet(session, a);
            converted += 1;
          }
        }
      }
    }

    // Guarantee satisfying Infectonator instant chain reaction!
    civiliansInBlast.forEach((civ, idx) => {
      if (idx < 3 || Math.random() < Math.max(0.75, session.infectChance)) {
        convertHumanToPuppet(session, civ);
        converted += 1;
      } else {
        civ.panicking = true;
        civ.hp -= 12;
      }
    });

    // If player clicked empty street, still spawn 1 starter Cyber-Drone so no drop is wasted!
    if (converted === 0) {
      const starter: RaidAgent = {
        id: session.nextEntityId++,
        side: 'rogue',
        kind: 'puppet',
        x: tx,
        y: ty,
        vx: 0,
        vy: 0,
        hp: session.baseUnitHp,
        maxHp: session.baseUnitHp,
        speed: session.baseUnitSpeed * 1.1,
        damage: session.baseAttackDamage,
        radius: 8.5,
        attackCooldown: 0.15,
        stunTimer: 0,
        lifeLeft: session.baseLifespan,
        maxLife: session.baseLifespan,
        panicking: false,
        bobPhase: 0,
        hitFlash: 0.2,
        wanderAngle: 0,
        wanderTimer: 0.5,
      };
      pushOutOfBuildings(starter, session.buildings);
      session.agents.push(starter);
      spawnFloat(session, tx, ty - 14, 'ZERO-DAY DEPLOYED', waveColor, 1.0);
    }
    return { deployed: true };
  }

  // Special AI Units
  if (
    tool === 'runner' ||
    tool === 'titan' ||
    tool === 'bomber' ||
    tool === 'spectre' ||
    tool === 'omega'
  ) {
    if ((session.unitCharges[tool] ?? 0) <= 0) {
      queueCue(session, 'warning');
      return { deployed: false, outOfCharges: true };
    }
    session.unitCharges[tool] -= 1;
    session.hasDroppedOnce = true;
    session.idleGraceTimer = 0;
    spawnSpecialUnit(session, tool, tx, ty, unitLevels[tool] ?? 1);
    return { deployed: true };
  }

  // Active Tactical Support Strikes
  const stock = session.supportStock[tool] ?? 0;
  if (stock <= 0) {
    queueCue(session, 'warning');
    return { deployed: false, outOfCharges: true };
  }
  session.supportStock[tool] = stock - 1;
  session.supportUsed[tool] = (session.supportUsed[tool] ?? 0) + 1;
  session.hasDroppedOnce = true;

  if (tool === 'emp_grenade') {
    const r = 155;
    session.screenShake = Math.max(session.screenShake, 10);
    session.shockwaves.push({
      x: tx,
      y: ty,
      radius: 12,
      maxRadius: r,
      color: '#38bdf8',
      alpha: 1,
      lineWidth: 4,
    });
    spawnParticles(session, tx, ty, '#38bdf8', 28, 1.35);
    spawnFloat(session, tx, ty - 16, 'EMP SHOCKWAVE!', '#38bdf8', 1.2);
    queueCue(session, 'emp_blast');
    for (const a of session.agents) {
      if (a.side !== 'human' || a.hp <= 0) continue;
      if (distSq(tx, ty, a.x, a.y) <= r * r) {
        a.stunTimer = Math.max(a.stunTimer, 4.5);
        a.hp -= a.kind === 'civilian' ? 14 : 95;
        a.hitFlash = 0.35;
        if (a.hp <= 0) {
          convertHumanToPuppet(session, a);
        }
      }
    }
  } else if (tool === 'deepfake_lure') {
    session.lures.push({ x: tx, y: ty, life: 8.5, maxLife: 8.5 });
    session.shockwaves.push({
      x: tx,
      y: ty,
      radius: 10,
      maxRadius: 190,
      color: '#34d399',
      alpha: 0.9,
      lineWidth: 2.5,
    });
    spawnFloat(session, tx, ty - 16, 'DEEPFAKE LURE ACTIVE', '#34d399', 1.1);
    queueCue(session, 'unit_deploy');
  } else if (tool === 'overclock_pulse') {
    session.overclockTimer = 8.0;
    session.screenShake = Math.max(session.screenShake, 5);
    session.shockwaves.push({
      x: ARENA_WIDTH / 2,
      y: ARENA_HEIGHT / 2,
      radius: 20,
      maxRadius: 520,
      color: '#fbbf24',
      alpha: 0.85,
      lineWidth: 3.5,
    });
    for (const a of session.agents) {
      if (a.side === 'rogue' && a.hp > 0) {
        a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.45);
        a.lifeLeft = Math.min(a.maxLife, a.lifeLeft + 6);
        spawnParticles(session, a.x, a.y, '#fbbf24', 6);
      }
    }
    spawnFloat(session, ARENA_WIDTH / 2, ARENA_HEIGHT / 2 - 20, 'SWARM OVERCLOCK ×1.8!', '#fbbf24', 1.3);
    queueCue(session, 'upgrade');
  } else if (tool === 'orbital_beam') {
    const r = 145;
    session.screenShake = Math.max(session.screenShake, 14);
    session.beams.push({
      x1: tx,
      y1: 0,
      x2: tx,
      y2: ty,
      color: '#ff2d55',
      width: 34,
      life: 0.75,
      maxLife: 0.75,
    });
    session.shockwaves.push({
      x: tx,
      y: ty,
      radius: 14,
      maxRadius: r,
      color: '#ff2d55',
      alpha: 1,
      lineWidth: 5,
    });
    spawnParticles(session, tx, ty, '#ff2d55', 38, 1.6);
    spawnFloat(session, tx, ty - 20, 'ORBITAL PLASMA STRIKE!', '#ff2d55', 1.35);
    queueCue(session, 'orbital_beam');

    for (const a of session.agents) {
      if (a.side !== 'human' || a.hp <= 0) continue;
      if (distSq(tx, ty, a.x, a.y) <= r * r) {
        a.hp -= 280;
        a.hitFlash = 0.4;
        if (a.hp <= 0) {
          convertHumanToPuppet(session, a);
        } else {
          a.stunTimer = Math.max(a.stunTimer, 2.5);
        }
      }
    }
    spawnLootBurst(session, tx, ty, 5, 16 * session.stageLootMult * session.bountyMult, 2);
  }

  return { deployed: true };
}

export function updateRaidPointer(
  session: RaidSession,
  x: number,
  y: number,
  active: boolean,
): void {
  session.pointerX = clamp(x, 0, ARENA_WIDTH);
  session.pointerY = clamp(y, 0, ARENA_HEIGHT);
  session.pointerActive = active;
}

export function stepRaidSession(session: RaidSession, dt: number): void {
  if (session.finished || dt <= 0) return;

  session.elapsed += dt;
  if (session.overclockTimer > 0) {
    session.overclockTimer = Math.max(0, session.overclockTimer - dt);
  }
  if (session.comboTimer > 0) {
    session.comboTimer -= dt;
    if (session.comboTimer <= 0) session.combo = 0;
  }
  if (session.screenShake > 0) {
    session.screenShake = Math.max(0, session.screenShake - dt * 28);
  }

  // Update Lures
  for (let i = session.lures.length - 1; i >= 0; i--) {
    session.lures[i].life -= dt;
    if (session.lures[i].life <= 0) {
      session.lures.splice(i, 1);
    }
  }

  const overclockSpeedMult = session.overclockTimer > 0 ? 1.65 : 1;
  const overclockDmgMult = session.overclockTimer > 0 ? 1.8 : 1;

  const humans: RaidAgent[] = [];
  const rogues: RaidAgent[] = [];
  for (const a of session.agents) {
    if (a.hp <= 0) continue;
    if (a.side === 'human') humans.push(a);
    else rogues.push(a);
  }

  // Step Rogue AI Units
  for (const r of rogues) {
    r.lifeLeft -= dt;
    if (r.lifeLeft <= 0) {
      r.hp = 0;
      spawnParticles(session, r.x, r.y, '#64748b', 5, 0.5);
      continue;
    }
    if (r.hitFlash > 0) r.hitFlash = Math.max(0, r.hitFlash - dt);
    if (r.attackCooldown > 0) r.attackCooldown -= dt;

    // Omega Avatar radiates periodic neural hijack aura!
    if (r.kind === 'omega' && r.attackCooldown <= 0 && humans.length > 0) {
      let nearest: RaidAgent | null = null;
      let bestD2 = 210 * 210;
      for (const h of humans) {
        if (h.hp <= 0) continue;
        const d2 = distSq(r.x, r.y, h.x, h.y);
        if (d2 < bestD2) {
          bestD2 = d2;
          nearest = h;
        }
      }
      if (nearest) {
        r.attackCooldown = 0.55;
        session.beams.push({
          x1: r.x,
          y1: r.y,
          x2: nearest.x,
          y2: nearest.y,
          color: '#e879f9',
          width: 4,
          life: 0.22,
          maxLife: 0.22,
        });
        nearest.hp -= r.damage * overclockDmgMult;
        nearest.hitFlash = 0.2;
        if (nearest.hp <= 0) {
          convertHumanToPuppet(session, nearest);
        }
      }
    }

    // Target selection (Bomber & Spectre prefer security/bosses; Runner/Puppet chase closest civilian)
    let target: RaidAgent | null = null;
    let bestScore = Infinity;
    for (const h of humans) {
      if (h.hp <= 0) continue;
      const d = Math.sqrt(distSq(r.x, r.y, h.x, h.y));
      let weight = 1;
      if (r.kind === 'bomber' || r.kind === 'titan' || r.kind === 'spectre') {
        weight = h.kind === 'boss' ? 0.45 : h.kind !== 'civilian' ? 0.65 : 1.15;
      } else {
        weight = h.kind === 'civilian' ? 0.75 : 1.1;
      }
      const score = d * weight;
      if (score < bestScore) {
        bestScore = score;
        target = h;
      }
    }

    if (target) {
      const dx = target.x - r.x;
      const dy = target.y - r.y;
      const d = Math.hypot(dx, dy) || 1;
      const reach = r.radius + target.radius + 6;
      if (d <= reach) {
        if (r.kind === 'bomber') {
          triggerBomberDetonation(session, r);
          continue;
        }
        if (r.attackCooldown <= 0) {
          r.attackCooldown = r.kind === 'runner' ? 0.34 : 0.48;
          r.cloaked = false;
          const critMult =
            r.kind === 'spectre' && target.kind !== 'civilian' ? 2.1 : 1;
          const dmg = r.damage * overclockDmgMult * critMult;
          target.hp -= dmg;
          target.hitFlash = 0.22;
          spawnParticles(session, target.x, target.y, '#fbbf24', 4, 0.6);

          if (
            target.kind === 'civilian' &&
            (target.hp <= 0 || Math.random() < session.infectChance)
          ) {
            convertHumanToPuppet(session, target);
          } else if (target.hp <= 0) {
            convertHumanToPuppet(session, target);
          }
        }
      } else {
        const sp = r.speed * overclockSpeedMult;
        r.vx = (dx / d) * sp;
        r.vy = (dy / d) * sp;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.bobPhase += dt * 13;
        pushOutOfBuildings(r, session.buildings);
      }
    } else {
      r.wanderTimer -= dt;
      if (r.wanderTimer <= 0) {
        r.wanderAngle = Math.random() * Math.PI * 2;
        r.wanderTimer = 1 + Math.random() * 1.4;
      }
      r.x += Math.cos(r.wanderAngle) * r.speed * 0.55 * dt;
      r.y += Math.sin(r.wanderAngle) * r.speed * 0.55 * dt;
      r.bobPhase += dt * 8;
      pushOutOfBuildings(r, session.buildings);
    }
  }

  // Step Humans (Civilians flee or follow Lures; Police/Military/Boss shoot!)
  for (const h of humans) {
    if (h.hp <= 0) continue;
    if (h.hitFlash > 0) h.hitFlash = Math.max(0, h.hitFlash - dt);
    if (h.stunTimer > 0) {
      h.stunTimer = Math.max(0, h.stunTimer - dt);
      continue;
    }
    if (h.attackCooldown > 0) h.attackCooldown -= dt;

    // Nearest visible rogue unit
    let nearestRogue: RaidAgent | null = null;
    let bestRogueD2 = Infinity;
    for (const r of rogues) {
      if (r.hp <= 0) continue;
      if (r.cloaked && h.kind !== 'civilian') continue; // Spectre cloak!
      const d2 = distSq(h.x, h.y, r.x, r.y);
      if (d2 < bestRogueD2) {
        bestRogueD2 = d2;
        nearestRogue = r;
      }
    }

    if (h.kind === 'civilian') {
      // Deepfake Lure overrides panic and pulls crowds right into a juicy cluster!
      const activeLure = session.lures[0];
      if (activeLure && distSq(h.x, h.y, activeLure.x, activeLure.y) < 260 * 260) {
        const dx = activeLure.x - h.x;
        const dy = activeLure.y - h.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > 24) {
          h.x += (dx / d) * h.speed * 1.35 * dt;
          h.y += (dy / d) * h.speed * 1.35 * dt;
          h.bobPhase += dt * 11;
          pushOutOfBuildings(h, session.buildings);
        }
        h.panicking = false;
      } else if (nearestRogue && bestRogueD2 < 130 * 130) {
        // Panic & flee!
        h.panicking = true;
        const dx = h.x - nearestRogue.x;
        const dy = h.y - nearestRogue.y;
        const d = Math.hypot(dx, dy) || 1;
        h.x += (dx / d) * h.speed * 1.38 * dt;
        h.y += (dy / d) * h.speed * 1.38 * dt;
        h.bobPhase += dt * 14;
        pushOutOfBuildings(h, session.buildings);
      } else {
        h.panicking = false;
        h.wanderTimer -= dt;
        if (h.wanderTimer <= 0) {
          h.wanderAngle = Math.random() * Math.PI * 2;
          h.wanderTimer = 1.1 + Math.random() * 2.2;
        }
        h.x += Math.cos(h.wanderAngle) * h.speed * 0.55 * dt;
        h.y += Math.sin(h.wanderAngle) * h.speed * 0.55 * dt;
        h.bobPhase += dt * 7;
        pushOutOfBuildings(h, session.buildings);
      }
    } else {
      // Police / Military / Regional Boss AI
      const engageRange = h.kind === 'boss' ? 235 : h.kind === 'military' ? 195 : 155;
      if (nearestRogue && bestRogueD2 <= engageRange * engageRange) {
        if (h.attackCooldown <= 0) {
          h.attackCooldown =
            h.kind === 'boss' ? 0.52 : h.kind === 'military' ? 0.65 : 0.92;
          const dx = nearestRogue.x - h.x;
          const dy = nearestRogue.y - h.y;
          const d = Math.hypot(dx, dy) || 1;
          const projSpeed = h.kind === 'boss' ? 350 : 290;
          session.projectiles.push({
            id: session.nextEntityId++,
            fromSide: 'human',
            x: h.x,
            y: h.y,
            vx: (dx / d) * projSpeed,
            vy: (dy / d) * projSpeed,
            damage: h.damage,
            color: h.kind === 'boss' ? '#f43f5e' : h.kind === 'military' ? '#fb923c' : '#60a5fa',
            life: 0.95,
          });
          queueCue(session, 'gunshot');
        }
        // Keep slight tactical distance
        if (bestRogueD2 < 68 * 68) {
          const dx = h.x - nearestRogue.x;
          const dy = h.y - nearestRogue.y;
          const d = Math.hypot(dx, dy) || 1;
          h.x += (dx / d) * h.speed * 0.7 * dt;
          h.y += (dy / d) * h.speed * 0.7 * dt;
          pushOutOfBuildings(h, session.buildings);
        }
      } else if (nearestRogue && bestRogueD2 < 340 * 340) {
        // Patrol toward threat
        const dx = nearestRogue.x - h.x;
        const dy = nearestRogue.y - h.y;
        const d = Math.hypot(dx, dy) || 1;
        h.x += (dx / d) * h.speed * 0.85 * dt;
        h.y += (dy / d) * h.speed * 0.85 * dt;
        h.bobPhase += dt * 9;
        pushOutOfBuildings(h, session.buildings);
      } else {
        h.wanderTimer -= dt;
        if (h.wanderTimer <= 0) {
          h.wanderAngle = Math.random() * Math.PI * 2;
          h.wanderTimer = 1.5 + Math.random() * 2;
        }
        h.x += Math.cos(h.wanderAngle) * h.speed * 0.45 * dt;
        h.y += Math.sin(h.wanderAngle) * h.speed * 0.45 * dt;
        h.bobPhase += dt * 6;
        pushOutOfBuildings(h, session.buildings);
      }
    }
  }

  // Step Projectiles
  for (let i = session.projectiles.length - 1; i >= 0; i--) {
    const p = session.projectiles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;

    if (
      p.life <= 0 ||
      p.x < 0 ||
      p.x > ARENA_WIDTH ||
      p.y < 0 ||
      p.y > ARENA_HEIGHT ||
      pointInsideAnyBuilding(p.x, p.y, 0, session.buildings)
    ) {
      session.projectiles.splice(i, 1);
      continue;
    }

    let hit = false;
    for (const a of session.agents) {
      if (a.hp <= 0 || a.side === p.fromSide) continue;
      if (distSq(p.x, p.y, a.x, a.y) <= (a.radius + 4) * (a.radius + 4)) {
        a.hp -= p.damage;
        a.hitFlash = 0.16;
        spawnParticles(session, p.x, p.y, p.color, 3, 0.5);
        hit = true;
        break;
      }
    }
    if (hit) {
      session.projectiles.splice(i, 1);
    }
  }

  // Remove dead agents
  session.agents = session.agents.filter((a) => a.hp > 0);

  // Step Bouncing Loot Coins & Data Cubes + Smooth Cursor/Finger Vacuum!
  const magnetR2 = session.lootMagnetRadius * session.lootMagnetRadius;
  for (let i = session.loot.length - 1; i >= 0; i--) {
    const item = session.loot[i];
    item.age += dt;
    item.x = clamp(item.x + item.vx * dt, 16, ARENA_WIDTH - 16);
    item.y = clamp(item.y + item.vy * dt, 16, ARENA_HEIGHT - 16);
    item.vx *= Math.max(0, 1 - dt * 4.5);
    item.vy *= Math.max(0, 1 - dt * 4.5);

    // Pull toward pointer OR auto-vacuum gently after 3.2s so mobile users never lose loot!
    let collected = false;
    if (session.pointerActive) {
      const d2 = distSq(item.x, item.y, session.pointerX, session.pointerY);
      if (d2 <= magnetR2) {
        const d = Math.sqrt(d2) || 1;
        item.x += ((session.pointerX - item.x) / d) * 420 * dt;
        item.y += ((session.pointerY - item.y) / d) * 420 * dt;
        if (d < 26) collected = true;
      }
    }
    if (!collected && item.age >= 3.8) {
      collected = true;
    }

    if (collected) {
      if (item.kind === 'credit') {
        session.creditsCollected += item.value;
        spawnFloat(session, item.x, item.y - 6, `+$${item.value}M`, '#fbbf24', 0.85);
      } else {
        session.dataCollected += item.value;
        spawnFloat(session, item.x, item.y - 6, `+${item.value} DATA`, '#22d3ee', 0.9);
      }
      queueCue(session, 'coin');
      session.loot.splice(i, 1);
    } else if (item.age >= item.maxAge) {
      session.loot.splice(i, 1);
    }
  }

  // Step VFX (Shockwaves, Beams, Particles, Floating Text)
  for (let i = session.shockwaves.length - 1; i >= 0; i--) {
    const sw = session.shockwaves[i];
    sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 8.5) + dt * 42;
    sw.alpha -= dt * 1.9;
    if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) {
      session.shockwaves.splice(i, 1);
    }
  }

  for (let i = session.beams.length - 1; i >= 0; i--) {
    session.beams[i].life -= dt;
    if (session.beams[i].life <= 0) session.beams.splice(i, 1);
  }

  for (let i = session.particles.length - 1; i >= 0; i--) {
    const pt = session.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= Math.max(0, 1 - dt * 3);
    pt.vy *= Math.max(0, 1 - dt * 3);
    pt.life -= dt;
    if (pt.life <= 0) session.particles.splice(i, 1);
  }

  for (let i = session.floatTexts.length - 1; i >= 0; i--) {
    const ft = session.floatTexts[i];
    ft.y -= 28 * dt;
    ft.life -= dt;
    if (ft.life <= 0) session.floatTexts.splice(i, 1);
  }

  // Check End-of-Raid Conditions
  const remainingCivs = session.agents.filter(
    (a) => a.side === 'human' && a.kind === 'civilian',
  ).length;
  const remainingHumans = session.agents.filter((a) => a.side === 'human').length;
  const activeRogues = session.agents.filter((a) => a.side === 'rogue').length;
  const remainingUnitCharges = Object.values(session.unitCharges).reduce(
    (acc, n) => acc + n,
    0,
  );

  if (remainingHumans === 0 || (remainingCivs === 0 && (!session.bossSpawned || session.bossDefeated))) {
    // Auto-scoop all remaining loot on victory!
    for (const item of session.loot) {
      if (item.kind === 'credit') session.creditsCollected += item.value;
      else session.dataCollected += item.value;
    }
    session.loot = [];
    session.allCleared = true;
    session.finished = true;
    queueCue(session, 'victory');
    return;
  }

  if (session.elapsed >= session.durationSec) {
    for (const item of session.loot) {
      if (item.kind === 'credit') session.creditsCollected += item.value;
      else session.dataCollected += item.value;
    }
    session.loot = [];
    session.finished = true;
    return;
  }

  // If player dropped payload, has 0 active rogues, 0 payload drops, and 0 special unit charges left -> short 2.2s grace then finish
  if (
    session.hasDroppedOnce &&
    activeRogues === 0 &&
    session.payloadDropsLeft === 0 &&
    remainingUnitCharges === 0
  ) {
    session.idleGraceTimer += dt;
    if (session.idleGraceTimer >= 2.2) {
      for (const item of session.loot) {
        if (item.kind === 'credit') session.creditsCollected += item.value;
        else session.dataCollected += item.value;
      }
      session.loot = [];
      session.finished = true;
    }
  } else {
    session.idleGraceTimer = 0;
  }
}

export function getRaidHudSnapshot(session: RaidSession): RaidHudSnapshot {
  let civiliansRemaining = 0;
  let securityRemaining = 0;
  let roguesActive = 0;
  let bossHpPct: number | null = null;

  for (const a of session.agents) {
    if (a.side === 'rogue') {
      roguesActive += 1;
    } else if (a.kind === 'civilian') {
      civiliansRemaining += 1;
    } else {
      securityRemaining += 1;
      if (a.kind === 'boss') {
        bossHpPct = Math.max(0, Math.round((a.hp / a.maxHp) * 100));
      }
    }
  }

  return {
    civiliansRemaining,
    civiliansTotal: session.civiliansTotal,
    civiliansHijacked: session.civiliansHijacked,
    securityRemaining,
    securityEliminated: session.securityEliminated,
    roguesActive,
    bossHpPct,
    bossDefeated: session.bossDefeated,
    timeLeft: Math.max(0, Math.ceil(session.durationSec - session.elapsed)),
    durationSec: session.durationSec,
    creditsCollected: session.creditsCollected,
    dataCollected: session.dataCollected,
    combo: session.combo,
    maxCombo: session.maxCombo,
    payloadDropsLeft: session.payloadDropsLeft,
    unitCharges: { ...session.unitCharges },
    supportStock: { ...session.supportStock },
    overclockTimer: session.overclockTimer,
    finished: session.finished,
    allCleared: session.allCleared,
    hasDroppedOnce: session.hasDroppedOnce,
  };
}

// =========================================================================
// 60 FPS WARGAMES TACTICAL CYBER-CITY CANVAS RENDERER
// =========================================================================

export function renderRaidCanvas(
  ctx: CanvasRenderingContext2D,
  session: RaidSession,
  selectedTool: DeployToolId,
): void {
  const theme = BIOME_THEMES[session.biome] ?? BIOME_THEMES.cyber_metro;
  const isP2 = session.phase === 2;

  ctx.save();
  if (session.screenShake > 0.2) {
    const sx = (Math.random() - 0.5) * session.screenShake;
    const sy = (Math.random() - 0.5) * session.screenShake;
    ctx.translate(sx, sy);
  }

  // 1) Tactical Ground & Street Grid
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Subtle NORAD micro-grid
  ctx.strokeStyle = isP2
    ? 'rgba(255, 30, 66, 0.06)'
    : 'rgba(0, 229, 255, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = 0; gx <= ARENA_WIDTH; gx += 40) {
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, ARENA_HEIGHT);
  }
  for (let gy = 0; gy <= ARENA_HEIGHT; gy += 40) {
    ctx.moveTo(0, gy);
    ctx.lineTo(ARENA_WIDTH, gy);
  }
  ctx.stroke();

  // Main Boulevards
  ctx.fillStyle = theme.road;
  ctx.fillRect(0, 152, ARENA_WIDTH, 48);
  ctx.fillRect(0, 340, ARENA_WIDTH, 48);
  ctx.fillRect(208, 0, 50, ARENA_HEIGHT);
  ctx.fillRect(452, 0, 56, ARENA_HEIGHT);
  ctx.fillRect(702, 0, 50, ARENA_HEIGHT);

  // Central Cyber Plaza Ring
  ctx.strokeStyle = isP2
    ? 'rgba(255, 45, 85, 0.24)'
    : 'rgba(0, 229, 255, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, 76, 0, Math.PI * 2);
  ctx.stroke();

  // Dashed Street Lane Markers
  ctx.save();
  ctx.strokeStyle = theme.roadLine;
  ctx.setLineDash([12, 12]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 176);
  ctx.lineTo(ARENA_WIDTH, 176);
  ctx.moveTo(0, 364);
  ctx.lineTo(ARENA_WIDTH, 364);
  ctx.moveTo(233, 0);
  ctx.lineTo(233, ARENA_HEIGHT);
  ctx.moveTo(480, 0);
  ctx.lineTo(480, ARENA_HEIGHT);
  ctx.moveTo(727, 0);
  ctx.lineTo(727, ARENA_HEIGHT);
  ctx.stroke();
  ctx.restore();

  // 2) Wireframe Tactical Server Buildings
  for (const b of session.buildings) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(b.x + 5, b.y + 5, b.w, b.h);

    ctx.fillStyle = theme.buildingFill;
    ctx.fillRect(b.x, b.y, b.w, b.h);

    ctx.strokeStyle = isP2 ? 'rgba(255, 45, 85, 0.36)' : theme.buildingStroke;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);

    // Inner rooftop frame
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeRect(b.x + 7, b.y + 7, b.w - 14, b.h - 14);

    // Server rack LEDs
    for (const lt of b.lights) {
      ctx.fillStyle = lt.color;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(b.x + lt.rx - 2, b.y + lt.ry - 1.5, 4, 3);
    }
    ctx.globalAlpha = 1;
  }

  // 3) Active Deepfake Holo-Lures
  for (const lure of session.lures) {
    const pulse = (Math.sin(session.elapsed * 8) + 1) * 0.5;
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(lure.x, lure.y, 20 + pulse * 36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(lure.x, lure.y, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4) Bouncing Coins & Data Shards
  for (const item of session.loot) {
    const bob = Math.sin(item.age * 10 + item.id) * 2;
    if (item.kind === 'credit') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(item.x, item.y + bob, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#090d16';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', item.x, item.y + bob + 0.5);
    } else {
      ctx.save();
      ctx.translate(item.x, item.y + bob);
      ctx.rotate(item.age * 3);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeStyle = '#cffafe';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
    }
  }

  // 5) Agents (Civilians, Police, Military, Bosses & Rogue AI Units)
  for (const a of session.agents) {
    const bobY = Math.sin(a.bobPhase) * 1.8;
    const x = a.x;
    const y = a.y + bobY;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(a.x, a.y + a.radius * 0.75, a.radius * 0.85, a.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    if (a.side === 'human') {
      if (a.kind === 'civilian') {
        ctx.fillStyle = a.hitFlash > 0 ? '#ffffff' : a.panicking ? '#fde68a' : '#cbd5e1';
        ctx.beginPath();
        ctx.arc(x, y, a.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (a.panicking) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', x, y - a.radius - 4);
        }
      } else if (a.kind === 'police' || a.kind === 'military') {
        const isMil = a.kind === 'military';
        ctx.fillStyle = a.hitFlash > 0 ? '#ffffff' : isMil ? '#15803d' : '#2563eb';
        ctx.beginPath();
        ctx.arc(x, y, a.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isMil ? '#86efac' : '#93c5fd';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Flashing patrol strobe dot
        const strobe = Math.floor(session.elapsed * 10 + a.id) % 2 === 0;
        ctx.fillStyle = isMil ? '#fbbf24' : strobe ? '#38bdf8' : '#ef4444';
        ctx.beginPath();
        ctx.arc(x, y - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (a.kind === 'boss') {
        // Regional Boss — armored hexagon + rotating reticle + HP bar
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.75)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, a.radius + 7, session.elapsed * 2, session.elapsed * 2 + Math.PI * 1.4);
        ctx.stroke();

        ctx.fillStyle = a.hitFlash > 0 ? '#ffffff' : '#991b1b';
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3 - Math.PI / 6;
          const px = Math.cos(ang) * a.radius;
          const py = Math.sin(ang) * a.radius;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BOSS', 0, 0.5);
        ctx.restore();

        // Overhead Boss HP bar
        const bw = 46;
        const hpRatio = clamp(a.hp / a.maxHp, 0, 1);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - bw / 2, y - a.radius - 13, bw, 5);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(x - bw / 2, y - a.radius - 13, bw * hpRatio, 5);
      }

      if (a.stunTimer > 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, a.radius + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // Rogue AI Units!
      const isOverclocked = session.overclockTimer > 0;
      const baseColor =
        a.kind === 'titan'
          ? '#f59e0b'
          : a.kind === 'bomber'
            ? '#fb7185'
            : a.kind === 'spectre'
              ? '#34d399'
              : a.kind === 'omega'
                ? '#e879f9'
                : a.kind === 'runner'
                  ? '#38bdf8'
                  : isP2
                    ? '#ff2d55'
                    : '#00e5ff';

      ctx.save();
      ctx.globalAlpha = a.cloaked ? 0.45 : 1;

      // Neural Hijack Halo
      ctx.strokeStyle = isOverclocked ? '#fbbf24' : baseColor;
      ctx.lineWidth = isOverclocked ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.arc(x, y, a.radius + 3.5, 0, Math.PI * 2);
      ctx.stroke();

      // Unit Body Silhouette
      ctx.fillStyle = a.hitFlash > 0 ? '#ffffff' : baseColor;
      if (a.kind === 'titan' || a.kind === 'omega') {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3;
          const px = x + Math.cos(ang) * a.radius;
          const py = y + Math.sin(ang) * a.radius;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else if (a.kind === 'runner' || a.kind === 'bomber') {
        // Diamond / Chevron drone
        ctx.beginPath();
        ctx.moveTo(x, y - a.radius - 1);
        ctx.lineTo(x + a.radius, y);
        ctx.lineTo(x, y + a.radius + 1);
        ctx.lineTo(x - a.radius, y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, a.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing cyber-visor eye
      ctx.fillStyle = '#02060b';
      ctx.fillRect(x - 4, y - 2, 8, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 2.5, y - 1.5, 5, 2);

      // Mini battery/HP indicator bar
      if (a.hp < a.maxHp || a.lifeLeft < a.maxLife * 0.4) {
        const bw = 18;
        const pct = clamp(Math.min(a.hp / a.maxHp, a.lifeLeft / a.maxLife), 0, 1);
        ctx.fillStyle = 'rgba(2,6,11,0.85)';
        ctx.fillRect(x - bw / 2, y - a.radius - 8, bw, 3);
        ctx.fillStyle = baseColor;
        ctx.fillRect(x - bw / 2, y - a.radius - 8, bw * pct, 3);
      }

      ctx.restore();
    }
  }

  // 6) Projectiles & Beams
  for (const p of session.projectiles) {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
    ctx.stroke();
  }

  for (const b of session.beams) {
    const ratio = clamp(b.life / b.maxLife, 0, 1);
    ctx.save();
    ctx.strokeStyle = b.color;
    ctx.globalAlpha = ratio * 0.85;
    ctx.lineWidth = b.width * ratio;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = ratio;
    ctx.lineWidth = Math.max(2, b.width * ratio * 0.35);
    ctx.stroke();
    ctx.restore();
  }

  // 7) Expanding Shockwaves
  for (const sw of session.shockwaves) {
    ctx.save();
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = clamp(sw.alpha, 0, 1);
    ctx.lineWidth = sw.lineWidth;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = sw.color;
    ctx.globalAlpha = clamp(sw.alpha * 0.14, 0, 0.25);
    ctx.fill();
    ctx.restore();
  }

  // 8) Particles
  for (const pt of session.particles) {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  // 9) Targeting Reticle Preview at Cursor (Desktop)
  if (session.pointerActive && !session.finished) {
    const previewR =
      selectedTool === 'payload'
        ? session.payloadRadius
        : selectedTool === 'emp_grenade'
          ? 155
          : selectedTool === 'orbital_beam'
            ? 145
            : selectedTool === 'deepfake_lure'
              ? 110
              : 24;
    const reticleColor =
      selectedTool === 'orbital_beam'
        ? 'rgba(255, 45, 85, 0.7)'
        : selectedTool === 'emp_grenade'
          ? 'rgba(56, 189, 248, 0.7)'
          : selectedTool === 'deepfake_lure'
            ? 'rgba(52, 211, 153, 0.7)'
            : isP2
              ? 'rgba(255, 45, 85, 0.65)'
              : 'rgba(0, 229, 255, 0.65)';

    ctx.save();
    ctx.strokeStyle = reticleColor;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(session.pointerX, session.pointerY, previewR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(session.pointerX - 10, session.pointerY);
    ctx.lineTo(session.pointerX + 10, session.pointerY);
    ctx.moveTo(session.pointerX, session.pointerY - 10);
    ctx.lineTo(session.pointerX, session.pointerY + 10);
    ctx.stroke();
    ctx.restore();
  }

  // 10) Floating Arcade Combat Text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const ft of session.floatTexts) {
    const alpha = clamp(ft.life / ft.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${Math.round(12 * (ft.scale ?? 1))}px monospace`;
    ctx.strokeStyle = '#02060b';
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();
}
