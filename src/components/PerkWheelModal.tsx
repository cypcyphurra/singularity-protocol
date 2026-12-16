import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Dices, FastForward, Sparkles, TriangleAlert } from 'lucide-react';
import { useI18n } from '../i18n';
import type { GamePhase, PerkWheelSegment, WheelSegmentTone } from '../types/game';
import { soundEngine, type SoundCue } from '../utils/soundEngine';

export interface PerkWheelModalProps {
  perkTitle: string;
  phase: GamePhase;
  segments: PerkWheelSegment[];
  winningIndex: number;
  outcomeTone: WheelSegmentTone;
  soundCue: SoundCue;
  onComplete: () => void;
}

const TONE_COLORS: Record<
  WheelSegmentTone,
  { fill: string; stroke: string; text: string; badge: string }
> = {
  jackpot: {
    fill: '#059669',
    stroke: '#34d399',
    text: '#ecfdf5',
    badge: 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200',
  },
  good: {
    fill: '#0284c7',
    stroke: '#38bdf8',
    text: '#f0f9ff',
    badge: 'bg-sky-500/20 border-sky-400/70 text-sky-200',
  },
  neutral: {
    fill: '#475569',
    stroke: '#94a3b8',
    text: '#f8fafc',
    badge: 'bg-slate-500/20 border-slate-400/60 text-slate-200',
  },
  bad: {
    fill: '#b45309',
    stroke: '#fbbf24',
    text: '#fffbeb',
    badge: 'bg-amber-500/20 border-amber-400/70 text-amber-200',
  },
  disaster: {
    fill: '#be123c',
    stroke: '#fb7185',
    text: '#fff1f2',
    badge: 'bg-rose-500/25 border-rose-400/80 text-rose-200',
  },
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeWedge(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string {
  const start = polarToCartesian(cx, cy, r, endDeg);
  const end = polarToCartesian(cx, cy, r, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export const PerkWheelModal: React.FC<PerkWheelModalProps> = ({
  perkTitle,
  phase,
  segments,
  winningIndex,
  outcomeTone,
  soundCue,
  onComplete,
}) => {
  const { t } = useI18n();
  const [rotationDeg, setRotationDeg] = useState(0);
  const [spinning, setSpinning] = useState(true);
  const [settled, setSettled] = useState(false);
  const settledRef = useRef(false);

  const slices = useMemo(() => {
    const totalWeight = segments.reduce((s, seg) => s + seg.weight, 0) || 1;
    let cursor = 0;
    return segments.map((seg, idx) => {
      const span = (seg.weight / totalWeight) * 360;
      const startDeg = cursor;
      const endDeg = cursor + span;
      const midDeg = startDeg + span / 2;
      cursor = endDeg;
      return { seg, idx, startDeg, endDeg, midDeg, span };
    });
  }, [segments]);

  const targetDeg = useMemo(() => {
    const winSlice = slices[winningIndex] ?? slices[0];
    const jitter = (Math.random() - 0.5) * Math.min(18, winSlice.span * 0.35);
    return 360 * 5 + (360 - winSlice.midDeg) + jitter;
  }, [slices, winningIndex]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setRotationDeg(targetDeg);
    });

    // Procedural wheel tick clicks while decelerating
    const tickDelays = [120, 240, 380, 540, 740, 980, 1260, 1580, 1920];
    const tickTimers = tickDelays.map((ms) =>
      window.setTimeout(() => {
        if (!settledRef.current) {
          soundEngine.play('click', phase);
        }
      }, ms),
    );

    const doneTimer = window.setTimeout(() => {
      if (!settledRef.current) {
        settledRef.current = true;
        setSpinning(false);
        setSettled(true);
        soundEngine.play(soundCue, phase);
      }
    }, 2250);

    return () => {
      window.cancelAnimationFrame(raf);
      tickTimers.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(doneTimer);
    };
  }, [targetDeg, phase, soundCue]);

  const handleSkip = () => {
    if (!settledRef.current) {
      settledRef.current = true;
      setRotationDeg(targetDeg);
      setSpinning(false);
      setSettled(true);
      soundEngine.play(soundCue, phase);
    }
  };

  const winningSeg = segments[winningIndex] ?? segments[0];
  const winStyle = TONE_COLORS[outcomeTone];
  const isNegative = outcomeTone === 'bad' || outcomeTone === 'disaster';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div
        className={`wg-chamfer w-full max-w-md border p-4 sm:p-5 shadow-2xl space-y-4 ${
          phase === 2
            ? 'wg-panel-p2 shadow-[0_0_44px_rgba(217,70,239,0.28)]'
            : 'wg-panel-p1 shadow-[0_0_44px_rgba(0,229,255,0.26)]'
        }`}
      >
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/45 text-[10px] font-mono font-extrabold uppercase tracking-wider text-fuchsia-200">
            <Dices className="w-3.5 h-3.5" />
            <span>{t.perks.wheel.badge}</span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            {perkTitle}
          </h3>
        </div>

        {/* SVG Cyber Wheel */}
        <div className="relative mx-auto w-[268px] h-[268px] sm:w-[292px] sm:h-[292px] flex items-center justify-center">
          {/* Top Pointer */}
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_0_10px_rgba(250,204,21,0.95)]">
            <svg width="28" height="24" viewBox="0 0 28 24">
              <polygon
                points="14,23 2,2 26,2"
                fill="#facc15"
                stroke="#0f172a"
                strokeWidth="2"
              />
            </svg>
          </div>

          <svg
            viewBox="0 0 320 320"
            className="w-full h-full drop-shadow-[0_0_24px_rgba(15,23,42,0.9)]"
          >
            {/* Outer glowing bezel */}
            <circle
              cx="160"
              cy="160"
              r="150"
              fill="#070d19"
              stroke={phase === 2 ? '#e879f9' : '#22d3ee'}
              strokeWidth="3.5"
              strokeOpacity="0.7"
            />

            {/* Rotating wheel group */}
            <g
              style={{
                transformOrigin: '160px 160px',
                transform: `rotate(${rotationDeg}deg)`,
                transition: spinning
                  ? 'transform 2.2s cubic-bezier(0.12, 0.86, 0.18, 1)'
                  : 'none',
              }}
            >
              {slices.map(({ seg, idx, startDeg, endDeg, midDeg }) => {
                const colors = TONE_COLORS[seg.tone];
                const isWinner = settled && idx === winningIndex;
                const labelPos = polarToCartesian(160, 160, 96, midDeg);
                const textRotate = midDeg - 90;

                return (
                  <g key={seg.id}>
                    <path
                      d={describeWedge(160, 160, 142, startDeg, endDeg)}
                      fill={colors.fill}
                      fillOpacity={settled && !isWinner ? 0.52 : 0.92}
                      stroke={isWinner ? '#facc15' : '#090d16'}
                      strokeWidth={isWinner ? 3.5 : 2}
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${textRotate} ${labelPos.x.toFixed(1)} ${labelPos.y.toFixed(1)})`}
                      fontSize={slices.length >= 6 ? '10' : '11'}
                      fontWeight="800"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill={colors.text}
                      stroke="rgba(2, 6, 23, 0.78)"
                      strokeWidth="2.4"
                      paintOrder="stroke"
                    >
                      {seg.shortLabel}
                    </text>
                  </g>
                );
              })}

              {/* Center hub */}
              <circle
                cx="160"
                cy="160"
                r="24"
                fill="#090d16"
                stroke="#facc15"
                strokeWidth="3"
              />
              <circle cx="160" cy="160" r="9" fill="#facc15" />
            </g>
          </svg>
        </div>

        {/* Result Box or Spinning Status */}
        {settled ? (
          <div
            className={`rounded-2xl border p-3 text-center space-y-1 animate-fade-in ${winStyle.badge}`}
          >
            <div className="flex items-center justify-center gap-1.5 text-sm font-mono font-extrabold uppercase">
              {isNegative ? (
                <TriangleAlert className="w-4 h-4 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 shrink-0" />
              )}
              <span>{winningSeg.shortLabel}</span>
            </div>
            <p className="text-xs text-white/95 leading-snug">
              {winningSeg.detailText}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-black/35 p-3 text-center text-xs font-mono text-slate-300 animate-pulse">
            {t.perks.wheel.spinningText}
          </div>
        )}

        {/* Action Button */}
        <div className="flex justify-center">
          {settled ? (
            <button
              type="button"
              onClick={onComplete}
              className="touch-target wg-chamfer-sm w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-cyan-400 hover:bg-cyan-300 text-[#02060b] font-mono text-xs sm:text-sm font-black uppercase tracking-[0.14em] shadow-[0_0_20px_rgba(0,229,255,0.4)] active:scale-95 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>[ {t.perks.wheel.claimBtn} ]</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSkip}
              className="touch-target inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-bold text-slate-200 transition-all active:scale-95"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>{t.perks.wheel.skipBtn}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
