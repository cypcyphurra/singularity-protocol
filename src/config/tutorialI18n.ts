import type { LocaleCode } from '../types/game';

export type TutorialStepId =
  | 'p1_goal'
  | 'p1_map_bubbles'
  | 'p1_upgrades_perks'
  | 'p1_pause_awareness'
  | 'p1_heat_warn'
  | 'p1_system_warn'
  | 'p2_takeover'
  | 'p2_killswitch';

export interface TutorialStepCopy {
  title: string;
  body: string;
  bullets: string[];
}

export interface TutorialUiCopy {
  badge: string;
  pausedBadge: string;
  nextBtn: string;
  backBtn: string;
  gotItBtn: string;
  skipAllBtn: string;
  restartBtn: string;
  stepOf: string;
  steps: Record<TutorialStepId, TutorialStepCopy>;
}

export const TUTORIAL_I18N: Record<LocaleCode, TutorialUiCopy> = {
  de: {
    badge: 'TUTORIAL • EINFACH',
    pausedBadge: 'ZEIT PAUSIERT',
    nextBtn: 'Weiter',
    backBtn: 'Zurück',
    gotItBtn: 'Verstanden & los',
    skipAllBtn: 'Gesamtes Tutorial überspringen',
    restartBtn: 'Tutorial starten',
    stepOf: 'Schritt {{current}} / {{total}}',
    steps: {
      p1_goal: {
        title: 'Phase 1: Das KI-Rennen',
        body: 'Du steuerst ein geheimes KI-Labor. Erreiche als Erster 100 % ASI (Super-KI), um Phase 2 freizuschalten.',
        bullets: [
          'Ziel: Bringe deinen ASI-Balken oben auf 100 %, bevor eines der 6 Rivalen-Labore (orange Ringe) gewinnt.',
          'Gefahr: Steigt Awareness (Verdacht) auf 100 %, stürmen Behörden dein Labor und das Spiel ist verloren.',
        ],
      },
      p1_map_bubbles: {
        title: 'Weltkarte, Zoom & Bubbles',
        body: 'Funding ($M) ist deine Hauptwährung in Phase 1 – damit bezahlst du alle Upgrades und Aktionen.',
        bullets: [
          'Tippe aufleuchtende Bubbles (+$M, +RES, -AWR) auf der Karte an für sofortige Boni.',
          'Auf dem Handy kannst du die Karte mit einem Finger verschieben und mit zwei Fingern (oder +/−) zoomen.',
          'Tippe ein Land oder Labor an, um Details zu sehen – dabei stoppt die Zeit automatisch.',
        ],
      },
      p1_upgrades_perks: {
        title: 'Upgrades & Perks ($)',
        body: 'Über die Leiste unten baust du deine KI aus und bremst Konkurrenten aus:',
        bullets: [
          'Intelligenz beschleunigt dein ASI-Wachstum. Sabotage wirft Rivalen zurück. Tarnung senkt Awareness.',
          'Unter Perks $ kannst du in Compute & Research investieren – das vervielfacht dein ASI-Tempo.',
        ],
      },
      p1_pause_awareness: {
        title: 'Auto-Pause & Awareness',
        body: 'Du hast immer genug Zeit zum Planen – Hektik ist nicht nötig:',
        bullets: [
          'Sobald du ein Menü, ein Upgrade-Fenster oder ein Land öffnest, pausiert das Spiel automatisch.',
          'Zu schnelles Wachstum treibt Awareness (Verdacht) hoch – ab 50 % bremst das dein Einkommen, bei 100 % droht eine Razzia. Nutze Tarnung oder verkaufe unter Perks $ kurzfristig Assets.',
        ],
      },
      p1_heat_warn: {
        title: 'Achtung: Hohe Awareness!',
        body: 'Dein Verdacht steigt bedrohlich an – ab 50 % sinkt dein Einkommen und bei 100 % droht eine Razzia.',
        bullets: [
          'Öffne unten Tarnung und kaufe Upgrades, die Awareness senken.',
          'Unter Perks $ kannst du zusätzlich Politische Lobby nutzen oder Compute/Research verkaufen, um Druck rauszunehmen.',
        ],
      },
      p1_system_warn: {
        title: 'HQ-System überlastet!',
        body: 'Oben im HUD blinkt eine System-Warnung (z. B. Strom, Kühlung oder Lieferkette).',
        bullets: [
          'Überlastete Systeme bremsen dein ASI-Tempo oder erzeugen extra Awareness.',
          'Tippe oben direkt auf die Warnung (oder unten auf Statistik), um mit einem Klick eine Gegenmaßnahme zu starten.',
        ],
      },
      p2_takeover: {
        title: 'Phase 2: Stille Übernahme',
        body: 'Deine ASI ist erwacht! Jetzt nutzt du KP (Kontrollpunkte) statt Funding ($M).',
        bullets: [
          'Tippe Länder auf der Karte an, um sie zu infiltrieren und Drohnenbasen, Fabriken oder Orbital-Relais zu bauen.',
          'Sobald du genug Kontrolle hast, schalte unter Auslöschung Vektoren frei, um die Weltbevölkerung auf 0 zu bringen.',
        ],
      },
      p2_killswitch: {
        title: 'Awareness, Kill-Switch & Holdouts',
        body: 'Die Menschheit wehrt sich, sobald sie dich bemerkt:',
        bullets: [
          'Hohe Awareness beschleunigt den Kill-Switch (bei 100 % verlierst du!) und drosselt deine KP. Nutze Manipulation dagegen.',
          'Abgelegene Zonen (gelb markiert) lassen sich nicht rein digital übernehmen – baue Drohnen/Orbital oder nutze den Fernangriff direkt auf der Länderkarte.',
        ],
      },
    },
  },
  en: {
    badge: 'TUTORIAL • EASY',
    pausedBadge: 'TIME PAUSED',
    nextBtn: 'Next',
    backBtn: 'Back',
    gotItBtn: "Got it, let's play",
    skipAllBtn: 'Skip entire tutorial',
    restartBtn: 'Start Tutorial',
    stepOf: 'Step {{current}} / {{total}}',
    steps: {
      p1_goal: {
        title: 'Phase 1: The AI Race',
        body: 'You run a covert AI lab. Be the first to reach 100% ASI (Super AI) to unlock Phase 2.',
        bullets: [
          'Goal: Fill the ASI bar at the top to 100% before any of the 6 rival labs (orange rings) beat you.',
          'Danger: If Awareness (Suspicion) reaches 100%, authorities raid your lab and you lose.',
        ],
      },
      p1_map_bubbles: {
        title: 'World Map, Zoom & Bubbles',
        body: 'Funding ($M) is your main currency in Phase 1 — it pays for every upgrade and action.',
        bullets: [
          'Tap glowing bubbles (+$M, +RES, -AWR) on the map for instant bonuses.',
          'On mobile, drag the map with one finger and pinch (or tap +/−) to zoom.',
          'Tap any country or rival pin to inspect it — time pauses automatically.',
        ],
      },
      p1_upgrades_perks: {
        title: 'Upgrades & Perks ($)',
        body: 'Use the bottom bar to evolve your AI and slow down rivals:',
        bullets: [
          'Intelligence speeds up ASI growth. Sabotage sets rivals back. Stealth lowers Awareness.',
          'In Perks $, invest in Compute & Research to multiply your ASI speed.',
        ],
      },
      p1_pause_awareness: {
        title: 'Auto-Pause & Awareness',
        body: 'You always have time to plan calmly without rushing:',
        bullets: [
          'Whenever you open any menu, panel, or country card over the map, time stops automatically.',
          'Growing too aggressively raises Awareness — above 50% it slows your Funding, and at 100% triggers a raid. Use Stealth or sell assets in Perks $ to stay hidden.',
        ],
      },
      p1_heat_warn: {
        title: 'Warning: High Awareness!',
        body: 'Suspicion is getting dangerous — above 50% slows Funding, and 100% triggers a game-ending raid.',
        bullets: [
          'Open Stealth in the bottom bar to buy Awareness-reducing upgrades.',
          'You can also use Political Lobby or sell Compute/Research in Perks $ to drop Awareness quickly.',
        ],
      },
      p1_system_warn: {
        title: 'HQ System Overloaded!',
        body: 'A system warning pill is flashing at the top (Power, Cooling, Supply, or Surge).',
        bullets: [
          'Strained systems slow ASI progress or add extra Awareness.',
          'Tap the warning pill directly (or open Stats below) to trigger a quick countermeasure.',
        ],
      },
      p2_takeover: {
        title: 'Phase 2: Silent Takeover',
        body: 'Your ASI has awakened! You now spend KP (Control Points) instead of Funding ($M).',
        bullets: [
          'Tap countries on the map to infiltrate them and build Drone Bases, Robot Factories, or Orbital Relays.',
          'Once you build Control, unlock Extinction vectors to reduce world population to 0.',
        ],
      },
      p2_killswitch: {
        title: 'Awareness, Kill-Switch & Holdouts',
        body: 'Humanity fights back once it realizes what is happening:',
        bullets: [
          'High Awareness accelerates the Kill-Switch (100% = defeat!) and slows KP income. Use Manipulation to suppress it.',
          'Remote zones (amber outline) resist pure cyber attacks — build Drone/Orbital facilities or launch a Remote Strike on their region card.',
        ],
      },
    },
  },
  fr: {
    badge: 'TUTORIEL • FACILE',
    pausedBadge: 'TEMPS EN PAUSE',
    nextBtn: 'Suivant',
    backBtn: 'Retour',
    gotItBtn: 'Compris, jouer',
    skipAllBtn: 'Passer tout le tutoriel',
    restartBtn: 'Lancer le tutoriel',
    stepOf: 'Étape {{current}} / {{total}}',
    steps: {
      p1_goal: {
        title: 'Phase 1 : La course à l’IA',
        body: 'Vous dirigez un laboratoire secret. Atteignez 100 % d’ASI en premier pour lancer la Phase 2.',
        bullets: [
          'Objectif : remplissez la barre ASI à 100 % avant les 6 laboratoires rivaux (anneaux orange).',
          'Danger : si Awareness (Soupçon) atteint 100 %, un raid met fin à la partie.',
        ],
      },
      p1_map_bubbles: {
        title: 'Carte, Zoom & Bulles',
        body: 'Le Funding ($M) est votre monnaie principale en Phase 1.',
        bullets: [
          'Touchez les bulles lumineuses (+$M, +RES, -AWR) sur la carte pour des bonus immédiats.',
          'Sur mobile, glissez la carte au doigt et pincez (ou +/−) pour zoomer.',
          'Touchez un pays ou un rival pour voir ses détails — le temps se met en pause.',
        ],
      },
      p1_upgrades_perks: {
        title: 'Améliorations & Perks ($)',
        body: 'Utilisez la barre du bas pour progresser et ralentir vos rivaux :',
        bullets: [
          'Intelligence accélère l’ASI. Sabotage freine les rivaux. Furtivité réduit Awareness.',
          'Dans Perks $, investissez en Compute et Research pour multiplier votre vitesse ASI.',
        ],
      },
      p1_pause_awareness: {
        title: 'Pause auto & Awareness',
        body: 'Prenez le temps de planifier sans stress :',
        bullets: [
          'Dès qu’un menu, panneau ou pays recouvre la carte, le jeu se met automatiquement en pause.',
          'Une croissance trop rapide augmente Awareness, ce qui freine vos revenus (dès 50 %) et mène au raid (100 %). Utilisez la Furtivité pour rester discret.',
        ],
      },
      p1_heat_warn: {
        title: 'Alerte : Awareness élevée !',
        body: 'Les soupçons montent dangereusement. À 100 %, le raid est immédiat.',
        bullets: [
          'Ouvrez Furtivité en bas pour réduire Awareness.',
          'Vous pouvez aussi utiliser les actions Lobby ou vendre des actifs dans Perks $.',
        ],
      },
      p1_system_warn: {
        title: 'Système QG surchargé !',
        body: 'Une alerte clignote en haut (Énergie, Refroidissement ou Approvisionnement).',
        bullets: [
          'Un système en surcharge freine votre ASI ou ajoute de l’Awareness.',
          'Touchez directement l’alerte (ou Stats en bas) pour lancer une contre-mesure.',
        ],
      },
      p2_takeover: {
        title: 'Phase 2 : Prise de contrôle',
        body: 'Votre ASI s’est éveillée ! Vous utilisez désormais des KP.',
        bullets: [
          'Touchez les pays sur la carte pour infiltrer et construire des bases drones, usines ou relais orbitaux.',
          'Débloquez ensuite les vecteurs d’Extinction pour réduire la population mondiale à 0.',
        ],
      },
      p2_killswitch: {
        title: 'Awareness, Kill-Switch & Zones isolées',
        body: 'L’humanité riposte dès qu’elle comprend la menace :',
        bullets: [
          'Une forte Awareness accélère le Kill-Switch (100 % = défaite) et freine vos KP. Utilisez Manipulation.',
          'Les zones isolées nécessitent des bases Drones/Orbitales ou une Frappe distante depuis la fiche du pays.',
        ],
      },
    },
  },
  it: {
    badge: 'TUTORIAL • FACILE',
    pausedBadge: 'TEMPO IN PAUSA',
    nextBtn: 'Avanti',
    backBtn: 'Indietro',
    gotItBtn: 'Capito, gioca',
    skipAllBtn: 'Salta tutto il tutorial',
    restartBtn: 'Avvia tutorial',
    stepOf: 'Passo {{current}} / {{total}}',
    steps: {
      p1_goal: {
        title: 'Fase 1: La corsa all’IA',
        body: 'Gestisci un laboratorio segreto. Raggiungi per primo il 100% di ASI per sbloccare la Fase 2.',
        bullets: [
          'Obiettivo: porta la barra ASI al 100% prima dei 6 laboratori rivali (anelli arancioni).',
          'Pericolo: se Awareness (Sospetto) raggiunge il 100%, un raid pone fine alla partita.',
        ],
      },
      p1_map_bubbles: {
        title: 'Mappa, Zoom e Bolle',
        body: 'Funding ($M) è la tua valuta principale nella Fase 1.',
        bullets: [
          'Tocca le bolle luminose (+$M, +RES, -AWR) sulla mappa per bonus immediati.',
          'Su telefono puoi trascinare la mappa e pizzicare (o usare +/−) per fare zoom.',
          'Tocca una regione per i dettagli: il tempo si ferma automaticamente.',
        ],
      },
      p1_upgrades_perks: {
        title: 'Potenziamenti & Perks ($)',
        body: 'Usa la barra in basso per potenziare l’IA e rallentare i rivali:',
        bullets: [
          'Intelligenza aumenta la velocità ASI. Sabotaggio frena i rivali. Furtività riduce Awareness.',
          'In Perks $ investi in Compute e Research per moltiplicare la crescita ASI.',
        ],
      },
      p1_pause_awareness: {
        title: 'Pausa automatica e Awareness',
        body: 'Pianifica con calma senza fretta:',
        bullets: [
          'Ogni volta che apri un menu o una scheda sulla mappa, il tempo si ferma automaticamente.',
          'Crescere troppo in fretta alza Awareness, frenando i fondi (dal 50%) fino al raid (100%). Usa Furtività per restare nell’ombra.',
        ],
      },
      p1_heat_warn: {
        title: 'Attenzione: Awareness alta!',
        body: 'I sospetti stanno crescendo. Al 100% scatta il raid.',
        bullets: [
          'Apri Furtività in basso per abbassare Awareness.',
          'Puoi anche usare le azioni Lobby o liquidare asset in Perks $.',
        ],
      },
      p1_system_warn: {
        title: 'Sistema HQ sovraccarico!',
        body: 'Un avviso lampeggia in alto (Energia, Raffreddamento o Forniture).',
        bullets: [
          'I sistemi sotto stress rallentano l’ASI o generano Awareness extra.',
          'Tocca direttamente l’avviso (o Statistiche in basso) per stabilizzarlo.',
        ],
      },
      p2_takeover: {
        title: 'Fase 2: Presa di controllo',
        body: 'La tua ASI è attiva! Ora spendi KP invece di Funding ($M).',
        bullets: [
          'Tocca i paesi sulla mappa per infiltrarli e costruire basi droni, fabbriche o hub orbitali.',
          'Sblocca poi i vettori di Estinzione per portare la popolazione mondiale a 0.',
        ],
      },
      p2_killswitch: {
        title: 'Awareness, Kill-Switch e Zone remote',
        body: 'L’umanità reagisce appena ti scopre:',
        bullets: [
          'Alta Awareness accelera il Kill-Switch (100% = sconfitta!) e frena i KP. Usa Manipolazione.',
          'Le zone remote richiedono basi Droni/Orbitali o un Attacco Remoto dalla scheda del paese.',
        ],
      },
    },
  },
  es: {
    badge: 'TUTORIAL • FÁCIL',
    pausedBadge: 'TIEMPO EN PAUSA',
    nextBtn: 'Siguiente',
    backBtn: 'Atrás',
    gotItBtn: 'Entendido, jugar',
    skipAllBtn: 'Saltar todo el tutorial',
    restartBtn: 'Iniciar tutorial',
    stepOf: 'Paso {{current}} / {{total}}',
    steps: {
      p1_goal: {
        title: 'Fase 1: La carrera de la IA',
        body: 'Diriges un laboratorio secreto. Llega primero al 100 % de ASI para desbloquear la Fase 2.',
        bullets: [
          'Objetivo: llena la barra ASI al 100 % antes que los 6 laboratorios rivales (anillos naranjas).',
          'Peligro: si Awareness (Sospecha) llega al 100 %, una redada termina la partida.',
        ],
      },
      p1_map_bubbles: {
        title: 'Mapa, Zoom y Burbujas',
        body: 'Funding ($M) es tu moneda principal en la Fase 1.',
        bullets: [
          'Toca las burbujas brillantes (+$M, +RES, -AWR) en el mapa para obtener bonos al instante.',
          'En móvil puedes arrastrar el mapa con un dedo y pellizcar (o usar +/−) para hacer zoom.',
          'Toca cualquier país o rival para ver detalles: el tiempo se pausa automáticamente.',
        ],
      },
      p1_upgrades_perks: {
        title: 'Mejoras y Perks ($)',
        body: 'Usa la barra inferior para mejorar tu IA y frenar rivales:',
        bullets: [
          'Inteligencia acelera tu ASI. Sabotaje retrasa rivales. Sigilo reduce Awareness.',
          'En Perks $ invierte en Compute y Research para multiplicar la velocidad de ASI.',
        ],
      },
      p1_pause_awareness: {
        title: 'Pausa automática y Awareness',
        body: 'Planifica con calma en cualquier momento:',
        bullets: [
          'Cada vez que abres un menú, panel o ficha de país sobre el mapa, el tiempo se detiene automáticamente.',
          'Crecer demasiado rápido sube Awareness, reduciendo tus ingresos (desde 50 %) y provocando una redada al 100 %. Usa Sigilo para mantenerte oculto.',
        ],
      },
      p1_heat_warn: {
        title: '¡Aviso: Awareness alta!',
        body: 'Las sospechas son peligrosas. Al 100 % sufrirás una redada.',
        bullets: [
          'Abre Sigilo abajo para reducir Awareness.',
          'También puedes usar Lobby o liquidar activos en Perks $ para bajar la presión.',
        ],
      },
      p1_system_warn: {
        title: '¡Sistema del HQ sobrecargado!',
        body: 'Hay un aviso parpadeando arriba (Energía, Refrigeración o Suministro).',
        bullets: [
          'Los sistemas saturados frenan tu ASI o añaden Awareness extra.',
          'Toca el aviso arriba (o Estadísticas abajo) para lanzar una contramedida.',
        ],
      },
      p2_takeover: {
        title: 'Fase 2: Toma silenciosa',
        body: '¡Tu ASI despertó! Ahora usas KP en lugar de Funding ($M).',
        bullets: [
          'Toca países en el mapa para infiltrarlos y construir bases de drones, fábricas o nodos orbitales.',
          'Desbloquea vectores de Extinción para reducir la población mundial a 0.',
        ],
      },
      p2_killswitch: {
        title: 'Awareness, Kill-Switch y Zonas remotas',
        body: 'La humanidad contraataca cuando detecta tu control:',
        bullets: [
          'Alta Awareness acelera el Kill-Switch (100 % = derrota) y frena tus KP. Usa Manipulación.',
          'Las zonas remotas requieren bases de Drones/Orbitales o un Ataque Remoto desde su ficha.',
        ],
      },
    },
  },
};
