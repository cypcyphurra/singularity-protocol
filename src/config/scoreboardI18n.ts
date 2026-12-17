import type { LocaleCode } from '../types/game';

export interface ScoreboardStrings {
  title: string;
  subtitle: string;
  openBtn: string;
  closeBtn: string;
  yourScore: string;
  enterNameLabel: string;
  namePlaceholder: string;
  submitBtn: string;
  submittingBtn: string;
  submittedBadge: string;
  rankLabel: string;
  playerCol: string;
  hqCol: string;
  scoreCol: string;
  emptyBoard: string;
  onlineBadge: string;
  offlineBadge: string;
  detectedOrigin: string;
  victoryTag: string;
  defeatTag: string;
  viewScoreboardBtn: string;
  hideScoreboardBtn: string;
  diffMultLabel: string;
  loading: string;
}

export const SCOREBOARD_I18N: Record<LocaleCode, ScoreboardStrings> = {
  en: {
    title: 'GLOBAL SCOREBOARD',
    subtitle: 'Top operators ranked separately per difficulty tier',
    openBtn: 'Scoreboard',
    closeBtn: 'Close',
    yourScore: 'Final Protocol Score',
    enterNameLabel: 'Record your run on the scoreboard',
    namePlaceholder: 'Enter operator callsign…',
    submitBtn: 'Save Score',
    submittingBtn: 'Logging…',
    submittedBadge: 'Score recorded',
    rankLabel: 'Rank',
    playerCol: 'Operator',
    hqCol: 'Start HQ',
    scoreCol: 'Score',
    emptyBoard: 'No scores logged for this difficulty yet — be the first!',
    onlineBadge: 'GLOBAL LIVE',
    offlineBadge: 'LOCAL OFFLINE',
    detectedOrigin: 'IP Origin',
    victoryTag: 'WIN',
    defeatTag: 'FAIL',
    viewScoreboardBtn: 'Show Scoreboard',
    hideScoreboardBtn: 'Hide Scoreboard',
    diffMultLabel: 'Difficulty Multiplier',
    loading: 'Loading rankings…',
  },
  de: {
    title: 'GLOBALES SCOREBOARD',
    subtitle: 'Ranglisten getrennt nach Schwierigkeitsgrad',
    openBtn: 'Scoreboard',
    closeBtn: 'Schließen',
    yourScore: 'Endpunktzahl',
    enterNameLabel: 'Trage deinen Run ins Scoreboard ein',
    namePlaceholder: 'Spielername / Rufzeichen…',
    submitBtn: 'Score speichern',
    submittingBtn: 'Speichere…',
    submittedBadge: 'Score gespeichert',
    rankLabel: 'Rang',
    playerCol: 'Spieler',
    hqCol: 'Start-HQ',
    scoreCol: 'Score',
    emptyBoard: 'Noch keine Einträge in dieser Stufe — sei der Erste!',
    onlineBadge: 'GLOBAL LIVE',
    offlineBadge: 'LOKAL OFFLINE',
    detectedOrigin: 'IP-Herkunft',
    victoryTag: 'SIEG',
    defeatTag: 'KO',
    viewScoreboardBtn: 'Scoreboard anzeigen',
    hideScoreboardBtn: 'Scoreboard ausblenden',
    diffMultLabel: 'Schwierigkeits-Faktor',
    loading: 'Lade Ranglisten…',
  },
  fr: {
    title: 'CLASSEMENT MONDIAL',
    subtitle: 'Meilleurs opérateurs par niveau de difficulté',
    openBtn: 'Classement',
    closeBtn: 'Fermer',
    yourScore: 'Score Final',
    enterNameLabel: 'Enregistrer votre score au classement',
    namePlaceholder: 'Nom de l’opérateur…',
    submitBtn: 'Enregistrer',
    submittingBtn: 'Envoi…',
    submittedBadge: 'Score enregistré',
    rankLabel: 'Rang',
    playerCol: 'Joueur',
    hqCol: 'QG Départ',
    scoreCol: 'Score',
    emptyBoard: 'Aucun score pour cette difficulté — soyez le premier !',
    onlineBadge: 'GLOBAL LIVE',
    offlineBadge: 'LOCAL HORS LIGNE',
    detectedOrigin: 'Origine IP',
    victoryTag: 'VICTOIRE',
    defeatTag: 'ÉCHEC',
    viewScoreboardBtn: 'Voir le classement',
    hideScoreboardBtn: 'Masquer le classement',
    diffMultLabel: 'Multiplicateur',
    loading: 'Chargement…',
  },
  it: {
    title: 'CLASSIFICA GLOBALE',
    subtitle: 'Classifica separata per ogni livello di difficoltà',
    openBtn: 'Classifica',
    closeBtn: 'Chiudi',
    yourScore: 'Punteggio Finale',
    enterNameLabel: 'Salva il risultato in classifica',
    namePlaceholder: 'Inserisci il tuo nome…',
    submitBtn: 'Salva Score',
    submittingBtn: 'Salvataggio…',
    submittedBadge: 'Score registrato',
    rankLabel: 'Pos.',
    playerCol: 'Giocatore',
    hqCol: 'HQ Iniziale',
    scoreCol: 'Punti',
    emptyBoard: 'Nessun punteggio per questa difficoltà — sii il primo!',
    onlineBadge: 'GLOBALE LIVE',
    offlineBadge: 'LOCALE OFFLINE',
    detectedOrigin: 'Origine IP',
    victoryTag: 'VITTORIA',
    defeatTag: 'KO',
    viewScoreboardBtn: 'Mostra Classifica',
    hideScoreboardBtn: 'Nascondi Classifica',
    diffMultLabel: 'Moltiplicatore',
    loading: 'Caricamento…',
  },
  es: {
    title: 'MARCADOR GLOBAL',
    subtitle: 'Clasificación separada por nivel de dificultad',
    openBtn: 'Marcador',
    closeBtn: 'Cerrar',
    yourScore: 'Puntuación Final',
    enterNameLabel: 'Registra tu partida en el marcador',
    namePlaceholder: 'Introduce tu nombre…',
    submitBtn: 'Guardar Score',
    submittingBtn: 'Guardando…',
    submittedBadge: 'Score guardado',
    rankLabel: 'Puesto',
    playerCol: 'Jugador',
    hqCol: 'HQ Inicial',
    scoreCol: 'Puntos',
    emptyBoard: 'Aún no hay registros en esta dificultad — ¡sé el primero!',
    onlineBadge: 'GLOBAL LIVE',
    offlineBadge: 'LOCAL OFFLINE',
    detectedOrigin: 'Origen IP',
    victoryTag: 'VICTORIA',
    defeatTag: 'KO',
    viewScoreboardBtn: 'Ver Marcador',
    hideScoreboardBtn: 'Ocultar Marcador',
    diffMultLabel: 'Multiplicador',
    loading: 'Cargando…',
  },
};
