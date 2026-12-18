import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  Bot,
  Cpu,
  Crosshair,
  Flame,
  Layers,
  Lock,
  Maximize2,
  Minus,
  Network,
  Orbit,
  Pause,
  Plus,
  RadioTower,
  ShieldAlert,
  Skull,
  Snowflake,
  WifiOff,
  X,
} from 'lucide-react';
import { BALANCE } from '../config/balance';
import {
  HQ_LOCATION_MAP,
  REGION_MAP,
  REGIONS,
  RIVAL_LABS,
} from '../config/gameData';
import {
  WORLD_GLOBE_FRAME,
  WORLD_REGION_OUTLINES,
} from '../config/worldMapPaths';
import {
  canBuildFacility,
  canInfiltrateRegion,
  canLaunchRemoteStrike,
  getDivestControlInfo,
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

const MAP_W = 1000;
const MAP_H = 520;
const MAP_ASPECT = MAP_W / MAP_H;
const MIN_ZOOM = 1.0;
const MAX_ZOOM = 3.6;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const rad = ((i * 60 - 30) * Math.PI) / 180;
    pts.push(
      `${(cx + r * Math.cos(rad)).toFixed(1)},${(cy + r * Math.sin(rad)).toFixed(1)}`,
    );
  }
  return pts.join(' ');
}

function computeBaseViewSize(containerW: number, containerH: number): {
  fullW: number;
  fullH: number;
} {
  if (containerW <= 0 || containerH <= 0) {
    return { fullW: MAP_W, fullH: MAP_H };
  }
  const aspect = containerW / containerH;
  if (aspect >= MAP_ASPECT) {
    return { fullW: MAP_H * aspect, fullH: MAP_H };
  }
  return { fullW: MAP_W, fullH: MAP_W / aspect };
}

