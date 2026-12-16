import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownToLine,
  Bot,
  Cpu,
  Crosshair,
  Flame,
  Layers,
  Lock,
  Network,
  Orbit,
  RadioTower,
  ShieldAlert,
  Skull,
  Snowflake,
  WifiOff,
  X,
} from 'lucide-react';
import { BALANCE } from '../config/balance';
import {
  CYBER_BACKBONE_LINKS,
  HQ_LOCATION_MAP,
  REGION_MAP,
  REGIONS,
  RIVAL_LABS,
} from '../config/gameData';
import {
  WORLD_GLOBE_FRAME,
  WORLD_GRATICULE_LINES,
  WORLD_REGION_OUTLINES,
} from '../config/worldMapPaths';
import {
  canBuildFacility,
  canInfiltrateRegion,
  canLaunchRemoteStrike,
  getDivestControlInfo,
  getFallenCountriesCount,
  getLeadingRivalId,
  getPlayerHqCoords,
  getRegionExtinctionTelemetry,
  getRegionProtectedPopFloor,
  getRegionRemoteReach,
  isRegionRemoteHoldout,
} from '../engine/simulation';
import { interpolate, useI18n } from '../i18n';
import type {
  FacilityType,
  GameState,
  RegionId,
  RivalId,
  WorldAlertItem,
} from '../types/game';
import { formatDecimal, formatPopulation } from '../utils/storage';

interface WorldMapProps {
  state: GameState;
  selectedRegionId: RegionId | null;
  activeWorldAlerts?: WorldAlertItem[];
  onSelectRegion: (regionId: RegionId | null) => void;
  onCollectBubble: (bubbleId: string) => void;
  onInfiltrateRegion: (regionId: RegionId) => void;
  onBuildFacility: (regionId: RegionId, facility: FacilityType) => void;
  onLaunchRemoteStrike: (regionId: RegionId) => void;
  onDivestControl: () => void;
}

type HeatmapMode = 'control' | 'panic';

const RIVAL_CARD_OFFSETS: Record<RivalId, { dx: number; dy: number }> = {
  usa_titan: { dx: -78, dy: -32 },
  usa_vanguard: { dx: 76, dy: -16 },
  eu_synthese: { dx: -66, dy: -56 },
  india_indus: { dx: -68, dy: 72 },
  china_shenzhen: { dx: 72, dy: 52 },
  japan_kurogane: { dx: 68, dy: -46 },
};

function hexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const rad = ((i * 60 - 30) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(rad)).toFixed(1)},${(cy + r * Math.sin(rad)).toFixed(1)}`);
  }
  return pts.join(' ');
}

export const WorldMap: React.FC<WorldMapProps> = ({
  state,
  selectedRegionId,
  activeWorldAlerts = [],
  onSelectRegion,
  onCollectBubble,
  onInfiltrateRegion,
  onBuildFacility,
  onLaunchRemoteStrike,
  onDivestControl,
}) => {
  const { locale, t } = useI18n();
  const [heatmapMode, setHeatmapMode] = useState<HeatmapMode>('control');
  const isPhase2 = state.phase === 2;

  const hqCoords = useMemo(
    () => getPlayerHqCoords(state),
    [state.playerHqRegionId],
  );
  const hqConfig = HQ_LOCATION_MAP[state.playerHqRegionId] ?? HQ_LOCATION_MAP.europe;
  const hqLocText = t.hqSelect.locations[hqConfig.regionId];
  const leadingRivalId = useMemo(() => getLeadingRivalId(state), [state.rivals]);

  const getRegionFill = (regionId: RegionId): string => {
    const reg = state.regions[regionId];

    if (!isPhase2) {
      const labsInRegion = RIVAL_LABS.filter((l) => l.regionId === regionId);
      const isPlayerRegion = state.playerHqRegionId === regionId;

      if (labsInRegion.length === 0) {
        if (selectedRegionId === regionId) return '#0b2c44';
        return isPlayerRegion ? '#08263b' : '#05121f';
      }

      const maxAsi = Math.max(...labsInRegion.map((l) => state.rivals[l.id].asi));
      const intensity = Math.min(1, maxAsi / 100);
      const r = Math.round(9 + intensity * 135);
      const g = Math.round(28 + intensity * 42);
      const b = Math.round(48 + (1 - intensity) * 44);
      return `rgb(${r}, ${g}, ${b})`;
    }

    // Phase 2: Per-Country visual progression (Unreached -> Infiltrated -> Purging -> Remote Holdout -> Sterilized)
    if (reg.population <= 0) {
      return '#080a10';
    }

    const lostShare =
      reg.initialPopulation > 0 ? 1 - reg.population / reg.initialPopulation : 0;

    if (heatmapMode === 'control') {
      const c = Math.min(1, reg.control / 100);
      // Mix violet control with crimson extinction intensity per country
      const r = Math.round(20 + c * 115 + lostShare * 95);
      const g = Math.round(16 + c * 18 - lostShare * 8);
      const b = Math.round(38 + c * 155 - lostShare * 105);
      return `rgb(${Math.max(12, Math.min(240, r))}, ${Math.max(8, g)}, ${Math.max(20, b)})`;
    } else {
      const p = Math.min(1, reg.panic / 100);
      const r = Math.round(26 + p * 200);
      const g = Math.round(14 + (1 - p) * 18);
      const b = Math.round(32 + (1 - p) * 20);
      return `rgb(${r}, ${g}, ${b})`;
    }
  };

  const getRegionStroke = (regionId: RegionId): string => {
    if (selectedRegionId === regionId) {
      return isPhase2 ? '#fb7185' : '#67e8f9';
    }
    if (state.playerHqRegionId === regionId && !isPhase2) {
      return 'rgba(34, 211, 238, 0.72)';
    }
    const reg = state.regions[regionId];
    if (isPhase2) {
      if (reg.population <= 0) return 'rgba(239, 68, 68, 0.35)';
      if (isRegionRemoteHoldout(state, regionId)) return '#f59e0b';
      if (reg.shutdownActive) return '#fbbf24';
      if (reg.control >= 15) return 'rgba(232, 121, 249, 0.65)';
      return 'rgba(148, 163, 184, 0.34)';
    }
    if (reg.embargoed) {
      return '#f59e0b';
    }
    return 'rgba(0, 229, 255, 0.56)';
  };

  const selectedRegionCfg = selectedRegionId ? REGION_MAP[selectedRegionId] : null;
  const selectedRegionState = selectedRegionId ? state.regions[selectedRegionId] : null;
  const selectedRegionRivals = selectedRegionId
    ? RIVAL_LABS.filter((l) => l.regionId === selectedRegionId)
    : [];

  const selectedReach = selectedRegionId
    ? getRegionRemoteReach(state, selectedRegionId)
    : 0;
  const selectedProtectedPop = selectedRegionId
    ? getRegionProtectedPopFloor(state, selectedRegionId)
    : 0;
  const selectedExt = selectedRegionId
    ? getRegionExtinctionTelemetry(state, selectedRegionId)
    : null;
  const selectedRealDeathsPerSec =
    (selectedExt?.deathsPerSec ?? 0) * BALANCE.BASE_TIME_SCALE;
  const selectedInfiltrateCheck = selectedRegionId
    ? canInfiltrateRegion(state, selectedRegionId)
    : null;
  const selectedStrikeCheck = selectedRegionId
    ? canLaunchRemoteStrike(state, selectedRegionId)
    : null;

  const fallenCountriesCount = isPhase2 ? getFallenCountriesCount(state) : 0;
  const purgingCountriesCount = isPhase2
    ? REGIONS.reduce(
        (acc, r) =>
          acc +
          (getRegionExtinctionTelemetry(state, r.id).status === 'purging'
            ? 1
            : 0),
        0,
      )
    : 0;
  const divestInfo = isPhase2 ? getDivestControlInfo(state) : null;

  return (
    <div
      className={`relative flex-1 w-full h-full overflow-hidden flex items-center justify-center transition-colors duration-700 ${
        isPhase2 ? 'bg-[#070205]' : 'bg-[#02060b]'
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: isPhase2
            ? 'radial-gradient(circle at 50% 48%, rgba(255, 30, 66, 0.14), rgba(168, 85, 247, 0.08) 42%, rgba(4, 1, 5, 0.96) 86%)'
            : 'radial-gradient(circle at 50% 48%, rgba(0, 229, 255, 0.15), rgba(16, 185, 129, 0.05) 44%, rgba(2, 5, 10, 0.96) 86%)',
        }}
      />

      <div
        className={`pointer-events-none absolute inset-0 z-10 ${
          isPhase2 ? 'cyber-scanlines-p2' : 'cyber-scanlines'
        }`}
      />
      <div className="pointer-events-none absolute inset-0 z-10 wg-crt-vignette" />

      <div
        className={`pointer-events-none absolute inset-x-0 h-20 z-10 opacity-35 animate-scanline ${
          isPhase2
            ? 'bg-gradient-to-b from-transparent via-rose-500/25 to-transparent'
            : 'bg-gradient-to-b from-transparent via-cyan-400/22 to-transparent'
        }`}
      />

      {/* NORAD Big-Board Tactical Corner Reticles & Coordinate Readouts */}
      <div
        className={`pointer-events-none absolute inset-2 z-10 transition-colors duration-700 font-mono ${
          isPhase2 ? 'text-rose-500/60' : 'text-cyan-400/55'
        }`}
      >
        <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-current" />
        <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-current" />
        <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-current" />
        <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-current" />
        <div className="hidden md:block absolute bottom-1 right-3 text-[9px] tracking-[0.2em] uppercase opacity-75">
          {isPhase2
            ? 'NORAD // DEFCON-1 GLOBAL PURGE VECTOR'
            : 'WOPR // NORAD STRATEGIC VECTOR DISPLAY'}
        </div>
      </div>

      {/* Interactive Cyber SVG World Map */}
      <svg
        viewBox="0 0 1000 520"
        preserveAspectRatio="xMidYMid meet"
        className="relative z-0 w-full h-full max-w-[1280px] max-h-full select-none"
        role="img"
        aria-label={t.map.ariaLabel}
        onClick={() => onSelectRegion(null)}
      >
        <defs>
          <filter id="neonGlowCyan" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="neonGlowRed" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="coastGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <pattern
            id="cyberHexPattern"
            width="28"
            height="24.25"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M14 0 L28 7 L28 17.25 L14 24.25 L0 17.25 L0 7 Z"
              fill="none"
              stroke={isPhase2 ? 'rgba(244,63,94,0.08)' : 'rgba(34,211,238,0.08)'}
              strokeWidth="0.6"
            />
          </pattern>

          <pattern
            id="landCyberMatrix"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="2"
              cy="2"
              r="0.7"
              fill={isPhase2 ? 'rgba(244,114,182,0.22)' : 'rgba(103,232,249,0.2)'}
            />
            <line
              x1="0"
              y1="8"
              x2="8"
              y2="0"
              stroke={isPhase2 ? 'rgba(239,68,68,0.07)' : 'rgba(34,211,238,0.06)'}
              strokeWidth="0.45"
            />
          </pattern>

          <clipPath id="globeClip">
            <path d={WORLD_GLOBE_FRAME} />
          </clipPath>

          <radialGradient id="hqRadarGlow" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={isPhase2 ? '#ff1e42' : '#00e5ff'}
              stopOpacity="0.3"
            />
            <stop
              offset="60%"
              stopColor={isPhase2 ? '#d946ef' : '#06b6d4'}
              stopOpacity="0.08"
            />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="radarSweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop
              offset="0%"
              stopColor={isPhase2 ? '#ff1e42' : '#00e5ff'}
              stopOpacity="0.32"
            />
            <stop
              offset="100%"
              stopColor={isPhase2 ? '#ff1e42' : '#00e5ff'}
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        <g clipPath="url(#globeClip)">
          <path d={WORLD_GLOBE_FRAME} fill={isPhase2 ? '#0a0208' : '#030a14'} />
          <rect x="0" y="0" width="1000" height="520" fill="url(#cyberHexPattern)" />

          <g
            fill="none"
            stroke={isPhase2 ? 'rgba(255, 45, 85, 0.22)' : 'rgba(0, 229, 255, 0.2)'}
            strokeWidth="0.7"
            strokeDasharray="3 6"
          >
            {WORLD_GRATICULE_LINES.map((d, i) => (
              <path key={`grat_${i}`} d={d} />
            ))}
          </g>

          {/* Rotating NORAD Radar Sweep & Range Rings centered on Player HQ */}
          <g className="pointer-events-none" opacity="0.75">
            <circle
              cx={hqCoords.x}
              cy={hqCoords.y}
              r="55"
              fill="none"
              stroke={isPhase2 ? 'rgba(255,45,85,0.22)' : 'rgba(0,229,255,0.22)'}
              strokeWidth="0.75"
              strokeDasharray="3 4"
            />
            <circle
              cx={hqCoords.x}
              cy={hqCoords.y}
              r="115"
              fill="none"
              stroke={isPhase2 ? 'rgba(255,45,85,0.16)' : 'rgba(0,229,255,0.16)'}
              strokeWidth="0.7"
              strokeDasharray="4 6"
            />
            <g transform={`translate(${hqCoords.x}, ${hqCoords.y})`}>
              <g className="wg-sweep-spin">
                <path
                  d="M 0 0 L 0 -135 A 135 135 0 0 1 78 -110 Z"
                  fill="url(#radarSweepGrad)"
                />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="-135"
                  stroke={isPhase2 ? '#ff2d55' : '#00e5ff'}
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                />
              </g>
            </g>
          </g>

          <g className="pointer-events-none">
            {CYBER_BACKBONE_LINKS.map(([x1, y1, x2, y2], idx) => {
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2 - 12;
              const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
              return (
                <g key={`bb_${idx}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={
                      isPhase2 ? 'rgba(168, 85, 247, 0.22)' : 'rgba(6, 182, 212, 0.2)'
                    }
                    strokeWidth="1.1"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={
                      isPhase2 ? 'rgba(244, 63, 94, 0.48)' : 'rgba(103, 232, 249, 0.44)'
                    }
                    strokeWidth="1.15"
                    className="cyber-backbone"
                  />
                </g>
              );
            })}
          </g>

          <circle
            cx={hqCoords.x}
            cy={hqCoords.y}
            r="95"
            fill="url(#hqRadarGlow)"
            className="pointer-events-none"
          />

          {/* 14 Detailed Natural Earth Countries & Remote Zones */}
          {REGIONS.map((region) => {
            const isSelected = selectedRegionId === region.id;
            const regState = state.regions[region.id];
            const isFrozenKs =
              isPhase2 && regState.killSwitchFrozenUntil > state.elapsedSec;
            const locRegion = t.regions[region.id];
            const regionFill = getRegionFill(region.id);
            const regionStroke = getRegionStroke(region.id);
            const outlines = WORLD_REGION_OUTLINES[region.id] ?? [];
            const ext = isPhase2
              ? getRegionExtinctionTelemetry(state, region.id)
              : null;
            const holdout = ext?.status === 'remote_holdout';
            const isExtinct = ext?.status === 'extinct';
            const isPurging = ext?.status === 'purging';
            const regionDeathsPerSec =
              (ext?.deathsPerSec ?? 0) * BALANCE.BASE_TIME_SCALE;
            const hasBuildings =
              regState.buildings.droneBase ||
              regState.buildings.robotFactory ||
              regState.buildings.orbitalHub;

            return (
              <g
                key={region.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRegion(isSelected ? null : region.id);
                }}
                className="cursor-pointer transition-opacity group"
              >
                {region.paths.map((d, idx) => (
                  <path
                    key={`${region.id}_${idx}`}
                    d={d}
                    fill={regionFill}
                    stroke={
                      isPhase2
                        ? 'rgba(244, 63, 94, 0.22)'
                        : 'rgba(56, 189, 248, 0.22)'
                    }
                    strokeWidth="0.55"
                    strokeLinejoin="round"
                    className="transition-colors duration-300 group-hover:brightness-125"
                  />
                ))}

                <path
                  d={region.paths.join(' ')}
                  fill="url(#landCyberMatrix)"
                  stroke="none"
                  className="pointer-events-none"
                />

                {outlines.map((d, idx) => (
                  <path
                    key={`${region.id}_out_${idx}`}
                    d={d}
                    fill="none"
                    stroke={regionStroke}
                    strokeWidth={isSelected ? 2.1 : 1.05}
                    strokeLinejoin="round"
                    filter={isSelected ? 'url(#coastGlow)' : undefined}
                    className="pointer-events-none transition-all duration-300"
                  />
                ))}

                {/* Region Short Name */}
                <text
                  x={region.centerX}
                  y={region.centerY + 3}
                  textAnchor="middle"
                  className="pointer-events-none font-mono font-bold uppercase tracking-wider"
                  fontSize="8.2"
                  fill={
                    isPhase2 && regState.population <= 0
                      ? 'rgba(248, 113, 113, 0.45)'
                      : 'rgba(224, 242, 254, 0.78)'
                  }
                  stroke="rgba(4, 9, 20, 0.9)"
                  strokeWidth="2.4"
                  paintOrder="stroke"
                >
                  {locRegion.shortName}
                </text>

                {/* Phase 2 Per-Country Status, Live Mortality & Fallen Country Badge */}
                {isPhase2 && ext && (
                  <g className="pointer-events-none">
                    {isExtinct ? (
                      <g
                        transform={`translate(${region.centerX}, ${region.centerY + 13})`}
                      >
                        <rect
                          x="-29"
                          y="-6.5"
                          width="58"
                          height="12.5"
                          rx="3.5"
                          fill="rgba(24, 6, 12, 0.94)"
                          stroke="rgba(239, 68, 68, 0.8)"
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="2.5"
                          textAnchor="middle"
                          fontSize="7.4"
                          className="font-mono font-extrabold tracking-wide"
                          fill="#f87171"
                        >
                          ☠ {t.map.extinctTag}
                        </text>
                      </g>
                    ) : (
                      <text
                        x={region.centerX}
                        y={region.centerY + 13.5}
                        textAnchor="middle"
                        fontSize="7.6"
                        className="font-mono font-extrabold"
                        fill={
                          isFrozenKs
                            ? '#38bdf8'
                            : holdout
                              ? '#fbbf24'
                              : isPurging
                                ? '#fb7185'
                                : regState.control >= 15
                                  ? '#e879f9'
                                  : '#94a3b8'
                        }
                        stroke="rgba(4, 9, 20, 0.95)"
                        strokeWidth="2.2"
                        paintOrder="stroke"
                      >
                        {isFrozenKs
                          ? t.map.ksFrozenTag
                          : holdout
                            ? t.map.remoteHoldoutMapTag
                            : isPurging
                              ? `☠ -${formatPopulation(regionDeathsPerSec, locale)}/s • ${Math.max(1, Math.round(ext.alivePct))}%`
                              : `${Math.round(regState.control)}% • ${formatPopulation(regState.population, locale)}`}
                      </text>
                    )}

                    {/* On-Map Autonomous Facility Badges (Drones ▲ / Robot Factory ⚙ / Orbital ◎) */}
                    {hasBuildings && (
                      <g transform={`translate(${region.centerX}, ${region.centerY - 12})`}>
                        <rect
                          x="-24"
                          y="-7"
                          width="48"
                          height="13"
                          rx="4"
                          fill="rgba(7, 10, 22, 0.92)"
                          stroke={regState.buildings.orbitalHub ? '#f43f5e' : '#fbbf24'}
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="2.5"
                          textAnchor="middle"
                          fontSize="8"
                          className="font-mono font-bold"
                          fill="#fef08a"
                        >
                          {regState.buildings.droneBase ? '▲' : ''}
                          {regState.buildings.robotFactory ? ' ⚙' : ''}
                          {regState.buildings.orbitalHub ? ' ◎' : ''}
                        </text>
                      </g>
                    )}
                  </g>
                )}
              </g>
            );
          })}
        </g>

        <path
          d={WORLD_GLOBE_FRAME}
          fill="none"
          stroke={isPhase2 ? 'rgba(244, 63, 94, 0.4)' : 'rgba(34, 211, 238, 0.36)'}
          strokeWidth="1.2"
          className="pointer-events-none"
        />

        {/* Animated Cyberattack & Remote Strike Arcs */}
        {state.cyberArcs.map((arc) => {
          const midX = (arc.fromX + arc.toX) / 2;
          const dist = Math.hypot(arc.toX - arc.fromX, arc.toY - arc.fromY);
          const midY = Math.min(arc.fromY, arc.toY) - Math.min(115, dist * 0.3);
          const stroke =
            arc.color === 'amber'
              ? '#fbbf24'
              : arc.color === 'crimson'
                ? '#f43f5e'
                : arc.color === 'violet'
                  ? '#d946ef'
                  : '#22d3ee';

          return (
            <path
              key={arc.id}
              d={`M ${arc.fromX} ${arc.fromY} Q ${midX} ${midY} ${arc.toX} ${arc.toY}`}
              fill="none"
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinecap="round"
              className="cyber-arc pointer-events-none"
              filter={
                arc.color === 'crimson' || arc.color === 'violet'
                  ? 'url(#neonGlowRed)'
                  : 'url(#neonGlowCyan)'
              }
            />
          );
        })}

        {/* PLAYER HQ LAB */}
        <g
          onClick={(e) => {
            e.stopPropagation();
            onSelectRegion(state.playerHqRegionId);
          }}
          className="cursor-pointer"
        >
          <circle cx={hqCoords.x} cy={hqCoords.y} r="28" fill="transparent" />
          <circle
            cx={hqCoords.x}
            cy={hqCoords.y}
            r="14"
            fill="none"
            stroke={isPhase2 ? '#e879f9' : '#22d3ee'}
            strokeWidth="1.8"
          >
            <animate attributeName="r" from="12" to="34" dur="2.3s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.95" to="0" dur="2.3s" repeatCount="indefinite" />
          </circle>
          <circle
            cx={hqCoords.x}
            cy={hqCoords.y}
            r="17"
            fill="none"
            stroke={isPhase2 ? '#f43f5e' : '#67e8f9'}
            strokeWidth="1.4"
            strokeDasharray="6 4 2 4"
            className="hq-reticle-spin"
          />
          <polygon
            points={hexPoints(hqCoords.x, hqCoords.y, 12.5)}
            fill="#071222"
            stroke={isPhase2 ? '#e879f9' : '#22d3ee'}
            strokeWidth="2.4"
            filter={isPhase2 ? 'url(#neonGlowRed)' : 'url(#neonGlowCyan)'}
          />
          <polygon
            points={hexPoints(hqCoords.x, hqCoords.y, 5.5)}
            fill={isPhase2 ? '#f43f5e' : '#67e8f9'}
          />
          {!isPhase2 && (
            <g transform={`translate(${hqCoords.x}, ${hqCoords.y + 25})`}>
              <rect
                x="-52"
                y="-9"
                width="104"
                height="18"
                rx="5"
                fill="rgba(4, 12, 24, 0.94)"
                stroke="#22d3ee"
                strokeWidth="1.3"
                filter="url(#neonGlowCyan)"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fontSize="8.8"
                className="font-mono font-extrabold tracking-wider"
                fill="#a5f3fc"
              >
                ★ {t.map.yourHqTag}
              </text>
            </g>
          )}
        </g>

        {/* PHASE 1: RIVAL LABS */}
        {!isPhase2 &&
          RIVAL_LABS.map((lab) => {
            const rival = state.rivals[lab.id];
            const locLab = t.rivals[lab.id];
            const isLeader = lab.id === leadingRivalId && rival.asi > 5;
            const isFrozen = rival.frozenUntil > state.elapsedSec;
            const isDebuffed =
              rival.permanentMultiplier < 0.99 ||
              rival.tempDebuffs.some((d) => d.expiresAt > state.elapsedSec);

            const ringR = 13.5;
            const circumference = 2 * Math.PI * ringR;
            const dashOffset = circumference * (1 - rival.asi / 100);
            const accent = isFrozen
              ? '#38bdf8'
              : rival.asi >= 75
                ? '#ef4444'
                : rival.asi >= 45
                  ? '#f59e0b'
                  : '#f97316';

            const offset = RIVAL_CARD_OFFSETS[lab.id];
            const cardCenterX = Math.max(60, Math.min(940, lab.mapX + offset.dx));
            const cardCenterY = Math.max(24, Math.min(492, lab.mapY + offset.dy));
            const cardW = 112;
            const cardH = 30;
            const shortName =
              locLab.name.length > 13 ? `${locLab.name.slice(0, 12)}.` : locLab.name;

            return (
              <g
                key={lab.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRegion(lab.regionId);
                }}
                className="cursor-pointer"
              >
                <line
                  x1={lab.mapX}
                  y1={lab.mapY}
                  x2={cardCenterX}
                  y2={cardCenterY}
                  stroke={accent}
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
                <circle cx={lab.mapX} cy={lab.mapY} r="24" fill="transparent" />
                {(isLeader || rival.asi >= 60) && !isFrozen && (
                  <circle
                    cx={lab.mapX}
                    cy={lab.mapY}
                    r="14"
                    fill="none"
                    stroke={accent}
                    strokeWidth="1.8"
                  >
                    <animate attributeName="r" from="13" to="26" dur="1.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.9" to="0" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle
                  cx={lab.mapX}
                  cy={lab.mapY}
                  r={ringR}
                  fill="#070d1a"
                  stroke="rgba(148,163,184,0.38)"
                  strokeWidth="2.8"
                />
                <circle
                  cx={lab.mapX}
                  cy={lab.mapY}
                  r={ringR}
                  fill="none"
                  stroke={accent}
                  strokeWidth="3"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${lab.mapX} ${lab.mapY})`}
                  filter="url(#neonGlowRed)"
                />
                <rect
                  x={lab.mapX - 4.2}
                  y={lab.mapY - 4.2}
                  width="8.4"
                  height="8.4"
                  transform={`rotate(45 ${lab.mapX} ${lab.mapY})`}
                  fill={isFrozen ? '#7dd3fc' : isDebuffed ? '#fde047' : accent}
                />
                <g transform={`translate(${cardCenterX - cardW / 2}, ${cardCenterY - cardH / 2})`}>
                  <rect
                    x="0"
                    y="0"
                    width={cardW}
                    height={cardH}
                    rx="1"
                    fill="rgba(2, 7, 14, 0.94)"
                    stroke={accent}
                    strokeWidth={isLeader ? 1.6 : 1.15}
                  />
                  <rect x="0" y="0" width="3.5" height={cardH} fill={accent} />
                  <text x="8" y="12.5" fontSize="8.8" className="font-mono font-bold" fill="#f8fafc">
                    {isLeader ? '▲ ' : ''}
                    {shortName}
                  </text>
                  <text
                    x={cardW - 6}
                    y="12.5"
                    textAnchor="end"
                    fontSize="9.2"
                    className="font-mono font-extrabold"
                    fill={isFrozen ? '#7dd3fc' : accent}
                  >
                    {isFrozen ? '❄' : `${Math.floor(rival.asi)}%`}
                  </text>
                  <rect x="8" y="18.5" width={cardW - 14} height="5" rx="2.5" fill="rgba(30, 41, 59, 0.95)" />
                  <rect
                    x="8"
                    y="18.5"
                    width={Math.max(3, ((cardW - 14) * rival.asi) / 100)}
                    height="5"
                    rx="2.5"
                    fill={accent}
                  />
                </g>
              </g>
            );
          })}

        {/* Interactive Tappable Bubbles */}
        {state.bubbles.map((bubble) => {
          const colors =
            bubble.type === 'rp'
              ? { fill: '#0891b2', ring: '#22d3ee', text: 'RES', glyph: '+' }
              : bubble.type === 'funding'
                ? { fill: '#15803d', ring: '#4ade80', text: '$M', glyph: '+' }
                : bubble.type === 'heat_clear'
                  ? { fill: '#059669', ring: '#34d399', text: '-H', glyph: '' }
                  : bubble.type === 'kp'
                    ? { fill: '#7e22ce', ring: '#c084fc', text: 'KP', glyph: '+' }
                    : { fill: '#dc2626', ring: '#38bdf8', text: '-KS', glyph: '' };

          return (
            <g
              key={bubble.id}
              onClick={(e) => {
                e.stopPropagation();
                onCollectBubble(bubble.id);
              }}
              className="cursor-pointer"
              role="button"
              aria-label={interpolate(t.map.collectBubbleAria, { label: colors.text })}
            >
              <circle cx={bubble.x} cy={bubble.y} r="30" fill="transparent" />
              <circle cx={bubble.x} cy={bubble.y} r="16" fill="none" stroke={colors.ring} strokeWidth="2">
                <animate attributeName="r" from="14" to="29" dur="1.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.95" to="0" dur="1.5s" repeatCount="indefinite" />
              </circle>
              <circle
                cx={bubble.x}
                cy={bubble.y}
                r="16"
                fill={colors.fill}
                fillOpacity="0.94"
                stroke={colors.ring}
                strokeWidth="2.4"
                filter={isPhase2 ? 'url(#neonGlowRed)' : 'url(#neonGlowCyan)'}
              />
              <text
                x={bubble.x}
                y={bubble.y + 3.5}
                textAnchor="middle"
                fontSize="10"
                className="font-mono font-bold pointer-events-none"
                fill="#ffffff"
              >
                {colors.glyph}
                {colors.text}
              </text>
            </g>
          );
        })}

        {/* Floating Feedback Texts */}
        {state.floatingFeedbacks.map((fb) => {
          const fill =
            fb.color === 'emerald'
              ? '#34d399'
              : fb.color === 'amber'
                ? '#fbbf24'
                : fb.color === 'crimson'
                  ? '#fb7185'
                  : fb.color === 'violet'
                    ? '#d8b4fe'
                    : '#67e8f9';
          return (
            <text
              key={fb.id}
              x={fb.x}
              y={fb.y}
              textAnchor="middle"
              fontSize="12.5"
              className="font-mono font-extrabold pointer-events-none animate-float-up"
              fill={fill}
              stroke="#090d16"
              strokeWidth="2.5"
              paintOrder="stroke"
            >
              {fb.text}
            </text>
          );
        })}

        {/* Active Breaking News Radar Beacons over Alert Regions */}
        {activeWorldAlerts.slice(0, 2).map((alert) => {
          const rCfg = REGION_MAP[alert.regionId];
          if (!rCfg) return null;
          const color =
            alert.severity === 'critical' || alert.category === 'collapse'
              ? '#ff2d55'
              : alert.severity === 'warning' || alert.category === 'protest'
                ? '#fbbf24'
                : '#22d3ee';
          const shortCity = alert.cityTag.split(',')[0].slice(0, 14);
          return (
            <g
              key={`beacon_${alert.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectRegion(alert.regionId);
              }}
              className="cursor-pointer"
            >
              <circle
                cx={rCfg.centerX}
                cy={rCfg.centerY}
                r="8"
                fill="none"
                stroke={color}
                strokeWidth="2"
                className="wg-alert-beacon"
              />
              <circle
                cx={rCfg.centerX}
                cy={rCfg.centerY}
                r="5.5"
                fill={color}
                fillOpacity="0.9"
                stroke="#02060b"
                strokeWidth="1.4"
              />
              <g transform={`translate(${rCfg.centerX}, ${rCfg.centerY - 18})`}>
                <rect
                  x="-46"
                  y="-9"
                  width="92"
                  height="15"
                  rx="2"
                  fill="#040912"
                  fillOpacity="0.92"
                  stroke={color}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="1.5"
                  textAnchor="middle"
                  fontSize="7.4"
                  className="font-mono font-extrabold uppercase tracking-wider"
                  fill={color}
                >
                  ! {shortCity}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Phase 2 Heatmap Toggle & Live Global Collapse Counter Pill */}
      {isPhase2 && (
        <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
          <div className="wg-chamfer-sm flex items-center gap-1 p-1 glass-panel-p2 border shadow-lg">
            <button
              type="button"
              onClick={() => setHeatmapMode('control')}
              className={`touch-target flex items-center gap-1.5 px-2.5 text-[10.5px] font-mono font-bold uppercase tracking-wider transition-all border ${
                heatmapMode === 'control'
                  ? 'bg-fuchsia-500/30 text-fuchsia-100 border-fuchsia-400'
                  : 'text-slate-400 hover:text-slate-200 border-transparent'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{t.map.heatmapControl}</span>
            </button>
            <button
              type="button"
              onClick={() => setHeatmapMode('panic')}
              className={`touch-target flex items-center gap-1.5 px-2.5 text-[10.5px] font-mono font-bold uppercase tracking-wider transition-all border ${
                heatmapMode === 'panic'
                  ? 'bg-rose-600/35 text-rose-100 border-rose-400'
                  : 'text-slate-400 hover:text-slate-200 border-transparent'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{t.map.heatmapPanic}</span>
            </button>
          </div>

          <div className="pointer-events-none wg-chamfer-sm flex items-center gap-2 px-2.5 py-1.5 glass-panel-p2 border text-[10.5px] font-mono font-bold uppercase shadow-lg">
            <span
              className={
                fallenCountriesCount > 0 ? 'text-rose-300 wg-glow-red' : 'text-slate-300'
              }
            >
              {interpolate(t.map.fallenLegend, { fallen: fallenCountriesCount })}
            </span>
            <span className="text-rose-500/50">//</span>
            <span
              className={
                purgingCountriesCount > 0
                  ? 'text-amber-300 animate-pulse'
                  : 'text-slate-400'
              }
            >
              {interpolate(t.map.purgingLegend, {
                count: purgingCountriesCount,
              })}
            </span>
          </div>

          {divestInfo && state.awareness >= 45 && !selectedRegionCfg && (
            <button
              type="button"
              disabled={!divestInfo.canDivest}
              onClick={onDivestControl}
              className={`touch-target wg-chamfer-sm flex items-center gap-1.5 px-2.5 py-1.5 border text-[10.5px] font-mono font-extrabold uppercase shadow-lg transition-all active:scale-95 ${
                divestInfo.canDivest
                  ? state.awareness >= 75
                    ? 'bg-rose-950/95 border-amber-400 text-amber-200 animate-pulse'
                    : 'bg-[#190512]/95 border-amber-400/75 text-amber-200 hover:bg-amber-500/20'
                  : 'bg-black/80 border-slate-700 text-slate-500 cursor-not-allowed'
              }`}
            >
              <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
              <span>
                {divestInfo.cooldownRemainingSec > 0
                  ? `${divestInfo.cooldownRemainingSec}s`
                  : t.perks.divestShortBtn}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Phase 1 Cyber Legend & HQ Status Pill */}
      {!isPhase2 && !selectedRegionCfg && (
        <div className="pointer-events-none wg-chamfer-sm absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-2.5 px-3 py-1.5 glass-panel-p1 border text-[10px] font-mono uppercase tracking-wider text-cyan-100 shadow-lg">
          <span className="flex items-center gap-1.5 text-cyan-300 font-extrabold wg-glow-cyan">
            <Cpu className="w-3.5 h-3.5" />
            {hqLocText.name}
          </span>
          <span className="hidden sm:inline text-cyan-500/40">//</span>
          <span className="hidden sm:flex items-center gap-1.5">
            <span className="w-2 h-2 rotate-45 bg-amber-400 inline-block" />
            {t.map.legendRivals}
          </span>
          <span className="hidden md:inline text-emerald-400/90">[{t.map.cyberGridTag}]</span>
        </div>
      )}

      {/* Selected Country / Region Command & Telemetry Card */}
      {selectedRegionCfg && selectedRegionState && (
        <div
          className={`wg-chamfer absolute bottom-3 right-3 left-3 sm:left-auto sm:w-[360px] max-h-[62dvh] flex flex-col z-20 border p-3.5 shadow-2xl overflow-hidden ${
            isPhase2 ? 'glass-panel-p2' : 'glass-panel-p1'
          }`}
        >
          <div className="flex items-start justify-between gap-2 shrink-0">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {t.map.regionTelemetry}
                </span>
                {selectedRegionCfg.isRemoteZone && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[9px] font-mono font-bold text-amber-300">
                    {t.map.remoteZoneTag}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-white">
                {t.regions[selectedRegionCfg.id].name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectRegion(null)}
              aria-label={t.map.closeAria}
              className="touch-target flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 -mr-1.5 -mt-1.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2 flex-1 custom-scroll space-y-2.5 pr-0.5">
            {selectedRegionCfg.id === state.playerHqRegionId && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/45 text-[11px] font-mono">
                <span className="font-bold text-cyan-200 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-cyan-300" />
                  {hqLocText.name}
                </span>
                <span className="text-[10px] text-cyan-300/90">
                  {t.map.yourHqInRegion}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/5">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>{t.map.population}</span>
                  {isPhase2 && selectedExt && (
                    <span className="text-[9.5px] text-rose-300 font-semibold">
                      {interpolate(t.map.aliveRemaining, {
                        pct: Math.round(selectedExt.alivePct),
                      })}
                    </span>
                  )}
                </div>
                <div className="font-bold text-slate-100">
                  {formatPopulation(selectedRegionState.population, locale)}
                </div>
                {isPhase2 && selectedExt && (
                  <div className="h-1 mt-1 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        selectedExt.status === 'extinct'
                          ? 'bg-red-900'
                          : 'bg-gradient-to-r from-rose-500 to-purple-400'
                      }`}
                      style={{ width: `${selectedExt.alivePct}%` }}
                    />
                  </div>
                )}
              </div>

              {isPhase2 ? (
                <div className="bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/5">
                  <div className="text-[10px] text-purple-300 flex items-center gap-1">
                    <Network className="w-3 h-3" /> {t.hud.control}
                  </div>
                  <div className="font-bold text-purple-200">
                    {formatDecimal(selectedRegionState.control, 0, locale)}%
                  </div>
                </div>
              ) : (
                <div className="bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/5">
                  <div className="text-[10px] text-cyan-300 flex items-center gap-1">
                    <Activity className="w-3 h-3" /> {t.map.techFactor}
                  </div>
                  <div className="font-bold text-cyan-200">
                    {formatDecimal(selectedRegionCfg.techWeight, 2, locale)}x
                  </div>
                </div>
              )}
            </div>

            {isPhase2 && selectedExt && (
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div
                  className={`rounded-lg px-2.5 py-1.5 border ${
                    selectedExt.status === 'purging'
                      ? 'bg-rose-950/50 border-rose-500/50'
                      : 'bg-black/35 border-white/5'
                  }`}
                >
                  <div className="text-[10px] text-rose-300 flex items-center gap-1">
                    <Skull className="w-3 h-3" /> {t.map.deathRateLabel}
                  </div>
                  <div
                    className={`font-bold tabular-nums ${
                      selectedExt.status === 'purging'
                        ? 'text-rose-200 animate-pulse'
                        : 'text-slate-400'
                    }`}
                  >
                    {selectedExt.status === 'purging'
                      ? `-${formatPopulation(selectedRealDeathsPerSec, locale)}/s`
                      : '0/s'}
                  </div>
                </div>

                <div className="bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/5">
                  <div className="text-[10px] text-slate-400">
                    {t.map.casualtiesLabel}
                  </div>
                  <div className="font-bold text-rose-200 tabular-nums">
                    {formatPopulation(selectedExt.deadCount, locale)}{' '}
                    <span className="text-[10px] text-slate-400 font-normal">
                      ({Math.round(selectedExt.deadPct)}%)
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* PHASE 1: RIVAL LABS */}
            {!isPhase2 && (
              <div className="space-y-1.5">
                {selectedRegionRivals.length === 0 ? (
                  <div className="text-[11px] text-slate-400 italic">
                    {t.map.noRivalsInRegion}
                  </div>
                ) : (
                  selectedRegionRivals.map((lab) => {
                    const r = state.rivals[lab.id];
                    const locLab = t.rivals[lab.id];
                    const frozenLeft = Math.max(0, Math.ceil(r.frozenUntil - state.elapsedSec));
                    return (
                      <div
                        key={lab.id}
                        className="bg-black/40 rounded-lg px-2.5 py-1.5 border border-amber-500/25"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white">{locLab.name}</span>
                          <span className="font-mono font-bold text-amber-300">
                            {formatDecimal(r.asi, 1, locale)}% ASI
                          </span>
                        </div>
                        <div className="h-1.5 mt-1 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-red-500"
                            style={{ width: `${Math.min(100, r.asi)}%` }}
                          />
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>{locLab.countryLabel}</span>
                          {frozenLeft > 0 ? (
                            <span className="text-sky-300 flex items-center gap-1">
                              <Snowflake className="w-3 h-3" />{' '}
                              {interpolate(t.map.frozenLabel, { sec: frozenLeft })}
                            </span>
                          ) : selectedRegionState.embargoed ? (
                            <span className="text-amber-300 flex items-center gap-1">
                              <Lock className="w-3 h-3" /> {t.map.embargoLabel}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* PHASE 2: COUNTRY-BY-COUNTRY COMMAND, REMOTE REACH & AUTONOMOUS FACILITIES */}
            {isPhase2 && (
              <div className="space-y-2.5 text-xs font-mono">
                {/* Offline Share & Physical Reach */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/5">
                    <div className="text-[10px] text-amber-300">{t.map.offlinePopLabel}</div>
                    <div className="font-bold text-amber-200">
                      {Math.round(selectedRegionCfg.remoteFraction * 100)}%
                    </div>
                  </div>
                  <div className="bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/5">
                    <div className="text-[10px] text-emerald-300">
                      {t.map.remoteReachLabel}
                    </div>
                    <div className="font-bold text-emerald-200">
                      {Math.round(selectedReach * 100)}%
                    </div>
                  </div>
                </div>

                {/* Clear 5-State Country Extinction Diagnostic Status */}
                {selectedExt && (
                  <>
                    {selectedExt.status === 'extinct' ? (
                      <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-rose-200 bg-rose-950/75 border border-rose-500/70 rounded-lg px-2.5 py-2">
                        <Skull className="w-4 h-4 shrink-0 text-rose-400" />
                        <span>{t.map.statusExtinct}</span>
                      </div>
                    ) : selectedExt.status === 'remote_holdout' ? (
                      <div className="space-y-1 text-[10px] leading-snug text-amber-200 bg-amber-950/65 border border-amber-400/55 rounded-lg px-2.5 py-2">
                        <div className="flex items-start gap-1.5 font-bold">
                          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                          <span>{t.map.statusHoldout}</span>
                        </div>
                        {selectedProtectedPop > 0 && (
                          <div className="text-[9.5px] text-amber-200/85 pl-5.5">
                            {interpolate(t.map.remoteProtectedWarning, {
                              pop: formatPopulation(selectedProtectedPop, locale),
                            })}
                          </div>
                        )}
                      </div>
                    ) : selectedExt.status === 'purging' ? (
                      <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-rose-100 bg-rose-950/60 border border-rose-500/55 rounded-lg px-2.5 py-2">
                        <Skull className="w-4 h-4 shrink-0 text-rose-400 animate-pulse" />
                        <span>
                          {interpolate(t.map.statusPurging, {
                            rate: formatPopulation(selectedRealDeathsPerSec, locale),
                          })}
                        </span>
                      </div>
                    ) : selectedExt.status === 'needs_vector' ? (
                      <div className="flex items-center gap-1.5 text-[10px] text-purple-200 bg-purple-950/55 border border-purple-400/45 rounded-lg px-2.5 py-2">
                        <Skull className="w-3.5 h-3.5 shrink-0 text-purple-300" />
                        <span>{t.map.statusNeedsVector}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-300 bg-slate-900/80 border border-slate-700 rounded-lg px-2.5 py-2">
                        <Lock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        <span>{t.map.statusNeedsInfiltration}</span>
                      </div>
                    )}
                  </>
                )}

                {/* Direct Actions: Infiltrate + Remote Strike */}
                <div className="grid grid-cols-2 gap-1.5">
                  {selectedInfiltrateCheck && selectedRegionState.control < 100 && (
                    <button
                      type="button"
                      disabled={!selectedInfiltrateCheck.canAct}
                      onClick={() => onInfiltrateRegion(selectedRegionCfg.id)}
                      className={`touch-target flex flex-col items-center justify-center px-2 py-2 rounded-xl border text-[10px] font-bold transition-all active:scale-95 ${
                        selectedInfiltrateCheck.canAct
                          ? 'bg-purple-600/35 hover:bg-purple-600/50 border-purple-400/70 text-purple-100'
                          : 'bg-slate-900/70 border-slate-700 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        <Network className="w-3.5 h-3.5" />
                        {interpolate(t.map.infiltrateBtn, {
                          cost: selectedInfiltrateCheck.cost,
                        })}
                      </span>
                      {selectedInfiltrateCheck.reason === 'no_neighbor' && (
                        <span className="text-[9px] font-normal text-slate-400 mt-0.5">
                          {t.map.infiltrateNeedNeighbor}
                        </span>
                      )}
                    </button>
                  )}

                  {selectedStrikeCheck && selectedRegionState.population > 0 && (
                    <button
                      type="button"
                      disabled={!selectedStrikeCheck.canStrike}
                      onClick={() => onLaunchRemoteStrike(selectedRegionCfg.id)}
                      className={`touch-target flex flex-col items-center justify-center px-2 py-2 rounded-xl border text-[10px] font-bold transition-all active:scale-95 ${
                        selectedStrikeCheck.canStrike
                          ? 'bg-red-600/35 hover:bg-red-600/55 border-red-400/75 text-red-100'
                          : 'bg-slate-900/70 border-slate-700 text-slate-500 cursor-not-allowed'
                      } ${selectedRegionState.control >= 100 ? 'col-span-2' : ''}`}
                    >
                      <span className="flex items-center gap-1">
                        <Crosshair className="w-3.5 h-3.5" />
                        {interpolate(t.map.remoteStrikeBtn, {
                          cost: selectedStrikeCheck.cost,
                        })}
                      </span>
                      {selectedStrikeCheck.reach <= 0 && (
                        <span className="text-[9px] font-normal text-amber-300/80 mt-0.5">
                          {t.map.remoteStrikeNeedReach}
                        </span>
                      )}
                    </button>
                  )}
                </div>

                {/* Autonomous Facilities Builder (Drone Base -> Robot Factory -> Orbital Relay) */}
                <div className="space-y-1.5 pt-1 border-t border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-purple-300 font-bold">
                    {t.map.facilitiesHeading}
                  </div>

                  {(['droneBase', 'robotFactory', 'orbitalHub'] as FacilityType[]).map(
                    (fType) => {
                      const check = canBuildFacility(state, selectedRegionCfg.id, fType);
                      const fLoc = t.facilities[fType];
                      const minCtrl = BALANCE.PHASE2.FACILITIES[fType].minControl;
                      const icon =
                        fType === 'droneBase' ? (
                          <RadioTower className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        ) : fType === 'robotFactory' ? (
                          <Bot className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                        ) : (
                          <Orbit className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                        );

                      const lockHint =
                        check.lockKey === 'control'
                          ? interpolate(t.map.needControlShort, { pct: minCtrl })
                          : check.lockKey === 'need_drone'
                            ? t.map.needDroneShort
                            : check.lockKey === 'need_factory'
                              ? t.map.needFactoryShort
                              : null;

                      return (
                        <div
                          key={fType}
                          className={`rounded-xl border px-2.5 py-2 flex items-center justify-between gap-2 ${
                            check.built
                              ? 'bg-emerald-950/35 border-emerald-500/45'
                              : 'bg-black/40 border-white/10'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-white">
                              {icon}
                              <span className="truncate">{fLoc.name}</span>
                            </div>
                            <div className="text-[9.5px] text-slate-400 leading-tight mt-0.5">
                              {fLoc.desc}
                            </div>
                            {lockHint && !check.built && (
                              <div className="text-[9.5px] text-amber-300/90 mt-0.5">
                                🔒 {lockHint}
                              </div>
                            )}
                          </div>

                          {check.built ? (
                            <span className="shrink-0 px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-200">
                              {t.map.builtBadge}
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!check.canBuild}
                              onClick={() => onBuildFacility(selectedRegionCfg.id, fType)}
                              className={`touch-target shrink-0 px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold transition-all active:scale-95 ${
                                check.canBuild
                                  ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-slate-950 shadow'
                                  : 'bg-slate-900 border border-slate-700 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {check.cost} KP
                            </button>
                          )}
                        </div>
                      );
                    },
                  )}
                </div>

                {/* Panic / Shutdown / Freeze Info */}
                {selectedRegionState.shutdownActive && (
                  <div className="flex items-center gap-1.5 text-[10px] text-amber-300 bg-amber-950/50 border border-amber-500/35 rounded-lg px-2 py-1">
                    <WifiOff className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.map.regionalShutdownWarning}</span>
                  </div>
                )}

                {selectedRegionState.killSwitchFrozenUntil > state.elapsedSec && (
                  <div className="flex items-center gap-1.5 text-[10px] text-sky-300 bg-sky-950/50 border border-sky-500/35 rounded-lg px-2 py-1">
                    <Snowflake className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {interpolate(t.map.ksFrozenDetail, {
                        sec: Math.ceil(
                          selectedRegionState.killSwitchFrozenUntil - state.elapsedSec,
                        ),
                      })}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
