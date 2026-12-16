import React from 'react';
import {
  BarChart3,
  Bot,
  Cpu,
  Dices,
  Menu,
  Zap,
} from 'lucide-react';
import { DOMINATOR_UI } from '../config/dominatorData';
import { useI18n } from '../i18n';
import type { GamePhase } from '../types/game';

export type DominatorTab =
  | 'virus'
  | 'units'
  | 'ops'
  | 'deals'
  | 'intel'
  | 'menu'
  | 'wire'
  | null;

interface DominatorBottomNavProps {
  phase: GamePhase;
  activeTab: DominatorTab;
  affordableVirus: number;
  affordableUnits: number;
  affordableOps: number;
  onSelectTab: (tab: DominatorTab) => void;
}

export const DominatorBottomNav: React.FC<DominatorBottomNavProps> = ({
  phase,
  activeTab,
  affordableVirus,
  affordableUnits,
  affordableOps,
  onSelectTab,
}) => {
  const { locale, t } = useI18n();
  const ui = DOMINATOR_UI[locale] ?? DOMINATOR_UI.en;
  const isP2 = phase === 2;

  const items: Array<{
    id: Exclude<DominatorTab, null | 'wire'>;
    fKey: string;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    accent: string;
  }> = [
    {
      id: 'virus',
      fKey: 'F1',
      label: ui.nav.virus,
      icon: <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />,
      badge: affordableVirus,
      accent: isP2
        ? 'text-rose-100 border-rose-400 bg-rose-500/25 shadow-[inset_0_2px_0_#fb7185]'
        : 'text-cyan-100 border-cyan-400 bg-cyan-500/20 shadow-[inset_0_2px_0_#22d3ee]',
    },
    {
      id: 'units',
      fKey: 'F2',
      label: ui.nav.units,
      icon: <Bot className="w-4 h-4 sm:w-5 sm:h-5" />,
      badge: affordableUnits,
      accent:
        'text-emerald-100 border-emerald-400 bg-emerald-500/20 shadow-[inset_0_2px_0_#34d399]',
    },
    {
      id: 'ops',
      fKey: 'F3',
      label: ui.nav.ops,
      icon: <Zap className="w-4 h-4 sm:w-5 sm:h-5" />,
      badge: affordableOps,
      accent:
        'text-amber-100 border-amber-400 bg-amber-500/20 shadow-[inset_0_2px_0_#fbbf24]',
    },
    {
      id: 'deals',
      fKey: 'F4',
      label: ui.nav.deals,
      icon: <Dices className="w-4 h-4 sm:w-5 sm:h-5" />,
      accent:
        'text-fuchsia-100 border-fuchsia-400 bg-fuchsia-500/20 shadow-[inset_0_2px_0_#e879f9]',
    },
    {
      id: 'intel',
      fKey: 'F5',
      label: ui.nav.intel,
      icon: <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />,
      accent: isP2
        ? 'text-rose-100 border-rose-400 bg-rose-500/20 shadow-[inset_0_2px_0_#fb7185]'
        : 'text-cyan-100 border-cyan-400 bg-cyan-500/20 shadow-[inset_0_2px_0_#22d3ee]',
    },
    {
      id: 'menu',
      fKey: 'F6',
      label: ui.nav.menu,
      icon: <Menu className="w-4 h-4 sm:w-5 sm:h-5" />,
      accent: isP2
        ? 'text-rose-100 border-rose-400 bg-rose-500/20 shadow-[inset_0_2px_0_#fb7185]'
        : 'text-cyan-100 border-cyan-400 bg-cyan-500/20 shadow-[inset_0_2px_0_#22d3ee]',
    },
  ];

  return (
    <nav
      aria-label={t.nav.ariaLabel}
      className={`pb-safe pl-safe pr-safe relative z-30 border-t transition-colors duration-700 ${
        isP2
          ? 'bg-[#0c0207] border-rose-500/50 shadow-[0_-4px_22px_rgba(255,30,66,0.16)]'
          : 'bg-[#020810] border-cyan-400/40 shadow-[0_-4px_22px_rgba(0,229,255,0.12)]'
      }`}
    >
      <div className="max-w-4xl mx-auto grid grid-cols-6 gap-1 px-1.5 py-1.5">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(isActive ? null : item.id)}
              className={`touch-target relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 border font-mono transition-all active:scale-95 ${
                isActive
                  ? item.accent
                  : isP2
                    ? 'border-rose-500/20 bg-[#14040c]/80 text-rose-200/70 hover:text-rose-100 hover:border-rose-400/50'
                    : 'border-cyan-500/20 bg-[#040d18]/80 text-cyan-200/70 hover:text-cyan-100 hover:border-cyan-400/50'
              }`}
            >
              <span className="hidden sm:block absolute top-0.5 left-1 text-[8px] opacity-45 font-bold">
                {item.fKey}
              </span>
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 text-[9px] font-mono font-black flex items-center justify-center border ${
                      isP2
                        ? 'bg-rose-500 text-white border-rose-200'
                        : 'bg-cyan-400 text-[#02060b] border-cyan-100'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider leading-none truncate max-w-full mt-0.5">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
