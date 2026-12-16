import React from 'react';
import {
  CheckCircle2,
  Coins,
  Cpu,
  Crosshair,
  Lock,
  Shield,
  Skull,
  Star,
  Users,
  X,
} from 'lucide-react';
import {
  COUNTRY_STAGE_MAP,
  DOMINATOR_UI,
} from '../config/dominatorData';
import {
  CYBER_BACKBONE_LINKS,
  HQ_LOCATION_MAP,
  REGION_MAP,
  REGIONS,
} from '../config/gameData';
import {
  WORLD_GLOBE_FRAME,
  WORLD_GRATICULE_LINES,
  WORLD_REGION_OUTLINES,
} from '../config/worldMapPaths';
import { useI18n } from '../i18n';
import type { DominatorState } from '../types/dominator';
import type { RegionId, WorldAlertItem } from '../types/game';

interface DominatorWorldMapProps {
  state: DominatorState;
  selectedRegionId: RegionId | null;
  activeWorldAlerts?: WorldAlertItem[];
  onSelectRegion: (regionId: RegionId | null) => void;
  onLaunchRaid: (regionId: RegionId) => void;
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

export const DominatorWorldMap: React.FC<DominatorWorldMapProps> = ({
  state,
  selectedRegionId,
  activeWorldAlerts = [],
  onSelectRegion,
  onLaunchRaid,
}) => {
  const { locale, t } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;
  const isP2 = state.phase === 2;
  const hqCfg = HQ_LOCATION_MAP[state.hqRegionId] ?? HQ_LOCATION_MAP.europe;

  const getRegionFill = (regionId: RegionId): string => {
    const reg = state.regions[regionId];
    const selected = selectedRegionId === regionId;
    if (!reg.unlocked) {
      return selected ? '#0d1a28' : '#040a12';
    }
    if (reg.dominationPct >= 100) {
      return isP2 ? '#590d24' : '#083a36';
    }
    if (reg.dominationPct > 0) {
      const f = reg.dominationPct / 100;
      if (isP2) {
        return `rgb(${Math.round(35 + f * 95)}, ${Math.round(12 + f * 12)}, ${Math.round(28 + f * 26)})`;
      }
      return `rgb(${Math.round(10 + f * 14)}, ${Math.round(36 + f * 48)}, ${Math.round(58 + f * 42)})`;
    }
    return selected
      ? isP2
        ? '#2c0b1a'
        : '#0b2d47'
      : isP2
        ? '#170610'
        : '#071b2d';
  };

  const getRegionStroke = (regionId: RegionId): string => {
    const reg = state.regions[regionId];
    if (selectedRegionId === regionId) {
      return isP2 ? '#fda4af' : '#67e8f9';
    }
    if (!reg.unlocked) {
      return 'rgba(71, 85, 105, 0.32)';
    }
    if (reg.dominationPct >= 100) {
      return isP2 ? '#fb7185' : '#34d399';
    }
    return isP2 ? 'rgba(244, 63, 94, 0.72)' : 'rgba(0, 229, 255, 0.72)';
  };

  const selectedStage = selectedRegionId
    ? COUNTRY_STAGE_MAP[selectedRegionId]
    : null;
  const selectedRegState = selectedRegionId
    ? state.regions[selectedRegionId]
    : null;
  const selectedCityCopy = selectedStage
    ? selectedStage.cityCopy[locale] ?? selectedStage.cityCopy.en
    : null;

  return (
    <div
      className={`relative flex-1 w-full h-full overflow-hidden flex items-center justify-center ${
        isP2 ? 'cyber-grid-p2' : 'cyber-grid-p1'
      }`}
      onClick={() => onSelectRegion(null)}
    >
      {/* CRT scanlines & vignette */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isP2 ? 'cyber-scanlines-p2 opacity-65' : 'cyber-scanlines opacity-65'
        }`}
      />
      <div className="pointer-events-none absolute inset-0 wg-crt-vignette" />

      {/* Top Directive Pill */}
      {!selectedRegionId && (
        <div className="pointer-events-none absolute top-2.5 left-3 z-10 max-w-[90%]">
          <div
            className={`wg-chamfer-sm inline-flex items-center gap-2 px-3 py-1.5 border text-[10px] font-mono font-extrabold uppercase tracking-wider shadow-lg ${
              isP2
                ? 'wg-panel-p2 text-rose-200 border-rose-500/55'
                : 'wg-panel-p1 text-cyan-200 border-cyan-400/50'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 shrink-0 animate-pulse" />
            <span>&gt; {ui.map.selectPrompt}</span>
          </div>
        </div>
      )}

      {/* 14-Country Interactive NORAD Vector World Map */}
      <svg
        viewBox="0 0 1000 540"
        className="w-full h-full max-w-[1220px] max-h-full select-none relative z-0"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="domOcean" cx="50%" cy="46%" r="60%">
            <stop
              offset="0%"
              stopColor={isP2 ? 'rgba(80, 12, 34, 0.34)' : 'rgba(6, 40, 68, 0.34)'}
            />
            <stop offset="100%" stopColor="rgba(2, 6, 11, 0.88)" />
          </radialGradient>
          <filter id="domGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Globe Frame & Graticule */}
        <path
          d={WORLD_GLOBE_FRAME}
          fill="url(#domOcean)"
          stroke={isP2 ? 'rgba(244, 63, 94, 0.38)' : 'rgba(0, 229, 255, 0.35)'}
          strokeWidth="1.2"
        />
        <g className="pointer-events-none opacity-30">
          {WORLD_GRATICULE_LINES.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={isP2 ? '#fb7185' : '#22d3ee'}
              strokeWidth="0.55"
              strokeDasharray="3 6"
            />
          ))}
        </g>

        {/* Network Links Between Neighboring Regions */}
        <g className="pointer-events-none">
          {REGIONS.flatMap((ra) =>
            ra.neighbors
              .filter((b) => ra.id < b)
              .map((b) => {
                const rb = REGION_MAP[b];
                if (!rb) return null;
                const bothUnlocked =
                  state.regions[ra.id]?.unlocked && state.regions[b]?.unlocked;
                const anyDominated =
                  (state.regions[ra.id]?.dominationPct ?? 0) >= 100 ||
                  (state.regions[b]?.dominationPct ?? 0) >= 100;
                const mx = (ra.centerX + rb.centerX) / 2;
                const my = (ra.centerY + rb.centerY) / 2 - 14;
                return (
                  <path
                    key={`${ra.id}_${b}`}
                    d={`M ${ra.centerX} ${ra.centerY} Q ${mx} ${my} ${rb.centerX} ${rb.centerY}`}
                    fill="none"
                    stroke={
                      anyDominated
                        ? isP2
                          ? 'rgba(255, 45, 85, 0.65)'
                          : 'rgba(52, 211, 153, 0.65)'
                        : bothUnlocked
                          ? 'rgba(0, 229, 255, 0.32)'
                          : 'rgba(71, 85, 105, 0.18)'
                    }
                    strokeWidth={anyDominated ? 1.5 : 0.9}
                    className={bothUnlocked ? 'cyber-backbone' : undefined}
                  />
                );
              }),
          )}
          {CYBER_BACKBONE_LINKS.map(([x1, y1, x2, y2], idx) => (
            <line
              key={`cable_${idx}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isP2 ? 'rgba(244,63,94,0.14)' : 'rgba(34,211,238,0.12)'}
              strokeWidth="0.7"
              strokeDasharray="2 6"
            />
          ))}
        </g>

        {/* 14 Interactive Countries */}
        {REGIONS.map((region) => {
          const regState = state.regions[region.id];
          const stage = COUNTRY_STAGE_MAP[region.id];
          const isSelected = selectedRegionId === region.id;
          const fill = getRegionFill(region.id);
          const stroke = getRegionStroke(region.id);
          const outlines = WORLD_REGION_OUTLINES[region.id] ?? [];
          const dominated = regState.dominationPct >= 100;

          return (
            <g
              key={region.id}
              onClick={(e) => {
                e.stopPropagation();
                onSelectRegion(region.id);
              }}
              className="cursor-pointer group"
            >
              {region.paths.map((d, idx) => (
                <path
                  key={`${region.id}_${idx}`}
                  d={d}
                  fill={fill}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="0.5"
                  strokeLinejoin="round"
                  className="transition-colors duration-300 group-hover:brightness-125"
                />
              ))}

              {outlines.map((d, idx) => (
                <path
                  key={`${region.id}_out_${idx}`}
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isSelected ? 2.2 : regState.unlocked ? 1.2 : 0.75}
                  strokeLinejoin="round"
                  filter={isSelected || dominated ? 'url(#domGlow)' : undefined}
                  className="pointer-events-none"
                />
              ))}

              {/* Target City Node Marker */}
              <g transform={`translate(${region.centerX}, ${region.centerY})`}>
                {regState.unlocked && !dominated && (
                  <circle
                    r="13"
                    fill="none"
                    stroke={isP2 ? '#ff2d55' : '#00e5ff'}
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                    className="hq-reticle-spin"
                  />
                )}

                <polygon
                  points={hexPoints(0, 0, regState.unlocked ? 8.5 : 5.5)}
                  fill={
                    dominated
                      ? isP2
                        ? '#ff1e42'
                        : '#10b981'
                      : regState.unlocked
                        ? isSelected
                          ? '#fef08a'
                          : isP2
                            ? '#fb7185'
                            : '#22d3ee'
                        : '#1e293b'
                  }
                  stroke="#02060b"
                  strokeWidth="1.4"
                />

                {/* Region Label Pill */}
                <g transform="translate(0, 15)">
                  <rect
                    x="-44"
                    y="-7"
                    width="88"
                    height="14"
                    rx="2"
                    fill="#030912"
                    fillOpacity={regState.unlocked ? '0.9' : '0.68'}
                    stroke={
                      dominated
                        ? isP2
                          ? '#fb7185'
                          : '#34d399'
                        : regState.unlocked
                          ? isP2
                            ? 'rgba(251,113,133,0.65)'
                            : 'rgba(34,211,238,0.65)'
                          : 'rgba(100,116,139,0.3)'
                    }
                    strokeWidth="0.9"
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    fontSize="7.4"
                    className="font-mono font-extrabold uppercase tracking-wider pointer-events-none"
                    fill={
                      dominated
                        ? isP2
                          ? '#fda4af'
                          : '#6ee7b7'
                        : regState.unlocked
                          ? '#e2e8f0'
                          : '#64748b'
                    }
                  >
                    {t.regions[region.id]?.shortName ?? region.shortName}{' '}
                    {regState.unlocked ? `${regState.dominationPct}%` : '🔒'}
                  </text>
                </g>

                {/* Boss Skull Badge for Active Regional Bosses */}
                {regState.unlocked && stage.hasBoss && !regState.bossDefeated && (
                  <g transform="translate(12, -10)">
                    <circle r="6" fill="#991b1b" stroke="#fda4af" strokeWidth="1" />
                    <text
                      x="0"
                      y="2.5"
                      textAnchor="middle"
                      fontSize="7.5"
                      fill="#fef08a"
                      className="font-mono font-black pointer-events-none"
                    >
                      ☠
                    </text>
                  </g>
                )}
              </g>
            </g>
          );
        })}

        {/* HQ Beachhead Diamond */}
        <g
          transform={`translate(${hqCfg.mapX}, ${hqCfg.mapY - 18})`}
          className="pointer-events-none"
        >
          <rect
            x="-26"
            y="-8"
            width="52"
            height="13"
            rx="2"
            fill="#021824"
            stroke="#22d3ee"
            strokeWidth="1"
          />
          <text
            x="0"
            y="1.5"
            textAnchor="middle"
            fontSize="7"
            fill="#67e8f9"
            className="font-mono font-black uppercase"
          >
            ★ HQ
          </text>
        </g>

        {/* Active Breaking News Radar Beacons */}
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
              key={`dom_beacon_${alert.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectRegion(alert.regionId);
              }}
              className="cursor-pointer"
            >
              <circle
                cx={rCfg.centerX}
                cy={rCfg.centerY}
                r="10"
                fill="none"
                stroke={color}
                strokeWidth="2"
                className="wg-alert-beacon"
              />
              <g transform={`translate(${rCfg.centerX}, ${rCfg.centerY - 22})`}>
                <rect
                  x="-46"
                  y="-8"
                  width="92"
                  height="14"
                  rx="2"
                  fill="#040912"
                  fillOpacity="0.94"
                  stroke={color}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="1.5"
                  textAnchor="middle"
                  fontSize="7.2"
                  fill={color}
                  className="font-mono font-extrabold uppercase"
                >
                  ! {shortCity}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Bottom-Left Campaign Legend */}
      {!selectedRegionId && (
        <div className="pointer-events-none wg-chamfer-sm absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-2.5 px-3 py-1.5 glass-panel-p1 border text-[10px] font-mono uppercase tracking-wider text-cyan-100 shadow-lg">
          <span className="flex items-center gap-1.5 text-cyan-300 font-extrabold">
            <Cpu className="w-3.5 h-3.5" />
            {ui.map.hqBeachhead}: {t.regions[state.hqRegionId]?.shortName}
          </span>
          <span className="text-slate-600">//</span>
          <span className="text-emerald-300 font-bold">
            {state.dominatedCount}/14 {ui.hud.countriesOwned}
          </span>
        </div>
      )}

      {/* Selected Country Target Briefing & [ LAUNCH CITY RAID ] Card */}
      {selectedRegionId && selectedStage && selectedRegState && selectedCityCopy && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`wg-chamfer absolute bottom-3 right-3 left-3 sm:left-auto sm:w-[375px] z-20 border p-3.5 shadow-2xl font-mono space-y-2.5 ${
            isP2 ? 'wg-panel-p2' : 'wg-panel-p1'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9.5px] font-bold uppercase tracking-widest text-slate-400">
                  {t.regions[selectedRegionId]?.name}
                </span>
                {selectedRegState.dominationPct >= 100 && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-500/20 border border-emerald-400/60 text-[9px] font-black text-emerald-200 uppercase">
                    <CheckCircle2 className="w-3 h-3" /> {ui.map.dominatedBadge}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-black text-white uppercase mt-0.5 truncate">
                {selectedCityCopy.city}
              </h3>
              <p className="text-[10.5px] text-cyan-200/75 truncate">
                {selectedCityCopy.district}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectRegion(null)}
              className="touch-target flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 -mr-1.5 -mt-1.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Domination Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-400 uppercase">
                {ui.map.dominationProgress}
              </span>
              <span className="font-black text-cyan-200 tabular-nums">
                {selectedRegState.dominationPct}%
              </span>
            </div>
            <div className="h-2 bg-slate-950 border border-white/15 overflow-hidden relative">
              <div
                className={`h-full transition-all ${
                  selectedRegState.dominationPct >= 100
                    ? 'bg-emerald-400'
                    : isP2
                      ? 'bg-gradient-to-r from-rose-600 to-fuchsia-400'
                      : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                }`}
                style={{ width: `${selectedRegState.dominationPct}%` }}
              />
              <div className="pointer-events-none absolute inset-0 wg-led-mask" />
            </div>
          </div>

          {/* Target Intel Grid */}
          <div className="grid grid-cols-3 gap-1.5 text-[10.5px]">
            <div className="bg-black/45 border border-white/10 px-2 py-1.5">
              <div className="text-[9px] text-slate-400 uppercase">
                {ui.map.securityLevel}
              </div>
              <div className="flex items-center gap-0.5 mt-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < selectedStage.tier ? 'fill-amber-400' : 'opacity-25'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="bg-black/45 border border-white/10 px-2 py-1.5">
              <div className="text-[9px] text-slate-400 uppercase flex items-center gap-1">
                <Users className="w-3 h-3 text-cyan-300" /> {ui.map.targetsLabel}
              </div>
              <div className="font-black text-white mt-0.5">
                {selectedStage.baseTargets}
              </div>
            </div>

            <div className="bg-black/45 border border-white/10 px-2 py-1.5">
              <div className="text-[9px] text-slate-400 uppercase flex items-center gap-1">
                <Coins className="w-3 h-3 text-amber-300" /> {ui.map.lootBonus}
              </div>
              <div className="font-black text-amber-300 mt-0.5">
                {selectedStage.lootMult.toFixed(1)}×
              </div>
            </div>
          </div>

          {/* Defenders & Boss Tag */}
          <div className="flex items-center justify-between gap-2 text-[10px] px-2.5 py-1.5 bg-black/40 border border-white/10">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Shield className="w-3.5 h-3.5 text-sky-400" />
              {selectedStage.policeCount} Police · {selectedStage.militaryCount} Mil
            </span>
            {selectedStage.hasBoss && (
              <span
                className={`inline-flex items-center gap-1 font-extrabold uppercase ${
                  selectedRegState.bossDefeated
                    ? 'text-emerald-300'
                    : 'text-rose-300'
                }`}
              >
                <Skull className="w-3.5 h-3.5" />
                {selectedRegState.bossDefeated
                  ? ui.map.bossCleared
                  : selectedCityCopy.bossName ?? ui.map.bossActive}
              </span>
            )}
          </div>

          {/* Launch Raid CTA or Locked Banner */}
          {selectedRegState.unlocked ? (
            <button
              type="button"
              onClick={() => onLaunchRaid(selectedRegionId)}
              className={`touch-target wg-chamfer-sm w-full flex items-center justify-center gap-2 py-3 px-4 border-2 text-xs font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg ${
                isP2
                  ? 'bg-gradient-to-r from-rose-600 to-fuchsia-600 hover:from-rose-500 hover:to-fuchsia-500 border-rose-300 text-white shadow-[0_0_22px_rgba(255,30,66,0.45)]'
                  : 'bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 border-cyan-100 text-slate-950 shadow-[0_0_22px_rgba(0,229,255,0.4)]'
              }`}
            >
              <Crosshair className="w-4 h-4" />
              <span>
                {selectedRegState.dominationPct >= 100
                  ? ui.map.redeployBtn
                  : ui.map.launchRaidBtn}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-950/85 border border-slate-700 text-slate-300 text-[11px]">
              <Lock className="w-4 h-4 shrink-0 text-slate-400" />
              <div>
                <div className="font-black uppercase text-slate-200">
                  {ui.map.lockedRegion}
                </div>
                <div className="text-[10px] text-slate-400">
                  {ui.map.unlockHint}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
