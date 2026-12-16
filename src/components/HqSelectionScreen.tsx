import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Brain,
  Coins,
  Cpu,
  Eye,
  MapPin,
  Rocket,
  Sparkles,
  Star,
  Thermometer,
  Zap,
} from 'lucide-react';
import {
  CYBER_BACKBONE_LINKS,
  DIFFICULTY_MAP,
  HQ_LOCATION_MAP,
  HQ_LOCATIONS,
  REGIONS,
  RIVAL_LABS,
} from '../config/gameData';
import {
  WORLD_GLOBE_FRAME,
  WORLD_GRATICULE_LINES,
  WORLD_REGION_OUTLINES,
} from '../config/worldMapPaths';
import { useI18n } from '../i18n';
import type {
  DifficultyId,
  HqLocationRatings,
  HqRegionId,
  RegionId,
} from '../types/game';

interface HqSelectionScreenProps {
  initialRegionId?: HqRegionId;
  difficulty: DifficultyId;
  onConfirm: (regionId: HqRegionId) => void;
  onBack: () => void;
}

const REGION_TO_HQ_FALLBACK: Record<RegionId, HqRegionId> = {
  usa: 'usa',
  canada: 'usa',
  greenland: 'europe',
  brazil: 'patagonia',
  patagonia: 'patagonia',
  europe: 'europe',
  russia: 'russia',
  sahara: 'sahara',
  africa: 'sahara',
  middle_east: 'middle_east',
  india: 'india',
  china: 'china',
  japan: 'japan',
  oceania: 'japan',
};

function hexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const rad = ((i * 60 - 30) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(rad)).toFixed(1)},${(cy + r * Math.sin(rad)).toFixed(1)}`);
  }
  return pts.join(' ');
}

interface StatSpec {
  key: keyof HqLocationRatings;
  lowerIsBetter: boolean;
  Icon: React.FC<{ className?: string }>;
}

const HQ_STAT_SPECS: StatSpec[] = [
  { key: 'intelligence', lowerIsBetter: false, Icon: Brain },
  { key: 'resources', lowerIsBetter: false, Icon: Coins },
  { key: 'exposure', lowerIsBetter: true, Icon: Eye },
  { key: 'energy', lowerIsBetter: false, Icon: Zap },
  { key: 'coolingLoad', lowerIsBetter: true, Icon: Thermometer },
];

function getStatTone(
  value: 1 | 2 | 3 | 4 | 5,
  lowerIsBetter: boolean,
): { bar: string; text: string } {
  const score = lowerIsBetter ? 6 - value : value; // 5 = best, 1 = worst
  if (score >= 4) return { bar: 'bg-emerald-400', text: 'text-emerald-300' };
  if (score === 3) return { bar: 'bg-cyan-400', text: 'text-cyan-300' };
  if (score === 2) return { bar: 'bg-amber-400', text: 'text-amber-300' };
  return { bar: 'bg-rose-500', text: 'text-rose-300' };
}

export const HqSelectionScreen: React.FC<HqSelectionScreenProps> = ({
  initialRegionId = 'europe',
  difficulty,
  onConfirm,
  onBack,
}) => {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState<HqRegionId>(initialRegionId);

  const selectedHq = HQ_LOCATION_MAP[selectedId] ?? HQ_LOCATION_MAP.europe;
  const selectedText = t.hqSelect.locations[selectedId];
  const selectedRegionName = t.regions[selectedId].name;
  const diffConfig = DIFFICULTY_MAP[difficulty];
  const diffLabel = t.difficulty.modes[difficulty].label;

  return (
    <div className="pt-safe pb-safe pl-safe pr-safe h-full w-full flex flex-col bg-[#02060b] text-cyan-50 overflow-hidden">
      {/* Header */}
      <header className="shrink-0 px-3 sm:px-5 py-2 bg-[#020912] border-b border-cyan-400/40 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={t.hqSelect.backBtn}
            className="touch-target shrink-0 flex items-center justify-center bg-[#040f1b] hover:bg-cyan-500/15 border border-cyan-400/40 text-cyan-200"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400">
              {t.hqSelect.badge}
            </div>
            <h1 className="text-sm sm:text-lg font-black text-white truncate">
              {t.hqSelect.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold ${
              difficulty === 'hardcore'
                ? 'bg-rose-500/15 border-rose-400/45 text-rose-200'
                : difficulty === 'hard'
                  ? 'bg-amber-500/15 border-amber-400/45 text-amber-200'
                  : difficulty === 'easy'
                    ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                    : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
            }`}
          >
            <span>{diffLabel}</span>
            <span className="opacity-75 hidden sm:inline">
              • {diffConfig.figureName}
            </span>
          </span>

          <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-400/30 text-[10px] font-mono text-cyan-300">
            <MapPin className="w-3.5 h-3.5" /> {t.hqSelect.tapMapHint}
          </span>
        </div>
      </header>

      {/* Interactive Cyber World Map Picker */}
      <div className="relative flex-1 min-h-[160px] overflow-hidden flex items-center justify-center">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(6,182,212,0.16), rgba(14,116,144,0.05) 45%, rgba(3,7,16,0.95) 88%)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 cyber-scanlines z-10" />

        <svg
          viewBox="0 0 1000 520"
          preserveAspectRatio="xMidYMid meet"
          className="relative z-0 w-full h-full max-w-[1160px] select-none"
          role="img"
          aria-label={t.hqSelect.title}
        >
          <defs>
            <filter id="hqPickerGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <pattern
              id="pickerHex"
              width="28"
              height="24.25"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M14 0 L28 7 L28 17.25 L14 24.25 L0 17.25 L0 7 Z"
                fill="none"
                stroke="rgba(34,211,238,0.08)"
                strokeWidth="0.6"
              />
            </pattern>
            <pattern
              id="pickerDots"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="0.7" fill="rgba(103,232,249,0.2)" />
            </pattern>
            <clipPath id="pickerGlobeClip">
              <path d={WORLD_GLOBE_FRAME} />
            </clipPath>
          </defs>

          <g clipPath="url(#pickerGlobeClip)">
            <path d={WORLD_GLOBE_FRAME} fill="#061122" />
            <rect x="0" y="0" width="1000" height="520" fill="url(#pickerHex)" />

            <g
              fill="none"
              stroke="rgba(34,211,238,0.16)"
              strokeWidth="0.7"
              strokeDasharray="3 6"
            >
              {WORLD_GRATICULE_LINES.map((d, i) => (
                <path key={`pgrat_${i}`} d={d} />
              ))}
            </g>

            {/* Fiber-Optic Backbone */}
            <g className="pointer-events-none">
              {CYBER_BACKBONE_LINKS.map(([x1, y1, x2, y2], idx) => {
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2 - 12;
                return (
                  <path
                    key={`pbb_${idx}`}
                    d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                    fill="none"
                    stroke="rgba(34,211,238,0.26)"
                    strokeWidth="1.1"
                    className="cyber-backbone"
                  />
                );
              })}
            </g>

            {/* 14 Detailed Natural Earth Regions */}
            {REGIONS.map((region) => {
              const active = selectedId === region.id;
              const outlines = WORLD_REGION_OUTLINES[region.id] ?? [];
              return (
                <g
                  key={region.id}
                  onClick={() => setSelectedId(REGION_TO_HQ_FALLBACK[region.id])}
                  className="cursor-pointer group"
                >
                  {region.paths.map((d, idx) => (
                    <path
                      key={`${region.id}_p_${idx}`}
                      d={d}
                      fill={active ? '#0f3c59' : '#0b1c32'}
                      stroke={
                        active
                          ? 'rgba(103,232,249,0.34)'
                          : 'rgba(56,189,248,0.2)'
                      }
                      strokeWidth="0.55"
                      strokeLinejoin="round"
                      className="transition-colors duration-200 group-hover:brightness-125"
                    />
                  ))}
                  <path
                    d={region.paths.join(' ')}
                    fill="url(#pickerDots)"
                    className="pointer-events-none"
                  />
                  {outlines.map((d, idx) => (
                    <path
                      key={`${region.id}_po_${idx}`}
                      d={d}
                      fill="none"
                      stroke={active ? '#22d3ee' : 'rgba(56,189,248,0.42)'}
                      strokeWidth={active ? 2.1 : 1.05}
                      strokeLinejoin="round"
                      filter={active ? 'url(#hqPickerGlow)' : undefined}
                      className="pointer-events-none transition-all duration-200"
                    />
                  ))}
                </g>
              );
            })}
          </g>

          <path
            d={WORLD_GLOBE_FRAME}
            fill="none"
            stroke="rgba(34,211,238,0.38)"
            strokeWidth="1.2"
            className="pointer-events-none"
          />

          {/* Rival Lab Context Pins (amber diamonds so player sees competitors) */}
          {RIVAL_LABS.map((lab) => (
            <g key={`pr_${lab.id}`} className="pointer-events-none opacity-70">
              <rect
                x={lab.mapX - 4}
                y={lab.mapY - 4}
                width="8"
                height="8"
                transform={`rotate(45 ${lab.mapX} ${lab.mapY})`}
                fill="#f59e0b"
                stroke="#090d16"
                strokeWidth="1.2"
              />
            </g>
          ))}

          {/* 9 Selectable HQ Hex Beacons */}
          {HQ_LOCATIONS.map((hq) => {
            const active = selectedId === hq.regionId;
            return (
              <g
                key={hq.regionId}
                onClick={() => setSelectedId(hq.regionId)}
                className="cursor-pointer"
              >
                <circle cx={hq.mapX} cy={hq.mapY} r="26" fill="transparent" />

                {active && (
                  <>
                    <circle
                      cx={hq.mapX}
                      cy={hq.mapY}
                      r="14"
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="2"
                    >
                      <animate
                        attributeName="r"
                        from="13"
                        to="36"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        from="0.95"
                        to="0"
                        dur="1.8s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <circle
                      cx={hq.mapX}
                      cy={hq.mapY}
                      r="19"
                      fill="none"
                      stroke="#67e8f9"
                      strokeWidth="1.4"
                      strokeDasharray="6 4 2 4"
                      className="hq-reticle-spin"
                    />
                  </>
                )}

                <polygon
                  points={hexPoints(hq.mapX, hq.mapY, active ? 13 : 9)}
                  fill={active ? '#082f49' : '#091526'}
                  stroke={
                    active
                      ? '#22d3ee'
                      : hq.recommended
                        ? 'rgba(52,211,153,0.75)'
                        : 'rgba(103,232,249,0.55)'
                  }
                  strokeWidth={active ? 2.4 : 1.4}
                  filter={active ? 'url(#hqPickerGlow)' : undefined}
                />
                <polygon
                  points={hexPoints(hq.mapX, hq.mapY, active ? 5.5 : 3.5)}
                  fill={active ? '#67e8f9' : hq.recommended ? '#34d399' : '#06b6d4'}
                />

                <text
                  x={hq.mapX}
                  y={hq.mapY + (active ? 27 : 20)}
                  textAnchor="middle"
                  fontSize={active ? '9.5' : '8'}
                  className="font-mono font-bold pointer-events-none"
                  fill={active ? '#a5f3fc' : 'rgba(148,163,184,0.85)'}
                  stroke="#040914"
                  strokeWidth="2.5"
                  paintOrder="stroke"
                >
                  {hq.recommended ? '★ ' : ''}
                  {t.regions[hq.regionId].shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Selection Deck */}
      <div className="shrink-0 max-h-[58dvh] overflow-y-auto custom-scroll bg-[#081020]/95 border-t border-cyan-500/30 px-3 sm:px-5 py-2.5 space-y-2.5">
        {/* Horizontal Quick Region Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scroll">
          {HQ_LOCATIONS.map((hq) => {
            const active = selectedId === hq.regionId;
            return (
              <button
                key={hq.regionId}
                type="button"
                onClick={() => setSelectedId(hq.regionId)}
                className={`touch-target shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.28)]'
                    : 'bg-slate-900/80 border-slate-700/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                {hq.recommended && (
                  <Star className="w-3 h-3 text-emerald-400 fill-emerald-400/70 shrink-0" />
                )}
                <span>{t.regions[hq.regionId].shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Site Briefing Card + 5 Attribute Ratings + Pros/Cons + Launch CTA */}
        <div className="max-w-5xl mx-auto rounded-2xl bg-slate-900/85 border border-cyan-500/35 p-3 space-y-2.5">
          {/* Site Header & Launch CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="space-y-0.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-mono font-extrabold text-cyan-300">
                  <Cpu className="w-3.5 h-3.5 shrink-0" /> {selectedText.name}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300">
                  {selectedRegionName} • {selectedHq.codename}
                </span>
                {selectedHq.recommended && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                    <Star className="w-2.5 h-2.5 fill-current" />
                    {t.hqSelect.recommendedBadge}
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 leading-snug">
                {selectedText.lore}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onConfirm(selectedId)}
              className="touch-target shrink-0 sm:w-60 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:brightness-110 text-slate-950 font-mono text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_0_24px_rgba(34,211,238,0.35)] active:scale-[0.98] transition-all"
            >
              <Rocket className="w-4 h-4 shrink-0" />
              <span>{t.hqSelect.confirmBtn}</span>
            </button>
          </div>

          {/* 5 Geopolitical & Infrastructure Attribute Bars */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {HQ_STAT_SPECS.map(({ key, lowerIsBetter, Icon }) => {
              const val = selectedHq.ratings[key];
              const tone = getStatTone(val, lowerIsBetter);
              const levelText = t.hqSelect.levels[val - 1];
              return (
                <div
                  key={key}
                  className="bg-[#030b14] border border-cyan-500/25 px-2.5 py-1.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-cyan-200/75 uppercase">
                    <span className="inline-flex items-center gap-1 truncate">
                      <Icon className={`w-3 h-3 shrink-0 ${tone.text}`} />
                      <span className="truncate">{t.hqSelect.stats[key]}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((pip) => (
                      <span
                        key={pip}
                        className={`h-2 flex-1 ${
                          pip <= val ? tone.bar : 'bg-[#081320]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className={`text-[10px] font-mono font-bold uppercase ${tone.text}`}>
                    {levelText}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Explicit Pros & Cons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] font-mono">
            <div className="flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/12 border border-emerald-500/35 text-emerald-200 leading-snug">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
              <span>
                <strong className="text-emerald-300 uppercase">
                  {t.hqSelect.prosLabel}:
                </strong>{' '}
                {selectedText.bonusText}
              </span>
            </div>
            <div className="flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/12 border border-rose-500/35 text-rose-200 leading-snug">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-rose-300 uppercase">
                  {t.hqSelect.consLabel}:
                </strong>{' '}
                {selectedText.consText}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
