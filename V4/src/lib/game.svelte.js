// Der Tipp aus dem Intro wird im Finale aufgelöst.
export const game = $state({ guess: 500, touched: false });

// Während der Zähler im Bildschirm "100 Läufe" läuft, gibt er den Kilometerstand für den Randzähler vor.
export const live = $state({ km: null });
