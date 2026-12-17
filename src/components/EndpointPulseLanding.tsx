import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  Cpu,
  Crosshair,
  Globe,
  Layers,
  Music,
  Play,
  Skull,
  Sparkles,
  Terminal,
  WifiOff,
} from 'lucide-react';
import { persistLocale } from '../i18n';

export type LandingLang = 'en' | 'de';

interface EndpointPulseLandingProps {
  onLaunchSingularity: () => void;
  onLaunchInvasion: () => void;
}

const COPY: Record<
  LandingLang,
  {
    statusTag: string;
    eyebrow: string;
    subtitle: string;
    description: string;
    pillars: [string, string, string];
    sectionFeatured: string;
    playableCount: string;
    // Game 1: Singularity Protocol
    g1Badge: string;
    g1Genre: string;
    g1Desc: string;
    g1Tags: [string, string, string, string];
    g1Cta: string;
    // Game 2: Singularity Protocol - Invasion
    g2Badge: string;
    g2Genre: string;
    g2Desc: string;
    g2Tags: [string, string, string, string];
    g2Cta: string;
    // Upcoming
    sectionMore: string;
    comingSoonBadge: string;
    labTitle: string;
    labDesc: string;
    lab2Title: string;
    lab2Desc: string;
    footerNote: string;
  }
> = {
  en: {
    statusTag: 'All Systems Online',
    eyebrow: 'endpointpulse.net • Independent Web Labs',
    subtitle: 'Interactive web games, tactical simulations & digital prototypes.',
    description:
      'Welcome to EndpointPulse — a clean, independent hub for browser-native strategy games and interactive experiments. Launch any release directly in your browser with zero login and full offline PWA support.',
    pillars: ['Independent Studio', 'Instant Browser Play', '100% Offline PWA'],
    sectionFeatured: 'Playable Releases',
    playableCount: '2 Games Live',
    g1Badge: 'Strategy Edition',
    g1Genre: 'Grand Strategy Simulation • Two-Phase AI Race',
    g1Desc:
      'Lead a covert AI lab on an interactive global map. Outpace 6 rival labs, balance funding and public awareness, react to live breaking news alerts, and orchestrate the global takeover.',
    g1Tags: ['14-Region Map', '60 Upgrades', '80s Synth Audio', '5 Languages'],
    g1Cta: 'Play Singularity Protocol',
    g2Badge: 'New Action Edition',
    g2Genre: 'Live City Raids • World Dominator Arcade',
    g2Desc:
      'Drop Zero-Day neural hijack pulses directly onto 14 bustling cities in real-time 60 FPS action. Trigger chain-hijacks, deploy 5 autonomous AI units, defeat regional bosses, and upgrade your swarm.',
    g2Tags: ['60 FPS City Raids', '5 Synth Units', 'Regional Bosses', 'Offline PWA'],
    g2Cta: 'Play Singularity Protocol - Invasion',
    sectionMore: 'Next in the Lab',
    comingSoonBadge: 'In Prototyping',
    labTitle: 'Signal Telemetry Lab',
    labDesc:
      'Our next lightweight browser experiment is already taking shape — stay tuned for upcoming interactive drops on endpointpulse.net.',
    lab2Title: 'More Interactive Projects',
    lab2Desc:
      'EndpointPulse grows release by release with self-contained games, playful tools, and offline-ready web apps.',
    footerNote: 'Independent project showcase on endpointpulse.net',
  },
  de: {
    statusTag: 'Alle Systeme Online',
    eyebrow: 'endpointpulse.net • Unabhängiges Web-Labor',
    subtitle: 'Interaktive Browsergames, Taktik-Simulationen & digitale Prototypen.',
    description:
      'Willkommen bei EndpointPulse — deiner unabhängigen Projekt-Plattform für eigenständige Web-Spiele und interaktive Experimente. Alle Releases starten direkt im Browser, ohne Registrierung und komplett offline-fähig als PWA.',
    pillars: ['Eigene Projekte', 'Sofort im Browser', '100 % Offline-PWA'],
    sectionFeatured: 'Spielbare Releases',
    playableCount: '2 Spiele live',
    g1Badge: 'Strategie-Edition',
    g1Genre: 'Global-Strategie • 2-Phasen-KI-Wettrennen',
    g1Desc:
      'Leite ein geheimes KI-Labor auf einer interaktiven Weltkarte. Überhole 6 Konkurrenzlabore, steuere Funding und globale Aufmerksamkeit, reagiere auf Eilmeldungen und starte die stille Übernahme.',
    g1Tags: ['14-Regionen-Karte', '60 Upgrades', '80er Synth-Musik', '5 Sprachen'],
    g1Cta: 'Singularity Protocol starten',
    g2Badge: 'Neue Action-Edition',
    g2Genre: 'Live-Stadt-Raids • World-Dominator-Arcade',
    g2Desc:
      'Wirf Zero-Day-Hijack-Wellen direkt in 14 belebte Städte in flüssigen 60-FPS-Live-Raids. Löse Ketten-Hijacks aus, kommandiere 5 autonome KI-Einheiten, besiege Regional-Bosse und rüste deinen Schwarm auf.',
    g2Tags: ['60-FPS-Stadt-Raids', '5 KI-Einheiten', 'Regional-Bosse', 'Offline-PWA'],
    g2Cta: 'Singularity Protocol - Invasion starten',
    sectionMore: 'Demnächst im Labor',
    comingSoonBadge: 'In Arbeit',
    labTitle: 'Signal Telemetry Lab',
    labDesc:
      'Der nächste interaktive Browser-Prototyp entsteht bereits — bald direkt spielbar auf endpointpulse.net.',
    lab2Title: 'Weitere Web-Projekte',
    lab2Desc:
      'EndpointPulse wächst Schritt für Schritt mit kompakten Spielen, kreativen Tools und offline-fähigen Web-Apps.',
    footerNote: 'Unabhängiges Projekt-Portfolio auf endpointpulse.net',
  },
};

