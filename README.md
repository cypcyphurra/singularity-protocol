# SINGULARITY PROTOCOL

Strategisches KI-Simulationsspiel im Stil von *Plague Inc.* als **100 % offline-fähige Progressive Web App (PWA)** mit **Capacitor-Vorbereitung für iOS und Android**.

## Features

- **Zwei getrennte Spielphasen** mit visuellem, farblichem und akustischem Wechsel:
  - **Phase 1 — The AI Race (Neon-Cyan):** Erreiche 100 % ASI mit **RP** vor 6 konkurrierenden KI-Laboren, sabotiere Rivalen und halte **Heat** unter 100 %.
  - **Phase 2 — Silent Takeover (Rot/Violett):** Übernimm globale Infrastruktur mit **KP**, kontrolliere **Awareness**, schalte Auslöschungs-Vektoren frei und bringe die Weltbevölkerung auf **0**, bevor der **Kill-Switch** 100 % erreicht.
- **60 Upgrades** (6 Kategorien à 10 Upgrades) & **15 taktische Dilemma-Events**.
- **5 Sprachen (100 % offline):** Deutsch (`de`), Englisch (`en`), Französisch (`fr`), Italienisch (`it`) und Spanisch (`es`) in `src/i18n/locales/`.
- **Interaktive SVG-Weltkarte** mit 9 Regionen, Konkurrenzlaboren, animierten Cyberangriffs-Linien, Kontroll-/Panik-Heatmap und antippbaren Bubbles.
- **Vollständige Offline-PWA** (`vite-plugin-pwa`, Workbox-Precaching, lokale Icons & System-Fonts, keine externen CDNs, prozedurale Web-Audio-Sounds, versioniertes `localStorage`-Autosave).
- **Mobile-First & Capacitor-Ready** (`safe-area-inset-*`, Touch-Targets >= 44×44 px, Haptik-/StatusBar-/Back-Button-Bridge in `src/utils/nativeBridge.ts`).

---

## Lokaler Start (Entwicklung)

Voraussetzung: **Node.js 18+** und **npm**.

```bash
npm install
npm run dev
```

Öffne anschließend die angezeigte lokale URL (standardmäßig `http://localhost:5173`).

---

## Produktions-Build & PWA-Vorschau

```bash
npm run build
npm run preview
```

Der Build erzeugt den kompletten Offline-Output inklusive `manifest.webmanifest` und Service Worker im Ordner `dist/` (mit relativen Pfaden `base: './'`).

---

## Deployment auf Railway

Das Projekt enthält ein fertiges Railway-Setup (`Dockerfile`, `server/index.mjs`, `.dockerignore` und `railway.json`) mit Multi-Stage-Build (`node:20-alpine`), automatischem `$PORT`-Binding, `/healthz`-Healthcheck, Scoreboard-API (`/api/scores`, `/api/geo`) und PWA-optimierten Cache-Headern.

1. Projekt auf GitHub pushen (`main`-Branch).
2. In Railway **New Project → Deploy from GitHub repo** auswählen.
3. Railway erkennt `railway.json` + `Dockerfile` automatisch und baut das Image.
4. **Volume anlegen (empfohlen für dauerhafte Highscores):** Im Service unter **Volumes** ein Volume auf den Mount Path `/app/data` einhängen (`scores.json`).
5. Unter **Settings → Networking → Custom Domain** z. B. `singularity.endpointpulse.net` verbinden (oder vorab per **Generate Domain** testen). Danach lässt sich **SINGULARITY PROTOCOL** direkt im Browser spielen und als Offline-PWA installieren.

---

## iOS- & Android-Export über Capacitor

1. **Web-App bauen:**
   ```bash
   npm run build
   ```

2. **Native Plattformen einmalig hinzufügen:**
   ```bash
   npx cap add android
   npx cap add ios
   ```

3. **Web-Build mit den nativen Projekten synchronisieren:**
   ```bash
   npx cap sync
   ```
   *(Oder kombiniert via npm-Script: `npm run cap:sync`)*

4. **In Android Studio bzw. Xcode öffnen:**
   ```bash
   npm run cap:android
   npm run cap:ios
   ```

---

## Projektstruktur

```text
├── capacitor.config.ts          # Capacitor-Konfiguration (appId, StatusBar, SplashScreen)
├── index.html                   # Mobile Viewport, viewport-fit=cover, Apple PWA Meta-Tags
├── package.json                 # Dependencies & Scripts (dev, build, cap:sync/ios/android)
├── vite.config.ts               # Vite + vite-plugin-pwa (Workbox Offline Precaching)
├── public/
│   ├── favicon.ico
│   └── icons/                   # Lokale SVG- & PNG-App-Icons (inkl. maskable)
└── src/
    ├── config/
    │   ├── balance.ts           # Zentrale Balancing-Parameter
    │   └── gameData.ts          # 9 Regionen, 6 Rivalen, 60 Upgrades, 15 Events, News-Pools
    ├── engine/
    │   └── simulation.ts        # Delta-zeitbasierte Simulations-Engine & Event-Logik
    ├── i18n/
    │   ├── index.ts             # i18n-Context, Sprach-Erkennung & Interpolation
    │   ├── types.ts             # Typisiertes Übersetzungsschema
    │   └── locales/             # Sprachdateien (de.ts, en.ts, fr.ts, it.ts, es.ts)
    ├── types/
    │   └── game.ts              # Vollständige TypeScript-Typdefinitionen
    ├── utils/
    │   ├── nativeBridge.ts      # Capacitor-Bridge (Haptics, StatusBar, Back-Button) + Web-Fallback
    │   ├── soundEngine.ts       # Prozedurale Web Audio API Soundeffekte
    │   └── storage.ts           # Versionierte localStorage-Persistenz & Formatierung
    └── components/              # WorldMap, TopHud, NewsTicker, UpgradePanel, EventModal, u. v. m.
```
