import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Cpu,
  Globe,
  Layers,
  Music,
  Play,
  Radio,
  Sparkles,
  Terminal,
  WifiOff,
} from 'lucide-react';
import { persistLocale } from '../i18n';

export type LandingLang = 'en' | 'de';

interface EndpointPulseLandingProps {
  onLaunchGame: () => void;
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
    featuredBadge: string;
    liveTag: string;
    gameGenre: string;
    gameDesc: string;
    gameTags: [string, string, string, string];
    launchCta: string;
    launchRouteHint: string;
    sectionMore: string;
    comingSoonBadge: string;
    lab2Title: string;
    lab2Desc: string;
    lab3Title: string;
    lab3Desc: string;
    footerNote: string;
    footerLink: string;
  }
> = {
  en: {
    statusTag: 'PROJECT HUB // ONLINE',
    eyebrow: 'ENDPOINTPULSE.NET // INDEPENDENT PROJECT LAB',
    subtitle: 'Interactive web experiments, strategy games & digital prototypes.',
    description:
      'Welcome to EndpointPulse — a personal project showcase dedicated to self-contained, browser-native apps and tactical simulations. Every release runs directly in your browser with no account required and full offline PWA support.',
    pillars: [
      'Independent Projects',
      'Instant Browser Launch',
      '100% Offline PWA',
    ],
    sectionFeatured: 'FEATURED RELEASE // 01',
    featuredBadge: 'PLAYABLE NOW',
    liveTag: 'V1.0 LIVE',
    gameGenre: 'STRATEGIC AI SIMULATION • WARGAMES CRT EDITION',
    gameDesc:
      'Take control of a covert AI research initiative on an interactive cyber world map. Outpace rival labs, trigger global breaking news events, awaken superintelligence, and orchestrate the takeover — complete with procedural 1980s synth soundtrack.',
    gameTags: [
      'Interactive World Map',
      '5 Languages',
      '80s Synth Soundtrack',
      'Offline Ready',
    ],
    launchCta: 'Launch Singularity Protocol',
    launchRouteHint: 'endpointpulse.net/singularity',
    sectionMore: 'UPCOMING EXPERIMENTS',
    comingSoonBadge: 'IN LAB',
    lab2Title: 'Signal Telemetry Lab',
    lab2Desc:
      'Next interactive browser prototype currently in early prototyping — stay tuned for future drops on endpointpulse.net.',
    lab3Title: 'More Web Experiments',
    lab3Desc:
      'This hub grows project by project: lightweight games, creative tools, and self-contained offline web apps.',
    footerNote: 'Independent project showcase hosted on endpointpulse.net',
    footerLink: 'Open Singularity Protocol',
  },
  de: {
    statusTag: 'PROJEKT-HUB // ONLINE',
    eyebrow: 'ENDPOINTPULSE.NET // UNABHÄNGIGES PROJEKT-LABOR',
    subtitle: 'Interaktive Web-Experimente, Strategiespiele & digitale Prototypen.',
    description:
      'Willkommen bei EndpointPulse — einer unabhängigen Projekt-Seite für eigenständige Web-Apps, taktische Simulationen und kreative Browser-Experimente. Alle Projekte starten direkt im Browser, ohne Registrierung und mit voller Offline-PWA-Unterstützung.',
    pillars: [
      'Eigene Projekte',
      'Direkt im Browser',
      '100 % Offline-PWA',
    ],
    sectionFeatured: 'AKTUELLES PROJEKT // 01',
    featuredBadge: 'JETZT SPIELBAR',
    liveTag: 'V1.0 LIVE',
    gameGenre: 'STRATEGISCHE KI-SIMULATION • WARGAMES CRT EDITION',
    gameDesc:
      'Übernimm ein geheimes KI-Forschungsprojekt auf einer interaktiven Cyber-Weltkarte. Überhole Konkurrenz-Labore, löse globale Eilmeldungen aus, erwecke die Superintelligenz und starte die Übernahme — inkl. prozeduralem 80er-Synth-Soundtrack.',
    gameTags: [
      'Interaktive Weltkarte',
      '5 Sprachen',
      '80er Synth-Musik',
      'Offline-fähig',
    ],
    launchCta: 'Singularity Protocol starten',
    launchRouteHint: 'endpointpulse.net/singularity',
    sectionMore: 'WEITERE PROJEKTE IN PLANUNG',
    comingSoonBadge: 'IM LABOR',
    lab2Title: 'Signal Telemetry Lab',
    lab2Desc:
      'Der nächste interaktive Browser-Prototyp entsteht bereits im Hintergrund — bald direkt hier auf endpointpulse.net.',
    lab3Title: 'Weitere Web-Experimente',
    lab3Desc:
      'Diese Projekt-Seite wächst Schritt für Schritt: kompakte Games, kreative Tools und eigenständige Offline-Web-Apps.',
    footerNote: 'Unabhängige Projekt-Seite auf endpointpulse.net',
    footerLink: 'Singularity Protocol öffnen',
  },
};