function computeInitialZoom(containerW: number, containerH: number): number {
  if (containerW <= 0 || containerH <= 0) return 1;
  const aspect = containerW / containerH;
  // On portrait phones, zoom in automatically so the globe fills vertical screen space
  if (aspect < 1.15) {
    return clamp((MAP_ASPECT / aspect) * 0.78, 1.45, 2.7);
  }
  return 1.0;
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

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState({ w: 1000, h: 520 });
  const [camera, setCamera] = useState<{ cx: number; cy: number; zoom: number }>({
    cx: MAP_W / 2,
    cy: MAP_H / 2,
    zoom: 1,
  });
  const initializedCameraRef = useRef(false);

  // Pointer pan & pinch-zoom tracking
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    cx: number;
    cy: number;
    midX: number;
    midY: number;
  } | null>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    cx: number;
    cy: number;
  } | null>(null);
  const didDragRef = useRef(false);

  const hqCoords = useMemo(
    () => getPlayerHqCoords(state),
    [state.playerHqRegionId],
  );
  const hqConfig = HQ_LOCATION_MAP[state.playerHqRegionId] ?? HQ_LOCATION_MAP.europe;
  const hqLocText = t.hqSelect.locations[hqConfig.regionId];
  const leadingRivalId = useMemo(() => getLeadingRivalId(state), [state.rivals]);

  const clampCamera = useCallback(
    (
      next: { cx: number; cy: number; zoom: number },
      size: { w: number; h: number },
    ) => {
      const zoom = clamp(next.zoom, MIN_ZOOM, MAX_ZOOM);
      const { fullW, fullH } = computeBaseViewSize(size.w, size.h);
      const viewW = fullW / zoom;
      const viewH = fullH / zoom;

      const cx =
        viewW >= MAP_W
          ? MAP_W / 2
          : clamp(next.cx, viewW / 2 - 28, MAP_W - viewW / 2 + 28);
      const cy =
        viewH >= MAP_H
          ? MAP_H / 2
          : clamp(next.cy, viewH / 2 - 20, MAP_H - viewH / 2 + 20);

      return { cx, cy, zoom };
    },
    [],
  );

  // Measure map viewport cleanly & initialize mobile zoom centered on HQ
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      setContainerSize({ w, h });
      if (!initializedCameraRef.current) {
        initializedCameraRef.current = true;
        const initZoom = computeInitialZoom(w, h);
        setCamera(
          clampCamera(
            {
              cx: initZoom > 1.05 ? hqCoords.x : MAP_W / 2,
              cy: initZoom > 1.05 ? hqCoords.y : MAP_H / 2,
              zoom: initZoom,
            },
            { w, h },
          ),
        );
      } else {
        setCamera((prev) => clampCamera(prev, { w, h }));
      }
    };

    const rect = el.getBoundingClientRect();
    updateSize(rect.width, rect.height);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      updateSize(entry.contentRect.width, entry.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [clampCamera, hqCoords.x, hqCoords.y]);

  // Smoothly focus camera onto a selected region when zoomed in on mobile
  useEffect(() => {
    if (!selectedRegionId) return;
    const cfg = REGION_MAP[selectedRegionId];
    if (!cfg) return;
    setCamera((prev) => {
      if (prev.zoom <= 1.05) return prev;
      return clampCamera(
        {
          cx: cfg.centerX,
          cy: Math.min(MAP_H - 40, cfg.centerY + 45),
          zoom: prev.zoom,
        },
        containerSize,
      );
    });
  }, [selectedRegionId, clampCamera, containerSize]);

  const { viewBoxStr, viewW, viewH } = useMemo(() => {
    const { fullW, fullH } = computeBaseViewSize(containerSize.w, containerSize.h);
    const vw = fullW / camera.zoom;
    const vh = fullH / camera.zoom;
    const vx = camera.cx - vw / 2;
    const vy = camera.cy - vh / 2;
    return {
      viewBoxStr: `${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`,
      viewW: vw,
      viewH: vh,
    };
  }, [camera, containerSize]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      didDragRef.current = false;
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        cx: camera.cx,
        cy: camera.cy,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      didDragRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture unsupported
      }
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = {
        dist: Math.max(10, dist),
        zoom: camera.zoom,
        cx: camera.cx,
        cy: camera.cy,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
      dragStartRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const scaleRatio = dist / pinchStartRef.current.dist;
      const nextZoom = clamp(
        pinchStartRef.current.zoom * scaleRatio,
        MIN_ZOOM,
        MAX_ZOOM,
      );
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const dxPx = midX - pinchStartRef.current.midX;
      const dyPx = midY - pinchStartRef.current.midY;
      const { fullW, fullH } = computeBaseViewSize(containerSize.w, containerSize.h);
      const nextViewW = fullW / nextZoom;
      const nextViewH = fullH / nextZoom;

      setCamera(
        clampCamera(
          {
            cx: pinchStartRef.current.cx - dxPx * (nextViewW / Math.max(1, containerSize.w)),
            cy: pinchStartRef.current.cy - dyPx * (nextViewH / Math.max(1, containerSize.h)),
            zoom: nextZoom,
          },
          containerSize,
        ),
      );
      return;
    }

    if (pointersRef.current.size === 1 && dragStartRef.current) {
      const dxPx = e.clientX - dragStartRef.current.x;
      const dyPx = e.clientY - dragStartRef.current.y;
      if (Math.hypot(dxPx, dyPx) > 7) {
        if (!didDragRef.current) {
          didDragRef.current = true;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Ignore if capture unsupported
          }
        }
      }
      if (didDragRef.current) {
        const dxMap = dxPx * (viewW / Math.max(1, containerSize.w));
        const dyMap = dyPx * (viewH / Math.max(1, containerSize.h));
        setCamera(
          clampCamera(
            {
              cx: dragStartRef.current.cx - dxMap,
              cy: dragStartRef.current.cy - dyMap,
              zoom: camera.zoom,
            },
            containerSize,
          ),
        );
      }
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 1) {
      const remaining = Array.from(pointersRef.current.values())[0];
      dragStartRef.current = {
        x: remaining.x,
        y: remaining.y,
        cx: camera.cx,
        cy: camera.cy,
      };
    } else if (pointersRef.current.size === 0) {
      dragStartRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (selectedRegionId) return;
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    setCamera((prev) =>
      clampCamera(
        { cx: prev.cx, cy: prev.cy, zoom: prev.zoom * factor },
        containerSize,
      ),
    );
  };

  const handleZoomBy = (factor: number) => {
    setCamera((prev) =>
      clampCamera(
        { cx: prev.cx, cy: prev.cy, zoom: prev.zoom * factor },
        containerSize,
      ),
    );
  };

  const handleResetView = () => {
    setCamera((prev) => {
      // Toggle between full-globe view (1.0) and mobile-friendly HQ focus
      const defaultMobileZoom = computeInitialZoom(containerSize.w, containerSize.h);
      const goFull = prev.zoom > 1.08;
      return clampCamera(
        {
          cx: goFull ? MAP_W / 2 : hqCoords.x,
          cy: goFull ? MAP_H / 2 : hqCoords.y,
          zoom: goFull ? 1.0 : Math.max(1.5, defaultMobileZoom),
        },
        containerSize,
      );
    });
  };

  const getRegionFill = (regionId: RegionId): string => {
    const reg = state.regions[regionId];

    if (!isPhase2) {
      const labsInRegion = RIVAL_LABS.filter((l) => l.regionId === regionId);
      const isPlayerRegion = state.playerHqRegionId === regionId;

      if (labsInRegion.length === 0) {
        if (selectedRegionId === regionId) return '#0e3652';
        return isPlayerRegion ? '#092b42' : '#071829';
      }

      const maxAsi = Math.max(...labsInRegion.map((l) => state.rivals[l.id].asi));
      const intensity = Math.min(1, maxAsi / 100);
      const r = Math.round(14 + intensity * 140);
      const g = Math.round(34 + intensity * 40);
      const b = Math.round(56 + (1 - intensity) * 44);
      return `rgb(${r}, ${g}, ${b})`;
    }

    if (reg.population <= 0) {
      return '#080a10';
    }

    const lostShare =
      reg.initialPopulation > 0 ? 1 - reg.population / reg.initialPopulation : 0;

    if (heatmapMode === 'control') {
      const c = Math.min(1, reg.control / 100);
      const r = Math.round(22 + c * 115 + lostShare * 95);
      const g = Math.round(16 + c * 18 - lostShare * 8);
      const b = Math.round(42 + c * 150 - lostShare * 105);
      return `rgb(${Math.max(12, Math.min(240, r))}, ${Math.max(8, g)}, ${Math.max(20, b)})`;
    } else {
      const p = Math.min(1, reg.panic / 100);
      const r = Math.round(28 + p * 200);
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
      return 'rgba(34, 211, 238, 0.85)';
    }
    const reg = state.regions[regionId];
    if (isPhase2) {
      if (reg.population <= 0) return 'rgba(239, 68, 68, 0.35)';
      if (isRegionRemoteHoldout(state, regionId)) return '#f59e0b';
      if (reg.shutdownActive) return '#fbbf24';
      if (reg.control >= 15) return 'rgba(232, 121, 249, 0.72)';
      return 'rgba(148, 163, 184, 0.38)';
    }
    if (reg.embargoed) {
      return '#f59e0b';
    }
    return 'rgba(0, 229, 255, 0.52)';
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

  const divestInfo = isPhase2 ? getDivestControlInfo(state) : null;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onWheel={handleWheel}
      className={`relative flex-1 w-full h-full overflow-hidden flex items-center justify-center touch-none select-none transition-colors duration-700 ${
        isPhase2 ? 'bg-[#070205]' : 'bg-[#02060b]'
      }`}
    >
      {/* Subtle atmospheric backdrop */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: isPhase2
            ? 'radial-gradient(circle at 50% 48%, rgba(255, 30, 66, 0.14), rgba(168, 85, 247, 0.06) 48%, rgba(4, 1, 5, 0.96) 90%)'
            : 'radial-gradient(circle at 50% 48%, rgba(0, 229, 255, 0.14), rgba(16, 185, 129, 0.04) 48%, rgba(2, 5, 10, 0.96) 90%)',
        }}
      />

      {/* Crisp Interactive Zoomable SVG World Map */}
      <svg
        viewBox={viewBoxStr}
        preserveAspectRatio="xMidYMid meet"
        className="relative z-0 w-full h-full select-none"
        role="img"
        aria-label={t.map.ariaLabel}
        onClick={() => {
          if (didDragRef.current) return;
          onSelectRegion(null);
        }}
      >
        <defs>
          <filter id="neonGlowCyan" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="neonGlowRed" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="globeClip">
            <path d={WORLD_GLOBE_FRAME} />
          </clipPath>
        </defs>

        <g clipPath="url(#globeClip)">
          <path d={WORLD_GLOBE_FRAME} fill={isPhase2 ? '#0b0309' : '#030b16'} />

          {/* 14 Natural Earth Countries & Regions */}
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
                  if (didDragRef.current) return;
                  onSelectRegion(isSelected ? null : region.id);
                }}
                className="cursor-pointer group"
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
                    strokeWidth="0.6"
                    strokeLinejoin="round"
                    className="transition-colors duration-300 group-hover:brightness-125"
                  />
                ))}

                {outlines.map((d, idx) => (
                  <path
                    key={`${region.id}_out_${idx}`}
                    d={d}
                    fill="none"
                    stroke={regionStroke}
                    strokeWidth={isSelected ? 2.2 : 1.15}
                    strokeLinejoin="round"
                    className="pointer-events-none transition-all duration-300"
                  />
                ))}

                {/* Clean Region Short Name */}
                <text
                  x={region.centerX}
                  y={region.centerY + 3}
                  textAnchor="middle"
                  className="pointer-events-none font-mono font-bold uppercase tracking-wider"
                  fontSize="8.5"
                  fill={
                    isPhase2 && regState.population <= 0
                      ? 'rgba(248, 113, 113, 0.5)'
                      : 'rgba(224, 242, 254, 0.85)'
                  }
                  stroke="rgba(3, 8, 18, 0.92)"
                  strokeWidth="2.6"
                  paintOrder="stroke"
                >
                  {locRegion.shortName}
                </text>

                {/* Phase 2 Concise Country Telemetry */}
                {isPhase2 && ext && (
                  <g className="pointer-events-none">
                    <text
                      x={region.centerX}
                      y={region.centerY + 14}
                      textAnchor="middle"
                      fontSize="7.8"
                      className="font-mono font-extrabold"
                      fill={
                        isExtinct
                          ? '#f87171'
                          : isFrozenKs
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
                      strokeWidth="2.4"
                      paintOrder="stroke"
                    >
                      {isExtinct
                        ? `☠ ${t.map.extinctTag}`
                        : isFrozenKs
                          ? t.map.ksFrozenTag
                          : holdout
                            ? t.map.remoteHoldoutMapTag
                            : isPurging
                              ? `☠ -${formatPopulation(regionDeathsPerSec, locale)}/s`
                              : `${Math.round(regState.control)}%`}
                    </text>

                    {hasBuildings && (
                      <text
                        x={region.centerX}
                        y={region.centerY - 8}
                        textAnchor="middle"
                        fontSize="8.5"
                        className="font-mono font-bold"
                        fill="#fef08a"
                        stroke="rgba(4, 9, 20, 0.95)"
                        strokeWidth="2.2"
                        paintOrder="stroke"
                      >
                        {regState.buildings.droneBase ? '▲' : ''}
                        {regState.buildings.robotFactory ? '⚙' : ''}
                        {regState.buildings.orbitalHub ? '◎' : ''}
                      </text>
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
          stroke={isPhase2 ? 'rgba(244, 63, 94, 0.35)' : 'rgba(34, 211, 238, 0.32)'}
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
              strokeWidth="2.6"
              strokeLinecap="round"
              className="cyber-arc pointer-events-none"
            />
          );
        })}

        {/* PLAYER HQ BEACON (clean & compact) */}
        <g
          onClick={(e) => {
            e.stopPropagation();
            if (didDragRef.current) return;
            onSelectRegion(state.playerHqRegionId);
          }}
          className="cursor-pointer"
        >
          <circle cx={hqCoords.x} cy={hqCoords.y} r="28" fill="transparent" />
          <circle
            cx={hqCoords.x}
            cy={hqCoords.y}
            r="13"
            fill="none"
            stroke={isPhase2 ? '#e879f9' : '#22d3ee'}
            strokeWidth="1.8"
          >
            <animate attributeName="r" from="12" to="28" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.9" to="0" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <polygon
            points={hexPoints(hqCoords.x, hqCoords.y, 11)}
            fill="#071222"
            stroke={isPhase2 ? '#e879f9' : '#22d3ee'}
            strokeWidth="2.2"
            filter={isPhase2 ? 'url(#neonGlowRed)' : 'url(#neonGlowCyan)'}
          />
          <polygon
            points={hexPoints(hqCoords.x, hqCoords.y, 4.8)}
            fill={isPhase2 ? '#f43f5e' : '#67e8f9'}
          />
          {!isPhase2 && (
            <g transform={`translate(${hqCoords.x}, ${hqCoords.y + 20})`}>
              <rect
                x="-21"
                y="-7"
                width="42"
                height="14"
                rx="3"
                fill="rgba(4, 12, 24, 0.94)"
                stroke="#22d3ee"
                strokeWidth="1.1"
              />
              <text
                x="0"
                y="2.8"
                textAnchor="middle"
                fontSize="8.2"
                className="font-mono font-extrabold tracking-wider"
                fill="#a5f3fc"
              >
                ★ HQ
              </text>
            </g>
          )}
        </g>

        {/* PHASE 1: CLEAN COMPACT RIVAL LAB PINS (no overlapping giant cards or leader lines) */}
        {!isPhase2 &&
          RIVAL_LABS.map((lab) => {
            const rival = state.rivals[lab.id];
            const isLeader = lab.id === leadingRivalId && rival.asi > 5;
            const isFrozen = rival.frozenUntil > state.elapsedSec;
            const isDebuffed =
              rival.permanentMultiplier < 0.99 ||
              rival.tempDebuffs.some((d) => d.expiresAt > state.elapsedSec);

            const ringR = 11.5;
            const circumference = 2 * Math.PI * ringR;
            const dashOffset = circumference * (1 - rival.asi / 100);
            const accent = isFrozen
              ? '#38bdf8'
              : rival.asi >= 75
                ? '#ef4444'
                : rival.asi >= 45
                  ? '#f59e0b'
                  : '#f97316';

            return (
              <g
                key={lab.id}
                onClick={(e) => {
                  e.stopPropagation();
                  if (didDragRef.current) return;
                  onSelectRegion(lab.regionId);
                }}
                className="cursor-pointer"
              >
                <circle cx={lab.mapX} cy={lab.mapY} r="24" fill="transparent" />
                {(isLeader || rival.asi >= 65) && !isFrozen && (
                  <circle
                    cx={lab.mapX}
                    cy={lab.mapY}
                    r="12"
                    fill="none"
                    stroke={accent}
                    strokeWidth="1.6"
                  >
                    <animate attributeName="r" from="12" to="22" dur="1.9s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.85" to="0" dur="1.9s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle
                  cx={lab.mapX}
                  cy={lab.mapY}
                  r={ringR}
                  fill="#070d1a"
                  stroke="rgba(148,163,184,0.35)"
                  strokeWidth="2.6"
                />
                <circle
                  cx={lab.mapX}
                  cy={lab.mapY}
                  r={ringR}
                  fill="none"
                  stroke={accent}
                  strokeWidth="2.8"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${lab.mapX} ${lab.mapY})`}
                />
                <rect
                  x={lab.mapX - 3.6}
                  y={lab.mapY - 3.6}
                  width="7.2"
                  height="7.2"
                  transform={`rotate(45 ${lab.mapX} ${lab.mapY})`}
                  fill={isFrozen ? '#7dd3fc' : isDebuffed ? '#fde047' : accent}
                />
                <g transform={`translate(${lab.mapX}, ${lab.mapY + 20})`}>
                  <rect
                    x="-21"
                    y="-7"
                    width="42"
                    height="13.5"
                    rx="3"
                    fill="rgba(3, 8, 16, 0.92)"
                    stroke={accent}
                    strokeWidth={isLeader ? 1.4 : 1}
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    fontSize="8.2"
                    className="font-mono font-extrabold"
                    fill={isFrozen ? '#7dd3fc' : accent}
                  >
                    {isFrozen
                      ? '❄'
                      : `${isLeader ? '▲' : ''}${Math.floor(rival.asi)}%`}
                  </text>
                </g>
              </g>
            );
          })}

        {/* Interactive Tappable Bubbles (generous thumb hit-target) */}
        {state.bubbles.map((bubble) => {
          const colors =
            bubble.type === 'rp'
              ? { fill: '#0891b2', ring: '#22d3ee', text: 'RES', glyph: '+' }
              : bubble.type === 'funding'
                ? { fill: '#15803d', ring: '#4ade80', text: '$M', glyph: '+' }
                : bubble.type === 'heat_clear'
                  ? { fill: '#059669', ring: '#34d399', text: '-AWR', glyph: '' }
                  : bubble.type === 'kp'
                    ? { fill: '#7e22ce', ring: '#c084fc', text: 'KP', glyph: '+' }
                    : { fill: '#dc2626', ring: '#38bdf8', text: '-KS', glyph: '' };

          return (
            <g
              key={bubble.id}
              onClick={(e) => {
                e.stopPropagation();
                if (didDragRef.current) return;
                onCollectBubble(bubble.id);
              }}
              className="cursor-pointer"
              role="button"
              aria-label={interpolate(t.map.collectBubbleAria, { label: colors.text })}
            >
              <circle cx={bubble.x} cy={bubble.y} r="34" fill="transparent" />
              <circle cx={bubble.x} cy={bubble.y} r="17" fill="none" stroke={colors.ring} strokeWidth="2">
                <animate attributeName="r" from="15" to="31" dur="1.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.95" to="0" dur="1.5s" repeatCount="indefinite" />
              </circle>
              <circle
                cx={bubble.x}
                cy={bubble.y}
                r="17.5"
                fill={colors.fill}
                fillOpacity="0.96"
                stroke={colors.ring}
                strokeWidth="2.4"
                filter={isPhase2 ? 'url(#neonGlowRed)' : 'url(#neonGlowCyan)'}
              />
              <text
                x={bubble.x}
                y={bubble.y + 3.8}
                textAnchor="middle"
                fontSize="10.5"
                className="font-mono font-extrabold pointer-events-none"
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
              fontSize="13"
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

        {/* Subtle Ping Dot for Active Breaking News Region (no giant text boxes over continents) */}
        {activeWorldAlerts.slice(0, 1).map((alert) => {
          const rCfg = REGION_MAP[alert.regionId];
          if (!rCfg) return null;
          const color =
            alert.severity === 'critical' || alert.category === 'collapse'
              ? '#ff2d55'
              : alert.severity === 'warning' || alert.category === 'protest'
                ? '#fbbf24'
                : '#22d3ee';
          return (
            <g
              key={`beacon_${alert.id}`}
              className="pointer-events-none"
            >
              <circle
                cx={rCfg.centerX}
                cy={rCfg.centerY}
                r="7"
                fill="none"
                stroke={color}
                strokeWidth="2"
                className="wg-alert-beacon"
              />
            </g>
          );
        })}
      </svg>

      {/* Compact Map Zoom Controls (bottom-right, hidden when Region Card is open) */}
      {!selectedRegionCfg && (
        <div
          className={`absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1 p-0.5 border shadow-lg wg-chamfer-sm ${
            isPhase2 ? 'wg-panel-p2' : 'wg-panel-p1'
          }`}
        >
          <button
            type="button"
            onClick={() => handleZoomBy(0.78)}
            disabled={camera.zoom <= MIN_ZOOM + 0.02}
            aria-label="Zoom out"
            className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset map view"
            className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-200 hover:bg-white/10 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomBy(1.28)}
            disabled={camera.zoom >= MAX_ZOOM - 0.05}
            aria-label="Zoom in"
            className="min-w-[34px] min-h-[34px] flex items-center justify-center text-slate-200 hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Phase 2 Heatmap Toggle & Emergency Divest (bottom-left, streamlined) */}
      {isPhase2 && !selectedRegionCfg && (
        <div className="absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1.5">
          <div className="wg-chamfer-sm flex items-center gap-0.5 p-0.5 glass-panel-p2 border shadow-lg">
            <button
              type="button"
              onClick={() => setHeatmapMode('control')}
              className={`min-h-[34px] flex items-center gap-1 px-2 text-[10px] font-mono font-bold uppercase transition-all border ${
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
              className={`min-h-[34px] flex items-center gap-1 px-2 text-[10px] font-mono font-bold uppercase transition-all border ${
                heatmapMode === 'panic'
                  ? 'bg-rose-600/35 text-rose-100 border-rose-400'
                  : 'text-slate-400 hover:text-slate-200 border-transparent'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{t.map.heatmapPanic}</span>
            </button>
          </div>

          {divestInfo && state.awareness >= 45 && (
            <button
              type="button"
              disabled={!divestInfo.canDivest}
              onClick={onDivestControl}
              className={`min-h-[36px] wg-chamfer-sm flex items-center gap-1 px-2.5 py-1 border text-[10px] font-mono font-extrabold uppercase shadow-lg transition-all active:scale-95 ${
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

      {/* Selected Country / Region Command Card (auto-pauses game while open) */}
      {selectedRegionCfg && selectedRegionState && (
        <div
          className={`wg-chamfer absolute bottom-2.5 right-2.5 left-2.5 sm:left-auto sm:w-[360px] max-h-[62dvh] flex flex-col z-20 border p-3 shadow-2xl overflow-hidden ${
            isPhase2 ? 'glass-panel-p2' : 'glass-panel-p1'
          }`}
        >
          <div className="flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <h3 className="text-sm font-bold text-white truncate">
                {t.regions[selectedRegionCfg.id].name}
              </h3>
              {selectedRegionCfg.isRemoteZone && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[9px] font-mono font-bold text-amber-300 shrink-0">
                  {t.map.remoteZoneTag}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-500/15 border border-amber-400/50 text-[8.5px] font-mono font-bold uppercase text-amber-200">
                <Pause className="w-2.5 h-2.5" />
                {t.speed.pause}
              </span>
              <button
                type="button"
                onClick={() => onSelectRegion(null)}
                aria-label={t.map.closeAria}
                className="touch-target flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 -mr-1.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-2 flex-1 custom-scroll space-y-2 pr-0.5">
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

            {/* Phase 2: Population & Control grid (in Phase 1 Tech Factor has zero impact so omit it) */}
            {isPhase2 && (
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{t.map.population}</span>
                    {selectedExt && (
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
                  {selectedExt && (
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

                <div className="bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/5">
                  <div className="text-[10px] text-purple-300 flex items-center gap-1">
                    <Network className="w-3 h-3" /> {t.hud.control}
                  </div>
                  <div className="font-bold text-purple-200">
                    {formatDecimal(selectedRegionState.control, 0, locale)}%
                  </div>
                </div>
              </div>
            )}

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

            {/* PHASE 1: RIVAL LABS IN THIS REGION */}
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
                    const frozenLeft = Math.max(
                      0,
                      Math.ceil(r.frozenUntil - state.elapsedSec),
                    );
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
              <div className="space-y-2 text-xs font-mono">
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
