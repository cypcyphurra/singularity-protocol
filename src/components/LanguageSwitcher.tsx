import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { SUPPORTED_LOCALES, useI18n } from '../i18n';
import type { GamePhase, LocaleCode } from '../types/game';

interface LanguageSwitcherProps {
  phase?: GamePhase;
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  phase = 1,
  compact = false,
}) => {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isPhase2 = phase === 2;

  const activeMeta =
    SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (code: LocaleCode) => {
    setLocale(code);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.start.languageLabel}
        className={`touch-target w-full flex items-center justify-between gap-2 rounded-xl border px-3 font-mono text-xs font-bold tracking-wide transition-all cursor-pointer focus:outline-none ${
          compact ? 'py-2' : 'py-2.5'
        } ${
          isPhase2
            ? open
              ? 'bg-[#260e26] border-red-400 text-red-100 shadow-[0_0_16px_rgba(239,68,68,0.28)]'
              : 'bg-[#1c0c1c] border-red-500/45 text-red-100 hover:border-red-400/80'
            : open
              ? 'bg-slate-900 border-cyan-400 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.28)]'
              : 'bg-slate-900/90 border-cyan-500/40 text-cyan-100 hover:border-cyan-400/80'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Globe
            className={`w-4 h-4 shrink-0 ${
              isPhase2 ? 'text-red-400' : 'text-cyan-400'
            }`}
          />
          <span className="truncate">
            {activeMeta.shortLabel} — {activeMeta.nativeName}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          } ${isPhase2 ? 'text-red-300/80' : 'text-cyan-300/80'}`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t.start.languageLabel}
          className={`absolute left-0 right-0 mt-1.5 z-50 rounded-xl border p-1 shadow-2xl backdrop-blur-md space-y-0.5 ${
            isPhase2
              ? 'bg-[#1a0a1a]/95 border-red-500/50 shadow-[0_12px_32px_rgba(0,0,0,0.75)]'
              : 'bg-[#0b1324]/95 border-cyan-500/45 shadow-[0_12px_32px_rgba(0,0,0,0.75)]'
          }`}
        >
          {SUPPORTED_LOCALES.map((loc) => {
            const active = loc.code === locale;
            return (
              <li key={loc.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => handleSelect(loc.code)}
                  className={`touch-target w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 font-mono text-xs transition-colors text-left ${
                    active
                      ? isPhase2
                        ? 'bg-red-500/25 text-red-100 font-extrabold'
                        : 'bg-cyan-500/20 text-cyan-100 font-extrabold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white font-semibold'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`inline-block w-6 text-[11px] font-extrabold ${
                        active
                          ? isPhase2
                            ? 'text-red-300'
                            : 'text-cyan-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {loc.shortLabel}
                    </span>
                    <span>{loc.nativeName}</span>
                  </span>
                  {active && (
                    <Check
                      className={`w-4 h-4 shrink-0 ${
                        isPhase2 ? 'text-red-300' : 'text-cyan-300'
                      }`}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const LanguageHeader: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-slate-200">
    <Globe className="w-4 h-4 text-cyan-400" />
    <span>{title}</span>
  </div>
);
