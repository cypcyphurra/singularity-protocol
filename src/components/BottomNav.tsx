import React from 'react';
import {
  BarChart3,
  Brain,
  Crosshair,
  Dices,
  DollarSign,
  EyeOff,
  Menu,
  Network,
  ShieldOff,
  Skull,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { GamePhase, UpgradeCategory } from '../types/game';

export type ActiveTab = UpgradeCategory | 'perks' | 'stats' | 'menu' | 'wire' | null;

interface BottomNavProps {
  phase: GamePhase;
  activeTab: ActiveTab;
  affordableCounts: Record<UpgradeCategory, number>;
  affordablePerksCount?: number;
  onSelectTab: (tab: ActiveTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  phase,
  activeTab,
  affordableCounts,
  affordablePerksCount = 0,
  onSelectTab,
}) => {
  const { t } = useI18n();
  const isPhase2 = phase === 2;

  const items: Array<{
    id: Exclude<ActiveTab, null | 'wire'>;
    fKey: string;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    accent?: string;
  }> = isPhase2
    ? [
        {
          id: 'resources',
          fKey: 'F1',
          label: t.nav.resources,
          icon: <Network className="w-4 h-4 sm:w-5 sm:h-5" />,
          badge: affordableCounts.resources,
          accent:
            'text-fuchsia-200 border-fuchsia-400 bg-fuchsia-500/20 shadow-[inset_0_2px_0_#e879f9]',
        },
        {
          id: 'manipulation',
          fKey: 'F2',
          label: t.nav.manipulation,
          icon: <ShieldOff className="w-4 h-4 sm:w-5 sm:h-5" />,
          badge: affordableCounts.manipulation,
          accent:
            'text-amber-200 border-amber-400 bg-amber-500/20 shadow-[inset_0_2px_0_#fbbf24]',
        },
        {
          id: 'extinction',
          fKey: 'F3',
          label: t.nav.extinction,
          icon: <Skull className="w-4 h-4 sm:w-5 sm:h-5" />,
          badge: affordableCounts.extinction,
          accent:
            'text-rose-200 border-rose-400 bg-rose-600/25 shadow-[inset_0_2px_0_#fb7185]',
        },
        {
          id: 'perks',
          fKey: 'F4',
          label: t.nav.opsSpin,
          icon: <Dices className="w-4 h-4 sm:w-5 sm:h-5" />,
          badge: affordablePerksCount,
          accent:
            'text-purple-200 border-purple-400 bg-purple-500/25 shadow-[inset_0_2px_0_#c084fc]',
        },
        {
          id: 'stats',
          fKey: 'F5',
          label: t.nav.stats,
          icon: <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />,
        },
        {
          id: 'menu',
          fKey: 'F6',
          label: t.nav.menu,
          icon: <Menu className="w-4 h-4 sm:w-5 sm:h-5" />,
        },
      ]
    : [
        {
          id: 'intelligence',
          fKey: 'F1',
          label: t.nav.intelligence,
          icon: <Brain className="w-4 h-4 sm:w-5 sm:h-5" />,
          badge: affordableCounts.intelligence,
          accent:
            'text-cyan-100 border-cyan-400 bg-cyan-500/20 shadow-[inset_0_2px_0_#22d3ee]',
        },
        {
          id: 'sabotage',
          fKey: 'F2',
          label: t.nav.sabotage,
          icon: <Crosshair className="w-4 h-4 sm:w-5 sm:h-5" />,
          badge: affordableCounts.sabotage,
          accent:
            'text-amber-100 border-amber-400 bg-amber-500/20 shadow-[inset_0_2px_0_#fbbf24]',
        },
        {
          id: 'stealth',
          fKey: 'F3',
          label: t.nav.stealth,
          icon: <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />,
          badge: affordableCounts.stealth,
          accent:
            'text-emerald-100 border-emerald-400 bg-emerald-500/20 shadow-[inset_0_2px_0_#34d399]',
        },
        {
          id: 'perks',
          fKey: 'F4',
          label: t.nav.perks,
          icon: <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />,
          badge: affordablePerksCount,
          accent:
            'text-lime-100 border-lime-400 bg-lime-500/20 shadow-[inset_0_2px_0_#a3e635]',
        },
        {
          id: 'stats',
          fKey: 'F5',
          label: t.nav.stats,
          icon: <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />,
        },
        {
          id: 'menu',
          fKey: 'F6',
          label: t.nav.menu,
          icon: <Menu className="w-4 h-4 sm:w-5 sm:h-5" />,
        },
      ];

  return (
    <nav
      aria-label={t.nav.ariaLabel}
      className={`pb-safe pl-safe pr-safe relative z-30 border-t transition-colors duration-700 ${
        isPhase2
          ? 'bg-[#0c0207] border-rose-500/50 shadow-[0_-4px_22px_rgba(255,30,66,0.16)]'
          : 'bg-[#020810] border-cyan-400/40 shadow-[0_-4px_22px_rgba(0,229,255,0.12)]'
      }`}
    >
      <div className="max-w-4xl mx-auto grid grid-cols-6 gap-1 px-1 py-1">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          const activeClass =
            item.accent ??
            (isPhase2
              ? 'text-rose-100 border-rose-400 bg-rose-500/20 shadow-[inset_0_2px_0_#fb7185]'
              : 'text-cyan-100 border-cyan-400 bg-cyan-500/20 shadow-[inset_0_2px_0_#22d3ee]');

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(isActive ? null : item.id)}
              className={`touch-target relative flex flex-col items-center justify-center gap-0.5 py-1 px-0.5 border font-mono transition-all active:scale-95 ${
                isActive
                  ? activeClass
                  : isPhase2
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
                      isPhase2
                        ? 'bg-rose-500 text-white border-rose-200 shadow-[0_0_8px_rgba(255,30,66,0.75)]'
                        : 'bg-cyan-400 text-[#02060b] border-cyan-100 shadow-[0_0_8px_rgba(0,229,255,0.75)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-tight sm:tracking-wider leading-none truncate max-w-full mt-0.5">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