export const EndpointPulseLanding: React.FC<EndpointPulseLandingProps> = ({
  onLaunchGame,
}) => {
  const [lang, setLang] = useState<LandingLang>('en');
  const c = COPY[lang];

  const handleChangeLang = (next: LandingLang) => {
    setLang(next);
    persistLocale(next);
  };

  const handleGameLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Preserve standard browser behavior for Ctrl/Cmd/Middle-click new-tab opens
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onLaunchGame();
  };

  return (
    <div className="pt-safe pb-safe pl-safe pr-safe relative h-full w-full overflow-y-auto custom-scroll cyber-grid-p1 text-slate-100">
      {/* Subtle CRT scanlines & ambient radial lighting */}
      <div className="pointer-events-none fixed inset-0 cyber-scanlines opacity-55" />
      <div className="pointer-events-none fixed inset-0 wg-crt-vignette" />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 10%, rgba(0,229,255,0.16), rgba(16,185,129,0.05) 36%, rgba(2,6,11,0.92) 78%)',
        }}
      />

      <div className="relative z-10 min-h-full flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 border-b border-cyan-400/25 bg-[#020810]/90 backdrop-blur-md">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <a
              href="/"
              className="flex items-center gap-2.5 group focus:outline-none"
            >
              <img
                src="./icons/endpointpulse-wordmark.png"
                alt="EndpointPulse"
                className="h-7 sm:h-8 w-auto shrink-0 drop-shadow-[0_0_12px_rgba(0,229,255,0.32)] transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 border border-emerald-400/30 bg-emerald-500/10 text-[9px] font-mono uppercase tracking-[0.16em] text-emerald-300/90">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>{c.statusTag}</span>
              </span>
            </a>

            {/* EN / DE Language Switcher */}
            <div className="flex items-center gap-1 p-1 border border-cyan-400/30 bg-[#040d18]/90 wg-chamfer-sm font-mono">
              <button
                type="button"
                onClick={() => handleChangeLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider transition-all ${
                  lang === 'en'
                    ? 'bg-cyan-400/25 text-cyan-100 border border-cyan-300/70'
                    : 'text-slate-400 hover:text-cyan-200 border border-transparent'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleChangeLang('de')}
                aria-pressed={lang === 'de'}
                className={`px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider transition-all ${
                  lang === 'de'
                    ? 'bg-cyan-400/25 text-cyan-100 border border-cyan-300/70'
                    : 'text-slate-400 hover:text-cyan-200 border border-transparent'
                }`}
              >
                DE
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-5 sm:space-y-6">
          {/* Hero: Official EndpointPulse Brand & Project Showcase Intro */}
          <section className="flex flex-col items-center text-center space-y-3 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-cyan-400/35 bg-cyan-500/10 text-[9.5px] font-mono font-bold uppercase tracking-[0.18em] text-cyan-200 wg-chamfer-sm">
              <Activity className="w-3 h-3 text-emerald-400" />
              <span>{c.eyebrow}</span>
            </div>

            <div className="relative py-1">
              <div className="pointer-events-none absolute -inset-x-8 -inset-y-3 rounded-full bg-cyan-400/12 blur-2xl" />
              <img
                src="./icons/endpointpulse-wordmark.png"
                alt="EndpointPulse Logo"
                className="relative h-11 sm:h-14 w-auto mx-auto drop-shadow-[0_0_20px_rgba(0,229,255,0.35)]"
              />
              <h1 className="sr-only">EndpointPulse</h1>
            </div>

            <p className="font-mono text-xs sm:text-sm font-bold text-cyan-200/95">
              {c.subtitle}
            </p>

            <p className="text-[11.5px] sm:text-xs font-mono text-slate-300/90 leading-relaxed">
              {c.description}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-cyan-500/25 bg-[#040d18]/85 text-[10px] font-mono text-cyan-200">
                <Terminal className="w-3 h-3 text-cyan-400" />
                {c.pillars[0]}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-cyan-500/25 bg-[#040d18]/85 text-[10px] font-mono text-cyan-200">
                <Globe className="w-3 h-3 text-emerald-400" />
                {c.pillars[1]}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-cyan-500/25 bg-[#040d18]/85 text-[10px] font-mono text-cyan-200">
                <WifiOff className="w-3 h-3 text-emerald-400" />
                {c.pillars[2]}
              </span>
            </div>
          </section>

          {/* Featured Project Banner: SINGULARITY PROTOCOL */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-cyan-400/25 pb-2 font-mono">
              <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-300">
                <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                {c.sectionFeatured}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-emerald-400/45 bg-emerald-500/15 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {c.featuredBadge}
              </span>
            </div>

            <a
              href="/singularity"
              onClick={handleGameLinkClick}
              className="group block wg-chamfer border border-cyan-400/50 hover:border-cyan-300 wg-panel-p1 overflow-hidden transition-all duration-300 shadow-[0_0_36px_rgba(0,229,255,0.16),0_0_24px_rgba(255,30,66,0.12)] hover:shadow-[0_0_48px_rgba(0,229,255,0.3),0_0_32px_rgba(255,30,66,0.22)] focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1fr] items-stretch">
                {/* Banner Artwork */}
                <div className="relative bg-[#02060b] border-b md:border-b-0 md:border-r border-cyan-400/30 overflow-hidden flex items-center justify-center p-2 sm:p-3 min-h-[190px] sm:min-h-[240px]">
                  <img
                    src="./icons/logo-hero.jpg"
                    alt="SINGULARITY PROTOCOL — Strategic AI Simulation Game Banner"
                    className="w-full h-full max-h-[250px] object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 cyber-scanlines opacity-30" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02060b]/70 via-transparent to-[#02060b]/20" />

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2 py-0.5 bg-[#020810]/90 border border-cyan-400/55 text-[9.5px] font-mono font-extrabold uppercase tracking-[0.16em] text-cyan-200">
                    <Cpu className="w-3 h-3 text-cyan-300" />
                    <span>{c.liveTag}</span>
                  </div>

                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[9.5px] font-mono uppercase tracking-[0.18em]">
                    <span className="text-emerald-300/95 wg-glow-green">
                      &gt; SHALL WE PLAY A GAME?
                    </span>
                    <span className="text-rose-300/90 font-bold hidden sm:inline">
                      DEFCON // 1983
                    </span>
                  </div>
                </div>

                {/* Banner Text & Direct Launch CTA */}
                <div className="p-4 sm:p-5 flex flex-col justify-between gap-4 font-mono">
                  <div className="space-y-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-300/95">
                      // {c.gameGenre}
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white group-hover:text-cyan-100 transition-colors">
                      SINGULARITY{' '}
                      <span className="bg-gradient-to-r from-cyan-300 to-rose-400 bg-clip-text text-transparent">
                        PROTOCOL
                      </span>
                    </h2>

                    <p className="text-xs text-slate-300/90 leading-relaxed">
                      {c.gameDesc}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-cyan-500/10 border border-cyan-400/30 text-[10px] text-cyan-200">
                        <Globe className="w-3 h-3 text-cyan-400" />
                        {c.gameTags[0]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-cyan-500/10 border border-cyan-400/30 text-[10px] text-cyan-200">
                        <Layers className="w-3 h-3 text-cyan-400" />
                        {c.gameTags[1]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-500/10 border border-emerald-400/30 text-[10px] text-emerald-200">
                        <Music className="w-3 h-3 text-emerald-400" />
                        {c.gameTags[2]}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-500/10 border border-emerald-400/30 text-[10px] text-emerald-200">
                        <WifiOff className="w-3 h-3 text-emerald-400" />
                        {c.gameTags[3]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="touch-target wg-chamfer-sm w-full flex items-center justify-between gap-3 px-4 py-3 bg-gradient-to-r from-cyan-400 to-emerald-400 group-hover:from-cyan-300 group-hover:to-emerald-300 text-[#02060b] font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_0_24px_rgba(0,229,255,0.38)] transition-all">
                      <span className="inline-flex items-center gap-2">
                        <Play className="w-4 h-4 fill-current shrink-0" />
                        <span>{c.launchCta}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 px-0.5">
                      <span>→ {c.launchRouteHint}</span>
                      <span className="text-cyan-300/80 uppercase font-bold">
                        HTML5 / PWA
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </a>
          </section>

          {/* Subtle Upcoming Lab Projects Section */}
          <section className="space-y-3">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-slate-400 border-b border-white/10 pb-1.5">
              // {c.sectionMore}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
              <div className="wg-chamfer-sm border border-white/10 bg-[#040c16]/75 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    {c.lab2Title}
                  </span>
                  <span className="px-2 py-0.5 border border-cyan-500/30 bg-cyan-500/10 text-[9px] font-bold uppercase text-cyan-300">
                    {c.comingSoonBadge}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {c.lab2Desc}
                </p>
              </div>

              <div className="wg-chamfer-sm border border-white/10 bg-[#040c16]/75 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                    {c.lab3Title}
                  </span>
                  <span className="px-2 py-0.5 border border-white/15 bg-white/5 text-[9px] font-bold uppercase text-slate-400">
                    LAB_03
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {c.lab3Desc}
                </p>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-cyan-400/20 bg-[#02070f]/90 font-mono">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <img
                src="./icons/endpointpulse-mark.png"
                alt=""
                aria-hidden="true"
                className="w-4 h-4 opacity-90"
              />
              <span>
                © {new Date().getFullYear()} EndpointPulse — {c.footerNote}
              </span>
            </div>
            <a
              href="/singularity"
              onClick={handleGameLinkClick}
              className="text-cyan-300 hover:text-cyan-200 font-bold uppercase tracking-wider inline-flex items-center gap-1"
            >
              <span>{c.footerLink}</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
};