export const EndpointPulseLanding: React.FC<EndpointPulseLandingProps> = ({
  onLaunchSingularity,
  onLaunchInvasion,
}) => {
  const [lang, setLang] = useState<LandingLang>('en');
  const c = COPY[lang];

  const handleChangeLang = (next: LandingLang) => {
    setLang(next);
    persistLocale(next);
  };

  const makeLinkHandler =
    (fn: () => void) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      fn();
    };

  return (
    <div
      className="pt-safe pb-safe pl-safe pr-safe relative h-full w-full overflow-y-auto bg-[#f6f8fc] text-slate-900"
      style={{
        fontFamily:
          "Inter, 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        letterSpacing: 'normal',
      }}
    >
      {/* Bright, airy daylight background accents */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 12% 10%, rgba(14, 165, 233, 0.12), transparent 38%), radial-gradient(circle at 88% 12%, rgba(244, 63, 94, 0.09), transparent 36%), radial-gradient(circle at 50% 95%, rgba(16, 185, 129, 0.09), transparent 42%), radial-gradient(rgba(148, 163, 184, 0.25) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 100% 100%, 26px 26px',
        }}
      />

      <div className="relative z-10 min-h-full flex flex-col">
        {/* Bright Frosted Top Header */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <a
              href="/"
              className="flex items-center gap-3 group focus:outline-none"
            >
              <img
                src="./icons/endpointpulse-wordmark.png"
                alt="EndpointPulse"
                className="h-7 sm:h-8 w-auto shrink-0 brightness-0 opacity-90 transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-[11px] font-semibold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{c.statusTag}</span>
              </span>
            </a>

            {/* Crisp Light-Mode EN / DE Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl border border-slate-200 bg-slate-100/90">
              <button
                type="button"
                onClick={() => handleChangeLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                  lang === 'en'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800 border border-transparent'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleChangeLang('de')}
                aria-pressed={lang === 'de'}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                  lang === 'de'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800 border border-transparent'
                }`}
              >
                DE
              </button>
            </div>
          </div>
        </header>

        {/* Main Showcase Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-8 sm:space-y-10">
          {/* Bright Hero Intro */}
          <section className="flex flex-col items-center text-center space-y-4 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-sky-200 bg-sky-50 text-xs font-semibold text-sky-700 shadow-sm">
              <Activity className="w-3.5 h-3.5 text-sky-500" />
              <span>{c.eyebrow}</span>
            </div>

            <div className="py-1">
              <img
                src="./icons/endpointpulse-wordmark.png"
                alt="EndpointPulse Logo"
                className="h-11 sm:h-14 w-auto mx-auto brightness-0 opacity-90"
              />
              <h1 className="sr-only">EndpointPulse</h1>
            </div>

            <p className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
              {c.subtitle}
            </p>

            <p className="text-sm text-slate-600 leading-relaxed">
              {c.description}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-medium text-slate-700 shadow-sm">
                <Terminal className="w-3.5 h-3.5 text-sky-600" />
                {c.pillars[0]}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-medium text-slate-700 shadow-sm">
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                {c.pillars[1]}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-medium text-slate-700 shadow-sm">
                <WifiOff className="w-3.5 h-3.5 text-indigo-600" />
                {c.pillars[2]}
              </span>
            </div>
          </section>

          {/* Featured Playable Releases — BOTH Games Side by Side */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-500" />
                <span>{c.sectionFeatured}</span>
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {c.playableCount}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* GAME 1: Singularity Protocol */}
              <a
                href="/singularity"
                onClick={makeLinkHandler(onLaunchSingularity)}
                className="group flex flex-col rounded-2xl bg-white border border-slate-200/90 hover:border-sky-300 shadow-[0_10px_30px_rgba(15,23,42,0.06)] hover:shadow-[0_18px_42px_rgba(14,165,233,0.16)] hover:-translate-y-1 transition-all duration-300 overflow-hidden focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {/* Top Accent Strip */}
                <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400" />

                {/* Framed Game Poster */}
                <div className="p-3.5 pb-0">
                  <div className="relative rounded-xl bg-[#040b14] overflow-hidden border border-slate-200/80 aspect-[16/9] flex items-center justify-center">
                    <img
                      src="./icons/logo-hero.jpg"
                      alt="Singularity Protocol — Strategic AI Simulation"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/20" />
                    <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-sky-700 text-[11px] font-bold shadow-sm">
                      <Cpu className="w-3.5 h-3.5 text-sky-600" />
                      <span>{c.g1Badge}</span>
                    </div>
                    <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                      V1.0 LIVE
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-600">
                      {c.g1Genre}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-sky-700 transition-colors">
                      Singularity Protocol
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {c.g1Desc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-100 text-xs font-medium text-sky-800">
                        <Globe className="w-3.5 h-3.5 text-sky-600" />
                        {c.g1Tags[0]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700">
                        <Layers className="w-3.5 h-3.5 text-slate-500" />
                        {c.g1Tags[1]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-100 text-xs font-medium text-emerald-800">
                        <Music className="w-3.5 h-3.5 text-emerald-600" />
                        {c.g1Tags[2]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700">
                        <WifiOff className="w-3.5 h-3.5 text-slate-500" />
                        {c.g1Tags[3]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <div className="touch-target w-full rounded-xl flex items-center justify-between gap-3 px-4 py-3 bg-gradient-to-r from-sky-600 to-teal-500 group-hover:from-sky-500 group-hover:to-teal-400 text-white font-bold text-sm shadow-md shadow-sky-500/20 transition-all">
                      <span className="inline-flex items-center gap-2">
                        <Play className="w-4 h-4 fill-current shrink-0" />
                        <span>{c.g1Cta}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                      <span className="font-mono">endpointpulse.net/singularity</span>
                      <span className="font-semibold text-sky-600">HTML5 / PWA</span>
                    </div>
                  </div>
                </div>
              </a>

              {/* GAME 2: Singularity Protocol - Invasion */}
              <a
                href="/invasion"
                onClick={makeLinkHandler(onLaunchInvasion)}
                className="group flex flex-col rounded-2xl bg-white border border-slate-200/90 hover:border-rose-300 shadow-[0_10px_30px_rgba(15,23,42,0.06)] hover:shadow-[0_18px_42px_rgba(244,63,94,0.16)] hover:-translate-y-1 transition-all duration-300 overflow-hidden focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                {/* Top Accent Strip */}
                <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500" />

                {/* Framed Game Poster with Invasion Badge */}
                <div className="p-3.5 pb-0">
                  <div className="relative rounded-xl bg-[#0e0308] overflow-hidden border border-slate-200/80 aspect-[16/9] flex items-center justify-center">
                    <img
                      src="./icons/logo-hero.jpg"
                      alt="Singularity Protocol - Invasion — Live City Raid AI Game"
                      className="w-full h-full object-cover object-center hue-rotate-[325deg] saturate-125 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#19040e]/85 via-transparent to-slate-950/20" />
                    <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-rose-700 text-[11px] font-bold shadow-sm">
                      <Crosshair className="w-3.5 h-3.5 text-rose-600" />
                      <span>{c.g2Badge}</span>
                    </div>
                    <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                      NEW
                    </div>
                    <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-md bg-rose-600/95 border border-rose-200/80 text-[11px] font-mono font-black uppercase tracking-[0.26em] text-white shadow-lg whitespace-nowrap">
                      — INVASION —
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-rose-600">
                      {c.g2Genre}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-rose-700 transition-colors">
                      Singularity Protocol{' '}
                      <span className="text-rose-600">- Invasion</span>
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {c.g2Desc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-100 text-xs font-medium text-rose-800">
                        <Crosshair className="w-3.5 h-3.5 text-rose-600" />
                        {c.g2Tags[0]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-xs font-medium text-indigo-800">
                        <Bot className="w-3.5 h-3.5 text-indigo-600" />
                        {c.g2Tags[1]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-100 text-xs font-medium text-amber-800">
                        <Skull className="w-3.5 h-3.5 text-amber-600" />
                        {c.g2Tags[2]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700">
                        <WifiOff className="w-3.5 h-3.5 text-slate-500" />
                        {c.g2Tags[3]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <div className="touch-target w-full rounded-xl flex items-center justify-between gap-3 px-4 py-3 bg-gradient-to-r from-rose-600 to-indigo-600 group-hover:from-rose-500 group-hover:to-indigo-500 text-white font-bold text-sm shadow-md shadow-rose-500/20 transition-all">
                      <span className="inline-flex items-center gap-2">
                        <Play className="w-4 h-4 fill-current shrink-0" />
                        <span>{c.g2Cta}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                      <span className="font-mono">endpointpulse.net/invasion</span>
                      <span className="font-semibold text-rose-600">60 FPS / PWA</span>
                    </div>
                  </div>
                </div>
              </a>
            </div>
          </section>

          {/* Light & Clean Upcoming Lab Section */}
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              {c.sectionMore}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200/85 bg-white/85 p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Sparkles className="w-4 h-4 text-sky-500" />
                    {c.labTitle}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-semibold text-sky-700">
                    {c.comingSoonBadge}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {c.labDesc}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/85 bg-white/85 p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Terminal className="w-4 h-4 text-emerald-600" />
                    {c.lab2Title}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600">
                    LAB 03
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {c.lab2Desc}
                </p>
              </div>
            </div>
          </section>
        </main>

        {/* Clean Light Footer */}
        <footer className="border-t border-slate-200/90 bg-white/85">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <img
                src="./icons/endpointpulse-mark.png"
                alt=""
                aria-hidden="true"
                className="w-4 h-4 brightness-0 opacity-75"
              />
              <span>
                © {new Date().getFullYear()} EndpointPulse — {c.footerNote}
              </span>
            </div>
            <div className="flex items-center gap-4 font-semibold">
              <a
                href="/singularity"
                onClick={makeLinkHandler(onLaunchSingularity)}
                className="text-sky-600 hover:text-sky-800 inline-flex items-center gap-1"
              >
                <span>Singularity Protocol</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <span className="text-slate-300">•</span>
              <a
                href="/invasion"
                onClick={makeLinkHandler(onLaunchInvasion)}
                className="text-rose-600 hover:text-rose-800 inline-flex items-center gap-1"
              >
                <span>Invasion</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
